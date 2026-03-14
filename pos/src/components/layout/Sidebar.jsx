// src/components/Layout/Sidebar.jsx
import React from 'react';
import { NavLink } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
    faTachometerAlt, faReceipt, faUtensils, faWarehouse,
    faChartLine, faUsers, faCog, faStore
} from '@fortawesome/free-solid-svg-icons';

const Sidebar = () => {
    const navItems = [
        { path: '/admin/dashboards', icon: faTachometerAlt, label: 'Dashboard' },
        { path: '/admin/orders', icon: faReceipt, label: 'Quản Lý Đơn Hàng' },
        { path: '/admin/products', icon: faUtensils, label: 'Quản Lý Menu' },
        { path: '/admin/categorys', icon: faUtensils, label: 'Quản Lý Danh Mục' },
        { path: '/admin/inventorys', icon: faWarehouse, label: 'Quản Lý Kho' },
        { path: '/admin/recipe', icon: faWarehouse, label: 'Quản Lý Định lượng' },
        { path: '/admin/users', icon: faStore, label: 'Danh sách nhân viên' },
        { path: '/admin/staff', icon: faUsers, label: 'Quản Lý Nhân Viên' },
        { path: '/admin/tablelist', icon: faChartLine, label: 'Danh sách bàn' },
        { path: '/admin/tables', icon: faStore, label: 'Sơ Đồ Bàn' },

    ];

    return (
        <div className="w-64 bg-gray-800 text-gray-300 flex flex-col h-screen fixed">
            <div className="p-6 text-center border-b border-gray-700">
                <h3 className="text-2xl font-bold text-yellow-400">🍕 Admin Nhà Hàng</h3>
            </div>
            <nav className="flex-grow mt-4">
                {navItems.map((item) => (
                    <NavLink
                        key={item.path}
                        to={item.path}
                        className={({ isActive }) =>
                            `flex items-center py-3 px-6 text-lg hover:bg-gray-700 hover:text-white 
                            ${isActive ? 'bg-gray-700 text-white border-l-4 border-yellow-400' : ''}`
                        }
                    >
                        <FontAwesomeIcon icon={item.icon} className="mr-3" />
                        <span>{item.label}</span>
                    </NavLink>
                ))}
            </nav>
            <div className="p-6 border-t border-gray-700">
                <NavLink
                    to="/settings"
                    className={({ isActive }) =>
                        `flex items-center py-3 px-6 text-lg hover:bg-gray-700 hover:text-white 
                        ${isActive ? 'bg-gray-700 text-white border-l-4 border-yellow-400' : ''}`
                    }
                >
                    <FontAwesomeIcon icon={faCog} className="mr-3" />
                    <span>Cài Đặt Chung</span>
                </NavLink>
            </div>
        </div>
    );
};

export default Sidebar;