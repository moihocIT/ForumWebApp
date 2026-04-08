const express = require('express');
const router = express.Router();
const reportController = require('../controllers/reportController');
const { xacThucNguoiDung, phanQuyenAdmin } = require('../middleware/authMiddleware');


router.post('/', xacThucNguoiDung, reportController.taoBaoCao);

// Admin quản lý
router.get('/', xacThucNguoiDung, phanQuyenAdmin, reportController.layDanhSachBaoCao);
router.put('/:id', xacThucNguoiDung, phanQuyenAdmin, reportController.capNhatTrangThai);
router.delete('/:id', xacThucNguoiDung, phanQuyenAdmin, reportController.xoaBaoCao);

module.exports = router;