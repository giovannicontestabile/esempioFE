//import { Route, Routes } from 'react-router-dom'
/* import Layout from './components/Layout'
import Home from './components/Home'
import Esempi from './components/Esempi' */
import './App.css'
import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './pages/Login';
import Register from './pages/Register';

/* function App() {


  return (
    <Routes>
      <Route path="/" element={<Layout />} >
        <Route index element={<Home/>} />
        <Route path="esempi" element={<Esempi />} />
      </Route>
      
    </Routes>
  )
} */





const Dashboard = () => <h2>👤 Dashboard Utente</h2>;
const AdminDashboard = () => <h2>🔐 Dashboard Admin</h2>;
const Unauthorized = () => <h2>🚫 Accesso Negato</h2>;

// Componente protetto che usa il context
const ProtectedRoute = ({ children, requiredRole }) => {
  const { isAuthenticated, user, loading } = useAuth();
  if (loading) return <p>Caricamento...</p>;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  
  if (requiredRole && !user?.roles?.some(r => r.authority === `ROLE_${requiredRole}`)) {
    return <Navigate to="/unauthorized" replace />;
  }
  return children;
};

// Componente per gestire route non trovate
const NotFoundRedirect = () => {
  const { isAuthenticated, loading } = useAuth();
  if (loading) return <p>Caricamento...</p>;
  return <Navigate to={isAuthenticated ? "/dashboard" : "/login"} replace />;
};

 function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/unauthorized" element={<Unauthorized />} />
        <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
        <Route path="/admin" element={<ProtectedRoute requiredRole="ADMIN"><AdminDashboard /></ProtectedRoute>} />
        <Route path="*" element={<NotFoundRedirect />} />
      </Routes>
    </AuthProvider>
  );
}

export default App
