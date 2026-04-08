import axiosClient from './axiosClient';

const chatApi = {
  layDanhSachHoiThoai() {
    return axiosClient.get('/chat/conversations');
  },
  layLichSuChat(partnerId) {
    return axiosClient.get(`/chat/history/${partnerId}`);
  }
};

export default chatApi;