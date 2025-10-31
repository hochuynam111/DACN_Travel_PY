import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import NotificationDropdown from '../Notification/NotificationDropdown'; 
import '../../styles/show/header.css';

const Header = () => {
    const [scrolled, setScrolled] = useState(false);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [userMenuOpen, setUserMenuOpen] = useState(false);
    const location = useLocation();
    const navigate = useNavigate();
    const { user, logout } = useAuth(); 

    useEffect(() => {
        const handleScroll = () => {
            setScrolled(window.scrollY > 50);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    useEffect(() => {
        if (mobileMenuOpen) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = 'unset';
        }
    }, [mobileMenuOpen]);

    useEffect(() => {
        setMobileMenuOpen(false);
        setUserMenuOpen(false);
    }, [location]);

    const handleLogout = () => {
        logout();
        navigate('/');
        setMobileMenuOpen(false);
        setUserMenuOpen(false);
    };

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (userMenuOpen && !event.target.closest('.user-dropdown')) {
                setUserMenuOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [userMenuOpen]);

    return (
        <header className={`modern-header ${scrolled ? 'scrolled' : ''}`}>
            <div className="header-container">
                {/* Logo */}
                <Link to="/" className="header-logo">
                    <img src="/logo1.png" alt="Phú Yên Travel" />
                    <span className="logo-text">PHÚ YÊN</span>
                </Link>

                {/* Desktop Navigation */}
                <nav className="header-nav">
                    <Link to="/" className="nav-item">
                        <i className="bi bi-house-door"></i>
                        <span>Trang chủ</span>
                    </Link>
                    <Link to="/locations" className="nav-item">
                        <i className="bi bi-geo-alt"></i>
                        <span>Điểm đến</span>
                    </Link>
                    <Link to="/plan" className="nav-item">
                        <i className="bi bi-calendar3"></i>
                        <span>Lập kế hoạch</span>
                    </Link>
                    <Link to="/about" className="nav-item">
                        <i className="bi bi-info-circle"></i>
                        <span>Giới thiệu</span>
                    </Link>
                    <Link to="/contact" className="nav-item">
                        <i className="bi bi-chat-dots"></i>
                        <span>Liên hệ</span>
                    </Link>
                </nav>

                {/* Right Actions */}
                <div className="header-actions">
                    {user ? (
                        <>
                            {/* Notification */}
                            <NotificationDropdown />
                            
                            {/* ✅ User Dropdown - FIXED */}
                            <div className="user-dropdown">
                                <button 
                                    className="user-trigger" 
                                    onClick={() => setUserMenuOpen(!userMenuOpen)}
                                >
                                    <img 
                                        src={user.avatar ? `http://localhost:5000${user.avatar}` : 'https://via.placeholder.com/40'} 
                                        alt="Avatar" 
                                        className="user-avatar" 
                                    />
                                    <span className="user-name">{user.username}</span>
                                    <i className={`bi bi-chevron-${userMenuOpen ? 'up' : 'down'}`}></i>
                                </button>

                                {/* ✅ Dropdown Menu - THÊM CLASS "show" */}
                                <div className={`dropdown-menu ${userMenuOpen ? 'show' : ''}`}>
                                    <Link to="/profile" onClick={() => setUserMenuOpen(false)} className="dropdown-item">
                                        <i className="bi bi-person"></i>
                                        <span>Tài khoản</span>
                                    </Link>
                                    <Link to="/user/my-tours" onClick={() => setUserMenuOpen(false)} className="dropdown-item">
                                        <i className="bi bi-suitcase-lg"></i>
                                        <span>Tour của tôi</span>
                                    </Link>
                                    {user.role === 'admin' && (
                                        <>
                                            <div className="dropdown-divider"></div>
                                            <Link to="/admin" onClick={() => setUserMenuOpen(false)} className="dropdown-item text-primary">
                                                <i className="bi bi-shield-lock"></i>
                                                <span>Quản lý Admin</span>
                                            </Link>
                                        </>
                                    )}
                                    <div className="dropdown-divider"></div>
                                    <button onClick={handleLogout} className="dropdown-item logout-btn">
                                        <i className="bi bi-box-arrow-right"></i>
                                        <span>Đăng xuất</span>
                                    </button>
                                </div>
                            </div>
                        </>
                    ) : (
                        <Link to="/login" className="login-btn">
                            <i className="bi bi-person-circle"></i>
                            <span>Đăng nhập</span>
                        </Link>
                    )}
                </div>

                {/* Mobile Toggle */}
                <button 
                    className={`mobile-toggle ${mobileMenuOpen ? 'active' : ''}`}
                    onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                >
                    <span></span>
                    <span></span>
                    <span></span>
                </button>
            </div>

            {/* Mobile Menu */}
            {mobileMenuOpen && (
                <>
                    <div className="mobile-overlay" onClick={() => setMobileMenuOpen(false)}></div>
                    <div className="mobile-menu">
                        <div className="mobile-menu-header">
                            <img src="/logo1.png" alt="Logo" />
                            <span>PHÚ YÊN TRAVEL</span>
                        </div>
                        <nav className="mobile-nav">
                            <Link to="/" onClick={() => setMobileMenuOpen(false)}>
                                <i className="bi bi-house-door"></i>
                                Trang chủ
                            </Link>
                            <Link to="/locations" onClick={() => setMobileMenuOpen(false)}>
                                <i className="bi bi-geo-alt"></i>
                                Điểm đến
                            </Link>
                            <Link to="/plan" onClick={() => setMobileMenuOpen(false)}>
                                <i className="bi bi-calendar3"></i>
                                Lập kế hoạch
                            </Link>
                            <Link to="/about" onClick={() => setMobileMenuOpen(false)}>
                                <i className="bi bi-info-circle"></i>
                                Giới thiệu
                            </Link>
                            <Link to="/contact" onClick={() => setMobileMenuOpen(false)}>
                                <i className="bi bi-chat-dots"></i>
                                Liên hệ
                            </Link>
                            {user && (
                                <>
                                    <div className="mobile-divider"></div>
                                    <Link to="/profile" onClick={() => setMobileMenuOpen(false)}>
                                        <i className="bi bi-person"></i>
                                        Tài khoản
                                    </Link>
                                    <Link to="/user/my-tours" onClick={() => setMobileMenuOpen(false)}>
                                        <i className="bi bi-suitcase-lg"></i>
                                        Tour của tôi
                                    </Link>
                                    {user.role === 'admin' && (
                                        <Link to="/admin" onClick={() => setMobileMenuOpen(false)}>
                                            <i className="bi bi-shield-lock"></i>
                                            Quản lý Admin
                                        </Link>
                                    )}
                                    <button onClick={handleLogout} className="mobile-logout">
                                        <i className="bi bi-box-arrow-right"></i>
                                        Đăng xuất
                                    </button>
                                </>
                            )}
                        </nav>
                    </div>
                </>
            )}
        </header>
    );
};

export default Header;