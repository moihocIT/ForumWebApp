import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import authApi from '../api/authApi';
import { toast } from 'react-toastify';
import { Lock } from 'lucide-react';

const ResetPasswordPage = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  const navigate = useNavigate();
  
  const [pass, setPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (pass !== confirmPass) return toast.error("Mật khẩu xác nhận không khớp!");
    
    setLoading(true);
    try {
      const res = await authApi.datLaiMatKhau(token, pass);
      toast.success(res.thongDiep);
      navigate('/login');
    } catch (error) {
      toast.error(error.response?.data?.loi || "Token không hợp lệ hoặc đã hết hạn");
    } finally {
      setLoading(false);
    }
  };

  if (!token) return <div className="text-center p-10 text-red-500">Đường dẫn không hợp lệ.</div>;

  return (
    <div className="min-h-[80vh] flex items-center justify-center bg-gray-100 px-4">
      <div className="bg-white p-8 rounded-xl shadow-md w-full max-w-md">
        <div className="text-center mb-6">
            <div className="bg-green-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 text-green-600">
                <Lock size={32}/>
            </div>
            <h2 className="text-2xl font-bold text-gray-800">Đặt Lại Mật Khẩu</h2>
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1 text-gray-700">Mật khẩu mới</label>
            <input 
              type="password"
              className="w-full border p-2.5 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" 
              value={pass}
              onChange={(e) => setPass(e.target.value)}
              required
              minLength={6}
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1 text-gray-700">Xác nhận mật khẩu</label>
            <input 
              type="password"
              className="w-full border p-2.5 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" 
              value={confirmPass}
              onChange={(e) => setConfirmPass(e.target.value)}
              required
            />
          </div>
          <button 
            disabled={loading}
            className="w-full bg-green-600 text-white py-2.5 rounded-lg font-bold hover:bg-green-700 transition disabled:opacity-70"
          >
            {loading ? 'Đang xử lý...' : 'Đổi mật khẩu'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ResetPasswordPage;