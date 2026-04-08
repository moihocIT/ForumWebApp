import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import authApi from '../api/authApi';
import { toast } from 'react-toastify';

const RegisterPage = () => {
  const [formData, setFormData] = useState({ tenDangNhap: '', email: '', matKhau: '', xacNhanMatKhau: '' });
  const navigate = useNavigate();

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.matKhau !== formData.xacNhanMatKhau) {
      return toast.error("Mật khẩu xác nhận không khớp!");
    }

    try {
      await authApi.dangKy({
        tenDangNhap: formData.tenDangNhap,
        email: formData.email,
        matKhau: formData.matKhau
      });
      toast.success("Đăng ký thành công! Vui lòng đăng nhập.");
      navigate('/login');
    } catch (error) {
      toast.error(error.response?.data?.loi || "Đăng ký thất bại");
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center bg-gray-100">
      <div className="bg-white p-8 rounded-xl shadow-md w-full max-w-md">
        <h2 className="text-2xl font-bold text-center mb-6">Đăng Ký Tài Khoản</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Tên đăng nhập</label>
            <input name="tenDangNhap" className="w-full border p-2 rounded focus:ring-2 focus:ring-blue-500 outline-none" onChange={handleChange} required />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Email</label>
            <input type="email" name="email" className="w-full border p-2 rounded focus:ring-2 focus:ring-blue-500 outline-none" onChange={handleChange} required />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Mật khẩu</label>
            <input type="password" name="matKhau" className="w-full border p-2 rounded focus:ring-2 focus:ring-blue-500 outline-none" onChange={handleChange} required />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Nhập lại mật khẩu</label>
            <input type="password" name="xacNhanMatKhau" className="w-full border p-2 rounded focus:ring-2 focus:ring-blue-500 outline-none" onChange={handleChange} required />
          </div>
          <button className="w-full bg-green-600 text-white py-2 rounded font-bold hover:bg-green-700">Đăng ký</button>
        </form>
      </div>
    </div>
  );
};

export default RegisterPage;
