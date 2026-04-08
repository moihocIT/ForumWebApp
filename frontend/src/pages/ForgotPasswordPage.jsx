import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import authApi from '../api/authApi';
import { toast } from 'react-toastify';
import { Mail } from 'lucide-react';

const ForgotPasswordPage = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await authApi.quenMatKhau(email);
      toast.success(res.thongDiep);
    } catch (error) {
      toast.error(error.response?.data?.loi || "Có lỗi xảy ra");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center bg-gray-100 px-4">
      <div className="bg-white p-8 rounded-xl shadow-md w-full max-w-md text-center">
        <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 text-blue-600">
            <Mail size={32}/>
        </div>
        <h2 className="text-2xl font-bold mb-2 text-gray-800">Quên Mật Khẩu?</h2>
        <p className="text-gray-500 mb-6 text-sm">Đừng lo, hãy nhập email đăng ký của bạn, chúng tôi sẽ gửi hướng dẫn khôi phục.</p>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="text-left">
            <label className="block text-sm font-medium mb-1 text-gray-700">Email của bạn</label>
            <input 
              type="email"
              className="w-full border p-2.5 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" 
              placeholder="nhapmail@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <button 
            disabled={loading}
            className="w-full bg-blue-600 text-white py-2.5 rounded-lg font-bold hover:bg-blue-700 transition disabled:opacity-70"
          >
            {loading ? 'Đang gửi...' : 'Gửi link khôi phục'}
          </button>
        </form>

        <div className="mt-6 text-sm">
            <Link to="/login" className="text-gray-500 hover:text-blue-600 font-medium">← Quay lại đăng nhập</Link>
        </div>
      </div>
    </div>
  );
};

export default ForgotPasswordPage;