import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';
import {
  POST_ACCENT_CLASSES,
  getBlogRoute,
  getEditRoute,
} from '../constants';
import { canManagePost, getSession } from '../utils/auth';
import { formatDate, getExcerpt } from '../utils/format';
import { getAvatar } from './Avatar';

export function BlogCard({
  post,
  index = 0,
  canEdit,
  onEdit,
}) {
  const safeIndex = Number.isFinite(index) ? Math.abs(Math.trunc(index)) : 0;
  const accentClass =
    POST_ACCENT_CLASSES[safeIndex % POST_ACCENT_CLASSES.length];
  const formattedDate = formatDate(post.createdAt);
  const excerpt = getExcerpt(post.content, 120);
  const mayEdit =
    typeof canEdit === 'boolean'
      ? canEdit
      : canManagePost(getSession(), post);

  function handleEdit() {
    if (onEdit) {
      onEdit(post.id);
    }
  }

  return (
    <article
      className={`flex h-full flex-col rounded-2xl border border-l-4 border-slate-200 ${accentClass} bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-lg sm:p-6`}
    >
      <div className="flex-1">
        <div className="mb-4 flex items-center gap-3">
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

        <h2 className="text-xl font-bold leading-tight text-slate-900">
          <Link
            className="rounded-md transition hover:text-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
            to={getBlogRoute(post.id)}
          >
            {post.title}
          </Link>
        </h2>

        <p className="mt-3 text-sm leading-6 text-slate-600">
          {excerpt}
        </p>
      </div>

      <div className="mt-6 flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
        <Link
          className="inline-flex min-h-10 items-center rounded-lg font-semibold text-indigo-700 transition hover:text-indigo-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
          to={getBlogRoute(post.id)}
        >
          Read post
          <span aria-hidden="true" className="ml-2">
            →
          </span>
        </Link>

        {mayEdit ? (
          <Link
            aria-label={`Edit ${post.title}`}
            className="inline-flex min-h-10 items-center rounded-lg px-3 py-2 font-semibold text-slate-700 transition hover:bg-slate-100 hover:text-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
            onClick={handleEdit}
            to={getEditRoute(post.id)}
          >
            Edit
          </Link>
        ) : null}
      </div>
    </article>
  );
}

BlogCard.propTypes = {
  canEdit: PropTypes.bool,
  index: PropTypes.number,
  onEdit: PropTypes.func,
  post: PropTypes.shape({
    authorId: PropTypes.string.isRequired,
    authorName: PropTypes.string.isRequired,
    authorRole: PropTypes.string,
    content: PropTypes.string.isRequired,
    createdAt: PropTypes.string.isRequired,
    id: PropTypes.string.isRequired,
    title: PropTypes.string.isRequired,
  }).isRequired,
};