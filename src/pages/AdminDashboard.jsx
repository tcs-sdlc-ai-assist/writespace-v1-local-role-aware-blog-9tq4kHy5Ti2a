import { useEffect, useState } from 'react';
import {
  Link,
  useNavigate,
} from 'react-router-dom';
import { getAvatar } from '../components/Avatar';
import { StatCard } from '../components/StatCard';
import {
  ADMIN_ROLE,
  BLOGS_ROUTE,
  DEFAULT_ADMIN,
  STORAGE_ERROR_MESSAGE,
  UI_MESSAGES,
  USERS_ROUTE,
  WRITE_ROUTE,
  getBlogRoute,
  getEditRoute,
} from '../constants';
import { getSession, isAdmin } from '../utils/auth';
import { formatDate, getExcerpt } from '../utils/format';
import {
  getPosts,
  getUsers,
  savePosts,
} from '../utils/storage';

function getNewestPosts(posts) {
  if (!Array.isArray(posts)) {
    return [];
  }

  return [...posts].sort(
    (firstPost, secondPost) =>
      Date.parse(secondPost.createdAt) -
      Date.parse(firstPost.createdAt),
  );
}

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [posts, setPosts] = useState([]);
  const [users, setUsers] = useState([]);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    setPosts(getNewestPosts(getPosts()));
    setUsers(getUsers());
  }, []);

  function handleDelete(postId) {
    const session = getSession();

    if (!isAdmin(session)) {
      navigate(BLOGS_ROUTE, {
        replace: true,
      });
      return;
    }

    if (!window.confirm(UI_MESSAGES.deletePostConfirmation)) {
      return;
    }

    const storedPosts = getPosts();
    const selectedPost = storedPosts.find(
      (post) => post.id === postId,
    );

    if (selectedPost === undefined) {
      setPosts(getNewestPosts(storedPosts));
      setErrorMessage('');
      return;
    }

    const remainingPosts = storedPosts.filter(
      (post) => post.id !== postId,
    );

    if (!savePosts(remainingPosts)) {
      setErrorMessage(STORAGE_ERROR_MESSAGE);
      return;
    }

    setPosts(getNewestPosts(remainingPosts));
    setErrorMessage('');
  }

  const totalUsers = users.length + 1;
  const totalAdmins =
    users.filter((user) => user.role === ADMIN_ROLE).length + 1;
  const usersPostCount = posts.filter(
    (post) =>
      post.authorRole !== ADMIN_ROLE &&
      post.authorId !== DEFAULT_ADMIN.id,
  ).length;
  const recentPosts = posts.slice(0, 5);

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-violet-700 to-indigo-700 px-6 py-8 text-white shadow-lg sm:px-8 sm:py-10">
          <div
            aria-hidden="true"
            className="absolute -right-12 -top-16 h-56 w-56 rounded-full bg-white/10 blur-2xl"
          />
          <div
            aria-hidden="true"
            className="absolute -bottom-20 left-1/3 h-48 w-48 rounded-full bg-fuchsia-300/20 blur-3xl"
          />

          <div className="relative max-w-3xl">
            <p className="text-sm font-bold uppercase tracking-wider text-violet-100">
              Site overview
            </p>
            <h1 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">
              Admin Dashboard
            </h1>
            <p className="mt-3 max-w-2xl leading-7 text-indigo-100">
              Review local activity, manage recent stories, and keep
              account access organized from one place.
            </p>
          </div>
        </section>

        <aside
          aria-label="Local persistence notice"
          className="mt-6 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm leading-6 text-amber-900"
        >
          <span aria-hidden="true" className="text-lg">
            💾
          </span>
          <p>
            Dashboard data is stored locally in this browser and is not
            synced across devices.
          </p>
        </aside>

        <section
          aria-label="Dashboard statistics"
          className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
        >
          <StatCard
            colorClass="bg-indigo-600"
            icon="📝"
            label="Total Posts"
            value={posts.length}
          />
          <StatCard
            colorClass="bg-emerald-600"
            icon="👥"
            label="Total Users"
            value={totalUsers}
          />
          <StatCard
            colorClass="bg-violet-600"
            icon="🛡️"
            label="Total Admins"
            value={totalAdmins}
          />
          <StatCard
            colorClass="bg-fuchsia-600"
            icon="✍️"
            label="Users' Posts"
            value={usersPostCount}
          />
        </section>

        <section
          aria-labelledby="quick-actions-heading"
          className="mt-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
        >
          <h2
            className="text-xl font-bold text-slate-900"
            id="quick-actions-heading"
          >
            Quick actions
          </h2>

          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            <Link
              className="inline-flex min-h-12 items-center justify-center rounded-xl bg-indigo-600 px-5 py-3 font-bold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
              to={WRITE_ROUTE}
            >
              Write a post
            </Link>
            <Link
              className="inline-flex min-h-12 items-center justify-center rounded-xl border border-violet-200 bg-violet-50 px-5 py-3 font-bold text-violet-800 transition hover:-translate-y-0.5 hover:border-violet-300 hover:bg-violet-100 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:ring-offset-2"
              to={USERS_ROUTE}
            >
              Manage users
            </Link>
            <Link
              className="inline-flex min-h-12 items-center justify-center rounded-xl border border-slate-300 bg-white px-5 py-3 font-bold text-slate-700 transition hover:-translate-y-0.5 hover:border-indigo-300 hover:text-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
              to={BLOGS_ROUTE}
            >
              View all posts
            </Link>
          </div>
        </section>

        <section
          aria-labelledby="recent-posts-heading"
          className="mt-8"
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-sm font-bold uppercase tracking-wider text-indigo-700">
                Content management
              </p>
              <h2
                className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl"
                id="recent-posts-heading"
              >
                Recent posts
              </h2>
              <p className="mt-2 text-slate-600">
                Review and manage the five newest stories in this
                browser.
              </p>
            </div>

            <Link
              className="inline-flex min-h-10 shrink-0 items-center rounded-lg font-semibold text-indigo-700 transition hover:text-indigo-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
              to={BLOGS_ROUTE}
            >
              View all posts
              <span aria-hidden="true" className="ml-2">
                →
              </span>
            </Link>
          </div>

          {errorMessage ? (
            <p
              className="mt-6 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700"
              role="alert"
            >
              {errorMessage}
            </p>
          ) : null}

          {recentPosts.length > 0 ? (
            <div className="mt-6 space-y-4">
              {recentPosts.map((post) => {
                const formattedDate = formatDate(post.createdAt);
                const excerpt = getExcerpt(post.content, 160);

                return (
                  <article
                    className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
                    key={post.id}
                  >
                    <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-3">
                          {getAvatar(post.authorRole)}
                          <div className="min-w-0">
                            <p className="truncate font-semibold text-slate-900">
                              {post.authorName}
                            </p>
                            {formattedDate ? (
                              <time
                                className="block text-sm text-slate-500"
                                dateTime={post.createdAt}
                              >
                                {formattedDate}
                              </time>
                            ) : null}
                          </div>
                        </div>

                        <h3 className="mt-5 text-xl font-bold text-slate-900">
                          <Link
                            className="rounded-md transition hover:text-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
                            to={getBlogRoute(post.id)}
                          >
                            {post.title}
                          </Link>
                        </h3>
                        <p className="mt-2 leading-7 text-slate-600">
                          {excerpt}
                        </p>
                      </div>

                      <div className="flex shrink-0 gap-2 sm:flex-col">
                        <Link
                          aria-label={`Edit ${post.title}`}
                          className="inline-flex min-h-10 flex-1 items-center justify-center rounded-lg border border-slate-300 px-4 py-2 font-semibold text-slate-700 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 sm:flex-none"
                          to={getEditRoute(post.id)}
                        >
                          Edit
                        </Link>
                        <button
                          aria-label={`Delete ${post.title}`}
                          className="inline-flex min-h-10 flex-1 items-center justify-center rounded-lg border border-rose-200 px-4 py-2 font-semibold text-rose-700 transition hover:border-rose-300 hover:bg-rose-50 focus:outline-none focus:ring-2 focus:ring-rose-500 focus:ring-offset-2 sm:flex-none"
                          onClick={() => handleDelete(post.id)}
                          type="button"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center shadow-sm">
              <span aria-hidden="true" className="text-4xl">
                📝
              </span>
              <h3 className="mt-4 text-xl font-bold text-slate-900">
                No posts yet.
              </h3>
              <p className="mt-2 text-slate-600">
                Create the first local story to see it here.
              </p>
              <Link
                className="mt-6 inline-flex min-h-12 items-center justify-center rounded-xl bg-indigo-600 px-6 py-3 font-bold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
                to={WRITE_ROUTE}
              >
                Write a post
              </Link>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}