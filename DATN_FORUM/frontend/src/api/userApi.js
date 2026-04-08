import axiosClient from './axiosClient';

const userApi = {
  layThongTin(id) {
    return axiosClient.get(`/users/${id}`);
  },
  capNhatThongTin(data) {
    const isFormData = data instanceof FormData;
    return axiosClient.put('/users/me', data, {
        headers: {
            'Content-Type': isFormData ? 'multipart/form-data' : 'application/json'
        }
    });
  },
  laySoLuongThanhVien() {
    return axiosClient.get('/users/count');
  },
  layBangXepHang() {
    return axiosClient.get('/users/leaderboard/top');
},
};

export default userApi;