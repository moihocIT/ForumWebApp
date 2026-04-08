const express = require('express');
const router = express.Router();
const { layDanhSachHoiThoai, layLichSuChat } = require('../controllers/ChatController');
const { xacThucNguoiDung } = require('../middleware/authMiddleware');

router.get('/conversations', xacThucNguoiDung, layDanhSachHoiThoai);
router.get('/history/:partnerId', xacThucNguoiDung, layLichSuChat);

module.exports = router;