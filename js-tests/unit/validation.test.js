const { isValidEmail, validateRegistration } = require('../../src/main/resources/static/js/validation.js');

describe('isValidEmail', () => {
    test.each(['viewer@example.com', '  viewer+film@example.org  '])(
        'accepts %p',
        (email) => expect(isValidEmail(email)).toBe(true)
    );

    test.each(['viewer.example.com', 'viewer@example', 'viewer @example.com', '', '  ', null, undefined, 42])(
        'rejects %p',
        (email) => expect(isValidEmail(email)).toBe(false)
    );
});

describe('validateRegistration', () => {
    const validForm = {
        displayName: '  ScreenLog Viewer  ',
        email: '  viewer@example.com  ',
        password: 'pass1234'
    };
    const nameError = 'Please enter your name.';
    const emailError = 'Please enter a valid email address.';
    const passwordError = 'Password must contain at least 8 characters.';

    test('accepts complete details with an eight-character password', () => {
        expect(validateRegistration(validForm)).toEqual({ isValid: true, errors: [] });
    });

    test.each([
        ['a blank name', { displayName: '  ' }, [nameError]],
        ['an invalid email', { email: 'viewer@example' }, [emailError]],
        ['a seven-character password', { password: 'pass123' }, [passwordError]],
        ['an empty password', { password: '' }, [passwordError]],
        ['an invalid email and a short password', { email: 'bad', password: '123' }, [emailError, passwordError]]
    ])('reports %s', (_scenario, changes, errors) => {
        expect(validateRegistration({ ...validForm, ...changes })).toEqual({ isValid: false, errors });
    });

    test.each([undefined, null, {}, { displayName: 42, email: [], password: 12345678 }])(
        'reports all missing or non-string fields in %p',
        (formData) => {
            expect(validateRegistration(formData)).toEqual({
                isValid: false,
                errors: [nameError, emailError, passwordError]
            });
        }
    );

    test('reports only the missing fields in a partial form', () => {
        expect(validateRegistration({ displayName: 'Viewer' })).toEqual({
            isValid: false,
            errors: [emailError, passwordError]
        });
    });
});
