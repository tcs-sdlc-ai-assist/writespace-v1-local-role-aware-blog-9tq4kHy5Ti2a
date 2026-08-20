import { ADMIN_ROLE } from '../constants';

/**
 * Returns an accessible static avatar for a role.
 *
 * @param {string} role Account role.
 * @returns {JSX.Element} Role-distinct avatar element.
 */
export function getAvatar(role) {
  const isAdminRole = role === ADMIN_ROLE;
  const label = isAdminRole ? 'Admin avatar' : 'User avatar';
  const icon = isAdminRole ? '👑' : '📖';
  const colorClass = isAdminRole
    ? 'bg-violet-600'
    : 'bg-indigo-600';

  return (
    <span
      aria-label={label}
      className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${colorClass} text-lg shadow-sm`}
      role="img"
    >
      <span aria-hidden="true">{icon}</span>
    </span>
  );
}