// src/components/LatestOrders.jsx

import React from 'react';
import { useOrders } from '../hooks/useOrders'; // 📢 Nhớ chỉnh sửa đường dẫn
import { Receipt } from 'lucide-react'; // Thay thế Receipt bằng icon tương ứng nếu cần

// Hàm helper để xác định màu sắc trạng thái (Bạn cần định nghĩa hàm này)
const getStatusColor = (status) => {
    switch (status) {
        case 'PAID':
            return 'bg-green-100 text-green-800';
        case 'OCCUPIED':
            return 'bg-yellow-100 text-yellow-800';
        default:
            return 'bg-gray-100 text-gray-800';
    }
};

export default function LatestOrders() {
    // 📢 Gọi Hook và lấy 5 đơn hàng gần nhất
    const { orders, loading, error, refetch } = useOrders(5); 

    if (loading) {
        return (
            <div className="lg:col-span-2 bg-white rounded-xl shadow-lg border border-gray-100 p-5 text-center text-gray-500">
                Đang tải đơn hàng gần nhất...
            </div>
        );
    }

    if (error) {
        return (
            <div className="lg:col-span-2 bg-red-50 rounded-xl border border-red-200 p-5 text-red-800">
                Lỗi: {error}
                <button onClick={refetch} className="ml-4 text-sm underline">Thử lại</button>
            </div>
        );
    }
    
    // 📢 Đây là cấu trúc JSX bạn đã cung cấp ban đầu
    return (
        <div className="lg:col-span-2 bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden">
            <div className="p-5 border-b border-gray-100 flex justify-between items-center">
                <h2 className="font-bold text-xl text-gray-800 flex items-center gap-2">
                    {/* Giả định có component Receipt hoặc icon */}
                    <Receipt size={20} /> Đơn hàng gần nhất
                </h2>
                <button 
                    onClick={() => console.log('Chuyển hướng đến trang /admin/orders')} 
                    className="text-indigo-600 text-sm font-medium hover:underline"
                >
                    Xem tất cả
                </button>
            </div>
            
            <div className="overflow-x-auto">
                <table className="w-full text-left text-sm text-gray-600">
                    <thead className="bg-gray-50 text-gray-700 uppercase font-semibold text-xs">
                        <tr>
                            <th className="px-5 py-3">Mã đơn</th>
                            <th className="px-5 py-3">Khu vực/Bàn</th>
                            <th className="px-5 py-3">Tổng tiền</th>
                            <th className="px-5 py-3">Trạng thái</th>
                            <th className="px-5 py-3">Loại</th>
                            <th className="px-5 py-3">Hành động</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {orders.length > 0 ? (
                            orders.map((order, idx) => (
                                <tr key={idx} className="hover:bg-gray-50 transition">
                                    <td className="px-5 py-4 font-medium text-gray-900">#{order.id}</td>
                                    <td className="px-5 py-4 font-medium text-gray-800">
                                        {order.table} 
                                    </td>
                                    <td className="px-5 py-4 font-bold text-gray-700">
                                        {order.total.toLocaleString('vi-VN')}đ
                                    </td>
                                    <td className="px-5 py-4">
                                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(order.status)}`}>
                                            {order.status}
                                        </span>
                                    </td>
                                    <td className="px-5 py-4 text-gray-500">{order.type}</td>
                                    <td className="px-5 py-4">
                                        <button className="text-gray-400 hover:text-indigo-600" onClick={() => alert(`Xem chi tiết đơn ${order.id}`)}>
                                            Chi tiết
                                        </button>
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr><td colSpan="6" className="text-center py-6 text-gray-400">Chưa có đơn hàng nào trong danh sách gần nhất.</td></tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}