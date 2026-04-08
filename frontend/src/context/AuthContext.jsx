import React, { createContext, useState, useEffect, useContext } from 'react';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [nguoiDung, setNguoiDung] = useState(null);
  const [dangTai, setDangTai] = useState(true);

  useEffect(() => {
    // Kiểm tra localStorage khi load trang
    const userLuuTru = localStorage.getItem('user');
    const token = localStorage.getItem('accessToken');
    if (userLuuTru && token) {
      setNguoiDung(JSON.parse(userLuuTru));
    }
    setDangTai(false);
  }, []);

  const hamDangNhap = (token, user) => {
    localStorage.setItem('accessToken', token);
    localStorage.setItem('user', JSON.stringify(user));
    setNguoiDung(user);
  };

  const hamDangXuat = () => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('user');
    setNguoiDung(null);
  };

  const capNhatNguoiDung = (newData) => {
    const updatedUser = { ...nguoiDung, ...newData };
    localStorage.setItem('user', JSON.stringify(updatedUser));
    setNguoiDung(updatedUser); 
  };

  return (
    <AuthContext.Provider value={{ nguoiDung, hamDangNhap, hamDangXuat, capNhatNguoiDung, dangTai }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);