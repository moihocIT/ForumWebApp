import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import authApi from '../api/authApi';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';

const LoginPage = () => {
  const [formData, setFormData] = useState({ tenDangNhap: '', matKhau: '' });
  const { hamDangNhap } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await authApi.dangNhap(formData);
      hamDangNhap(res.token, res.user);
      toast.success("Đăng nhập thành công!");
      navigate('/');
    } catch (error) {
      toast.error(error.response?.data?.loi || "Đăng nhập thất bại");
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center bg-gray-100">
      <div className="bg-white p-8 rounded-xl shadow-md w-full max-w-md">
        <h2 className="text-2xl font-bold text-center mb-6 text-gray-800">Đăng Nhập</h2>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1 text-gray-700">Tên đăng nhập</label>
            <input 
              name="tenDangNhap"
              className="w-full border p-2.5 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" 
              onChange={handleChange}
              required
            />
          </div>
          <div>
            <div className="flex justify-between items-center mb-1">
                <label className="block text-sm font-medium text-gray-700">Mật khẩu</label>
                <Link to="/forgot-password" className="text-xs text-blue-600 hover:underline">Quên mật khẩu?</Link>
            </div>
            <input 
              type="password"
              name="matKhau"
              className="w-full border p-2.5 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" 
              onChange={handleChange}
              required
            />
          </div>
          <button className="w-full bg-blue-600 text-white py-2.5 rounded-lg font-bold hover:bg-blue-700 transition">
            Đăng nhập
          </button>
        </form>

        <div className="mt-6 text-center text-sm">
            Chưa có tài khoản? <Link to="/register" className="text-blue-600 font-bold hover:underline">Đăng ký ngay</Link>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;