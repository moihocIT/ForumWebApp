const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { xacThucNguoiDung } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware'); 


router.get('/count', userController.laySoLuongThanhVien);
router.get('/:id', userController.layThongTinUser);

router.put('/me', xacThucNguoiDung, upload.single('anhDaiDien'), userController.capNhatThongTin);
router.get('/leaderboard/top', userController.layBangXepHang);

module.exports = router;