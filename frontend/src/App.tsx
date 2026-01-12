import { Routes, Route, Navigate } from 'react-router-dom';
import { authService } from './services/auth';
import Login from './pages/Login';
import Register from './pages/Register';
import DemoFloor from './pages/DemoFloor';
import FounderDashboard from './pages/FounderDashboard';
import InvestorDashboard from './pages/InvestorDashboard';
import AdminDashboard from './pages/AdminDashboard';
import StartupDetail from './pages/StartupDetail';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';

function App() {
  const user = authService.getCurrentUser();

  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route
        path="/"
        element={
          <Layout>
            <DemoFloor />
          </Layout>
        }
      />
      <Route
        path="/startup/:id"
        element={
          <Layout>
            <StartupDetail />
          </Layout>
        }
      />
      <Route
        path="/founder"
        element={
          <ProtectedRoute allowedRoles={['FOUNDER']}>
            <Layout>
              <FounderDashboard />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/investor"
        element={
          <ProtectedRoute allowedRoles={['INVESTOR']}>
            <Layout>
              <InvestorDashboard />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin"
        element={
          <ProtectedRoute allowedRoles={['ADMIN']}>
            <Layout>
              <AdminDashboard />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;

