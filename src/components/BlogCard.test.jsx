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
import { MemoryRouter } from 'react-router-dom';
import {
  ADMIN_ROLE,
  SESSION_STORAGE_KEY,
  USER_ROLE,
} from '../constants';
import { BlogCard } from './BlogCard';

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

function setStoredSession(session) {
  window.localStorage.setItem(
    SESSION_STORAGE_KEY,
    JSON.stringify(session),
  );
}

function renderBlogCard(props = {}) {
  return render(
    <MemoryRouter>
      <BlogCard post={createPost()} {...props} />
    </MemoryRouter>,
  );
}

describe('BlogCard', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    window.localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    window.localStorage.clear();
  });

  it('renders post metadata, a formatted date, excerpt, avatar, and read links', () => {
    const content = 'a'.repeat(121);

    renderBlogCard({
      post: createPost({
        content,
      }),
    });

    expect(
      screen.getByRole('link', {
        name: 'Local Notes',
      }),
    ).toHaveAttribute('href', '/blog/post-1');
    expect(screen.getByText('Demo Writer')).toBeInTheDocument();
    expect(screen.getByText('Aug 20, 2026')).toHaveAttribute(
      'datetime',
      TEST_TIMESTAMP,
    );
    expect(screen.getByText(`${'a'.repeat(120)}…`)).toBeInTheDocument();
    expect(
      screen.getByRole('img', {
        name: 'User avatar',
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', {
        name: 'Read post',
      }),
    ).toHaveAttribute('href', '/blog/post-1');
  });

  it('cycles card accent classes using the supplied index', () => {
    const { rerender } = renderBlogCard({
      index: 0,
    });

    expect(screen.getByRole('article')).toHaveClass(
      'border-indigo-500',
    );

    rerender(
      <MemoryRouter>
        <BlogCard index={4} post={createPost()} />
      </MemoryRouter>,
    );

    expect(screen.getByRole('article')).toHaveClass(
      'border-indigo-500',
    );

    rerender(
      <MemoryRouter>
        <BlogCard index={5} post={createPost()} />
      </MemoryRouter>,
    );

    expect(screen.getByRole('article')).toHaveClass(
      'border-fuchsia-500',
    );
    expect(screen.getByRole('article')).not.toHaveClass(
      'border-indigo-500',
    );
  });

  it('shows the Edit action to an Admin for a post owned by another account', () => {
    setStoredSession(
      createSession({
        userId: 'admin',
        username: 'admin',
        displayName: 'Demo Admin',
        role: ADMIN_ROLE,
      }),
    );

    renderBlogCard({
      post: createPost({
        authorId: 'another-user',
        authorName: 'Another Demo Writer',
      }),
    });

    expect(
      screen.getByRole('link', {
        name: 'Edit Local Notes',
      }),
    ).toHaveAttribute('href', '/edit/post-1');
  });

  it('shows the Edit action to the user who owns the post', () => {
    setStoredSession(createSession());

    renderBlogCard();

    expect(
      screen.getByRole('link', {
        name: 'Edit Local Notes',
      }),
    ).toHaveAttribute('href', '/edit/post-1');
  });

  it('hides the Edit action from a non-owner user', () => {
    setStoredSession(
      createSession({
        userId: 'another-user',
        username: 'another_writer',
        displayName: 'Another Demo Writer',
      }),
    );

    renderBlogCard();

    expect(
      screen.queryByRole('link', {
        name: 'Edit Local Notes',
      }),
    ).not.toBeInTheDocument();
  });

  it('hides the Edit action when there is no valid session', () => {
    renderBlogCard();

    expect(
      screen.queryByRole('link', {
        name: 'Edit Local Notes',
      }),
    ).not.toBeInTheDocument();
  });

  it('calls the edit callback with the post ID when Edit is selected', async () => {
    const user = userEvent.setup();
    const onEdit = vi.fn();

    setStoredSession(createSession());
    renderBlogCard({ onEdit });

    await user.click(
      screen.getByRole('link', {
        name: 'Edit Local Notes',
      }),
    );

    expect(onEdit).toHaveBeenCalledTimes(1);
    expect(onEdit).toHaveBeenCalledWith('post-1');
  });
});