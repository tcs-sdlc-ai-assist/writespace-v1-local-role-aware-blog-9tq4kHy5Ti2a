import PropTypes from 'prop-types';
import { Navigate, useLocation } from 'react-router-dom';
import { BLOGS_ROUTE, LOGIN_ROUTE } from '../constants';
import { getSession, isAdmin } from '../utils/auth';

/**
 * Guards authenticated and Admin-only routes in the client UI.
 *
 * This component controls navigation only and is not a security boundary.
 *
 * @param {object} props Component props.
 * @param {React.ReactNode} props.children Protected route content.
 * @param {boolean} [props.adminOnly=false] Whether Admin access is required.
 * @returns {JSX.Element} Protected content or a redirect.
 */
export function ProtectedRoute({ children, adminOnly = false }) {
  const location = useLocation();
  const session = getSession();

  if (session === null) {
    return (
      <Navigate
        replace
        state={{ from: location }}
        to={LOGIN_ROUTE}
      />
    );
  }

  if (adminOnly && !isAdmin(session)) {
    return <Navigate replace to={BLOGS_ROUTE} />;
  }

  return children;
}

ProtectedRoute.propTypes = {
  adminOnly: PropTypes.bool,
  children: PropTypes.node.isRequired,
};