import { useEffect } from 'react';
import {
  BrowserRouter,
  Navigate,
  Outlet,
  Route,
  Routes,
} from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { ProtectedRoute } from './components/ProtectedRoute';
import { PublicNavbar } from './components/PublicNavbar';
import {
  ADMIN_ROUTE,
  BLOG_ROUTE,
  BLOGS_ROUTE,
  EDIT_ROUTE,
  LANDING_ROUTE,
  LOGIN_ROUTE,
  REGISTER_ROUTE,
  USERS_ROUTE,
  WRITE_ROUTE,
} from './constants';
import AdminDashboard from './pages/AdminDashboard';
import Home from './pages/Home';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import ReadBlog from './pages/ReadBlog';
import RegisterPage from './pages/RegisterPage';
import UserManagement from './pages/UserManagement';
import WriteBlog from './pages/WriteBlog';
import { getSession, isAdmin } from './utils/auth';
import { getPosts, getUsers } from './utils/storage';

function LandingLayout() {
  return (
    <>
      <PublicNavbar />
      <LandingPage />
    </>
  );
}

function ProtectedLayout() {
  return (
    <>
      <Navbar />
      <Outlet />
    </>
  );
}

function FallbackRoute() {
  const session = getSession();

  if (session === null) {
    return <Navigate replace to={LANDING_ROUTE} />;
  }

  return (
    <Navigate
      replace
      to={isAdmin(session) ? ADMIN_ROUTE : BLOGS_ROUTE}
    />
  );
}

function AppRoutes() {
  useEffect(() => {
    getPosts();
    getUsers();
  }, []);

  return (
    <Routes>
      <Route path={LANDING_ROUTE} element={<LandingLayout />} />
      <Route path={LOGIN_ROUTE} element={<LoginPage />} />
      <Route path={REGISTER_ROUTE} element={<RegisterPage />} />

      <Route element={<ProtectedLayout />}>
        <Route
          path={BLOGS_ROUTE}
          element={
            <ProtectedRoute>
              <Home />
            </ProtectedRoute>
          }
        />
        <Route
          path={BLOG_ROUTE}
          element={
            <ProtectedRoute>
              <ReadBlog />
            </ProtectedRoute>
          }
        />
        <Route
          path={WRITE_ROUTE}
          element={
            <ProtectedRoute>
              <WriteBlog />
            </ProtectedRoute>
          }
        />
        <Route
          path={EDIT_ROUTE}
          element={
            <ProtectedRoute>
              <WriteBlog />
            </ProtectedRoute>
          }
        />
        <Route
          path={ADMIN_ROUTE}
          element={
            <ProtectedRoute adminOnly>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path={USERS_ROUTE}
          element={
            <ProtectedRoute adminOnly>
              <UserManagement />
            </ProtectedRoute>
          }
        />
      </Route>

      <Route path="*" element={<FallbackRoute />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}