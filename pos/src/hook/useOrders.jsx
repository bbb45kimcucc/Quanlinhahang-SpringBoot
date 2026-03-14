// src/hooks/useOrders.js

import { useState, useEffect } from 'react';
import axios from 'axios';

const API_BASE = "http://localhost:8080/api";

export const useOrders = (limit = 10) => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchOrders = async () => {
        setLoading(true);
        setError(null);
        try {
            // Giả định Backend hỗ trợ lấy lịch sử (history)
            const response = await axios.get(`${API_BASE}/orders/history`);
            
            // Lọc và Sắp xếp: Lấy 'limit' đơn hàng mới nhất
            const sortedOrders = response.data
                .sort((a, b) => new Date(b.orderDate) - new Date(a.orderDate))
                .slice(0, limit); // Lấy N đơn hàng đầu tiên

            setOrders(sortedOrders.map(order => ({
                id: order.id,
                table: `Bàn ${order.tableNumber}`,
                total: order.total,
                status: order.paymentStatus, // Sử dụng paymentStatus làm trạng thái
                type: 'POS', // Giả định là đơn từ POS/Client
                // Thêm thuộc tính khác nếu cần (ví dụ: orderDate)
            })));
        } catch (e) {
            console.error("Lỗi lấy đơn hàng:", e);
            setError("Không thể tải đơn hàng gần nhất.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchOrders();
    }, [limit]);

    return { orders, loading, error, refetch: fetchOrders };
};