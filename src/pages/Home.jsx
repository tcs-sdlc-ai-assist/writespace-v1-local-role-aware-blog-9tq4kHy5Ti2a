import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BlogCard } from '../components/BlogCard';
import { WRITE_ROUTE } from '../constants';
import { getPosts } from '../utils/storage';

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

export default function Home() {
  const [posts, setPosts] = useState([]);

  useEffect(() => {
    setPosts(getNewestPosts(getPosts()));
  }, []);

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-bold uppercase tracking-wider text-indigo-700">
              Your local collection
            </p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Latest posts
            </h1>
            <p className="mt-3 max-w-2xl leading-7 text-slate-600">
              Browse stories saved in this browser, or make space for a
              new idea.
            </p>
          </div>

          <Link
            className="inline-flex min-h-12 shrink-0 items-center justify-center rounded-xl bg-indigo-600 px-6 py-3 font-bold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
            to={WRITE_ROUTE}
          >
            Write a post
          </Link>
        </div>

        <aside
          aria-label="Local persistence notice"
          className="mt-8 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm leading-6 text-amber-900"
        >
          <span aria-hidden="true" className="text-lg">
            💾
          </span>
          <p>
            Posts are stored locally in this browser and are not synced
            across devices.
          </p>
        </aside>

        {posts.length > 0 ? (
          <section
            aria-label="Blog posts"
            className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
          >
            {posts.map((post, index) => (
              <BlogCard
                index={index}
                key={post.id}
                post={post}
              />
            ))}
          </section>
        ) : (
          <section
            aria-label="No posts"
            className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center shadow-sm"
          >
            <span aria-hidden="true" className="text-4xl">
              📝
            </span>
            <h2 className="mt-4 text-xl font-bold text-slate-900">
              No posts yet.
            </h2>
            <p className="mt-2 text-slate-600">
              Write your first post to begin your local collection.
            </p>
          </section>
        )}
      </div>
    </main>
  );
}