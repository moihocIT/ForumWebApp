const sequelize = require('../config/database');
const NguoiDung = require('./User');
const ChuyenMuc = require('./Category');
const BaiViet = require('./Thread');
const BinhLuan = require('./Comment');
const TuongTac = require('./Interaction');
const ThongBao = require('./Notification'); 
const HinhAnh = require('./HinhAnh');
const BaoCao = require('./BaoCao');
const Bookmark = require('./Bookmark');
const TinNhan = require('./TinNhan');

NguoiDung.hasMany(BaiViet, { foreignKey: 'nguoiTaoId', as: 'dsBaiViet' });
BaiViet.belongsTo(NguoiDung, { foreignKey: 'nguoiTaoId', as: 'tacGia' });
ChuyenMuc.hasMany(BaiViet, { foreignKey: 'chuyenMucId', as: 'dsBaiViet' });
BaiViet.belongsTo(ChuyenMuc, { foreignKey: 'chuyenMucId', as: 'chuyenMuc' });
ChuyenMuc.hasMany(ChuyenMuc, { foreignKey: 'parentId', as: 'children' });
ChuyenMuc.belongsTo(ChuyenMuc, { foreignKey: 'parentId', as: 'parent' });
NguoiDung.belongsToMany(ChuyenMuc, { through: 'ModAssignment', as: 'quanLyChuyenMuc' });
ChuyenMuc.belongsToMany(NguoiDung, { through: 'ModAssignment', as: 'quanTriVien' });
NguoiDung.belongsToMany(BaiViet, { through: Bookmark, as: 'baiVietDaLuu', foreignKey: 'userId' });
BaiViet.belongsToMany(NguoiDung, { through: Bookmark, as: 'nguoiLuu', foreignKey: 'baiVietId' });
NguoiDung.hasMany(TinNhan, { foreignKey: 'nguoiGuiId', as: 'tinNhanGui' });
NguoiDung.hasMany(TinNhan, { foreignKey: 'nguoiNhanId', as: 'tinNhanNhan' });
TinNhan.belongsTo(NguoiDung, { foreignKey: 'nguoiGuiId', as: 'nguoiGui' });
TinNhan.belongsTo(NguoiDung, { foreignKey: 'nguoiNhanId', as: 'nguoiNhan' });

BaiViet.hasMany(BinhLuan, { foreignKey: 'baiVietId', as: 'dsBinhLuan' });
BinhLuan.belongsTo(BaiViet, { foreignKey: 'baiVietId' });

NguoiDung.hasMany(BinhLuan, { foreignKey: 'nguoiBinhLuanId' });
BinhLuan.belongsTo(NguoiDung, { foreignKey: 'nguoiBinhLuanId', as: 'nguoiBinhLuan' });

BinhLuan.hasMany(BinhLuan, { foreignKey: 'parentId', as: 'phanHoi' });
BinhLuan.belongsTo(BinhLuan, { foreignKey: 'parentId', as: 'binhLuanCha' });

NguoiDung.hasMany(TuongTac, { foreignKey: 'nguoiDungId' });
TuongTac.belongsTo(NguoiDung, { foreignKey: 'nguoiDungId' });

BaiViet.hasMany(TuongTac, { foreignKey: 'baiVietId', as: 'dsLike' }); 
TuongTac.belongsTo(BaiViet, { foreignKey: 'baiVietId' });

BinhLuan.hasMany(TuongTac, { foreignKey: 'binhLuanId', as: 'dsLike' }); 
TuongTac.belongsTo(BinhLuan, { foreignKey: 'binhLuanId' });

NguoiDung.hasMany(ThongBao, { foreignKey: 'nguoiNhanId', as: 'thongBaoNhan' });
ThongBao.belongsTo(NguoiDung, { foreignKey: 'nguoiNhanId', as: 'nguoiNhan' });

NguoiDung.hasMany(ThongBao, { foreignKey: 'nguoiGuiId', as: 'thongBaoGui' });
ThongBao.belongsTo(NguoiDung, { foreignKey: 'nguoiGuiId', as: 'nguoiGui' });

BaiViet.hasMany(HinhAnh, { as: 'dsAnh', foreignKey: 'baiVietId', onDelete: 'CASCADE' });
HinhAnh.belongsTo(BaiViet, { foreignKey: 'baiVietId' });

Bookmark.belongsTo(BaiViet, { foreignKey: 'baiVietId' });
Bookmark.belongsTo(NguoiDung, { foreignKey: 'userId' });
BaiViet.hasMany(Bookmark, { foreignKey: 'baiVietId' });

NguoiDung.hasMany(BaoCao, { foreignKey: 'nguoiBaoCaoId' });
BaoCao.belongsTo(NguoiDung, { foreignKey: 'nguoiBaoCaoId', as: 'nguoiBaoCao' });
const db = {
  sequelize,
  NguoiDung, ChuyenMuc, BaiViet, BinhLuan, TuongTac, ThongBao,HinhAnh,BaoCao, Bookmark, TinNhan
};

module.exports = db;