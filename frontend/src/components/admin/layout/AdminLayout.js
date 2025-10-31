import React, { useState, useEffect } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../../contexts/AuthContext';
import AdminSidebar from './AdminSidebar';
import AdminHeader from './AdminHeader';
import '../../../styles/admin/AdminLayout.css';

const AdminLayout = () => {
  const { user, loading } = useAuth(); 
  const location = useLocation();
  const [activePageName, setActivePageName] = useState('');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  const toggleSidebar = () => setIsSidebarCollapsed(!isSidebarCollapsed);

  useEffect(() => {
    const path = location.pathname;
    
    if (path.startsWith('/admin/users')) {
      setActivePageName('Quản lý người dùng');
    } else if (path.startsWith('/admin/locations')) {
      setActivePageName('Quản lý địa điểm');
    } else if (path.startsWith('/admin/tours')) {
      setActivePageName('Quản lý tour');
    } else if (path.startsWith('/admin/chat')) {
      setActivePageName('Quản lý chat');
    } else if (path.startsWith('/admin/notifications')) {
      setActivePageName('Quản lý thông báo');
    } else {
      setActivePageName(''); 
    }
  }, [location.pathname]);

  // ✅ Hiển thị loading khi đang khôi phục user
  if (loading) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
        fontSize: '1.2rem',
        color: '#666'
      }}>
        <i className="bi bi-arrow-repeat" style={{ marginRight: '8px', animation: 'spin 1s linear infinite' }}></i>
        Đang tải...
      </div>
    );
  }

  // ✅ Kiểm tra quyền SAU KHI loading xong
  if (!user || user.role !== 'admin') {
    console.log('[AdminLayout] Access denied - redirecting to home');
    return <Navigate to="/" replace />;
  }

  return (
    <div className="admin-wrapper">
      <AdminSidebar isCollapsed={isSidebarCollapsed} />
      <div className={`admin-main ${isSidebarCollapsed ? 'expanded' : ''}`}>
        <AdminHeader onToggleSidebar={toggleSidebar} activePageName={activePageName} />
        <div className="admin-content">
          <div className="container-fluid">
            <Outlet />
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminLayout;