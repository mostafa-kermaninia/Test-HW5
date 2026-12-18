const { fetchTitleDetails } = require('../../src/main/resources/static/js/title-api.js');

describe('fetchTitleDetails', () => {
    let fetchMock;
    const requestOptions = { headers: { Accept: 'application/json' } };

    beforeEach(() => {
        fetchMock = jest.fn();
    });

    test('calls the title endpoint once and returns the parsed response', async () => {
        const title = { id: 'arrival', title: 'Arrival', releaseYear: 2016 };
        const json = jest.fn().mockResolvedValue(title);
        fetchMock.mockResolvedValue({ ok: true, status: 200, json });

        await expect(fetchTitleDetails('arrival', fetchMock)).resolves.toEqual(title);

        expect(fetchMock).toHaveBeenCalledTimes(1);
        expect(fetchMock).toHaveBeenCalledWith('/api/titles/arrival', requestOptions);
        expect(json).toHaveBeenCalledTimes(1);
    });

    test('encodes the id as one path segment', async () => {
        const title = { id: 'film/فصل 1?#%', title: 'Episode 1' };
        fetchMock.mockResolvedValue({ ok: true, json: jest.fn().mockResolvedValue(title) });

        await expect(fetchTitleDetails(title.id, fetchMock)).resolves.toEqual(title);

        expect(fetchMock).toHaveBeenCalledTimes(1);
        expect(fetchMock).toHaveBeenCalledWith('/api/titles/film%2F%D9%81%D8%B5%D9%84%201%3F%23%25', requestOptions);
    });

    test.each([
        [404, 'Title not found.'],
        [500, 'Could not load title details.']
    ])('reports HTTP %i without reading the error body', async (status, message) => {
        const json = jest.fn();
        fetchMock.mockResolvedValue({ ok: false, status, json });

        await expect(fetchTitleDetails('missing', fetchMock)).rejects.toThrow(message);

        expect(fetchMock).toHaveBeenCalledTimes(1);
        expect(json).not.toHaveBeenCalled();
    });

    test('propagates a network failure', async () => {
        const error = new TypeError('Network unavailable');
        fetchMock.mockRejectedValue(error);

        await expect(fetchTitleDetails('arrival', fetchMock)).rejects.toBe(error);
    });

    test.each(['', '  \t', null, undefined, 42, {}])(
        'rejects invalid id %p before sending a request',
        async (id) => {
            await expect(fetchTitleDetails(id, fetchMock)).rejects.toThrow('A title id is required.');
            expect(fetchMock).not.toHaveBeenCalled();
        }
    );
});
