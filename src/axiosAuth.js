import axios from 'axios';

// Istanza axios che aggiunge automaticamente il token JWT
const axiosAuth = axios.create({
    baseURL: 'http://localhost:8081'
});

// Interceptor REQUEST: aggiunge il token + log debug
axiosAuth.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');

    // LOG DEBUG - puoi toglierlo dopo aver risolto
    console.log('=== RICHIESTA ===');
    console.log('URL:', config.method?.toUpperCase(), config.baseURL + config.url);
    console.log('Token presente:', !!token);
    if (token) {
        console.log('Token (prime 30 char):', token.substring(0, 30) + '...');
        config.headers.Authorization = `Bearer ${token}`;
    } else {
        console.warn('ATTENZIONE: Token mancante nel localStorage!');
    }

    return config;
});

// Interceptor RESPONSE: gestisce errori
axiosAuth.interceptors.response.use(
    (response) => {
        console.log('Risposta OK:', response.status, response.config.url);
        return response;
    },
    (error) => {
        const status = error.response?.status;
        const url = error.config?.url;
        console.error('Errore risposta:', status, url);
        console.error('Dettaglio:', error.response?.data);

        if (status === 401) {
            console.warn('Token non valido o scaduto - redirect a login');
            localStorage.removeItem('token');
            localStorage.removeItem('username');
            localStorage.removeItem('ruolo');
            localStorage.removeItem('nome');
            window.location.href = '/login';
        }

        return Promise.reject(error);
    }
);

export default axiosAuth;
