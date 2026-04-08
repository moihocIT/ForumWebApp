const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { xacThucNguoiDung, phanQuyenAdmin } = require('../middleware/authMiddleware');


router.use(xacThucNguoiDung, phanQuyenAdmin);

router.get('/users', adminController.layDanhSachUser);
router.put('/users/role', adminController.capNhatVaiTro); 
router.post('/users/assign-mod', adminController.ganModVaoChuyenMuc);

module.exports = router;