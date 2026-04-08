const { TinNhan, NguoiDung } = require('../models');
const { Op } = require('sequelize');

const layDanhSachHoiThoai = async (req, res) => {
  try {
    const userId = req.user.id;

    const tinNhans = await TinNhan.findAll({
      where: {
        [Op.or]: [{ nguoiGuiId: userId }, { nguoiNhanId: userId }]
      },
      order: [['createdAt', 'DESC']],
      include: [
        { model: NguoiDung, as: 'nguoiGui', attributes: ['id', 'tenDangNhap', 'anhDaiDien'] },
        { model: NguoiDung, as: 'nguoiNhan', attributes: ['id', 'tenDangNhap', 'anhDaiDien'] }
      ]
    });

    const mapUsers = new Map();
    tinNhans.forEach(tn => {
      const partner = tn.nguoiGuiId === userId ? tn.nguoiNhan : tn.nguoiGui;
      if (!mapUsers.has(partner.id)) {
        mapUsers.set(partner.id, {
          user: partner,
          lastMessage: tn.noiDung,
          time: tn.createdAt,
          unread: tn.nguoiNhanId === userId && !tn.daXem
        });
      }
    });

    const list = Array.from(mapUsers.values());
    res.json(list);
  } catch (err) {
    res.status(500).json({ loi: err.message });
  }
};

const layLichSuChat = async (req, res) => {
  try {
    const currentUserId = req.user.id;
    const { partnerId } = req.params;

    const messages = await TinNhan.findAll({
      where: {
        [Op.or]: [
          { nguoiGuiId: currentUserId, nguoiNhanId: partnerId },
          { nguoiGuiId: partnerId, nguoiNhanId: currentUserId }
        ]
      },
      order: [['createdAt', 'ASC']],
      limit: 50 
    });

    await TinNhan.update({ daXem: true }, {
      where: { nguoiGuiId: partnerId, nguoiNhanId: currentUserId, daXem: false }
    });

    res.json(messages);
  } catch (err) {
    res.status(500).json({ loi: err.message });
  }
};

module.exports = { layDanhSachHoiThoai, layLichSuChat };