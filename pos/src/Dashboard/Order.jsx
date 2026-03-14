import React, { useState, useEffect, useRef, useCallback } from "react";
// 1. Dùng apiClient giống Category để tự động gửi kèm Token
import { apiClient } from "../api/api";
import { Printer, Search, RefreshCw, Trash2, Shield, AlertTriangle, Clock } from "lucide-react";
import toast, { Toaster } from 'react-hot-toast';

const PATH_ORDER = "/orders";

export default function OrderListAdmin() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [orderDetails, setOrderDetails] = useState([]);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [orderToDelete, setOrderToDelete] = useState(null);
  const [deleteReason, setDeleteReason] = useState("");
  const printRef = useRef();

  // Lấy danh sách đơn hàng
  const fetchOrders = useCallback(async () => {
    try {
      setLoading(true);
      // Dùng apiClient giống Category
      const res = await apiClient.get(PATH_ORDER);
      const sorted = (res.data || []).sort((a, b) => new Date(b.orderDate || 0) - new Date(a.orderDate || 0));
      setOrders(sorted);
    } catch (err) {
      console.error("Lỗi tải đơn hàng:", err);
      toast.error("Không tải được danh sách đơn hàng!");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOrders();
    const interval = setInterval(fetchOrders, 30000); // Tự động làm mới mỗi 30s
    return () => clearInterval(interval);
  }, [fetchOrders]);

  // Chi tiết đơn hàng
  const fetchOrderDetails = async (orderId) => {
    try {
      const res = await apiClient.get(`/order-details/order/${orderId}`);
      setOrderDetails(res.data || []);
    } catch (err) {
      setOrderDetails([]);
    }
  };

  const openDetail = async (order) => {
    setSelectedOrder(order);
    await fetchOrderDetails(order.id);
  };

  // Xóa đơn hàng (Giống logic xóa của Category nhưng có thêm Modal lý do)
  const executeDelete = async () => {
    if (!deleteReason.trim()) {
      toast.error("Vui lòng nhập lý do xóa!");
      return;
    }
    try {
      setLoading(true);
      await apiClient.delete(`${PATH_ORDER}/${orderToDelete.id}`);
      toast.success(`Đã xóa đơn hàng #${orderToDelete.id}`);
      fetchOrders();
      setShowDeleteModal(false);
      setOrderToDelete(null);
    } catch (err) {
      toast.error("Xóa thất bại! Kiểm tra quyền hạn.");
    } finally {
      setLoading(false);
    }
  };

  // Filter tìm kiếm
  const filteredOrders = orders.filter(order => {
    const search = searchTerm.toLowerCase();
    const matchesSearch = (order?.id?.toString() || "").includes(search) || (order?.tableNumber || "").toLowerCase().includes(search);
    const matchesStatus = statusFilter === "ALL" || order?.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getStatusBadge = (status) => {
    const map = {
      PAID: ["Đã thanh toán", "bg-emerald-100 text-emerald-800"],
      OCCUPIED: ["Đang ngồi", "bg-purple-100 text-purple-800"],
      CANCELLED: ["Đã hủy", "bg-red-100 text-red-800"],
      COMPLETED: ["Hoàn thành", "bg-green-100 text-green-800"],
    };
    const [label, bg] = map[status] || [status || "N/A", "bg-gray-100 text-gray-800"];
    return <span className={`px-3 py-1 rounded-full text-xs font-bold ${bg}`}>{label}</span>;
  };

  return (
    <div className="p-6 bg-gray-100 min-h-screen">
      <Toaster position="top-right" />

      <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Quản Lý Đơn Hàng</h1>
          <p className="text-gray-500 text-sm">Xem và quản lý lịch sử thanh toán</p>
        </div>
        <button onClick={fetchOrders} className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-md hover:bg-gray-50 shadow-sm transition">
          <RefreshCw size={18} className={loading ? "animate-spin" : ""} /> Làm mới
        </button>
      </div>

      {/* --- BỘ LỌC TÌM KIẾM --- */}
      <div className="bg-white p-4 rounded-lg shadow-md mb-6 flex flex-col md:flex-row gap-4 border border-gray-200">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-2.5 text-gray-400" size={20} />
          <input
            type="text"
            placeholder="Tìm mã đơn hoặc số bàn..."
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500 outline-none"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <select
          className="px-4 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500 outline-none"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="ALL">Tất cả trạng thái</option>
          <option value="PAID">Đã thanh toán</option>
          <option value="OCCUPIED">Đang ngồi</option>
          <option value="CANCELLED">Đã hủy</option>
          <option value="COMPLETED">Hoàn thành</option>
        </select>
      </div>

      {/* --- DANH SÁCH BẢNG (Giống style Category) --- */}
      <div className="bg-white rounded-lg shadow overflow-hidden border border-gray-200">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Mã Đơn / Bàn</th>
              <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Thời gian</th>
              <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Tổng tiền</th>
              <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Trạng thái</th>
              <th className="px-6 py-3 text-right text-xs font-bold text-gray-500 uppercase tracking-wider">Hành động</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {filteredOrders.length > 0 ? (
              filteredOrders.map((order) => (
                <tr key={order.id} className="hover:bg-gray-50 transition">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-bold text-gray-900">#{order.id}</div>
                    <div className="text-xs text-indigo-600">Bàn {order.tableNumber || "Mang về"}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                    {order.orderDate ? new Date(order.orderDate).toLocaleString('vi-VN') : "--"}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-red-600">
                    {(order.totalAmount ?? 0).toLocaleString('vi-VN')} đ
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">{getStatusBadge(order.status)}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <button onClick={() => openDetail(order)} className="text-indigo-600 hover:text-indigo-900 mr-4 font-semibold">
                      Chi tiết
                    </button>
                    <button onClick={() => { setOrderToDelete(order); setShowDeleteModal(true); }} className="text-red-600 hover:text-red-900 font-semibold">
                      Xóa
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={5} className="text-center py-8 text-gray-500">Không tìm thấy đơn hàng nào.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* --- MODAL XÓA --- */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
            <h3 className="text-xl font-bold text-red-600 mb-2">Xác nhận xóa đơn hàng</h3>
            <p className="text-gray-600 mb-4 text-sm">Bạn đang thực hiện xóa đơn hàng <span className="font-bold">#{orderToDelete?.id}</span>. Hành động này không thể hoàn tác.</p>
            <textarea
              className="w-full p-2 border border-gray-300 rounded mb-4 text-sm outline-none focus:ring-1 focus:ring-red-500"
              placeholder="Nhập lý do xóa (Bắt buộc)..."
              value={deleteReason}
              onChange={(e) => setDeleteReason(e.target.value)}
            />
            <div className="flex justify-end gap-3">
              <button onClick={() => setShowDeleteModal(false)} className="px-4 py-2 text-gray-500 hover:text-gray-700 font-medium">Hủy</button>
              <button onClick={executeDelete} disabled={loading} className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 font-bold transition">
                {loading ? "Đang xóa..." : "XÓA VĨNH VIỄN"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* --- CHI TIẾT ĐƠN HÀNG (Hơi khác Category vì có In Bill) --- */}
      {selectedOrder && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-4 border-b flex justify-between items-center sticky top-0 bg-white">
              <h2 className="text-xl font-bold">Chi tiết đơn #{selectedOrder.id}</h2>
              <button onClick={() => setSelectedOrder(null)} className="text-2xl text-gray-400 hover:text-gray-600">&times;</button>
            </div>
            <div className="p-6">
              <div className="grid grid-cols-2 gap-4 mb-6 bg-gray-50 p-4 rounded-md text-sm">
                <div><span className="text-gray-500">Bàn:</span> <span className="font-bold">{selectedOrder.tableNumber || "Mang về"}</span></div>
                <div><span className="text-gray-500">Ngày tạo:</span> <span className="font-bold">{new Date(selectedOrder.orderDate).toLocaleString('vi-VN')}</span></div>
                <div><span className="text-gray-500">Trạng thái:</span> {getStatusBadge(selectedOrder.status)}</div>
                <div><span className="text-gray-500">Tổng tiền:</span> <span className="font-bold text-red-600">{(selectedOrder.totalAmount ?? 0).toLocaleString('vi-VN')} đ</span></div>
              </div>

              <table className="w-full text-sm mb-6">
                <thead className="bg-gray-100 text-gray-600">
                  <tr>
                    <th className="p-2 text-left">Món</th>
                    <th className="p-2 text-center">SL</th>
                    <th className="p-2 text-right">Thành tiền</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {orderDetails.map((item, idx) => (
                    <tr key={idx}>
                      <td className="p-2">
                        {item.productName || item.dishName || item.name || "Món không tên"}
                      </td>
                      <td className="p-2 text-center">x{item.quantity}</td>
                      <td className="p-2 text-right">{(item.price * item.quantity).toLocaleString('vi-VN')} đ</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <button className="w-full py-3 bg-indigo-600 text-white rounded font-bold hover:bg-indigo-700 flex items-center justify-center gap-2">
                <Printer size={20} /> IN HÓA ĐƠN
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}