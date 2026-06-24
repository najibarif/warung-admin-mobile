const DEV_API = 'http://localhost:8000/api';
const PROD_API = 'https://backend-eight-blond-89.vercel.app/api';

export const API_URL = __DEV__ ? DEV_API : PROD_API;

