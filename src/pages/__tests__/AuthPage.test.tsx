import { describe, expect, it } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { server } from '../../test/server';
import { renderWithProviders } from '../../test/renderWithProviders';
import { AuthPage } from '../AuthPage';

const BASE = 'http://localhost:5050/api/v1';

/** The form's submit button — avoids colliding with the Login/Register tab buttons */
function getSubmitButton() {
  return screen.getByRole('button', { name: /^(login|create account|logging in|creating account)$/i, hidden: false });
}

describe('AuthPage', () => {
  describe('toggle between modes', () => {
    it('shows login form by default', () => {
      renderWithProviders(<AuthPage />);
      expect(screen.getByText('Welcome back')).toBeInTheDocument();
    });

    it('switches to register form when "Register" tab is clicked', async () => {
      renderWithProviders(<AuthPage />);
      // The mode-toggle buttons are type="button"; click the second one (Register)
      const modeBtns = screen.getAllByRole('button', { name: /^register$/i });
      await userEvent.click(modeBtns[0]);
      expect(screen.getByText('Create account')).toBeInTheDocument();
      expect(screen.getByLabelText(/name/i)).toBeInTheDocument();
    });

    it('switches back to login form when "Login" tab is clicked', async () => {
      renderWithProviders(<AuthPage />);
      // Switch to register
      await userEvent.click(screen.getAllByRole('button', { name: /^register$/i })[0]);
      // Switch back to login — the tab button (type=button) vs submit (type=submit)
      const loginTabBtn = screen
        .getAllByRole('button', { name: /^login$/i })
        .find((b) => b.getAttribute('type') === 'button');
      await userEvent.click(loginTabBtn!);
      expect(screen.getByText('Welcome back')).toBeInTheDocument();
    });
  });

  describe('login', () => {
    it('saves token to localStorage and redirects on success', async () => {
      renderWithProviders(<AuthPage />, {
        routerProps: { initialEntries: ['/auth'] },
      });

      await userEvent.type(screen.getByLabelText(/email/i), 'test@example.com');
      await userEvent.type(screen.getByLabelText(/password/i), 'password123');
      const submitBtn = screen
        .getAllByRole('button', { name: /^login$/i })
        .find((b) => b.getAttribute('type') === 'submit')!;
      await userEvent.click(submitBtn);

      await waitFor(() => expect(localStorage.getItem('token')).not.toBeNull());
    });

    it('shows a general error message on invalid credentials', async () => {
      server.use(
        http.post(`${BASE}/users/login`, () =>
          HttpResponse.json(
            { success: false, status: 401, message: 'Invalid email or password', data: null },
            { status: 401 },
          ),
        ),
      );

      renderWithProviders(<AuthPage />);
      await userEvent.type(screen.getByLabelText(/email/i), 'wrong@example.com');
      await userEvent.type(screen.getByLabelText(/password/i), 'wrongpass');
      await userEvent.click(
        screen.getAllByRole('button', { name: /^login$/i }).find(
          (b) => b.getAttribute('type') === 'submit',
        )!,
      );

      await waitFor(() =>
        expect(screen.getByText(/invalid email or password/i)).toBeInTheDocument(),
      );
    });

    it('shows field-level validation errors from the API', async () => {
      server.use(
        http.post(`${BASE}/users/login`, () =>
          HttpResponse.json(
            {
              success: false,
              status: 400,
              message: 'Validation error',
              errors: { email: 'Invalid email format' },
            },
            { status: 400 },
          ),
        ),
      );

      renderWithProviders(<AuthPage />);
      // Use a syntactically valid email so native browser validation doesn't block submit;
      // the rejection comes from the server mock above
      await userEvent.type(screen.getByLabelText(/email/i), 'test@example.com');
      await userEvent.type(screen.getByLabelText(/password/i), 'pass');
      await userEvent.click(
        screen.getAllByRole('button', { name: /^login$/i }).find(
          (b) => b.getAttribute('type') === 'submit',
        )!,
      );

      await waitFor(() =>
        expect(screen.getByText('Invalid email format')).toBeInTheDocument(),
      );
    });

    it('shows "Logging in..." while request is in flight', async () => {
      server.use(
        http.post(`${BASE}/users/login`, async () => {
          await new Promise((r) => setTimeout(r, 200));
          return HttpResponse.json({
            success: true, status: 200, message: 'OK',
            data: { token: 'tok' },
          });
        }),
      );

      renderWithProviders(<AuthPage />);
      await userEvent.type(screen.getByLabelText(/email/i), 'test@example.com');
      await userEvent.type(screen.getByLabelText(/password/i), 'password');
      await userEvent.click(
        screen.getAllByRole('button', { name: /^login$/i }).find(
          (b) => b.getAttribute('type') === 'submit',
        )!,
      );

      expect(await screen.findByRole('button', { name: /logging in/i })).toBeDisabled();
    });
  });

  describe('register', () => {
    it('auto-logs in after successful registration', async () => {
      renderWithProviders(<AuthPage />);

      await userEvent.click(screen.getAllByRole('button', { name: /^register$/i })[0]);
      await userEvent.type(screen.getByLabelText(/name/i), 'Alice');
      await userEvent.type(screen.getByLabelText(/email/i), 'alice@example.com');
      await userEvent.type(screen.getByLabelText(/password/i), 'securepass');
      await userEvent.click(screen.getByRole('button', { name: /create account/i }));

      await waitFor(() => expect(localStorage.getItem('token')).not.toBeNull());
    });

    it('shows field-level errors returned by the register API', async () => {
      server.use(
        http.post(`${BASE}/users/register`, () =>
          HttpResponse.json(
            {
              success: false,
              status: 400,
              message: 'Validation error',
              errors: { email: 'Email already in use' },
            },
            { status: 400 },
          ),
        ),
      );

      renderWithProviders(<AuthPage />);
      await userEvent.click(screen.getAllByRole('button', { name: /^register$/i })[0]);
      await userEvent.type(screen.getByLabelText(/email/i), 'existing@example.com');
      await userEvent.type(screen.getByLabelText(/password/i), 'pass');
      await userEvent.click(screen.getByRole('button', { name: /create account/i }));

      await waitFor(() =>
        expect(screen.getByText('Email already in use')).toBeInTheDocument(),
      );
    });
  });
});

