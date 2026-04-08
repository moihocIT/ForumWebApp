import axiosClient from './axiosClient';

const notificationApi = {
  layDanhSach() {
    return axiosClient.get('/notifications');
  },
  danhDauDaXem() {
    return axiosClient.put('/notifications/read-all');
  },
  xoaTatCa() {
    return axiosClient.delete('/notifications/delete-all');
  }
};

export default notificationApi;