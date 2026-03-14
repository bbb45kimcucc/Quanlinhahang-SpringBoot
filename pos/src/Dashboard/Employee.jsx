import React, { useState, useEffect, useMemo, useCallback } from "react";
import { apiClient } from "../api/api";
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { TrendingUp, FileText, CreditCard, RefreshCcw, Eye, X, User } from "lucide-react";

export default function StatisticsReport() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);

  // 1. KHỞI TẠO BỘ LỌC: endDate luôn lấy theo ngày hiện tại của máy tính
  const [filter, setFilter] = useState({
    startDate: new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split("T")[0],
    endDate: new Date().toLocaleDateString('en-CA'), 
  });

  // 2. LẤY DỮ LIỆU TỪ BACKEND
  const fetchOrderHistory = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiClient.get("/orders/history");
      setOrders(res.data || []);
    } catch (err) {
      console.error("Lỗi tải lịch sử đơn hàng:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOrderHistory();
  }, [fetchOrderHistory]);

  // 3. LỌC & SẮP XẾP: Đảm bảo đơn mới nhất (như #153) lên đầu và không bị lệch ngày
  const filteredOrders = useMemo(() => {
    return orders
      .filter(order => {
        if (!order.orderDate || order.status !== "PAID") return false;

        // Chuyển orderDate về YYYY-MM-DD theo giờ địa phương để so sánh chính xác với bộ lọc
        const d = new Date(order.orderDate);
        const orderDateStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

        return orderDateStr >= filter.startDate && orderDateStr <= filter.endDate;
      })
      // Sắp xếp đơn mới nhất lên đầu danh sách
      .sort((a, b) => new Date(b.orderDate) - new Date(a.orderDate));
  }, [orders, filter]);

  // 4. XỬ LÝ DỮ LIỆU BIỂU ĐỒ
  const dailyData = useMemo(() => {
    const map = {};
    orders.filter(o => o.status === "PAID").forEach(order => {
      const dateObj = new Date(order.orderDate);
      const dayLabel = `${dateObj.getDate()}/${dateObj.getMonth() + 1}`;
      if (!map[dayLabel]) map[dayLabel] = { date: dayLabel, revenue: 0, rawDate: dateObj };
      map[dayLabel].revenue += order.totalAmount;
    });
    return Object.values(map).sort((a, b) => a.rawDate - b.rawDate);
  }, [orders]);

  const monthlyData = useMemo(() => {
    const map = {};
    orders.filter(o => o.status === "PAID").forEach(order => {
      const dateObj = new Date(order.orderDate);
      const monthLabel = `Tháng ${dateObj.getMonth() + 1}`;
      if (!map[monthLabel]) map[monthLabel] = { month: monthLabel, revenue: 0, monthNum: dateObj.getMonth() };
      map[monthLabel].revenue += order.totalAmount;
    });
    return Object.values(map).sort((a, b) => a.monthNum - b.monthNum);
  }, [orders]);

  const totalSales = filteredOrders.reduce((sum, o) => sum + o.totalAmount, 0);
  const totalTransactions = filteredOrders.length;
  const aov = totalTransactions > 0 ? totalSales / totalTransactions : 0;

  return (
    <div className="p-6 bg-gray-100 min-h-screen text-left font-sans">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-2">
              <TrendingUp className="text-indigo-600" /> Báo Cáo Kinh Doanh
            </h1>
            <p className="text-gray-500 font-medium">Theo dõi doanh thu và hiệu suất bán hàng</p>
          </div>
          <button
            onClick={fetchOrderHistory}
            className="flex items-center gap-2 px-5 py-2.5 bg-white border border-gray-300 rounded-xl shadow-sm hover:bg-gray-50 transition-all font-bold text-gray-700"
          >
            <RefreshCcw size={18} className={loading ? "animate-spin" : ""} /> 
            {loading ? "Đang tải..." : "Làm mới dữ liệu"}
          </button>
        </div>

        {/* BỘ LỌC THỜI GIAN */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-black text-gray-400 uppercase mb-2 tracking-wider">Từ ngày</label>
              <input type="date" className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                value={filter.startDate} onChange={(e) => setFilter({ ...filter, startDate: e.target.value })} />
            </div>
            <div>
              <label className="block text-xs font-black text-gray-400 uppercase mb-2 tracking-wider">Đến ngày</label>
              <input type="date" className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                value={filter.endDate} onChange={(e) => setFilter({ ...filter, endDate: e.target.value })} />
            </div>
          </div>
        </div>

        {/* CÁC CHỈ SỐ KPI */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white p-6 rounded-2xl shadow-sm border-l-4 border-emerald-500">
            <div className="flex items-center gap-3 text-emerald-600 mb-3">
              <CreditCard size={20} /> <span className="text-sm font-bold uppercase">Doanh Thu</span>
            </div>
            <p className="text-3xl font-black text-gray-800">{totalSales.toLocaleString("vi-VN")} đ</p>
          </div>
          <div className="bg-white p-6 rounded-2xl shadow-sm border-l-4 border-blue-500">
            <div className="flex items-center gap-3 text-blue-600 mb-3">
              <FileText size={20} /> <span className="text-sm font-bold uppercase">Tổng Đơn Hàng</span>
            </div>
            <p className="text-3xl font-black text-gray-800">{totalTransactions} đơn</p>
          </div>
          <div className="bg-white p-6 rounded-2xl shadow-sm border-l-4 border-indigo-500">
            <div className="flex items-center gap-3 text-indigo-600 mb-3">
              <TrendingUp size={20} /> <span className="text-sm font-bold uppercase">Trung Bình Đơn</span>
            </div>
            <p className="text-3xl font-black text-gray-800">{aov.toFixed(0).toLocaleString("vi-VN")} đ</p>
          </div>
        </div>

        {/* BIỂU ĐỒ DOANH THU */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200">
            <h3 className="text-lg font-bold mb-8 text-gray-700">Xu hướng doanh thu ngày</h3>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={dailyData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                  <XAxis dataKey="date" tick={{fontSize: 12, fontWeight: 500}} axisLine={false} tickLine={false} />
                  <YAxis tickFormatter={(v) => (v / 1000).toFixed(0) + "k"} tick={{fontSize: 12}} axisLine={false} tickLine={false} />
                  <Tooltip 
                    contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)'}}
                    formatter={(v) => [v.toLocaleString("vi-VN") + " đ", "Doanh thu"]} 
                  />
                  <Line type="monotone" dataKey="revenue" stroke="#4f46e5" strokeWidth={4} dot={{ r: 6, fill: '#4f46e5', strokeWidth: 2, stroke: '#fff' }} activeDot={{ r: 8 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200">
            <h3 className="text-lg font-bold mb-8 text-gray-700">Doanh thu theo tháng</h3>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                  <XAxis dataKey="month" tick={{fontSize: 12}} axisLine={false} tickLine={false} />
                  <YAxis tickFormatter={(v) => (v / 1000000).toFixed(1) + "M"} tick={{fontSize: 12}} axisLine={false} tickLine={false} />
                  <Tooltip cursor={{fill: '#f8fafc'}} formatter={(v) => [v.toLocaleString("vi-VN") + " đ", "Doanh thu"]} />
                  <Bar dataKey="revenue" fill="#10b981" radius={[6, 6, 0, 0]} barSize={40} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* BẢNG CHI TIẾT 10 GIAO DỊCH MỚI NHẤT */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden mb-12">
          <div className="p-5 border-b bg-gray-50/50 flex justify-between items-center">
            <span className="font-bold text-gray-700">10 giao dịch gần đây nhất</span>
            <span className="text-xs font-bold text-indigo-500 bg-indigo-50 px-2 py-1 rounded-lg uppercase">Cập nhật thời gian thực</span>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-100">
              <thead className="bg-white">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-black text-gray-400 uppercase tracking-widest">Mã Đơn</th>
                  <th className="px-6 py-4 text-left text-xs font-black text-gray-400 uppercase tracking-widest">Ngày/Giờ</th>
                  <th className="px-6 py-4 text-left text-xs font-black text-gray-400 uppercase tracking-widest">Vị trí</th>
                  <th className="px-6 py-4 text-left text-xs font-black text-gray-400 uppercase tracking-widest">Người chốt</th>
                  <th className="px-6 py-4 text-right text-xs font-black text-gray-400 uppercase tracking-widest">Thành tiền</th>
                  <th className="px-6 py-4 text-center text-xs font-black text-gray-400 uppercase tracking-widest">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filteredOrders.slice(0, 10).map((o) => (
                  <tr key={o.id} className="hover:bg-indigo-50/30 transition-colors group">
                    <td className="px-6 py-4 text-sm font-bold text-indigo-600">#{o.id}</td>
                    <td className="px-6 py-4 text-sm text-gray-500">{new Date(o.orderDate).toLocaleString('vi-VN')}</td>
                    <td className="px-6 py-4 text-sm font-medium text-gray-700">Bàn {o.tableNumber}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-600">
                          <User size={14} />
                        </div>
                        <span className="text-sm font-bold text-gray-600">
                          {o.staffName || o.cashier?.fullName || o.user?.name || "Hệ thống"}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-right font-black text-gray-800">{o.totalAmount.toLocaleString("vi-VN")} đ</td>
                    <td className="px-6 py-4 text-center">
                      <button onClick={() => setSelectedOrder(o)} className="p-2 text-gray-400 hover:text-indigo-600 hover:bg-white rounded-full shadow-sm transition-all border border-transparent hover:border-gray-100">
                        <Eye size={20} />
                      </button>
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
        <div className="fixed inset-0 bg-gray-900/60 flex items-center justify-center z-50 p-4 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl max-w-lg w-full p-8 shadow-2xl relative animate-in zoom-in duration-300">
            <button onClick={() => setSelectedOrder(null)} className="absolute top-6 right-6 p-2 text-gray-400 hover:text-gray-800 hover:bg-gray-100 rounded-full transition-all">
              <X size={24} />
            </button>
            
            <div className="mb-8">
                <h3 className="text-2xl font-black text-gray-800 mb-2">Chi tiết đơn #{selectedOrder.id}</h3>
                <div className="space-y-1">
                    <p className="text-sm text-gray-500 font-bold flex items-center gap-2">
                        Vị trí: <span className="text-gray-800">Bàn {selectedOrder.tableNumber}</span>
                    </p>
                    <p className="text-sm text-gray-500 font-bold flex items-center gap-2">
                        Thời gian: <span className="text-gray-800">{new Date(selectedOrder.orderDate).toLocaleString('vi-VN')}</span>
                    </p>
                    <p className="text-sm text-indigo-600 font-black uppercase tracking-widest mt-2 flex items-center gap-2">
                        <User size={16} /> Nhân viên: {selectedOrder.staffName || selectedOrder.cashier?.fullName || selectedOrder.user?.name || "Hệ thống"}
                    </p>
                </div>
            </div>
            
            <div className="space-y-4 max-h-[350px] overflow-y-auto pr-3 custom-scrollbar border-t border-b py-6 border-gray-100">
              {(selectedOrder.orderDetails || selectedOrder.items || selectedOrder.orderItems)?.map((item, index) => (
                <div key={index} className="flex justify-between items-center">
                  <div className="pr-4">
                    <p className="font-bold text-gray-800 text-base">
                      {item.dishName || item.dish?.name || item.product?.name || item.name || "Món không tên"}
                    </p>
                    <p className="text-xs text-indigo-500 font-black">
                      {item.quantity} x {item.price?.toLocaleString()} đ
                    </p>
                  </div>
                  <p className="font-black text-gray-900 text-right">
                    {(item.quantity * item.price).toLocaleString()} đ
                  </p>
                </div>
              ))}
              {!(selectedOrder.orderDetails || selectedOrder.items || selectedOrder.orderItems) && (
                <div className="text-center py-10 text-gray-400 italic">Không có dữ liệu món ăn</div>
              )}
            </div>

            <div className="mt-8 flex justify-between items-center">
              <span className="font-black text-gray-500 uppercase tracking-tighter">Tổng thanh toán</span>
              <span className="text-3xl font-black text-indigo-600">{selectedOrder.totalAmount.toLocaleString()} đ</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}