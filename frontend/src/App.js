// import React, { useState, useEffect } from 'react';
// import AppRouter from './router';
// import Header from './components/show/header';
// import Footer from './components/show/footer';
// import { ChatProvider } from './contexts/ChatContext';
// import ChatLauncher from './components/Chat/ChatLauncher';
// import ScrollToTop from './utils/ScrollToTop';
// import { ChatWithAdminProvider } from './contexts/ChatWithAdminContext';
// import ChatWithAdminBox from './components/ChatWithAdmin/ChatWithAdminBox';
// // import './App.css';

// const App = () => {
//     const [menuOpen, setMenuOpen] = useState(false);
//     const userId = localStorage.getItem('userId');

//     useEffect(() => {
//         // Prevent scrolling when mobile menu is open
//         if (menuOpen) {
//             document.body.style.overflow = 'hidden';
//         } else {
//             document.body.style.overflow = '';
//         }

//         // Cleanup function
//         return () => {
//             document.body.style.overflow = '';
//         };
//     }, [menuOpen]);

//     return (
//         <>
//             <ScrollToTop />
//             <ChatProvider>
//             <ChatWithAdminProvider userId={userId}>
//                 <div className="app-container">
//                     <Header setMenuOpen={setMenuOpen} menuOpen={menuOpen} />
//                     <div className={`overlay ${menuOpen ? 'active' : ''}`} onClick={() => setMenuOpen(false)}></div>
//                     <main className="main-content">
//                         <AppRouter />
//                     </main>
//                     <Footer />
//                     <ChatLauncher />
//                     <ChatWithAdminBox />
//                 </div>
//             </ChatWithAdminProvider>   
//             </ChatProvider>
//         </>
//     );
// };

// export default App;

import React, { useState, useEffect } from 'react';
import AppRouter from './router';
import Header from './components/show/header';
import Footer from './components/show/footer';
import { ChatProvider } from './contexts/ChatContext';
import ChatLauncher from './components/Chat/ChatLauncher';
import ScrollToTop from './utils/ScrollToTop';
import { ChatWithAdminProvider } from './contexts/ChatWithAdminContext';
import { AdminChatProvider } from './contexts/AdminChatContext'; // Import AdminChatProvider mới
// import ChatWithAdminBox from './components/ChatWithAdmin/ChatWithAdminBox';
import ChatLauncher_WithAdmin from './components/ChatWithAdmin/ChatLauncher_withadmin';
// import './App.css';

const App = () => {
    const [menuOpen, setMenuOpen] = useState(false);
    const [userId, setUserId] = useState(null);
    const [userRole, setUserRole] = useState(null);

    // Lấy thông tin user từ localStorage
    useEffect(() => {
        const storedUserId = localStorage.getItem('userId');
        const storedUserRole = localStorage.getItem('userRole');
        
        if (storedUserId) {
            setUserId(Number(storedUserId));
        }
        if (storedUserRole) {
            setUserRole(storedUserRole);
        }
    }, []);

    useEffect(() => {
        // Prevent scrolling when mobile menu is open
        if (menuOpen) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = '';
        }

        // Cleanup function
        return () => {
            document.body.style.overflow = '';
        };
    }, [menuOpen]);

    return (
        <>
            <ScrollToTop />
            <ChatProvider>
                <ChatWithAdminProvider userId={userId}>
                    <AdminChatProvider> {/* Thêm AdminChatProvider */}
                        <div className="app-container">
                            <Header setMenuOpen={setMenuOpen} menuOpen={menuOpen} />
                            <div className={`overlay ${menuOpen ? 'active' : ''}`} onClick={() => setMenuOpen(false)}></div>
                            <main className="main-content">
                                <AppRouter />
                            </main>
                            <Footer />
                            
                            {/* Chỉ hiển thị chat components cho user (không phải admin) */}
                            {userRole !== 'admin' && (
                                <>
                                    <ChatLauncher />
                                    <ChatLauncher_WithAdmin/>
                                </>
                            )}
                        </div>
                    </AdminChatProvider>
                </ChatWithAdminProvider>   
            </ChatProvider>
        </>
    );
};

export default App;