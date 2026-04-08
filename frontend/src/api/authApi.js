import axiosClient from './axiosClient';

const authApi = {
  dangKy(data) {
   
    return axiosClient.post('/auth/register', data);
  },
  dangNhap(data) {
   
    return axiosClient.post('/auth/login', data);
  },
  quenMatKhau(email) {
    return axiosClient.post('/auth/forgot-password', { email });
  },
  datLaiMatKhau(token, matKhauMoi) {
    return axiosClient.post('/auth/reset-password', { token, matKhauMoi });
  }
};

export default authApi;