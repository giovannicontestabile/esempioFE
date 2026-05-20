import { Outlet, Link, useNavigate } from 'react-router-dom';

const Layout = () => {
    const navigate = useNavigate();
    const nome = localStorage.getItem('nome');
    const ruolo = localStorage.getItem('ruolo');
    const isAdmin = ruolo === 'ADMIN' || ruolo === 'SUPERADMIN';
    const isSuperadmin = ruolo === 'SUPERADMIN';

    const logout = () => {
        localStorage.clear();
        navigate('/login');
    };

    // Badge colore per ruolo
    const getBadgeRuolo = () => {
        switch(ruolo) {
            case 'SUPERADMIN': return 'bg-purple-600 text-white';
            case 'ADMIN': return 'bg-blue-600 text-white';
            case 'COLLABORATORE': return 'bg-green-600 text-white';
            default: return 'bg-gray-600 text-white';
        }
    };

    return (
        <div className="flex min-h-screen bg-slate-50">
            {/* Sidebar */}
            <div className="w-72 bg-gradient-to-b from-slate-800 to-slate-900 text-white p-6 flex flex-col">
                {/* Header */}
                <div className="mb-8">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="w-12 h-12 bg-blue-500 rounded-xl flex items-center justify-center text-2xl">
                            🏢
                        </div>
                        <div>
                            <h1 className="text-xl font-black">CRM System</h1>
                            <p className="text-xs text-slate-400">Gestionale Preventivi</p>
                        </div>
                    </div>
                    
                    {/* Badge Utente */}
                    <div className="mt-4 bg-white/10 rounded-xl p-3">
                        <p className="text-sm font-semibold">{nome}</p>
                        <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold mt-2 ${getBadgeRuolo()}`}>
                            {ruolo}
                        </span>
                    </div>
                </div>

                {/* Menu */}
                <nav className="flex-1 space-y-2">
                    <Link 
                        to="/home" 
                        className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-white/10 transition-all font-semibold"
                    >
                        <span className="text-xl">🏠</span>
                        <span>Home</span>
                    </Link>

                    <Link 
                        to="/clienti" 
                        className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-white/10 transition-all font-semibold"
                    >
                        <span className="text-xl">👥</span>
                        <span>Clienti</span>
                    </Link>

                    <Link 
                        to="/preventivi" 
                        className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-white/10 transition-all font-semibold"
                    >
                        <span className="text-xl">📊</span>
                        <span>Preventivi</span>
                    </Link>

                    <Link 
                        to="/ricerca" 
                        className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-white/10 transition-all font-semibold"
                    >
                        <span className="text-xl">🔍</span>
                        <span>Ricerca</span>
                    </Link>

                    {/* Solo Admin/Superadmin */}
                    {isAdmin && (
                        <Link 
                            to="/gestione-utenti" 
                            className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-white/10 transition-all font-semibold"
                        >
                            <span className="text-xl">⚙️</span>
                            <span>Gestione Utenti</span>
                        </Link>
                    )}

                    {/* Solo Superadmin */}
                    {isSuperadmin && (
                        <>
                            <div className="border-t border-white/20 my-4"></div>
                            <Link 
                                to="/dashboard-superadmin" 
                                className="flex items-center gap-3 px-4 py-3 rounded-xl bg-purple-600/20 hover:bg-purple-600/30 transition-all font-semibold border-2 border-purple-500/50"
                            >
                                <span className="text-xl">👑</span>
                                <span>Dashboard Admin</span>
                            </Link>
                        </>
                    )}
                </nav>

                {/* Logout */}
                <button 
                    onClick={logout}
                    className="w-full flex items-center gap-3 px-4 py-3 rounded-xl bg-red-600/20 hover:bg-red-600/30 transition-all font-semibold text-red-300 hover:text-red-200"
                >
                    <span className="text-xl">🚪</span>
                    <span>Esci</span>
                </button>
            </div>

            {/* Main Content */}
            <div className="flex-1 overflow-auto">
                <Outlet />
            </div>
        </div>
    );
};

export default Layout;
