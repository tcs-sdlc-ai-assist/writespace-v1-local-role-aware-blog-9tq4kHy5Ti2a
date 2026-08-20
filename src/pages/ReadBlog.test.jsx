import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';
import {
  MemoryRouter,
  Route,
  Routes,
} from 'react-router-dom';
import {
  ADMIN_ROLE,
  BLOGS_ROUTE,
  POSTS_STORAGE_KEY,
  SEED_STORAGE_KEY,
  SEED_VERSION,
  SESSION_STORAGE_KEY,
  STORAGE_ERROR_MESSAGE,
  UI_MESSAGES,
  USER_ROLE,
} from '../constants';
import ReadBlog from './ReadBlog';

const TEST_TIMESTAMP = '2026-08-20T12:00:00.000Z';

function createPost(overrides = {}) {
  return {
    id: 'post-1',
    title: 'Local Notes',
    content: 'Synthetic post content.',
    createdAt: TEST_TIMESTAMP,
    authorId: 'user-1',
    authorName: 'Demo Writer',
    authorRole: USER_ROLE,
    ...overrides,
  };
}

function createSession(overrides = {}) {
  return {
    userId: 'user-1',
    username: 'demo_writer',
    displayName: 'Demo Writer',
    role: USER_ROLE,
    ...overrides,
  };
}

function setStoredPosts(posts) {
  window.localStorage.setItem(
    POSTS_STORAGE_KEY,
    JSON.stringify(posts),
  );
  window.localStorage.setItem(SEED_STORAGE_KEY, SEED_VERSION);
}

function setStoredSession(session) {
  window.localStorage.setItem(
    SESSION_STORAGE_KEY,
    JSON.stringify(session),
  );
}

