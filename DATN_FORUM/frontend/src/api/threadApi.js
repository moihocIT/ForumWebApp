import axiosClient from './axiosClient';

const threadApi = {
  layDanhSach(params) {
    return axiosClient.get('/threads', { params });
  },
  layChiTiet(id) {
    return axiosClient.get(`/threads/${id}`);
  },
  taoBaiViet(formData) {
    return axiosClient.post('/threads', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },
  guiBinhLuan(id, noiDung) {
    return axiosClient.post(`/threads/${id}/comments`, { noiDung });
  },
  thichBaiViet(id) {
    return axiosClient.post(`/threads/${id}/like`);
  },
  thichBinhLuan(commentId) {
    return axiosClient.post(`/threads/comments/${commentId}/like`);
  },

  khoaBaiViet(id) {
    return axiosClient.put(`/threads/${id}/lock`);
  },
  xoaBaiViet(id) {
    return axiosClient.delete(`/threads/${id}`);
  },
  toggleBookmark(id) {
    return axiosClient.post(`/threads/${id}/bookmark`);
},
layDanhSachBookmark() {
    return axiosClient.get('/threads/bookmarked/list');
},
};

export default threadApi;