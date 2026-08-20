import { useState } from 'react';
import {
  Link,
  Navigate,
  useNavigate,
} from 'react-router-dom';
import {
  ADMIN_ROUTE,
  BLOGS_ROUTE,
  DEMO_CREDENTIALS_NOTICE,
  INVALID_CREDENTIALS_MESSAGE,
  REGISTER_ROUTE,
  STORAGE_ERROR_MESSAGE,
} from '../constants';
import {
  authenticate,
  getSession,
  isAdmin,
  setSession,
} from '../utils/auth';

export default function LoginPage() {
  const navigate = useNavigate();
  const session = getSession();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  if (session !== null) {
    return (
      <Navigate
        replace
        to={isAdmin(session) ? ADMIN_ROUTE : BLOGS_ROUTE}
      />
    );
  }

  function handleUsernameChange(event) {
    setUsername(event.target.value);

    if (errorMessage) {
      setErrorMessage('');
    }
  }

  function handlePasswordChange(event) {
    setPassword(event.target.value);

    if (errorMessage) {
      setErrorMessage('');
    }
  }

  function handleSubmit(event) {
    event.preventDefault();

    const authenticatedSession = authenticate(username, password);

    if (authenticatedSession === null) {
      setErrorMessage(INVALID_CREDENTIALS_MESSAGE);
      return;
    }

    if (!setSession(authenticatedSession)) {
      setErrorMessage(STORAGE_ERROR_MESSAGE);
      return;
    }

    navigate(
      isAdmin(authenticatedSession) ? ADMIN_ROUTE : BLOGS_ROUTE,
      {
        replace: true,
      },
    );
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-indigo-700 via-violet-700 to-fuchsia-700 px-4 py-12 sm:px-6">
      <div
        aria-hidden="true"
        className="absolute -left-24 top-12 h-72 w-72 rounded-full bg-white/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="absolute -right-24 bottom-0 h-80 w-80 rounded-full bg-fuchsia-300/20 blur-3xl"
      />

      <section
        aria-labelledby="login-heading"
        className="relative w-full max-w-md rounded-3xl border border-white/30 bg-white p-6 shadow-2xl sm:p-8"
      >
        <div className="text-center">
          <span
            aria-hidden="true"
            className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 text-2xl font-black text-white shadow-sm"
          >
            W
          </span>

          <h1
            className="mt-5 text-3xl font-bold tracking-tight text-slate-900"
            id="login-heading"
          >
            Welcome back
          </h1>
          <p className="mt-2 leading-6 text-slate-600">
            Sign in to continue writing in this browser.
          </p>
        </div>

        <div className="mt-6 rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-3 text-sm text-indigo-900">
          <p className="font-semibold">Demo Admin login</p>
          <p className="mt-1">
            Username: <strong>admin</strong>
            <span aria-hidden="true"> · </span>
            Password: <strong>admin</strong>
          </p>
        </div>

        <form className="mt-6 space-y-5" onSubmit={handleSubmit}>
          <div>
            <label
              className="block text-sm font-semibold text-slate-800"
              htmlFor="username"
            >
              Username
            </label>
            <input
              autoComplete="username"
              className="mt-2 block min-h-12 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500"
              id="username"
              name="username"
              onChange={handleUsernameChange}
              required
              type="text"
              value={username}
            />
          </div>

          <div>
            <label
              className="block text-sm font-semibold text-slate-800"
              htmlFor="password"
            >
              Password
            </label>
            <input
              autoComplete="current-password"
              className="mt-2 block min-h-12 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500"
              id="password"
              name="password"
              onChange={handlePasswordChange}
              required
              type="password"
              value={password}
            />
          </div>

          {errorMessage ? (
            <p
              className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700"
              role="alert"
            >
              {errorMessage}
            </p>
          ) : null}

          <button
            className="inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-indigo-600 px-5 py-3 font-bold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
            type="submit"
          >
            Login
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          New to WriteSpace?{' '}
          <Link
            className="rounded font-semibold text-indigo-700 transition hover:text-indigo-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
            to={REGISTER_ROUTE}
          >
            Create an account
          </Link>
        </p>

        <p className="mt-5 border-t border-slate-200 pt-5 text-center text-xs leading-5 text-slate-500">
          {DEMO_CREDENTIALS_NOTICE}
        </p>
      </section>
    </main>
  );
}