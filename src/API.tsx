import axios from 'axios';

// Altere estas origens aqui para apontar os serviços para ambiente local.
 export const API_BASE_URL = 'https://app-esports-hub-api.onrender.com'; 
//  export const API_BASE_URL = 'http://localhost:10000'; // para desenvovlimento local
export const MAILER_API_BASE_URL = 'http://localhost:4000';

export const api = axios.create({
  baseURL: API_BASE_URL,
});

const teste ="";

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token && !config.headers.Authorization) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const isAxiosError = axios.isAxiosError;

export const apiFetch = (path: string, options?: RequestInit): Promise<Response> => {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  return fetch(`${API_BASE_URL}${normalizedPath}`, options);
};

export const mailerApi = axios.create({
  baseURL: MAILER_API_BASE_URL,
});
