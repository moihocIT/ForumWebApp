import axiosClient from './axiosClient';

const categoryApi = {
  layCayChuyenMuc() {
    return axiosClient.get('/categories');
  }
};

export default categoryApi;