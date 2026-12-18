import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import LoginForm from '../../js/react/LoginForm';

describe('LoginForm component', () => {
    test('renders empty email and password fields and a visible login button', () => {
        render(<LoginForm onSubmit={jest.fn()} />);

        expect(screen.getByRole('textbox', { name: 'Email' })).toBeVisible();
        expect(screen.getByLabelText('Email')).toHaveValue('');
        expect(screen.getByLabelText('Password')).toBeVisible();
        expect(screen.getByLabelText('Password')).toHaveValue('');
        expect(screen.getByRole('button', { name: 'Log in' })).toBeVisible();
    });

    test('accepts typing and submits the entered credentials once', async () => {
        const user = userEvent.setup();
        const onSubmit = jest.fn();
        render(<LoginForm onSubmit={onSubmit} />);

        const email = screen.getByRole('textbox', { name: 'Email' });
        const password = screen.getByLabelText('Password');
        await user.type(email, 'viewer@example.com');
        await user.type(password, 'ScreenLog123!');

        expect(email).toHaveValue('viewer@example.com');
        expect(password).toHaveValue('ScreenLog123!');
        expect(onSubmit).not.toHaveBeenCalled();

        await user.click(screen.getByRole('button', { name: 'Log in' }));

        expect(onSubmit).toHaveBeenCalledTimes(1);
        expect(onSubmit).toHaveBeenCalledWith({
            email: 'viewer@example.com',
            password: 'ScreenLog123!'
        });
    });

    test.each([
        ['both fields are empty', null, null],
        ['the email is missing', null, 'ScreenLog123!'],
        ['the password is missing', 'viewer@example.com', null]
    ])('does not submit when %s', async (_scenario, email, password) => {
        const user = userEvent.setup();
        const onSubmit = jest.fn();
        render(<LoginForm onSubmit={onSubmit} />);

        if (email) await user.type(screen.getByRole('textbox', { name: 'Email' }), email);
        if (password) await user.type(screen.getByLabelText('Password'), password);
        await user.click(screen.getByRole('button', { name: 'Log in' }));

        expect(onSubmit).not.toHaveBeenCalled();
    });
});
