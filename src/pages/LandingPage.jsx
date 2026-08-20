import { Link } from 'react-router-dom';
import {
  BLOGS_ROUTE,
  LOGIN_ROUTE,
  REGISTER_ROUTE,
} from '../constants';
import { BlogCard } from '../components/BlogCard';
import { getSession } from '../utils/auth';
import { getPosts } from '../utils/storage';

const features = [
  {
    icon: '✍️',
    title: 'Write with focus',
    description:
      'Create and revise plain-text posts in a calm, distraction-free space.',
    colorClass: 'bg-indigo-100 text-indigo-700',
  },
  {
    icon: '📚',
    title: 'Keep stories organized',
    description:
      'Browse your local collection and return to ideas whenever inspiration strikes.',
    colorClass: 'bg-fuchsia-100 text-fuchsia-700',
  },
  {
    icon: '🔒',
    title: 'Stored in your browser',
    description:
      'Demo accounts and posts stay in this browser and are never sent to a server.',
    colorClass: 'bg-emerald-100 text-emerald-700',
  },
];

function getNewestPosts() {
  return [...getPosts()]
    .sort(
      (firstPost, secondPost) =>
        Date.parse(secondPost.createdAt) -
        Date.parse(firstPost.createdAt),
    )
    .slice(0, 3);
}

export default function LandingPage() {
  const session = getSession();
  const latestPosts = getNewestPosts();
  const primaryRoute =
    session === null ? REGISTER_ROUTE : BLOGS_ROUTE;
  const primaryLabel =
    session === null ? 'Get Started' : 'View Dashboard';

  return (
    <div className="min-h-screen bg-slate-50">
      <main>
        <section className="relative overflow-hidden bg-gradient-to-br from-indigo-700 via-violet-700 to-fuchsia-700 text-white">
          <div
            aria-hidden="true"
            className="absolute -left-20 top-16 h-72 w-72 rounded-full bg-white/10 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="absolute -right-20 bottom-0 h-80 w-80 rounded-full bg-fuchsia-300/20 blur-3xl"
          />

          <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-20 sm:px-6 sm:py-24 lg:grid-cols-2 lg:px-8 lg:py-32">
            <div className="max-w-2xl">
              <p className="mb-5 inline-flex rounded-full border border-white/30 bg-white/10 px-4 py-2 text-sm font-semibold backdrop-blur">
                A local space for your stories
              </p>

              <h1 className="text-4xl font-black tracking-tight sm:text-5xl lg:text-6xl">
                Give every idea room to grow.
              </h1>

              <p className="mt-6 max-w-xl text-lg leading-8 text-indigo-100 sm:text-xl">
                WriteSpace is a browser-local blogging demo for writing,
                organizing, and sharing stories on this device.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link
                  className="inline-flex min-h-12 items-center justify-center rounded-xl bg-white px-6 py-3 font-bold text-indigo-700 shadow-lg transition hover:-translate-y-0.5 hover:bg-indigo-50 focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-indigo-700"
                  to={primaryRoute}
                >
                  {primaryLabel}
                </Link>

                {session === null ? (
                  <Link
                    className="inline-flex min-h-12 items-center justify-center rounded-xl border border-white/40 bg-white/10 px-6 py-3 font-bold text-white backdrop-blur transition hover:-translate-y-0.5 hover:bg-white/20 focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-indigo-700"
                    to={LOGIN_ROUTE}
                  >
                    Login
                  </Link>
                ) : null}
              </div>

              <p className="mt-5 text-sm leading-6 text-indigo-100">
                Demo only: posts and plain-text demo credentials are stored
                locally in this browser. Do not use real credentials.
              </p>
            </div>

            <div className="mx-auto w-full max-w-md lg:ml-auto">
              <article className="animate-float rounded-3xl border border-white/30 bg-white/95 p-6 text-slate-900 shadow-2xl motion-reduce:animate-none sm:p-8">
                <div className="flex items-center gap-3">
                  <span
                    aria-hidden="true"
                    className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-xl font-black text-white"
                  >
                    W
                  </span>
                  <div>
                    <p className="font-bold">A quiet place to begin</p>
                    <p className="text-sm text-slate-500">
                      Saved locally in your browser
                    </p>
                  </div>
                </div>

                <div className="mt-7 space-y-3" aria-hidden="true">
                  <div className="h-4 w-3/4 rounded-full bg-indigo-200" />
                  <div className="h-3 w-full rounded-full bg-slate-200" />
                  <div className="h-3 w-11/12 rounded-full bg-slate-200" />
                  <div className="h-3 w-4/5 rounded-full bg-slate-200" />
                </div>

                <div className="mt-7 flex items-center justify-between border-t border-slate-200 pt-5">
                  <span className="text-sm font-semibold text-slate-500">
                    Your next story
                  </span>
                  <span className="rounded-full bg-indigo-100 px-3 py-1 text-sm font-bold text-indigo-700">
                    Draft
                  </span>
                </div>
              </article>
            </div>
          </div>
        </section>

        <section
          aria-labelledby="features-heading"
          className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8"
        >
          <div className="mx-auto max-w-2xl text-center">
            <h2
              className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl"
              id="features-heading"
            >
              Everything you need to start writing
            </h2>
            <p className="mt-4 text-lg leading-8 text-slate-600">
              A simple local experience built for exploring ideas without
              accounts, posts, or personal data leaving your browser.
            </p>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {features.map((feature) => (
              <article
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
                key={feature.title}
              >
                <span
                  aria-hidden="true"
                  className={`inline-flex h-12 w-12 items-center justify-center rounded-xl text-2xl ${feature.colorClass}`}
                >
                  {feature.icon}
                </span>
                <h3 className="mt-5 text-xl font-bold text-slate-900">
                  {feature.title}
                </h3>
                <p className="mt-3 leading-7 text-slate-600">
                  {feature.description}
                </p>
              </article>
            ))}
          </div>
        </section>

        <section
          aria-labelledby="latest-posts-heading"
          className="border-y border-slate-200 bg-white"
        >
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-sm font-bold uppercase tracking-wider text-indigo-700">
                  From this browser
                </p>
                <h2
                  className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl"
                  id="latest-posts-heading"
                >
                  Latest posts
                </h2>
                <p className="mt-3 max-w-2xl text-slate-600">
                  A preview of the newest stories saved on this device.
                </p>
              </div>

              {session !== null ? (
                <Link
                  className="inline-flex min-h-10 items-center font-semibold text-indigo-700 transition hover:text-indigo-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
                  to={BLOGS_ROUTE}
                >
                  View all posts
                  <span aria-hidden="true" className="ml-2">
                    →
                  </span>
                </Link>
              ) : null}
            </div>

            {latestPosts.length > 0 ? (
              <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {latestPosts.map((post, index) => (
                  <BlogCard
                    canEdit={false}
                    index={index}
                    key={post.id}
                    post={post}
                  />
                ))}
              </div>
            ) : (
              <div className="mt-10 rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-6 py-12 text-center">
                <span aria-hidden="true" className="text-4xl">
                  📝
                </span>
                <p className="mt-4 text-lg font-bold text-slate-900">
                  No posts yet.
                </p>
                <p className="mt-2 text-slate-600">
                  Create an account to share the first local story.
                </p>
              </div>
            )}
          </div>
        </section>
      </main>

      <footer className="bg-slate-950 text-slate-300">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-8 text-sm sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p className="font-semibold text-white">WriteSpace</p>
          <p>
            A static demo. Your content remains in this browser&apos;s local
            storage.
          </p>
        </div>
      </footer>
    </div>
  );
}