// src/services/apiService.js
import axios from "axios";

const API_BASE = "http://localhost:8080/api";

export const apiService = {
    // Lấy danh sách bàn
    getTables: () => axios.get(`${API_BASE}/tables`),

    // Lấy danh sách món ăn
    getProducts: () => axios.get(`${API_BASE}/products`),

    // [QUAN TRỌNG] Lấy đơn hàng hiện tại của bàn (Dùng để load lại khi F5)
    getCurrentOrder: (tableId) => axios.get(`${API_BASE}/orders/current/${tableId}`),

    // [QUAN TRỌNG] Lưu đơn hàng (Báo bếp / Lưu tạm)
    saveOrder: (tableId, items) => {
        // items format: [{ product: {id: 1}, quantity: 2 }]
        // Backend cần nhận list object { productId, quantity }
        const payload = items.map(item => ({
            productId: item.product.id,
            quantity: item.quantity,
            note: item.note || ""
        }));
        return axios.post(`${API_BASE}/orders/${tableId}/add`, payload);
    },

    // Thanh toán & Chốt đơn (Giải phóng bàn)
    checkout: (tableId, total, method) => {
        return axios.post(`${API_BASE}/orders/checkout`, {
            tableId,
            total,
            method, // "CASH", "QR", etc.
            status: "PAID"
        });
    }
};