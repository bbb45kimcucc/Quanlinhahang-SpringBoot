import axios from "axios";

export const API_BASE = "http://localhost:8080/api";
export const SOCKET_URL = "http://localhost:8080/ws";

export const apiClient = axios.create({
    baseURL: API_BASE,
    headers: {
        "Content-Type": "application/json"
    }
});
apiClient.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem("accessToken") || localStorage.getItem("token"); 
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);
apiClient.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response && error.response.status === 401) {
            console.error("Phiên đăng nhập hết hạn hoặc không có quyền.");
        }
        return Promise.reject(error);
    }
);
// ------------------------------------------

// Hàm format tiền Việt Nam
export const formatMoney = (amount) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);
};