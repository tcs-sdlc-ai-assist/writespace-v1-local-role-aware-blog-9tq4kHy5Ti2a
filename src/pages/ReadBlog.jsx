import { useEffect, useState } from 'react';
import {
  Link,
  useNavigate,
  useParams,
} from 'react-router-dom';
import { getAvatar } from '../components/Avatar';
import {
  BLOGS_ROUTE,
  POST_NOT_FOUND_MESSAGE,
  STORAGE_ERROR_MESSAGE,
  UI_MESSAGES,
  getEditRoute,
} from '../constants';
import { canManagePost, getSession } from '../utils/auth';
import { formatDate } from '../utils/format';
import { getPosts, savePosts } from '../utils/storage';

export default function ReadBlog() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [post, setPost] = useState(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    const selectedPost = getPosts().find(
      (candidate) => candidate.id === id,
    );

    setPost(selectedPost ?? null);
    setErrorMessage('');
    setIsLoaded(true);
  }, [id]);

  function handleDelete() {
    const session = getSession();

    if (post === null || !canManagePost(session, post)) {
      navigate(BLOGS_ROUTE, {
        replace: true,
      });
      return;
    }

    if (!window.confirm(UI_MESSAGES.deletePostConfirmation)) {
      return;
    }

    const posts = getPosts();
    const storedPost = posts.find(
      (candidate) => candidate.id === post.id,
    );

    if (storedPost === undefined) {
      setPost(null);
      setErrorMessage('');
      return;
    }

    if (!canManagePost(session, storedPost)) {
      navigate(BLOGS_ROUTE, {
        replace: true,
      });
      return;
    }

    const remainingPosts = posts.filter(
      (candidate) => candidate.id !== storedPost.id,
    );

    if (!savePosts(remainingPosts)) {
      setErrorMessage(STORAGE_ERROR_MESSAGE);
      return;
    }

    navigate(BLOGS_ROUTE, {
      replace: true,
    });
  }

  if (!isLoaded) {
    return (
      <main className="min-h-screen bg-slate-50">
        <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
          <p
            className="text-center font-semibold text-slate-600"
            role="status"
          >
            Loading post…
          </p>
        </div>
      </main>
    );
  }

  if (post === null) {
    return (
      <main className="min-h-screen bg-slate-50">
        <section className="mx-auto max-w-2xl px-4 py-16 text-center sm:px-6 sm:py-24 lg:px-8">
          <span aria-hidden="true" className="text-5xl">
            📭
          </span>
          <h1 className="mt-5 text-3xl font-bold tracking-tight text-slate-900">
            {POST_NOT_FOUND_MESSAGE}
          </h1>
          <p className="mt-3 leading-7 text-slate-600">
            This post may have been deleted or is not available in this
            browser.
          </p>
          <Link
            className="mt-8 inline-flex min-h-12 items-center justify-center rounded-xl bg-indigo-600 px-6 py-3 font-bold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
            to={BLOGS_ROUTE}
          >
            Back to blogs
          </Link>
        </section>
      </main>
    );
  }

  const session = getSession();
  const mayManagePost = canManagePost(session, post);
  const formattedDate = formatDate(post.createdAt);

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
        <Link
          className="inline-flex min-h-10 items-center rounded-lg font-semibold text-indigo-700 transition hover:text-indigo-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
          to={BLOGS_ROUTE}
        >
          <span aria-hidden="true" className="mr-2">
            ←
          </span>
          Back to blogs
        </Link>

        <article className="mt-6 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
          <header className="border-b border-slate-200 px-5 py-8 sm:px-8 sm:py-10">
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

            <h1 className="mt-7 text-3xl font-black tracking-tight text-slate-900 sm:text-4xl">
              {post.title}
            </h1>
          </header>

          <div className="px-5 py-8 sm:px-8 sm:py-10">
            {errorMessage ? (
              <p
                className="mb-6 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700"
                role="alert"
              >
                {errorMessage}
              </p>
            ) : null}

            <p className="whitespace-pre-wrap break-words leading-8 text-slate-700">
              {post.content}
            </p>
          </div>

          {mayManagePost ? (
            <footer className="flex flex-col gap-3 border-t border-slate-200 bg-slate-50 px-5 py-5 sm:flex-row sm:justify-end sm:px-8">
              <Link
                aria-label={`Edit ${post.title}`}
                className="inline-flex min-h-11 items-center justify-center rounded-xl border border-slate-300 bg-white px-5 py-2.5 font-semibold text-slate-700 shadow-sm transition hover:border-indigo-300 hover:text-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
                to={getEditRoute(post.id)}
              >
                Edit
              </Link>
              <button
                aria-label={`Delete ${post.title}`}
                className="inline-flex min-h-11 items-center justify-center rounded-xl bg-rose-600 px-5 py-2.5 font-semibold text-white shadow-sm transition hover:bg-rose-700 focus:outline-none focus:ring-2 focus:ring-rose-500 focus:ring-offset-2"
                onClick={handleDelete}
                type="button"
              >
                Delete
              </button>
            </footer>
          ) : null}
        </article>
      </div>
    </main>
  );
}