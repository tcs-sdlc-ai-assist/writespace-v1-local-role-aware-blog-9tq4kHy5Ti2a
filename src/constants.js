export const STORAGE_KEYS = Object.freeze({
  posts: 'writespace_posts',
  users: 'writespace_users',
  session: 'writespace_session',
  seed: 'writespace_seed_version',
});

export const POSTS_STORAGE_KEY = STORAGE_KEYS.posts;
export const USERS_STORAGE_KEY = STORAGE_KEYS.users;
export const SESSION_STORAGE_KEY = STORAGE_KEYS.session;
export const SEED_STORAGE_KEY = STORAGE_KEYS.seed;
export const SEED_VERSION = '1';

export const ROLES = Object.freeze({
  admin: 'admin',
  user: 'user',
});

export const ADMIN_ROLE = ROLES.admin;
export const USER_ROLE = ROLES.user;

export const DEFAULT_ADMIN = Object.freeze({
  id: 'admin',
  userId: 'admin',
  username: 'admin',
  password: 'admin',
  displayName: 'Demo Admin',
  role: ADMIN_ROLE,
});

export const DEFAULT_ADMIN_SESSION = Object.freeze({
  userId: DEFAULT_ADMIN.userId,
  username: DEFAULT_ADMIN.username,
  displayName: DEFAULT_ADMIN.displayName,
  role: DEFAULT_ADMIN.role,
});

const configuredReferenceDate = import.meta.env.VITE_REFERENCE_DATE;
const isValidReferenceDate =
  typeof configuredReferenceDate === 'string' &&
  /^\d{4}-\d{2}-\d{2}$/.test(configuredReferenceDate) &&
  !Number.isNaN(Date.parse(`${configuredReferenceDate}T00:00:00.000Z`));

export const REFERENCE_DATE = isValidReferenceDate
  ? configuredReferenceDate
  : '2026-08-20';

export const REFERENCE_TIMESTAMP = `${REFERENCE_DATE}T12:00:00.000Z`;

export const ROUTES = Object.freeze({
  landing: '/',
  login: '/login',
  register: '/register',
  blogs: '/blogs',
  blog: '/blog/:id',
  write: '/write',
  edit: '/edit/:id',
  admin: '/admin',
  users: '/users',
});

export const LANDING_ROUTE = ROUTES.landing;
export const LOGIN_ROUTE = ROUTES.login;
export const REGISTER_ROUTE = ROUTES.register;
export const BLOGS_ROUTE = ROUTES.blogs;
export const BLOG_ROUTE = ROUTES.blog;
export const WRITE_ROUTE = ROUTES.write;
export const EDIT_ROUTE = ROUTES.edit;
export const ADMIN_ROUTE = ROUTES.admin;
export const USERS_ROUTE = ROUTES.users;

/**
 * Builds the route for reading a post.
 *
 * @param {string} id Post identifier.
 * @returns {string} Encoded post route.
 */
export function getBlogRoute(id) {
  return `/blog/${encodeURIComponent(id)}`;
}

/**
 * Builds the route for editing a post.
 *
 * @param {string} id Post identifier.
 * @returns {string} Encoded edit route.
 */
export function getEditRoute(id) {
  return `/edit/${encodeURIComponent(id)}`;
}

export const POST_ACCENT_CLASSES = Object.freeze([
  'border-indigo-500',
  'border-fuchsia-500',
  'border-amber-500',
  'border-emerald-500',
]);

export const MAX_USERS = 10;
export const MAX_POSTS = 100;

export const CAPACITY = Object.freeze({
  users: MAX_USERS,
  posts: MAX_POSTS,
});

export const CAPACITY_GUIDANCE = Object.freeze({
  users: `This local demo supports up to ${MAX_USERS} accounts.`,
  posts: `This local demo supports up to ${MAX_POSTS} posts.`,
});

export const UI_MESSAGES = Object.freeze({
  invalidCredentials: 'Invalid username or password.',
  storageFailure:
    'Unable to save locally. Check browser storage availability.',
  postNotFound: 'Post not found',
  defaultAdminDeleteDisabled: 'Default admin cannot be deleted.',
  selfDeleteDisabled: 'You cannot delete your currently signed-in account.',
  deletePostConfirmation: 'Delete this post?',
  deleteUserConfirmation: 'Delete this user?',
  userCapacityReached: `This local demo supports up to ${MAX_USERS} accounts.`,
  postCapacityReached: `This local demo supports up to ${MAX_POSTS} posts.`,
  demoCredentialsNotice:
    'Demo only: credentials are stored as plain text in this browser. Do not use real credentials.',
});

export const INVALID_CREDENTIALS_MESSAGE =
  UI_MESSAGES.invalidCredentials;
export const STORAGE_ERROR_MESSAGE = UI_MESSAGES.storageFailure;
export const POST_NOT_FOUND_MESSAGE = UI_MESSAGES.postNotFound;
export const DEFAULT_ADMIN_DELETE_TOOLTIP =
  UI_MESSAGES.defaultAdminDeleteDisabled;
export const DEMO_CREDENTIALS_NOTICE =
  UI_MESSAGES.demoCredentialsNotice;