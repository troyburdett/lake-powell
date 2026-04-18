import { createBrowserRouter, RouterProvider, Outlet } from 'react-router-dom';
import { AuthProvider } from './auth/AuthContext';
import ProtectedRoute from './auth/ProtectedRoute';
import { AUTH_ENABLED } from './auth/config';
import Header from './components/Header';
import Dashboard from './pages/Dashboard';
import Charts from './pages/Charts';
import Login from './pages/Login';
import './App.css';

const Layout = () => (
  <>
    <Header />
    <main className="main-content">
      <Outlet />
    </main>
  </>
);

const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    children: [
      {
        index: true,
        element: <ProtectedRoute><Dashboard /></ProtectedRoute>,
      },
      {
        path: 'charts',
        element: <ProtectedRoute><Charts /></ProtectedRoute>,
      },
      ...(AUTH_ENABLED ? [{ path: 'login', element: <Login /> }] : []),
    ],
  },
]);

export default function App() {
  return (
    <AuthProvider>
      <RouterProvider router={router} />
    </AuthProvider>
  );
}
