import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import Dashboard from './pages/user/Dashboard';
import Projects from './pages/user/Projects';
import Schemas from './pages/user/Schemas';
import QueryGenerator from './pages/user/QueryGenerator';
import History from './pages/user/History';
import Settings from './pages/user/Settings';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminUsers from './pages/admin/AdminUsers';
import Home from './Home';

const PrivateRoute = ({ children }) => {
  const token = localStorage.getItem('token');
  const storedUser = localStorage.getItem('user');
  if (!token || !storedUser) return <Navigate to="/login" replace />;
  return children;
};

const AdminRoute = ({ children }) => {
  const token = localStorage.getItem('token');
  const storedUser = localStorage.getItem('user');
  if (!token || !storedUser) return <Navigate to="/login" replace />;
  const parsedUser = JSON.parse(storedUser);
  if (parsedUser?.role !== 'ADMIN') return <Navigate to="/dashboard" replace />;
  return children;
};

const PublicRoute = ({ children }) => {
  const token = localStorage.getItem('token');
  const storedUser = localStorage.getItem('user');
  if (token && storedUser) {
    const parsedUser = JSON.parse(storedUser);
    return <Navigate to={parsedUser?.role === 'ADMIN' ? '/admin' : '/dashboard'} replace />;
  }
  return children;
};

const DefaultRedirect = () => {
  const storedUser = localStorage.getItem('user');
  const parsedUser = storedUser ? JSON.parse(storedUser) : null;
  return <Navigate to={parsedUser?.role === 'ADMIN' ? '/admin' : '/dashboard'} replace />;
};

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Home />} /> {/* ✅ Home route added */}

      <Route path="/login"    element={<PublicRoute><Login /></PublicRoute>} />
      <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />

      <Route path="/dashboard" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
      <Route path="/projects"  element={<PrivateRoute><Projects /></PrivateRoute>} />
      <Route path="/schemas"   element={<PrivateRoute><Schemas /></PrivateRoute>} />
      <Route path="/query"     element={<PrivateRoute><QueryGenerator /></PrivateRoute>} />
      <Route path="/history"   element={<PrivateRoute><History /></PrivateRoute>} />
      <Route path="/settings"  element={<PrivateRoute><Settings /></PrivateRoute>} />

      <Route path="/admin"       element={<AdminRoute><AdminDashboard /></AdminRoute>} />
      <Route path="/admin/users" element={<AdminRoute><AdminUsers /></AdminRoute>} />

      <Route path="/" element={<DefaultRedirect />} />
      <Route path="*" element={<DefaultRedirect />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <AuthProvider>
        <AppRoutes />
        <Toaster
          position="bottom-right"
          toastOptions={{
            duration: 3500,
            style: {
              background: '#161D2E',
              color: '#E2E8F0',
              border: '1px solid #1E2A3A',
              borderRadius: '12px',
              fontSize: '13px',
              fontFamily: "'Open Sans', sans-serif",
              boxShadow: '0 8px 32px rgba(0,0,0,0.5)',
            },
            success: { iconTheme: { primary: '#10B981', secondary: '#161D2E' } },
            error:   { iconTheme: { primary: '#F43F5E', secondary: '#161D2E' } },
          }}
        />
      </AuthProvider>
    </BrowserRouter>
  );
}