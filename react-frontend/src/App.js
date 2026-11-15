import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import './App.css';
import { AuthProvider, useAuth } from './api/AuthContext';
import { ThemeProvider } from './api/ThemeContext';
import Login from './components/Authentication/Login';
import Register from './components/Authentication/Register';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import Products from './components/Products';
import CreateProductForm from './components/Products/CreateProductForm';
import AboutMe from './components/AboutMe';

const ProtectedRoute = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div style={styles.center}>
        <p style={{ color: 'var(--color-text-muted)' }}>Verifying secure session...</p>
      </div>
    );
  }

  // Redirect to login safely if context state has no valid user payload
  return user ? <Outlet /> : <Navigate to="/login" replace />;
};

function App() {
  return (
    <ThemeProvider>
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Protected routes: session check first, then the shared navbar layout */}
          <Route element={<ProtectedRoute />}>
            <Route element={<Layout />}>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/product" element={<Products />} />
              <Route path="/product/create" element={<CreateProductForm />} />
              <Route path="/about" element={<AboutMe />} />
            </Route>
          </Route>

          {/* Anything else: dashboard if signed in, otherwise ProtectedRoute sends to /login */}
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
    </ThemeProvider>
  );
}

const styles = {
  center: { display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh' },
};

export default App;
