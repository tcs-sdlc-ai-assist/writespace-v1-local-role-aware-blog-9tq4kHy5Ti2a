import { useState } from 'react';
import {
  Link,
  NavLink,
  useNavigate,
} from 'react-router-dom';
import {
  ADMIN_ROUTE,
  BLOGS_ROUTE,
  LANDING_ROUTE,
  USERS_ROUTE,
  WRITE_ROUTE,
} from '../constants';
import { clearSession, getSession, isAdmin } from '../utils/auth';
import { getAvatar } from './Avatar';

const commonLinks = [
  {
    label: 'Blogs',
    to: BLOGS_ROUTE,
  },
  {
    label: 'Write',
    to: WRITE_ROUTE,
  },
];

const adminLinks = [
  {
    label: 'Dashboard',
    to: ADMIN_ROUTE,
  },
  ...commonLinks,
  {
    label: 'Users',
    to: USERS_ROUTE,
  },
];

function getNavigationLinkClass({ isActive }) {
  return `inline-flex min-h-10 items-center justify-center rounded-full px-4 py-2 text-sm font-semibold transition focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 ${
    isActive
      ? 'bg-indigo-600 text-white shadow-sm'
      : 'text-slate-700 hover:bg-indigo-50 hover:text-indigo-700'
  }`;
}

export function Navbar() {
  const navigate = useNavigate();
  const session = getSession();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isAccountMenuOpen, setIsAccountMenuOpen] = useState(false);

  if (session === null) {
    return null;
  }

  const navigationLinks = isAdmin(session)
    ? adminLinks
    : commonLinks;

  function closeMenus() {
    setIsMobileMenuOpen(false);
    setIsAccountMenuOpen(false);
  }

  function toggleMobileMenu() {
    setIsMobileMenuOpen((currentValue) => !currentValue);
    setIsAccountMenuOpen(false);
  }

  function toggleAccountMenu() {
    setIsAccountMenuOpen((currentValue) => !currentValue);
  }

  function handleAccountMenuKeyDown(event) {
    if (event.key === 'Escape') {
      setIsAccountMenuOpen(false);
    }
  }

  function handleLogout() {
    clearSession();
    closeMenus();
    navigate(LANDING_ROUTE, {
      replace: true,
    });
  }

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 shadow-sm backdrop-blur">
      <nav
        aria-label="Authenticated navigation"
        className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8"
      >
        <Link
          className="inline-flex items-center gap-3 rounded-lg text-xl font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
          onClick={closeMenus}
          to={BLOGS_ROUTE}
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
          aria-controls="authenticated-navigation-menu"
          aria-expanded={isMobileMenuOpen}
          aria-label={
            isMobileMenuOpen
              ? 'Close navigation menu'
              : 'Open navigation menu'
          }
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-300 text-slate-700 transition hover:border-indigo-400 hover:bg-indigo-50 hover:text-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 md:hidden"
          onClick={toggleMobileMenu}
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
            {isMobileMenuOpen ? (
              <path d="M6 6l12 12M18 6L6 18" />
            ) : (
              <path d="M4 6h16M4 12h16M4 18h16" />
            )}
          </svg>
        </button>

        <div
          id="authenticated-navigation-menu"
          className={`${
            isMobileMenuOpen ? 'flex' : 'hidden'
          } w-full flex-col gap-3 border-t border-slate-200 pt-4 md:flex md:w-auto md:flex-row md:items-center md:border-0 md:pt-0`}
        >
          <div className="flex flex-col gap-2 md:flex-row md:items-center">
            {navigationLinks.map((link) => (
              <NavLink
                className={getNavigationLinkClass}
                end
                key={link.to}
                onClick={closeMenus}
                to={link.to}
              >
                {link.label}
              </NavLink>
            ))}
          </div>

          <div
            className="relative border-t border-slate-200 pt-3 md:ml-2 md:border-l md:border-t-0 md:pl-4 md:pt-0"
            onKeyDown={handleAccountMenuKeyDown}
          >
            <button
              aria-controls="account-menu"
              aria-expanded={isAccountMenuOpen}
              aria-haspopup="menu"
              aria-label={
                isAccountMenuOpen
                  ? 'Close account menu'
                  : 'Open account menu'
              }
              className="flex w-full items-center gap-3 rounded-xl bg-slate-50 px-3 py-2 text-left transition hover:bg-indigo-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 md:w-auto"
              onClick={toggleAccountMenu}
              type="button"
            >
              {getAvatar(session.role)}
              <span className="min-w-0 flex-1">
                <span className="block max-w-48 truncate font-semibold text-slate-900">
                  {session.displayName}
                </span>
                <span className="block text-xs font-medium capitalize text-slate-500">
                  {session.role}
                </span>
              </span>
              <svg
                aria-hidden="true"
                className={`h-4 w-4 shrink-0 text-slate-500 transition ${
                  isAccountMenuOpen ? 'rotate-180' : ''
                }`}
                fill="none"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                viewBox="0 0 24 24"
              >
                <path d="M6 9l6 6 6-6" />
              </svg>
            </button>

            {isAccountMenuOpen ? (
              <div
                aria-label="Account menu"
                className="mt-2 w-full rounded-xl border border-slate-200 bg-white p-2 shadow-lg md:absolute md:right-0 md:w-56"
                id="account-menu"
                role="menu"
              >
                <button
                  className="flex min-h-10 w-full items-center rounded-lg px-3 py-2 text-left font-semibold text-rose-700 transition hover:bg-rose-50 focus:outline-none focus:ring-2 focus:ring-rose-500 focus:ring-offset-2"
                  onClick={handleLogout}
                  role="menuitem"
                  type="button"
                >
                  Logout
                </button>
              </div>
            ) : null}
          </div>
        </div>
      </nav>
    </header>
  );
}