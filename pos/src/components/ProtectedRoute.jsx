import React from 'react';
import { Navigate } from 'react-router-dom';

const ProtectedRoute = ({ children }) => {
    // PHẢI ĐỔI THÀNH 'token' cho khớp với LoginPage và api.js
    const token = localStorage.getItem('token');

    if (!token) {
        // Nếu không có Token, chuyển ngay sang trang /login
        return <Navigate to="/login" replace />;
    }

    // Nếu có Token, cho phép vào trang Admin
    return children;
};

export default ProtectedRoute;