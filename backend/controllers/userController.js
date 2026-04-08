const { NguoiDung, BaiViet } = require('../models');
const fs = require('fs');
const path = require('path');

const layThongTinUser = async (req, res) => {
  try {
    const { id } = req.params;
    const user = await NguoiDung.findByPk(id, {
      attributes: ['id', 'tenDangNhap', 'email', 'hoTen', 'anhDaiDien', 'vaiTro', 'uyTin', 'createdAt'],
      include: [
        { model: BaiViet, as: 'dsBaiViet', limit: 5, order: [['createdAt', 'DESC']] }
      ]
    });

    if (!user) return res.status(404).json({ loi: 'Người dùng không tồn tại' });
    
   
    if (user.anhDaiDien && !user.anhDaiDien.startsWith('http')) {
        user.anhDaiDien = `${req.protocol}://${req.get('host')}${user.anhDaiDien}`;
    }

    res.json(user);
  } catch (err) {
    res.status(500).json({ loi: err.message });
  }
};

const capNhatThongTin = async (req, res) => {
  try {
    const userId = req.user.id;
    const { hoTen } = req.body; 
    
    const user = await NguoiDung.findByPk(userId);
    if (!user) return res.status(404).json({ loi: 'User không tồn tại' });

    if (hoTen) user.hoTen = hoTen;

    if (req.file) {
       
        if (user.anhDaiDien && !user.anhDaiDien.startsWith('http') && user.anhDaiDien !== 'default-avatar.png') {
            const oldPath = path.join(__dirname, '..', user.anhDaiDien);
            if (fs.existsSync(oldPath)) {
                fs.unlinkSync(oldPath);
            }
        }

        user.anhDaiDien = `/uploads/${req.file.filename}`;
    } 
  
    else if (req.body.anhDaiDien) {
        user.anhDaiDien = req.body.anhDaiDien;
    }

    await user.save();

    const userResponse = user.toJSON();
    if (userResponse.anhDaiDien && !userResponse.anhDaiDien.startsWith('http')) {
        userResponse.anhDaiDien = `${req.protocol}://${req.get('host')}${userResponse.anhDaiDien}`;
    }

    res.json({ thongDiep: 'Cập nhật thành công', user: userResponse });
  } catch (err) {
    res.status(500).json({ loi: err.message });
  }
};


const laySoLuongThanhVien = async (req, res) => {
  try {
    const count = await NguoiDung.count(); 
    res.json({ soLuong: count });
  } catch (err) {
    res.status(500).json({ loi: err.message });
  }
};


const layBangXepHang = async (req, res) => {
  try {
    const topUsers = await NguoiDung.findAll({
      attributes: ['id', 'tenDangNhap', 'anhDaiDien', 'uyTin', 'vaiTro'],
      order: [['uyTin', 'DESC']],
      limit: 10
    });
    res.json(topUsers);
  } catch (err) {
    res.status(500).json({ loi: err.message });
  }
};

module.exports = { layThongTinUser, capNhatThongTin, laySoLuongThanhVien, layBangXepHang };