function renderReadBlog(id = 'post-1') {
  return render(
    <MemoryRouter initialEntries={[`/blog/${id}`]}>
      <Routes>
        <Route path="/blog/:id" element={<ReadBlog />} />
        <Route path={BLOGS_ROUTE} element={<h1>Blogs page</h1>} />
        <Route path="/edit/:id" element={<h1>Edit page</h1>} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('ReadBlog', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    window.localStorage.clear();
    setStoredPosts([]);
  });

  afterEach(() => {
    vi.restoreAllMocks();
    window.localStorage.clear();
  });

  it('renders a valid post with full pre-wrapped content and author metadata', async () => {
    const content =
      'First paragraph with synthetic content.\n\nSecond paragraph stays on a new line.';

    setStoredPosts([
      createPost({
        content,
      }),
    ]);

    renderReadBlog();

    expect(
      await screen.findByRole('heading', {
        name: 'Local Notes',
      }),
    ).toBeInTheDocument();
    expect(screen.getByText('Demo Writer')).toBeInTheDocument();
    expect(screen.getByText('Aug 20, 2026')).toHaveAttribute(
      'datetime',
      TEST_TIMESTAMP,
    );
    expect(
      screen.getByRole('img', {
        name: 'User avatar',
      }),
    ).toBeInTheDocument();

    const contentElement = screen.getByText(
      (_, element) =>
        element?.tagName === 'P' && element.textContent === content,
    );

    expect(contentElement).toHaveTextContent(content);
    expect(contentElement).toHaveClass(
      'whitespace-pre-wrap',
      'break-words',
    );
    expect(
      screen.getByRole('link', {
        name: 'Back to blogs',
      }),
    ).toHaveAttribute('href', BLOGS_ROUTE);
  });

  it('renders the prescribed not-found state for a missing post', async () => {
    renderReadBlog('missing-post');

    expect(
      await screen.findByRole('heading', {
        name: 'Post not found',
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        'This post may have been deleted or is not available in this browser.',
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', {
        name: 'Back to blogs',
      }),
    ).toHaveAttribute('href', BLOGS_ROUTE);
    expect(
      screen.queryByRole('button', {
        name: /Delete/,
      }),
    ).not.toBeInTheDocument();
  });

  it('shows edit and delete actions to the user who owns the post', async () => {
    setStoredPosts([createPost()]);
    setStoredSession(createSession());

    renderReadBlog();

    await screen.findByRole('heading', {
      name: 'Local Notes',
    });

    expect(
      screen.getByRole('link', {
        name: 'Edit Local Notes',
      }),
    ).toHaveAttribute('href', '/edit/post-1');
    expect(
      screen.getByRole('button', {
        name: 'Delete Local Notes',
      }),
    ).toBeEnabled();
  });

  it('shows edit and delete actions to an Admin for another author post', async () => {
    setStoredPosts([createPost()]);
    setStoredSession(
      createSession({
        userId: 'admin',
        username: 'admin',
        displayName: 'Demo Admin',
        role: ADMIN_ROLE,
      }),
    );

    renderReadBlog();

    await screen.findByRole('heading', {
      name: 'Local Notes',
    });

    expect(
      screen.getByRole('link', {
        name: 'Edit Local Notes',
      }),
    ).toHaveAttribute('href', '/edit/post-1');
    expect(
      screen.getByRole('button', {
        name: 'Delete Local Notes',
      }),
    ).toBeEnabled();
  });

  it('hides management actions from a non-owner user', async () => {
    setStoredPosts([createPost()]);
    setStoredSession(
      createSession({
        userId: 'another-user',
        username: 'another_writer',
        displayName: 'Another Demo Writer',
      }),
    );

    renderReadBlog();

    await screen.findByRole('heading', {
      name: 'Local Notes',
    });

    expect(
      screen.queryByRole('link', {
        name: 'Edit Local Notes',
      }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('button', {
        name: 'Delete Local Notes',
      }),
    ).not.toBeInTheDocument();
  });

  it('keeps the post when deletion confirmation is cancelled', async () => {
    const user = userEvent.setup();
    const post = createPost();
    const confirmSpy = vi
      .spyOn(window, 'confirm')
      .mockReturnValue(false);

    setStoredPosts([post]);
    setStoredSession(createSession());
    renderReadBlog();

    await user.click(
      await screen.findByRole('button', {
        name: 'Delete Local Notes',
      }),
    );

    expect(confirmSpy).toHaveBeenCalledTimes(1);
    expect(confirmSpy).toHaveBeenCalledWith(
      UI_MESSAGES.deletePostConfirmation,
    );
    expect(
      screen.getByRole('heading', {
        name: 'Local Notes',
      }),
    ).toBeInTheDocument();
    expect(
      JSON.parse(
        window.localStorage.getItem(POSTS_STORAGE_KEY),
      ),
    ).toEqual([post]);
    expect(
      screen.queryByRole('heading', {
        name: 'Blogs page',
      }),
    ).not.toBeInTheDocument();
  });

  it('deletes the selected post and redirects to the blogs page after confirmation', async () => {
    const user = userEvent.setup();
    const retainedPost = createPost({
      id: 'post-2',
      title: 'Retained Notes',
    });

    vi.spyOn(window, 'confirm').mockReturnValue(true);
    setStoredPosts([createPost(), retainedPost]);
    setStoredSession(createSession());
    renderReadBlog();

    await user.click(
      await screen.findByRole('button', {
        name: 'Delete Local Notes',
      }),
    );

    expect(
      await screen.findByRole('heading', {
        name: 'Blogs page',
      }),
    ).toBeInTheDocument();
    expect(
      JSON.parse(
        window.localStorage.getItem(POSTS_STORAGE_KEY),
      ),
    ).toEqual([retainedPost]);
  });

  it('shows a storage warning and keeps the reader open when deletion persistence fails', async () => {
    const user = userEvent.setup();
    const post = createPost();

    vi.spyOn(window, 'confirm').mockReturnValue(true);
    setStoredPosts([post]);
    setStoredSession(createSession());
    renderReadBlog();

    await screen.findByRole('heading', {
      name: 'Local Notes',
    });

    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('Write failed', 'QuotaExceededError');
    });

    await user.click(
      screen.getByRole('button', {
        name: 'Delete Local Notes',
      }),
    );

    expect(await screen.findByRole('alert')).toHaveTextContent(
      STORAGE_ERROR_MESSAGE,
    );
    expect(
      screen.getByRole('heading', {
        name: 'Local Notes',
      }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('heading', {
        name: 'Blogs page',
      }),
    ).not.toBeInTheDocument();
    expect(
      JSON.parse(
        window.localStorage.getItem(POSTS_STORAGE_KEY),
      ),
    ).toEqual([post]);
  });
});