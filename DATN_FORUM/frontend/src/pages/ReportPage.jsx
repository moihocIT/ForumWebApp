import React, { useState } from 'react';
import { AlertTriangle, Send, LogIn } from 'lucide-react';
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';
import reportApi from '../api/reportApi';
import { useAuth } from '../context/AuthContext'; // [MỚI] Import useAuth

const ReportPage = () => {
  const navigate = useNavigate();
  const { nguoiDung } = useAuth(); // [MỚI] Lấy thông tin user
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    reason: '',
    link: '',
    description: ''
  });

  // [MỚI] Giao diện thân thiện khi chưa đăng nhập
  if (!nguoiDung) {
    return (
        <div className="container mx-auto px-4 py-20 max-w-2xl text-center">
            <div className="bg-white p-10 rounded-xl shadow-lg border border-blue-100">
                <div className="w-20 h-20 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-6">
                    <AlertTriangle size={40} className="text-blue-500" />
                </div>
                <h2 className="text-2xl font-bold text-gray-800 mb-3">Yêu cầu đăng nhập</h2>
                <p className="text-gray-600 mb-8 leading-relaxed">
                    Để đảm bảo tính xác thực và hạn chế tin rác (spam), bạn cần đăng nhập tài khoản thành viên trước khi gửi báo cáo vi phạm cho Ban quản trị.
                </p>
                <div className="flex gap-4 justify-center">
                    <button 
                        onClick={() => navigate('/login', { state: { from: '/report' } })} // Chuyển hướng login xong quay lại đây
                        className="bg-blue-600 text-white px-8 py-3 rounded-lg font-bold hover:bg-blue-700 transition flex items-center gap-2 shadow-md hover:shadow-lg"
                    >
                        <LogIn size={20} /> Đăng nhập ngay
                    </button>
                    <button 
                        onClick={() => navigate('/')}
                        className="px-8 py-3 rounded-lg font-bold text-gray-600 hover:bg-gray-100 transition"
                    >
                        Quay về trang chủ
                    </button>
                </div>
            </div>
        </div>
    );
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.reason || !formData.link) return toast.warning("Vui lòng điền đầy đủ thông tin");
    
    setLoading(true);
    try {
        await reportApi.guiBaoCao({
            lyDo: formData.reason,
            lienKet: formData.link,
            moTa: formData.description
        });
        
        toast.success("Đã gửi báo cáo thành công! Admin sẽ xem xét.");
        setTimeout(() => navigate('/'), 2000);
    } catch (error) {
        console.error(error);
        toast.error("Lỗi gửi báo cáo. Vui lòng thử lại sau.");
    } finally {
        setLoading(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-10 max-w-2xl">
      <div className="bg-white p-8 rounded-xl shadow-md border border-red-100">
        <div className="flex items-center gap-3 mb-6 text-red-600 border-b border-red-100 pb-4">
          <AlertTriangle size={32} />
          <h1 className="text-2xl font-bold">Báo cáo vi phạm</h1>
        </div>

        <p className="text-gray-600 mb-6 text-sm">
          Nếu bạn phát hiện nội dung vi phạm Quy tắc cộng đồng, vui lòng điền thông tin bên dưới. Chúng tôi sẽ xem xét và xử lý trong thời gian sớm nhất.
        </p>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">Lý do báo cáo</label>
            <select 
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-200 outline-none transition"
              required
              onChange={e => setFormData({...formData, reason: e.target.value})}
            >
              <option value="">-- Chọn lý do --</option>
              <option value="Spam">Spam / Quảng cáo rác</option>
              <option value="Ngôn từ đả kích">Ngôn từ xúc phạm / Gây thù ghét</option>
              <option value="Lừa đảo">Lừa đảo / Link độc hại</option>
              <option value="Nội dung đồi trụy">Nội dung khiêu dâm / Đồi trụy</option>
              <option value="Khác">Khác</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">Đường dẫn (Link) vi phạm</label>
            <input 
              type="url"
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-200 outline-none transition"
              placeholder="https://datn-forum.com/thread/..."
              required
              onChange={e => setFormData({...formData, link: e.target.value})}
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">Mô tả chi tiết</label>
            <textarea 
              className="w-full p-3 border border-gray-300 rounded-lg h-32 focus:ring-2 focus:ring-red-200 outline-none transition resize-none"
              placeholder="Vui lòng mô tả rõ hành vi vi phạm..."
              required
              onChange={e => setFormData({...formData, description: e.target.value})}
            ></textarea>
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="w-full bg-red-600 text-white font-bold py-3 rounded-lg hover:bg-red-700 transition flex items-center justify-center gap-2 shadow-md hover:shadow-lg disabled:opacity-50"
          >
            {loading ? 'Đang gửi...' : <><Send size={18} /> Gửi báo cáo</>}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ReportPage;