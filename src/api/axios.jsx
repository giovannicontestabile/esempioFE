import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:8081/api',
  timeout: 5000,
  withCredentials: true, // 🔑 Invia/legge cookie automaticamente
});

let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, config = null) => {
  failedQueue.forEach(prom => {
    if (error) prom.reject(error);
    else prom.resolve(config);
  });
  failedQueue = [];
};

// ➤ Interceptor Risposte
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    const status = error.response?.status;

    // Se 401 e non è già una richiesta di refresh o logout o controllo auth
    if (status === 401 && !originalRequest.url.includes('/auth/refresh') && !originalRequest.url.includes('/auth/logout') && !originalRequest.url.includes('/auth/me')) {
      if (!isRefreshing) {
        isRefreshing = true;
        try {
          // Chiama endpoint refresh (i cookie vengono inviati automaticamente)
          await api.post('/auth/refresh');
          processQueue(null, originalRequest);
          return api(originalRequest); // Ripete la richiesta originale
        } catch (refreshError) {
          processQueue(refreshError, null);
          // Refresh fallito → sessione scaduta o invalida
          window.location.href = '/login';
          return Promise.reject(refreshError);
        } finally {
          isRefreshing = false;
        }
      } else {
        // Coda la richiesta finché il refresh non è completato
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        }).then(config => api(config))
          .catch(err => Promise.reject(err));
      }
    }

    return Promise.reject(error);
  }
);

export default api;