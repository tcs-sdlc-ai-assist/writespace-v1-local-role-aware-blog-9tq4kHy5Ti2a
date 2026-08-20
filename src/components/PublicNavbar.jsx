import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ADMIN_ROUTE,
  BLOGS_ROUTE,
  LANDING_ROUTE,
  LOGIN_ROUTE,
  REGISTER_ROUTE,
} from '../constants';
import { getSession, isAdmin } from '../utils/auth';
import { getAvatar } from './Avatar';

export function PublicNavbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const session = getSession();
  const dashboardRoute =
    session !== null && isAdmin(session)
      ? ADMIN_ROUTE
      : BLOGS_ROUTE;

  function closeMenu() {
    setIsMenuOpen(false);
  }

  function toggleMenu() {
    setIsMenuOpen((currentValue) => !currentValue);
  }

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 shadow-sm backdrop-blur">
      <nav
        aria-label="Public navigation"
        className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8"
      >
        <Link
          className="inline-flex items-center gap-3 rounded-lg text-xl font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
          onClick={closeMenu}
          to={LANDING_ROUTE}
        >
          <span
            aria-hidden="true"
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-lg font-black text-white shadow-sm"
          >
            W
          </span>
          <span>WriteSpace</span>
        </Link>

        <button
          aria-controls="public-navigation-menu"
          aria-expanded={isMenuOpen}
          aria-label={isMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-300 text-slate-700 transition hover:border-indigo-400 hover:bg-indigo-50 hover:text-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 md:hidden"
          onClick={toggleMenu}
          type="button"
        >
          <svg
            aria-hidden="true"
            className="h-6 w-6"
            fill="none"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            viewBox="0 0 24 24"
          >
            {isMenuOpen ? (
              <path d="M6 6l12 12M18 6L6 18" />
            ) : (
              <path d="M4 6h16M4 12h16M4 18h16" />
            )}
          </svg>
        </button>

        <div
          id="public-navigation-menu"
          className={`${
            isMenuOpen ? 'flex' : 'hidden'
          } w-full flex-col gap-3 border-t border-slate-200 pt-4 md:flex md:w-auto md:flex-row md:items-center md:border-0 md:pt-0`}
        >
          {session === null ? (
            <>
              <Link
                className="inline-flex min-h-10 items-center justify-center rounded-lg px-4 py-2 font-semibold text-slate-700 transition hover:bg-slate-100 hover:text-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
                onClick={closeMenu}
                to={LOGIN_ROUTE}
              >
                Login
              </Link>
              <Link
                className="inline-flex min-h-10 items-center justify-center rounded-lg bg-indigo-600 px-5 py-2 font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
                onClick={closeMenu}
                to={REGISTER_ROUTE}
              >
                Get Started
              </Link>
            </>
          ) : (
            <>
              <div className="flex items-center gap-3 rounded-lg bg-slate-50 px-3 py-2">
                {getAvatar(session.role)}
                <span className="min-w-0">
                  <span className="block truncate font-semibold text-slate-900">
                    {session.displayName}
                  </span>
                  <span className="block text-xs font-medium capitalize text-slate-500">
                    {session.role}
                  </span>
                </span>
              </div>
              <Link
                className="inline-flex min-h-10 items-center justify-center rounded-lg bg-indigo-600 px-5 py-2 font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
                onClick={closeMenu}
                to={dashboardRoute}
              >
                Dashboard
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}