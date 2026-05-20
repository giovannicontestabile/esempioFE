import { Link, useNavigate } from 'react-router-dom';

const Sidebar = () => {
    const navigate = useNavigate();
    
    // Recuperiamo i dati dell'utente dal localStorage
    const username = localStorage.getItem("username");
    const ruolo = localStorage.getItem("ruolo"); // Es: 'ADMIN', 'USER', 'CONSULENTE'

    const handleLogout = () => {
        localStorage.clear(); // Cancella tutto (token, ruolo, ecc.)
        navigate("/login");
    };

    return (
        <div className="w-64 bg-slate-800 text-white h-screen flex flex-col justify-between p-4 shadow-xl">
            <div>
                <h1 className="text-xl font-bold mb-8 border-b border-slate-600 pb-2 text-blue-400">
                    CRM Finanziario
                </h1>
                
                <ul className="space-y-4">
                    <li>
                        <Link to="/home" className="hover:text-blue-300 block p-2 rounded hover:bg-slate-700 transition">
                            🏠 Home
                        </Link>
                    </li>
                    
                    <li>
                        <Link to="/ricerca" className="hover:text-blue-300 block p-2 rounded hover:bg-slate-700 transition">
                            🔍 Ricerca Clienti
                        </Link>
                    </li>

                    {/* MOSTRA SOLO SE ADMIN O CONSULENTE */}
                    {(ruolo === 'ADMIN' || ruolo === 'CONSULENTE') && (
                        <>
                            <li>
                                <Link to="/clienti" className="hover:text-blue-300 block p-2 rounded hover:bg-slate-700 transition">
                                    👤 Inserimento Clienti
                                </Link>
                            </li>
                            <li>
                                <Link to="/preventivi" className="hover:text-blue-300 block p-2 rounded hover:bg-slate-700 transition">
                                    📄 Nuova Pratica
                                </Link>
                            </li>
                        </>
                    )}
                </ul>
            </div>

            {/* Parte bassa: Info Utente e Logout */}
            <div className="border-t border-slate-600 pt-4">
                <div className="mb-2 text-sm italic text-slate-400">
                    Utente: <span className="text-white font-semibold">{username}</span> ({ruolo})
                </div>
                <button 
                    onClick={handleLogout}
                    className="w-full bg-red-600 hover:bg-red-700 text-white py-2 rounded transition text-sm"
                >
                    Esci dal sistema
                </button>
            </div>
        </div>
    );
};

export default Sidebar;