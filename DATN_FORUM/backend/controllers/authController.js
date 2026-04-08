const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { NguoiDung } = require('../models');
const { Op } = require('sequelize');
const { guiEmailKhoiPhuc } = require('../services/emailService');

const dangKy = async (req, res) => {
  try {
    const { tenDangNhap, email, matKhau } = req.body;
    const daTonTai = await NguoiDung.findOne({ where: { tenDangNhap } });
    if (daTonTai) return res.status(400).json({ loi: 'Tên đăng nhập đã tồn tại' });

    const salt = await bcrypt.genSalt(10);
    const matKhauMaHoa = await bcrypt.hash(matKhau, salt);

    const userMoi = await NguoiDung.create({ tenDangNhap, email, matKhau: matKhauMaHoa });
    res.status(201).json({ thongDiep: 'Đăng ký thành công', data: userMoi });
  } catch (err) {
    res.status(500).json({ loi: err.message });
  }
};

const dangNhap = async (req, res) => {
  try {
    const { tenDangNhap, matKhau } = req.body;
    const user = await NguoiDung.findOne({ where: { tenDangNhap } });
    if (!user) {
        return res.status(400).json({ loi: 'Tên đăng nhập không tồn tại' });
    }

    const checkPass = await bcrypt.compare(matKhau, user.matKhau);
    if (!checkPass) return res.status(400).json({ loi: 'Sai mật khẩu' });

    const token = jwt.sign(
      { id: user.id, vaiTro: user.vaiTro, tenDangNhap: user.tenDangNhap },
      process.env.JWT_SECRET,
      { expiresIn: '1d' }
    );

    const userResponse = user.toJSON();

    if (userResponse.anhDaiDien && !userResponse.anhDaiDien.startsWith('http')) {
        
        const cleanPath = userResponse.anhDaiDien.replace(/\\/g, '/');
        const finalPath = cleanPath.startsWith('/') ? cleanPath : `/${cleanPath}`;
        
        userResponse.anhDaiDien = `${req.protocol}://${req.get('host')}${finalPath}`;
    }

    res.json({ 
        thongDiep: 'Đăng nhập thành công', 
        token, 
        user: userResponse
    });
  } catch (err) {
    res.status(500).json({ loi: err.message });
  }
};
const quenMatKhau = async (req, res) => {
  try {
    const { email } = req.body;
    const user = await NguoiDung.findOne({ where: { email } });

    if (!user) return res.status(404).json({ loi: 'Email không tồn tại trong hệ thống' });

    const token = crypto.randomBytes(20).toString('hex');

    user.resetPasswordToken = token;
    user.resetPasswordExpires = Date.now() + 3600000; 
    await user.save();

    const ketQua = await guiEmailKhoiPhuc(email, token);
    
    if (ketQua) {
        res.json({ thongDiep: 'Email khôi phục đã được gửi. Vui lòng kiểm tra hộp thư.' });
    } else {
        res.status(500).json({ loi: 'Lỗi khi gửi email. Vui lòng thử lại sau.' });
    }

  } catch (err) {
    res.status(500).json({ loi: err.message });
  }
};

const datLaiMatKhau = async (req, res) => {
  try {
    const { token, matKhauMoi } = req.body;

    const user = await NguoiDung.findOne({ 
        where: { 
            resetPasswordToken: token,
            resetPasswordExpires: { [Op.gt]: Date.now() }
        } 
    });

    if (!user) return res.status(400).json({ loi: 'Token không hợp lệ hoặc đã hết hạn' });

    const salt = await bcrypt.genSalt(10);
    user.matKhau = await bcrypt.hash(matKhauMoi, salt);
    
    user.resetPasswordToken = null;
    user.resetPasswordExpires = null;
    
    await user.save();

    res.json({ thongDiep: 'Mật khẩu đã được đặt lại thành công. Vui lòng đăng nhập.' });

  } catch (err) {
    res.status(500).json({ loi: err.message });
  }
};

module.exports = { dangKy, dangNhap, quenMatKhau, datLaiMatKhau };