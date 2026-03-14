import React from 'react';
import { Outlet } from 'react-router-dom'; // <--- Import cái này
import Sidebar from './Sidebar';

const MainLayout = () => {
    return (
        <div className="flex">
            <Sidebar />
            <div className="flex-1 ml-64 p-8 bg-gray-100 min-h-screen">
                <Outlet />
            </div>
        </div>
    );
};

export default MainLayout;