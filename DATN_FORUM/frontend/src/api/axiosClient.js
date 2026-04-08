import axios from 'axios';

const axiosClient = axios.create({
  baseURL: 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

axiosClient.interceptors.request.use(async (config) => {
  const token = localStorage.getItem('accessToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

axiosClient.interceptors.response.use(
  (response) => {
    return response.data; 
  },
  (error) => {
  
    if (error.response && error.response.status === 401) {
      // Logic logout nếu token hết hạn (tùy chọn)
      // localStorage.removeItem('accessToken');
      // window.location.href = '/login';
    }
    throw error;
  }
);

export default axiosClient;
