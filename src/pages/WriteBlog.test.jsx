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
  useParams,
} from 'react-router-dom';
import {
  ADMIN_ROLE,
  BLOGS_ROUTE,
  POSTS_STORAGE_KEY,
  SEED_STORAGE_KEY,
  SEED_VERSION,
  SESSION_STORAGE_KEY,
  STORAGE_ERROR_MESSAGE,
  USER_ROLE,
  WRITE_ROUTE,
} from '../constants';
import WriteBlog from './WriteBlog';

const TEST_TIMESTAMP = '2026-08-20T12:00:00.000Z';
const TEST_POST_ID = '550e8400-e29b-41d4-a716-446655440000';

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

function ReadDestination() {
  const { id } = useParams();

  return <h1>{`Read page: ${id}`}</h1>;
}

function renderWriteBlog(initialEntry = WRITE_ROUTE) {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <Routes>
        <Route path={WRITE_ROUTE} element={<WriteBlog />} />
        <Route path="/edit/:id" element={<WriteBlog />} />
        <Route path="/blog/:id" element={<ReadDestination />} />
        <Route path={BLOGS_ROUTE} element={<h1>Blogs page</h1>} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('WriteBlog', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    window.localStorage.clear();
    setStoredPosts([]);
    setStoredSession(createSession());
  });

  afterEach(() => {
    vi.restoreAllMocks();
    window.localStorage.clear();
  });

  it('updates the content counter and shows validation errors for blank title and content', async () => {
    const user = userEvent.setup();

    renderWriteBlog();

    await screen.findByRole('heading', {
      name: 'Write a post',
    });

    const contentInput = screen.getByRole('textbox', {
      name: 'Content',
    });

    expect(screen.getByText('0 characters')).toBeInTheDocument();

    await user.type(contentInput, 'x');

    expect(screen.getByText('1 character')).toBeInTheDocument();

    await user.clear(contentInput);
    await user.type(
      screen.getByRole('textbox', {
        name: 'Title',
      }),
      '   ',
    );
    await user.type(contentInput, '   ');

    expect(screen.getByText('3 characters')).toBeInTheDocument();

    await user.click(
      screen.getByRole('button', {
        name: 'Publish post',
      }),
    );

    expect(screen.getByText('Title is required.')).toBeInTheDocument();
    expect(screen.getByText('Content is required.')).toBeInTheDocument();
    expect(
      screen.getByRole('textbox', {
        name: 'Title',
      }),
    ).toHaveAttribute('aria-invalid', 'true');
    expect(contentInput).toHaveAttribute('aria-invalid', 'true');
    expect(
      JSON.parse(
        window.localStorage.getItem(POSTS_STORAGE_KEY),
      ),
    ).toEqual([]);
  });

  it('creates a UUID-backed post with author metadata and redirects to its read page', async () => {
    const user = userEvent.setup();

    vi.spyOn(globalThis.crypto, 'randomUUID').mockReturnValue(
      TEST_POST_ID,
    );

    renderWriteBlog();

    await screen.findByRole('heading', {
      name: 'Write a post',
    });

    await user.type(
      screen.getByRole('textbox', {
        name: 'Title',
      }),
      '  A New Local Story  ',
    );
    await user.type(
      screen.getByRole('textbox', {
        name: 'Content',
      }),
      'First line of local content.',
    );
    await user.click(
      screen.getByRole('button', {
        name: 'Publish post',
      }),
    );

    expect(
      await screen.findByRole('heading', {
        name: `Read page: ${TEST_POST_ID}`,
      }),
    ).toBeInTheDocument();
    expect(globalThis.crypto.randomUUID).toHaveBeenCalledTimes(1);

    const storedPosts = JSON.parse(
      window.localStorage.getItem(POSTS_STORAGE_KEY),
    );

    expect(storedPosts).toHaveLength(1);
    expect(storedPosts[0]).toEqual({
      id: TEST_POST_ID,
      title: 'A New Local Story',
      content: 'First line of local content.',
      createdAt: expect.any(String),
      authorId: 'user-1',
      authorName: 'Demo Writer',
      authorRole: USER_ROLE,
    });
    expect(
      Number.isNaN(Date.parse(storedPosts[0].createdAt)),
    ).toBe(false);
  });

  it('prefills an owned post, updates its editable fields, and preserves its metadata', async () => {
    const user = userEvent.setup();
    const existingPost = createPost();

    setStoredPosts([existingPost]);
    renderWriteBlog('/edit/post-1');

    expect(
      await screen.findByRole('heading', {
        name: 'Edit post',
      }),
    ).toBeInTheDocument();

    const titleInput = screen.getByRole('textbox', {
      name: 'Title',
    });
    const contentInput = screen.getByRole('textbox', {
      name: 'Content',
    });

    expect(titleInput).toHaveValue(existingPost.title);
    expect(contentInput).toHaveValue(existingPost.content);
    expect(screen.getByText('23 characters')).toBeInTheDocument();

    await user.clear(titleInput);
    await user.type(titleInput, '  Updated Local Notes  ');
    await user.clear(contentInput);
    await user.type(contentInput, 'Updated synthetic content.');

    await user.click(
      screen.getByRole('button', {
        name: 'Save changes',
      }),
    );

    expect(
      await screen.findByRole('heading', {
        name: 'Read page: post-1',
      }),
    ).toBeInTheDocument();
    expect(
      JSON.parse(
        window.localStorage.getItem(POSTS_STORAGE_KEY),
      ),
    ).toEqual([
      {
        ...existingPost,
        title: 'Updated Local Notes',
        content: 'Updated synthetic content.',
      },
    ]);
  });

  it('allows an Admin to edit a post owned by another account', async () => {
    const user = userEvent.setup();
    const anotherAuthorPost = createPost({
      authorId: 'another-user',
      authorName: 'Another Demo Writer',
    });

    setStoredPosts([anotherAuthorPost]);
    setStoredSession(
      createSession({
        userId: 'admin',
        username: 'admin',
        displayName: 'Demo Admin',
        role: ADMIN_ROLE,
      }),
    );
    renderWriteBlog('/edit/post-1');

    expect(
      await screen.findByRole('heading', {
        name: 'Edit post',
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('textbox', {
        name: 'Title',
      }),
    ).toHaveValue('Local Notes');

    const titleInput = screen.getByRole('textbox', {
      name: 'Title',
    });

    await user.clear(titleInput);
    await user.type(titleInput, 'Admin Revised Notes');
    await user.click(
      screen.getByRole('button', {
        name: 'Save changes',
      }),
    );

    expect(
      await screen.findByRole('heading', {
        name: 'Read page: post-1',
      }),
    ).toBeInTheDocument();
    expect(
      JSON.parse(
        window.localStorage.getItem(POSTS_STORAGE_KEY),
      ),
    ).toEqual([
      {
        ...anotherAuthorPost,
        title: 'Admin Revised Notes',
      },
    ]);
  });

  it('redirects a non-owner user away from the edit workflow without changing the post', async () => {
    const existingPost = createPost();

    setStoredPosts([existingPost]);
    setStoredSession(
      createSession({
        userId: 'another-user',
        username: 'another_writer',
        displayName: 'Another Demo Writer',
      }),
    );
    renderWriteBlog('/edit/post-1');

    expect(
      await screen.findByRole('heading', {
        name: 'Blogs page',
      }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('heading', {
        name: 'Edit post',
      }),
    ).not.toBeInTheDocument();
    expect(
      JSON.parse(
        window.localStorage.getItem(POSTS_STORAGE_KEY),
      ),
    ).toEqual([existingPost]);
  });

  it('uses Cancel to leave edit mode without persisting draft changes', async () => {
    const user = userEvent.setup();
    const existingPost = createPost();

    setStoredPosts([existingPost]);
    renderWriteBlog('/edit/post-1');

    await screen.findByRole('heading', {
      name: 'Edit post',
    });

    const titleInput = screen.getByRole('textbox', {
      name: 'Title',
    });
    const contentInput = screen.getByRole('textbox', {
      name: 'Content',
    });

    await user.clear(titleInput);
    await user.type(titleInput, 'Unsaved title');
    await user.clear(contentInput);
    await user.type(contentInput, 'Unsaved content');

    const cancelLink = screen.getByRole('link', {
      name: 'Cancel',
    });

    expect(cancelLink).toHaveAttribute('href', '/blog/post-1');

    await user.click(cancelLink);

    expect(
      await screen.findByRole('heading', {
        name: 'Read page: post-1',
      }),
    ).toBeInTheDocument();
    expect(
      JSON.parse(
        window.localStorage.getItem(POSTS_STORAGE_KEY),
      ),
    ).toEqual([existingPost]);
  });

  it('shows a storage error and remains in create mode when post persistence fails', async () => {
    const user = userEvent.setup();

    vi.spyOn(globalThis.crypto, 'randomUUID').mockReturnValue(
      TEST_POST_ID,
    );

    renderWriteBlog();

    await screen.findByRole('heading', {
      name: 'Write a post',
    });

    await user.type(
      screen.getByRole('textbox', {
        name: 'Title',
      }),
      'Unsaved Local Story',
    );
    await user.type(
      screen.getByRole('textbox', {
        name: 'Content',
      }),
      'This post cannot be persisted.',
    );

    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('Write failed', 'QuotaExceededError');
    });

    await user.click(
      screen.getByRole('button', {
        name: 'Publish post',
      }),
    );

    expect(await screen.findByRole('alert')).toHaveTextContent(
      STORAGE_ERROR_MESSAGE,
    );
    expect(
      screen.getByRole('heading', {
        name: 'Write a post',
      }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('heading', {
        name: `Read page: ${TEST_POST_ID}`,
      }),
    ).not.toBeInTheDocument();
    expect(
      JSON.parse(
        window.localStorage.getItem(POSTS_STORAGE_KEY),
      ),
    ).toEqual([]);
  });

  it('shows a storage error and preserves the original post when an edit cannot be saved', async () => {
    const user = userEvent.setup();
    const existingPost = createPost();

    setStoredPosts([existingPost]);
    renderWriteBlog('/edit/post-1');

    await screen.findByRole('heading', {
      name: 'Edit post',
    });

    const titleInput = screen.getByRole('textbox', {
      name: 'Title',
    });

    await user.clear(titleInput);
    await user.type(titleInput, 'Update That Cannot Be Saved');

    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('Write failed', 'QuotaExceededError');
    });

    await user.click(
      screen.getByRole('button', {
        name: 'Save changes',
      }),
    );

    expect(await screen.findByRole('alert')).toHaveTextContent(
      STORAGE_ERROR_MESSAGE,
    );
    expect(
      screen.getByRole('heading', {
        name: 'Edit post',
      }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('heading', {
        name: 'Read page: post-1',
      }),
    ).not.toBeInTheDocument();
    expect(
      JSON.parse(
        window.localStorage.getItem(POSTS_STORAGE_KEY),
      ),
    ).toEqual([existingPost]);
  });

  it('shows a storage error without creating a post when UUID generation fails', async () => {
    const user = userEvent.setup();

    vi.spyOn(globalThis.crypto, 'randomUUID').mockImplementation(() => {
      throw new DOMException('UUID unavailable', 'NotSupportedError');
    });

    renderWriteBlog();

    await screen.findByRole('heading', {
      name: 'Write a post',
    });

    await user.type(
      screen.getByRole('textbox', {
        name: 'Title',
      }),
      'Local Story',
    );
    await user.type(
      screen.getByRole('textbox', {
        name: 'Content',
      }),
      'Synthetic content.',
    );
    await user.click(
      screen.getByRole('button', {
        name: 'Publish post',
      }),
    );

    expect(await screen.findByRole('alert')).toHaveTextContent(
      STORAGE_ERROR_MESSAGE,
    );
    expect(
      screen.getByRole('heading', {
        name: 'Write a post',
      }),
    ).toBeInTheDocument();
    expect(
      JSON.parse(
        window.localStorage.getItem(POSTS_STORAGE_KEY),
      ),
    ).toEqual([]);
  });
});