import axiosClient from './axiosClient';

const reportApi = {
  guiBaoCao(data) {
    return axiosClient.post('/reports', data);
  },
  layDanhSach() {
    return axiosClient.get('/reports');
  },
  capNhatTrangThai(id, trangThai) {
    return axiosClient.put(`/reports/${id}`, { trangThai });
  },
  xoaBaoCao(id) {
    return axiosClient.delete(`/reports/${id}`);
  }
};

export default reportApi;