import React, { createContext, useState, useContext, useEffect } from 'react';
import { authAPI } from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // localStorage'dan kullanıcı bilgilerini yükle
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
    setLoading(false);
  }, []);

  const login = async (email, sifre) => {
    try {
      console.log('Login attempt:', { email, sifre: '***' });
      const response = await authAPI.login(email, sifre);
      console.log('Login response:', response);
      const userData = response.data;
      
      // Kullanıcı bilgilerini kaydet
      localStorage.setItem('user', JSON.stringify(userData));
      setUser(userData);
      
      return { success: true, data: userData };
    } catch (error) {
      console.error('Login error:', error);
      console.error('Error response:', error.response);
      return { 
        success: false, 
        message: error.response?.data?.error || error.response?.data?.message || 'Giriş başarısız' 
      };
    }
  };

  const logout = () => {
    localStorage.removeItem('user');
    setUser(null);
  };

  const updateUser = (userData) => {
    const updatedUser = { ...user, ...userData };
    localStorage.setItem('user', JSON.stringify(updatedUser));
    setUser(updatedUser);
  };

  // Rol yetkilerini kontrol et
  const hasPermission = (moduleName, action) => {
    if (!user || !user.yetkiler) return false;
    const module = user.yetkiler.find(y => y.modul === moduleName);
    if (!module) return false;
    return module[action] === true;
  };

  // Rolü kontrol et
  const hasRole = (role) => {
    if (!user) return false;
    return user.rol === role;
  };

  const value = {
    user,
    login,
    logout,
    loading,
    updateUser,
    hasPermission,
    hasRole,
    isAuthenticated: !!user,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default AuthContext;
