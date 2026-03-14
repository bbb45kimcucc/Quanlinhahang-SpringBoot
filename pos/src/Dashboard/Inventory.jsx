import React, { useState, useEffect, useCallback } from "react";
// 1. Dùng apiClient thay vì axios để tự động đính kèm Token
import { apiClient } from "../api/api"; 
import SockJS from 'sockjs-client';
import Stomp from 'stompjs';
import { Package, PlusCircle, Trash2, Edit3, AlertCircle, RefreshCw, DollarSign } from "lucide-react";
import toast, { Toaster } from 'react-hot-toast';

const UNIT_OPTIONS = ["kg", "g", "lít", "ml", "con", "cái", "hộp"];

export default function Inventory() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    id: "",
    name: "",
    unit: UNIT_OPTIONS[0],
    stockQuantity: "",
    unitPrice: "",
  });
  const [isEditing, setIsEditing] = useState(false);

  // Lấy danh sách nguyên liệu
  const fetchInventoryItems = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiClient.get("/ingredients");
      setItems(Array.isArray(res.data) ? res.data : []);
    } catch (error) {
      console.error("Lỗi fetch:", error);
      toast.error("Không thể tải danh sách kho!");
    } finally {
      setLoading(false);
    }
  }, []);

  // Kết nối Socket để cập nhật kho thời gian thực khi có đơn hàng
  useEffect(() => {
    fetchInventoryItems(); 

    const socket = new SockJS(`http://localhost:8080/ws`);
    const client = Stomp.over(socket);
    client.debug = null; 

    client.connect({}, () => {
      client.subscribe("/topic/order-updates", () => {
        // Khi nhận tín hiệu từ đơn hàng mới, tự động tải lại kho để trừ nguyên liệu
        fetchInventoryItems(); 
      });
    });

    return () => {
      if (client && client.connected) {
        client.disconnect();
      }
    };
  }, [fetchInventoryItems]);

  // Xử lý Lưu (Thêm/Sửa)
  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      id: isEditing ? formData.id : null,
      name: formData.name,
      unit: formData.unit,
      stockQuantity: parseFloat(formData.stockQuantity) || 0,
      unitPrice: parseFloat(formData.unitPrice) || 0,
    };

    try {
      setLoading(true);
      // Dùng endpoint /import để xử lý cả cộng dồn hoặc sửa thông tin
      await apiClient.post(`/ingredients/import`, payload);
      toast.success(isEditing ? "Cập nhật thành công!" : "Nhập kho thành công!");
      resetForm();
      fetchInventoryItems();
    } catch (error) {
      toast.error("Lỗi khi lưu dữ liệu kho!");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id, name) => {
    if (window.confirm(`Bạn có chắc muốn xóa vĩnh viễn "${name}" khỏi kho?`)) {
      try {
        await apiClient.delete(`/ingredients/${id}`);
        toast.success("Đã xóa nguyên liệu");
        fetchInventoryItems();
      } catch (error) {
        toast.error("Không thể xóa! Nguyên liệu này đang nằm trong định mức món ăn.");
      }
    }
  };

  const handleEditClick = (item) => {
    setFormData({
      id: item.id,
      name: item.name,
      unit: item.unit,
      stockQuantity: item.stockQuantity?.toString() || "0",
      unitPrice: item.unitPrice?.toString() || "0",
    });
    setIsEditing(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const resetForm = () => {
    setFormData({ id: "", name: "", unit: UNIT_OPTIONS[0], stockQuantity: "", unitPrice: "" });
    setIsEditing(false);
  };

  return (
    <div className="p-6 bg-gray-100 min-h-screen">
      <Toaster position="top-right" />
      
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center gap-3">
          <Package size={32} className="text-blue-600" />
          <div>
            <h1 className="text-3xl font-bold text-gray-800">Quản Lý Kho</h1>
            <p className="text-gray-500 text-sm">Theo dõi tồn kho và giá trị tài sản thực phẩm</p>
          </div>
        </div>
        <button onClick={fetchInventoryItems} className="p-2 bg-white border rounded-full hover:bg-gray-50 shadow-sm transition-all">
          <RefreshCw size={20} className={loading ? "animate-spin" : ""} />
        </button>
      </div>

      {/* --- FORM NHẬP KHO --- */}
      <div className="bg-white p-6 rounded-lg shadow-md mb-8 border border-gray-200">
        <h2 className="text-lg font-bold mb-4 flex items-center gap-2 text-blue-600 uppercase">
          {isEditing ? <Edit3 size={20}/> : <PlusCircle size={20} />}
          {isEditing ? `Chỉnh sửa: ${formData.name}` : "Nhập hàng vào kho"}
        </h2>
        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="space-y-1">
            <label className="text-xs font-bold text-gray-500 uppercase">Tên nguyên liệu</label>
            <input
              type="text" required
              className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 outline-none"
              placeholder="Thịt lợn, Gạo..."
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-bold text-gray-500 uppercase">Đơn vị</label>
            <select
              className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 outline-none"
              value={formData.unit}
              onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
            >
              {UNIT_OPTIONS.map(u => <option key={u} value={u}>{u}</option>)}
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-xs font-bold text-gray-500 uppercase">Số lượng tồn</label>
            <input
              type="number" step="any" required
              className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 outline-none font-mono"
              value={formData.stockQuantity}
              onChange={(e) => setFormData({ ...formData, stockQuantity: e.target.value })}
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-bold text-gray-500 uppercase">Giá nhập (VNĐ)</label>
            <input
              type="number" required
              className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 outline-none font-mono text-blue-600 font-bold"
              value={formData.unitPrice}
              onChange={(e) => setFormData({ ...formData, unitPrice: e.target.value })}
            />
          </div>
          <div className="md:col-span-4 flex gap-3 mt-2">
            <button type="submit" disabled={loading} className="px-6 py-2 bg-blue-600 text-white rounded font-bold hover:bg-blue-700 shadow transition-all disabled:bg-gray-400">
              {loading ? "ĐANG XỬ LÝ..." : isEditing ? "CẬP NHẬT" : "XÁC NHẬN NHẬP KHO"}
            </button>
            {isEditing && (
              <button type="button" onClick={resetForm} className="px-6 py-2 bg-gray-500 text-white rounded font-bold hover:bg-gray-600">Hủy</button>
            )}
          </div>
        </form>
      </div>

      {/* --- BẢNG DANH SÁCH --- */}
      
      <div className="bg-white rounded-lg shadow border border-gray-200 overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50 font-bold">
            <tr>
              <th className="px-6 py-3 text-left text-xs text-gray-500 uppercase">Nguyên liệu</th>
              <th className="px-6 py-3 text-left text-xs text-gray-500 uppercase">Đơn vị</th>
              <th className="px-6 py-3 text-left text-xs text-gray-500 uppercase">Tồn thực tế</th>
              <th className="px-6 py-3 text-left text-xs text-gray-500 uppercase">Giá nhập</th>
              <th className="px-6 py-3 text-left text-xs text-gray-500 uppercase text-blue-600">Tổng giá trị</th>
              <th className="px-6 py-3 text-right text-xs text-gray-500 uppercase">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {items.map((item) => {
              const isLowStock = item.stockQuantity < 5;
              return (
                <tr key={item.id} className={`${isLowStock ? "bg-red-50" : "hover:bg-gray-50"} transition-colors`}>
                  <td className="px-6 py-4 font-bold text-gray-800">{item.name}</td>
                  <td className="px-6 py-4"><span className="text-xs bg-gray-100 px-2 py-1 rounded text-gray-600 uppercase">{item.unit}</span></td>
                  <td className={`px-6 py-4 font-mono font-bold ${isLowStock ? 'text-red-600' : 'text-gray-900'}`}>
                    {item.stockQuantity?.toLocaleString('vi-VN')}
                    {isLowStock && (
                      <span className="ml-2 inline-flex items-center text-[10px] bg-red-600 text-white px-1.5 py-0.5 rounded-full animate-pulse">
                        <AlertCircle size={10} className="mr-1"/> SẮP HẾT
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500">{item.unitPrice?.toLocaleString('vi-VN')} đ</td>
                  <td className="px-6 py-4 font-bold text-blue-600">{(item.stockQuantity * item.unitPrice).toLocaleString('vi-VN')} đ</td>
                  <td className="px-6 py-4 text-right space-x-3">
                    <button onClick={() => handleEditClick(item)} className="text-indigo-600 hover:text-indigo-900 font-semibold">Sửa</button>
                    <button onClick={() => handleDelete(item.id, item.name)} className="text-red-600 hover:text-red-900 font-semibold">Xóa</button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {items.length === 0 && !loading && (
          <div className="p-12 text-center text-gray-400 italic">Kho hàng đang trống...</div>
        )}
      </div>
    </div>
  );
}