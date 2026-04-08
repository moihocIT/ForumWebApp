import axiosClient from './axiosClient';

const adminApi = {
  layDanhSachUser() {
    return axiosClient.get('/admin/users');
  },
  capNhatVaiTro(userId, vaiTro) {
    return axiosClient.put('/admin/users/role', { userId, vaiTro });
  },
  ganModVaoChuyenMuc(userId, chuyenMucId) {
    return axiosClient.post('/admin/users/assign-mod', { userId, chuyenMucId });
  },
  taoChuyenMuc(data) {
   
    return axiosClient.post('/categories', data);
  }
};

export default adminApi;