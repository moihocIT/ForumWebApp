const { ChuyenMuc } = require('../models');


const taoChuyenMuc = async (req, res) => {
  try {
    const { tenChuyenMuc, slug, moTa, parentId } = req.body;
   
    const chuyenMuc = await ChuyenMuc.create({ tenChuyenMuc, slug, moTa, parentId });
    res.status(201).json({ thongDiep: 'Tạo chuyên mục thành công', data: chuyenMuc });
  } catch (err) {
    res.status(500).json({ loi: err.message });
  }
};


const layCayChuyenMuc = async (req, res) => {
  try {
    const categories = await ChuyenMuc.findAll({
      where: { parentId: null }, 
      include: [
        { 
          model: ChuyenMuc, 
          as: 'children', 
          include: [{ model: ChuyenMuc, as: 'children' }] 
        }
      ]
    });
    res.json(categories);
  } catch (err) {
    res.status(500).json({ loi: err.message });
  }
};

module.exports = { taoChuyenMuc, layCayChuyenMuc };