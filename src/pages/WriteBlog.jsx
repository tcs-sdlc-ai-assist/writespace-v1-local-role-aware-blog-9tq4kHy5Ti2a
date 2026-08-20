import { useEffect, useState } from 'react';
import {
  Link,
  useNavigate,
  useParams,
} from 'react-router-dom';
import {
  BLOGS_ROUTE,
  MAX_POSTS,
  STORAGE_ERROR_MESSAGE,
  UI_MESSAGES,
  getBlogRoute,
} from '../constants';
import { canManagePost, getSession } from '../utils/auth';
import { getPosts, savePosts } from '../utils/storage';

const TITLE_REQUIRED_MESSAGE = 'Title is required.';
const CONTENT_REQUIRED_MESSAGE = 'Content is required.';

export default function WriteBlog() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditMode = typeof id === 'string';
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [titleError, setTitleError] = useState('');
  const [contentError, setContentError] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const session = getSession();

    setTitleError('');
    setContentError('');
    setErrorMessage('');

    if (session === null) {
      navigate(BLOGS_ROUTE, {
        replace: true,
      });
      return;
    }

    if (!isEditMode) {
      setTitle('');
      setContent('');
      setIsLoaded(true);
      return;
    }

    const post = getPosts().find(
      (candidate) => candidate.id === id,
    );

    if (post === undefined || !canManagePost(session, post)) {
      navigate(BLOGS_ROUTE, {
        replace: true,
      });
      return;
    }

    setTitle(post.title);
    setContent(post.content);
    setIsLoaded(true);
  }, [id, isEditMode, navigate]);

  function handleTitleChange(event) {
    setTitle(event.target.value);

    if (titleError) {
      setTitleError('');
    }

    if (errorMessage) {
      setErrorMessage('');
    }
  }

  function handleContentChange(event) {
    setContent(event.target.value);

    if (contentError) {
      setContentError('');
    }

    if (errorMessage) {
      setErrorMessage('');
    }
  }

  function handleSubmit(event) {
    event.preventDefault();

    const normalizedTitle = title.trim();
    const nextTitleError =
      normalizedTitle.length === 0 ? TITLE_REQUIRED_MESSAGE : '';
    const nextContentError =
      content.trim().length === 0 ? CONTENT_REQUIRED_MESSAGE : '';

    setTitleError(nextTitleError);
    setContentError(nextContentError);
    setErrorMessage('');

    if (nextTitleError || nextContentError) {
      return;
    }

    const session = getSession();

    if (session === null) {
      navigate(BLOGS_ROUTE, {
        replace: true,
      });
      return;
    }

    const posts = getPosts();

    if (isEditMode) {
      const storedPost = posts.find(
        (candidate) => candidate.id === id,
      );

      if (
        storedPost === undefined ||
        !canManagePost(session, storedPost)
      ) {
        navigate(BLOGS_ROUTE, {
          replace: true,
        });
        return;
      }

      const updatedPost = {
        ...storedPost,
        title: normalizedTitle,
        content,
      };
      const updatedPosts = posts.map((post) =>
        post.id === storedPost.id ? updatedPost : post,
      );

      if (!savePosts(updatedPosts)) {
        setErrorMessage(STORAGE_ERROR_MESSAGE);
        return;
      }

      navigate(getBlogRoute(updatedPost.id), {
        replace: true,
      });
      return;
    }

    if (posts.length >= MAX_POSTS) {
      setErrorMessage(UI_MESSAGES.postCapacityReached);
      return;
    }

    let newPost;

    try {
      newPost = {
        id: globalThis.crypto.randomUUID(),
        title: normalizedTitle,
        content,
        createdAt: new Date().toISOString(),
        authorId: session.userId,
        authorName: session.displayName,
        authorRole: session.role,
      };
    } catch {
      setErrorMessage(STORAGE_ERROR_MESSAGE);
      return;
    }

    if (!savePosts([...posts, newPost])) {
      setErrorMessage(STORAGE_ERROR_MESSAGE);
      return;
    }

    navigate(getBlogRoute(newPost.id), {
      replace: true,
    });
  }

  if (!isLoaded) {
    return (
      <main className="min-h-screen bg-slate-50">
        <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
          <p
            className="text-center font-semibold text-slate-600"
            role="status"
          >
            {isEditMode ? 'Loading post…' : 'Loading editor…'}
          </p>
        </div>
      </main>
    );
  }

  const cancelRoute = isEditMode
    ? getBlogRoute(id)
    : BLOGS_ROUTE;

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
        <div>
          <p className="text-sm font-bold uppercase tracking-wider text-indigo-700">
            {isEditMode ? 'Revise your story' : 'Create something new'}
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            {isEditMode ? 'Edit post' : 'Write a post'}
          </h1>
          <p className="mt-3 leading-7 text-slate-600">
            {isEditMode
              ? 'Update your post and save it back to this browser.'
              : 'Share an idea with the local WriteSpace collection.'}
          </p>
        </div>

        <section
          aria-labelledby="post-editor-heading"
          className="mt-8 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8"
        >
          <h2 className="sr-only" id="post-editor-heading">
            Post editor
          </h2>

          <form className="space-y-6" onSubmit={handleSubmit}>
            <div>
              <label
                className="block text-sm font-semibold text-slate-800"
                htmlFor="post-title"
              >
                Title
              </label>
              <input
                aria-describedby={
                  titleError ? 'post-title-error' : undefined
                }
                aria-invalid={titleError ? 'true' : undefined}
                className="mt-2 block min-h-12 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500"
                id="post-title"
                name="title"
                onChange={handleTitleChange}
                placeholder="Give your story a title"
                required
                type="text"
                value={title}
              />
              {titleError ? (
                <p
                  className="mt-2 text-sm font-semibold text-rose-700"
                  id="post-title-error"
                >
                  {titleError}
                </p>
              ) : null}
            </div>

            <div>
              <div className="flex items-end justify-between gap-4">
                <label
                  className="block text-sm font-semibold text-slate-800"
                  htmlFor="post-content"
                >
                  Content
                </label>
                <p
                  aria-live="polite"
                  className="text-sm text-slate-500"
                  id="post-content-count"
                >
                  {content.length}{' '}
                  {content.length === 1 ? 'character' : 'characters'}
                </p>
              </div>
              <textarea
                aria-describedby={`post-content-count${
                  contentError ? ' post-content-error' : ''
                }`}
                aria-invalid={contentError ? 'true' : undefined}
                className="mt-2 block min-h-72 w-full resize-y rounded-xl border border-slate-300 bg-white px-4 py-3 leading-7 text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500"
                id="post-content"
                name="content"
                onChange={handleContentChange}
                placeholder="Start writing your story…"
                required
                value={content}
              />
              {contentError ? (
                <p
                  className="mt-2 text-sm font-semibold text-rose-700"
                  id="post-content-error"
                >
                  {contentError}
                </p>
              ) : null}
            </div>

            {errorMessage ? (
              <p
                className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700"
                role="alert"
              >
                {errorMessage}
              </p>
            ) : null}

            <div className="flex flex-col-reverse gap-3 border-t border-slate-200 pt-6 sm:flex-row sm:justify-end">
              <Link
                className="inline-flex min-h-12 items-center justify-center rounded-xl px-6 py-3 font-bold text-slate-700 transition hover:bg-slate-100 hover:text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
                to={cancelRoute}
              >
                Cancel
              </Link>
              <button
                className="inline-flex min-h-12 items-center justify-center rounded-xl bg-indigo-600 px-6 py-3 font-bold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
                type="submit"
              >
                {isEditMode ? 'Save changes' : 'Publish post'}
              </button>
            </div>
          </form>
        </section>
      </div>
    </main>
  );
}