import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from './api/ThemeContext';
import { ProfileProvider } from './api/ProfileContext';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import Products from './components/Products';
import CreateProductForm from './components/Products/CreateProductForm';
import AboutMe from './components/AboutMe';

// No login: the app opens straight to the dashboard, every page shares the sidebar layout
function App() {
  return (
    <ThemeProvider>
      <ProfileProvider>
        <BrowserRouter>
          <Routes>
            <Route element={<Layout />}>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/product" element={<Products />} />
              <Route path="/product/create" element={<CreateProductForm />} />
              <Route path="/queries" element={<Navigate to="/dashboard" replace />} />
              <Route path="/about" element={<AboutMe />} />
            </Route>

            {/* "/" and any unknown URL go to the dashboard */}
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </BrowserRouter>
      </ProfileProvider>
    </ThemeProvider>
  );
}

export default App;

