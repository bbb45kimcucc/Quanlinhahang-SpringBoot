import React, { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import SockJS from 'sockjs-client';
import Stomp from 'stompjs';
import { useNavigate } from 'react-router-dom';
import {
    Eye, LogOut, UserCircle, RefreshCcw, CheckCircle, Trash2, X, ShoppingBag, Clock, MapPin
} from 'lucide-react';

const DashboardEmp = () => {
    const [tables, setTables] = useState([]);
    const [allOrders, setAllOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [showLogoutModal, setShowLogoutModal] = useState(false);

    const navigate = useNavigate();
    const staffName = localStorage.getItem('userDisplayName') || 'Nhân viên';
    const staffId = localStorage.getItem('userId');
    const API_BASE_URL = "http://localhost:8080/api";

    const [stats, setStats] = useState({
        personalRevenue: 0,
        personalOrdersCount: 0,
        occupiedCount: 0,
        activeTables: []
    });

    const [hiddenOrderIds, setHiddenOrderIds] = useState(() => {
        const saved = localStorage.getItem('hidden_orders');
        return saved ? JSON.parse(saved) : [];
    });

    // 1. Lọc đơn hàng hiển thị trong ngày
    const visibleOrders = useMemo(() => {
        const now = new Date();
        const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();

        return allOrders.filter(order => {
            const orderTime = new Date(order.checkOutTime || order.createdAt).getTime();
            const isToday = orderTime >= startOfToday;
            const isNotHidden = !hiddenOrderIds.includes(order.id);
            return isToday && isNotHidden;
        });
    }, [allOrders, hiddenOrderIds]);

    // 2. Hàm ẩn đơn hàng
    const handleHideOrder = (orderId) => {
        if (window.confirm(`Xác nhận ẩn đơn hàng #${orderId} khỏi danh sách tạm thời?`)) {
            setHiddenOrderIds(prev => {
                const newIds = [...prev, orderId];
                localStorage.setItem('hidden_orders', JSON.stringify(newIds));
                return newIds;
            });
        }
    };

    // 3. Hàm lấy dữ liệu
    const fetchAllData = async () => {
        try {
            const config = {
                headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` }
            };

            const [ordersRes, tablesRes] = await Promise.all([
                axios.get(`${API_BASE_URL}/orders/history`, config),
                axios.get(`${API_BASE_URL}/tables`, config)
            ]);

            const orders = ordersRes.data || [];
            const tablesData = tablesRes.data || [];
            const now = new Date();
            const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();

            const myOrdersToday = orders.filter(order => {
                const orderTime = new Date(order.checkOutTime || order.createdAt).getTime();
                const isToday = orderTime >= startOfToday;
                const isMine = String(order.staffId) === String(staffId);
                const isPaid = order.status === "PAID" || order.status === "HOÀN THÀNH";
                return isToday && isMine && isPaid;
            });

            const myRevenue = myOrdersToday.reduce((sum, order) => sum + (order.totalAmount || 0), 0);
            const activeTables = tablesData.filter(t => t.status === 'OCCUPIED' || t.status === 'ĐANG DÙNG');

            setAllOrders([...orders].sort((a, b) => b.id - a.id));
            setTables(tablesData);
            setStats({
                personalRevenue: myRevenue,
                personalOrdersCount: myOrdersToday.length,
                occupiedCount: activeTables.length,
                activeTables
            });
            setLoading(false);
        } catch (error) {
            console.error("Lỗi tải dữ và cập nhật:", error);
            setLoading(false);
        }
    };

    // 4. Reset bàn
    const handleCleanTable = async (tableId) => {
        if (!window.confirm("Xác nhận bàn đã được dọn sạch?")) return;
        try {
            const config = { headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` } };
            await axios.post(`${API_BASE_URL}/tables/${tableId}/reset`, {}, config);
            fetchAllData();
        } catch (error) {
            console.error("Lỗi dọn bàn:", error);
        }
    };

    const confirmLogout = () => {
        localStorage.clear();
        navigate('/login-staff');
    };

    useEffect(() => {
        if (!localStorage.getItem('accessToken')) {
            navigate('/login-staff');
            return;
        }
        fetchAllData();
        const socket = new SockJS(`http://localhost:8080/ws`);
        const client = Stomp.over(socket);
        client.debug = null;
        client.connect({}, () => {
            client.subscribe("/topic/table-updates", fetchAllData);
            client.subscribe("/topic/order-updates", fetchAllData);
        });
        return () => { if (client.connected) client.disconnect(); };
    }, []);

    if (loading) return <div className="p-10 text-center font-bold text-gray-500 animate-pulse">Đang kết nối Golden Daisy...</div>;

    return (
        <div className="p-8 bg-[#f8f9fa] min-h-screen font-sans">
            {/* TOP BAR */}
            <div className="flex justify-between items-center mb-8 bg-white p-4 rounded-2xl shadow-sm border border-gray-100">
                <h1 className="text-2xl font-extrabold text-gray-800 flex items-center gap-3">
                    <span className="bg-indigo-600 text-white p-2 rounded-lg text-sm">GD</span>
                    Điều phối ca trực
                </h1>
                <div className="flex items-center gap-6">
                    <div className="text-right hidden sm:block border-r pr-6 border-gray-100">
                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Nhân viên trực</p>
                        <div className="flex items-center gap-2 justify-end mt-1">
                            <span className="text-sm font-bold text-gray-700">{staffName}</span>
                            <UserCircle size={20} className="text-indigo-500" />
                        </div>
                    </div>
                    <button onClick={() => setShowLogoutModal(true)} className="flex items-center gap-2 bg-rose-50 text-rose-600 px-5 py-2.5 rounded-xl hover:bg-rose-600 hover:text-white transition-all font-bold text-sm border border-rose-100">
                        <LogOut size={18} /> Đăng xuất
                    </button>
                </div>
            </div>

            {/* THỐNG KÊ NHANH */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
                <div className="bg-white p-6 rounded-2xl shadow-sm border-b-4 border-blue-500">
                    <p className="text-gray-400 text-[10px] font-bold uppercase mb-2">Doanh thu cá nhân</p>
                    <h3 className="text-3xl font-black text-blue-600">{stats.personalRevenue.toLocaleString('vi-VN')}đ</h3>
                </div>
                <div className="bg-white p-6 rounded-2xl shadow-sm border-b-4 border-green-500">
                    <p className="text-gray-400 text-[10px] font-bold uppercase mb-2">Đơn đã hoàn thành</p>
                    <h3 className="text-3xl font-black text-green-500">{stats.personalOrdersCount} đơn</h3>
                </div>
                <div className="bg-white p-6 rounded-2xl shadow-sm border-b-4 border-orange-500">
                    <p className="text-gray-400 text-[10px] font-bold uppercase mb-2">Bàn cần dọn</p>
                    <h3 className="text-3xl font-black text-orange-500">{stats.occupiedCount} bàn</h3>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* BÀN CHƯA DỌN */}
                <div className="lg:col-span-4 bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden h-fit">
                    <div className="p-5 border-b font-bold text-gray-700 bg-gray-50/50 flex justify-between">
                        <span>Bàn chờ dọn dẹp</span>
                        <span className="bg-orange-100 text-orange-600 px-2 py-0.5 rounded text-xs">{stats.occupiedCount}</span>
                    </div>
                    <div className="p-4 space-y-3 max-h-[400px] overflow-y-auto">
                        {stats.activeTables.length > 0 ? (
                            stats.activeTables.map(table => (
                                <div key={table.id} className="flex justify-between items-center p-4 bg-slate-50 rounded-xl border border-slate-100">
                                    <span className="font-bold text-slate-700">{table.name}</span>
                                    <button onClick={() => handleCleanTable(table.id)} className="p-2 bg-emerald-100 text-emerald-600 rounded-lg hover:bg-emerald-600 hover:text-white transition-all">
                                        <RefreshCcw size={14} />
                                    </button>
                                </div>
                            ))
                        ) : (
                            <div className="text-center py-10 italic text-gray-400 text-sm">Hiện không có bàn trống cần dọn</div>
                        )}
                    </div>
                </div>

                {/* DANH SÁCH ĐƠN HÀNG */}
                <div className="lg:col-span-8 bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                    <div className="p-5 border-b font-bold text-gray-700 bg-gray-50/50">Lịch sử đơn hàng hôm nay</div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-gray-50 text-[10px] uppercase text-gray-400 font-bold border-b">
                                <tr>
                                    <th className="px-6 py-4">Mã đơn</th>
                                    <th className="px-6 py-4">Vị trí</th>
                                    <th className="px-6 py-4">Thời gian</th>
                                    <th className="px-6 py-4">Thành tiền</th>
                                    <th className="px-6 py-4 text-center">Thao tác</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50">
                                {visibleOrders.map(order => (
                                    <tr key={order.id} className="text-sm hover:bg-indigo-50/30 transition-colors">
                                        <td className="px-6 py-4 font-bold text-indigo-600">#{order.id}</td>
                                        <td className="px-6 py-4 font-medium">{order.tableName || "Mang về"}</td>
                                        <td className="px-6 py-4 text-[11px] text-slate-500">
                                            {new Date(order.checkOutTime || order.createdAt).toLocaleTimeString('vi-VN', {hour: '2-digit', minute:'2-digit'})}
                                        </td>
                                        <td className="px-6 py-4 font-bold text-gray-800">{(order.totalAmount || 0).toLocaleString('vi-VN')}đ</td>
                                        <td className="px-6 py-4">
                                            <div className="flex justify-center gap-2">
                                                <button onClick={() => setSelectedOrder(order)} className="p-2 bg-indigo-50 text-indigo-600 rounded-lg hover:bg-indigo-600 hover:text-white transition-all">
                                                    <Eye size={16} />
                                                </button>
                                                <button onClick={() => handleHideOrder(order.id)} className="p-2 bg-rose-50 text-rose-400 rounded-lg hover:text-rose-600">
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {/* MODAL CHI TIẾT ĐƠN HÀNG */}
            {selectedOrder && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[60] p-4">
                    <div className="bg-white rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
                        <div className="p-6 border-b flex justify-between items-center bg-gray-50">
                            <div>
                                <h2 className="text-xl font-black text-gray-800 flex items-center gap-2">
                                    <ShoppingBag className="text-indigo-600" /> Chi tiết đơn #{selectedOrder.id}
                                </h2>
                                <p className="text-[11px] text-gray-400 mt-1 uppercase font-bold tracking-wider">Nhân viên: {selectedOrder.staffName || 'Hệ thống'}</p>
                            </div>
                            <button onClick={() => setSelectedOrder(null)} className="p-2 hover:bg-gray-200 rounded-full transition-colors">
                                <X size={20} />
                            </button>
                        </div>
                        
                        <div className="p-6">
                            <div className="flex flex-wrap gap-4 mb-6 pb-4 border-b border-gray-100">
                                <div className="flex items-center gap-2 text-sm text-gray-600 bg-gray-100 px-3 py-1.5 rounded-lg">
                                    <Clock size={14} />
                                    <span>{new Intl.DateTimeFormat('vi-VN', { hour: '2-digit', minute: '2-digit', second: '2-digit', day: '2-digit', month: '2-digit', year: 'numeric' }).format(new Date(selectedOrder.checkOutTime || selectedOrder.createdAt))}</span>
                                </div>
                                <div className="flex items-center gap-2 text-sm text-gray-600 bg-gray-100 px-3 py-1.5 rounded-lg">
                                    <MapPin size={14} />
                                    <span>{selectedOrder.tableName || "Mang về"}</span>
                                </div>
                            </div>

                            <div className="space-y-3 max-h-[300px] overflow-y-auto pr-2">
                                <p className="text-[10px] font-bold text-gray-400 uppercase">Sản phẩm đã gọi</p>
                                {(selectedOrder.orderItems || selectedOrder.items || []).map((item, idx) => (
                                    <div key={idx} className="flex justify-between items-center py-3 border-b border-dashed border-gray-100 last:border-0">
                                        <div className="flex gap-3 items-center">
                                            <span className="bg-indigo-600 text-white w-6 h-6 flex items-center justify-center rounded-md text-[10px] font-bold">{item.quantity}</span>
                                            <span className="text-sm font-bold text-gray-700">{item.productName || item.dishName}</span>
                                        </div>
                                        <span className="text-sm font-bold text-indigo-600">{(item.price * item.quantity).toLocaleString('vi-VN')}đ</span>
                                    </div>
                                ))}
                            </div>

                            <div className="mt-8 p-4 bg-indigo-50 rounded-2xl flex justify-between items-center">
                                <span className="text-gray-600 font-bold">Tổng thanh toán</span>
                                <span className="text-2xl font-black text-indigo-700">{selectedOrder.totalAmount?.toLocaleString('vi-VN')}đ</span>
                            </div>
                        </div>

                        <div className="p-4 bg-white">
                            <button onClick={() => setSelectedOrder(null)} className="w-full py-3 bg-gray-900 text-white rounded-xl font-bold hover:bg-black transition-all shadow-md">
                                Xác nhận và đóng
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* MODAL ĐĂNG XUẤT TỔNG KẾT */}
            {showLogoutModal && (
                <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-3xl w-full max-w-sm p-8 shadow-2xl">
                        <h2 className="text-2xl font-black text-center mb-6">Kết ca làm việc</h2>
                        <div className="space-y-4 mb-8">
                            <div className="flex justify-between bg-gray-50 p-4 rounded-xl">
                                <span className="text-gray-500 font-medium">Đơn đã chốt</span>
                                <span className="font-black">{stats.personalOrdersCount} đơn</span>
                            </div>
                            <div className="flex justify-between bg-indigo-50 p-4 rounded-xl border border-indigo-100">
                                <span className="text-indigo-600 font-medium">Doanh thu thu về</span>
                                <span className="font-black text-indigo-700">{stats.personalRevenue.toLocaleString('vi-VN')}đ</span>
                            </div>
                        </div>
                        <div className="flex gap-3">
                            <button onClick={() => setShowLogoutModal(false)} className="flex-1 py-3 rounded-xl bg-gray-100 font-bold text-gray-600">Quay lại</button>
                            <button onClick={confirmLogout} className="flex-1 py-3 rounded-xl bg-rose-600 text-white font-bold shadow-lg shadow-rose-200">Xác nhận</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default DashboardEmp;