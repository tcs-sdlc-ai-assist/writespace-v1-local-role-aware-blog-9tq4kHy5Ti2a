import PropTypes from 'prop-types';
import {
  ADMIN_ROLE,
  DEFAULT_ADMIN,
  DEFAULT_ADMIN_DELETE_TOOLTIP,
  UI_MESSAGES,
  USER_ROLE,
} from '../constants';
import { getSession } from '../utils/auth';
import { formatDate } from '../utils/format';
import { getAvatar } from './Avatar';

export function UserRow({ user, canDelete, onDelete }) {
  const session = getSession();
  const isPermanentAdmin = user.id === DEFAULT_ADMIN.id;
  const isCurrentAccount =
    session !== null && session.userId === user.id;
  const deletionDisabled =
    !canDelete || isPermanentAdmin || isCurrentAccount;
  const disabledReason = isPermanentAdmin
    ? DEFAULT_ADMIN_DELETE_TOOLTIP
    : isCurrentAccount
      ? UI_MESSAGES.selfDeleteDisabled
      : '';
  const formattedDate = formatDate(user.createdAt);
  const roleLabel = user.role === ADMIN_ROLE ? 'Admin' : 'User';
  const roleClass =
    user.role === ADMIN_ROLE
      ? 'bg-violet-100 text-violet-800'
      : 'bg-indigo-100 text-indigo-800';
  const reasonId = `delete-reason-${user.id}`;

  function handleDelete() {
    if (!deletionDisabled) {
      onDelete(user.id);
    }
  }

  return (
    <article
      aria-label={`Account: ${user.displayName}`}
      className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-5"
    >
      <div className="flex min-w-0 items-center gap-4">
        {getAvatar(user.role)}

        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="truncate font-semibold text-slate-900">
              {user.displayName}
            </h2>
            <span
              className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${roleClass}`}
            >
              {roleLabel}
            </span>
          </div>

          <p className="mt-1 truncate text-sm text-slate-600">
            @{user.username}
          </p>

          {formattedDate ? (
            <p className="mt-1 text-sm text-slate-500">
              Created{' '}
              <time dateTime={user.createdAt}>{formattedDate}</time>
            </p>
          ) : null}
        </div>
      </div>

      <div className="shrink-0">
        <button
          aria-describedby={disabledReason ? reasonId : undefined}
          aria-label={`Delete ${user.displayName}`}
          className="inline-flex min-h-10 w-full items-center justify-center rounded-lg border border-rose-200 px-4 py-2 font-semibold text-rose-700 transition hover:border-rose-300 hover:bg-rose-50 focus:outline-none focus:ring-2 focus:ring-rose-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:border-slate-200 disabled:bg-slate-100 disabled:text-slate-400 sm:w-auto"
          disabled={deletionDisabled}
          onClick={handleDelete}
          title={disabledReason || undefined}
          type="button"
        >
          Delete
        </button>

        {disabledReason ? (
          <span className="sr-only" id={reasonId}>
            {disabledReason}
          </span>
        ) : null}
      </div>
    </article>
  );
}

UserRow.propTypes = {
  canDelete: PropTypes.bool.isRequired,
  onDelete: PropTypes.func.isRequired,
  user: PropTypes.shape({
    createdAt: PropTypes.string.isRequired,
    displayName: PropTypes.string.isRequired,
    id: PropTypes.string.isRequired,
    role: PropTypes.oneOf([ADMIN_ROLE, USER_ROLE]).isRequired,
    username: PropTypes.string.isRequired,
  }).isRequired,
};