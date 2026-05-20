import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from './components/Login';
import Registrazione from './components/Registrazione';
import RecuperoPassword from './components/RecuperoPassword';
import ResetPassword from './components/ResetPassword';
import InformativaPrivacy from './components/InformativaPrivacy';
import FirmaPrivacyRemota from './components/FirmaPrivacyRemota';
import Layout from './components/Layout';
import Home from './components/Home';
import Clienti from './components/Clienti';
import SchedaCliente from './components/SchedaCliente';
import Preventivi from './components/Preventivi';
import Ricerca from './components/Ricerca';
import GestioneUtenti from './components/GestioneUtenti';
import DashboardSuperadmin from './components/DashboardSuperadmin';

const PrivateRoute = ({ children }) => {
    const token = localStorage.getItem('token');
    return token ? children : <Navigate to="/login" />;
};

const AdminRoute = ({ children }) => {
    const token = localStorage.getItem('token');
    const ruolo = localStorage.getItem('ruolo');
    if (!token) return <Navigate to="/login" />;
    if (ruolo !== 'ADMIN' && ruolo !== 'SUPERADMIN') return <Navigate to="/home" />;
    return children;
};

const SuperadminRoute = ({ children }) => {
    const token = localStorage.getItem('token');
    const ruolo = localStorage.getItem('ruolo');
    if (!token) return <Navigate to="/login" />;
    if (ruolo !== 'SUPERADMIN') return <Navigate to="/home" />;
    return children;
};

function App() {
    return (
        <BrowserRouter>
            <Routes>
                {/* ── Pagine PUBBLICHE (senza login, senza Layout) ── */}
                <Route path="/login" element={<Login />} />
                <Route path="/registrazione" element={<Registrazione />} />
                <Route path="/recupero-password" element={<RecuperoPassword />} />
                <Route path="/reset-password" element={<ResetPassword />} />

                {/* ── Informativa privacy: PUBBLICA, accessibile anche senza login ── */}
                <Route path="/informativa-privacy" element={<InformativaPrivacy />} />

                {/* ← NUOVA ROUTE per firma OTP remota (pubblica, senza login) *\/ */}
                <Route path="/firma-privacy/:token" element={<FirmaPrivacyRemota />} />

                {/* ── Pagine PROTETTE con sidebar (Layout) ── */}
                <Route path="/" element={<PrivateRoute><Layout /></PrivateRoute>}>
                    <Route index element={<Navigate to="/home" />} />
                    <Route path="home" element={<Home />} />
                    <Route path="clienti" element={<Clienti />} />
                    <Route path="clienti/:clienteId" element={<SchedaCliente />} />
                    <Route path="preventivi" element={<Preventivi />} />
                    <Route path="ricerca" element={<Ricerca />} />
                    <Route path="gestione-utenti" element={<AdminRoute><GestioneUtenti /></AdminRoute>} />
                    <Route path="dashboard-superadmin" element={<SuperadminRoute><DashboardSuperadmin /></SuperadminRoute>} />
                </Route>

                {/* ── Tutto il resto → home (loggato) o login (non loggato) ── */}
                <Route path="*" element={
                    localStorage.getItem('token')
                        ? <Navigate to="/home" />
                        : <Navigate to="/login" />
                } />
            </Routes>
        </BrowserRouter>
    );
}

export default App;
