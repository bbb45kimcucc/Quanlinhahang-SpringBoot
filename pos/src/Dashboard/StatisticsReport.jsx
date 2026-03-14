// StatisticsReport.jsx - ĐÃ HOÀN CHỈNH + CÓ BIỂU ĐỒ THEO NGÀY & THÁNG
import React, { useState, useEffect, useMemo } from "react";
import axios from "axios";
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const ORDERS_API = "http://localhost:8080/api/orders";
const EMPLOYEES_API = "http://localhost:8080/api/employees";

export default function StatisticsReport() {
  const [orders, setOrders] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(false);
  
  const [filter, setFilter] = useState({
    employeeId: "",
    startDate: new Date().toISOString().split("T")[0],
    endDate: new Date().toISOString().split("T")[0],
  });

  // Tải nhân viên
  useEffect(() => {
    const fetchEmployees = async () => {
      try {
        const res = await axios.get(EMPLOYEES_API);
        setEmployees(res.data || []);
      } catch (err) {
        console.log("Không load được nhân viên, dùng tên từ đơn hàng");
      }
    };
    fetchEmployees();
  }, []);

  // Tải đơn hàng
  const fetchAllOrders = async () => {
    setLoading(true);
    try {
      const res = await axios.get(ORDERS_API);
      setOrders(res.data || []);
    } catch (err) {
      alert("Lỗi tải đơn hàng!");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllOrders();
  }, []);

  // Lọc đơn hàng theo bộ lọc
  const filteredOrders = useMemo(() => {
    return orders.filter(order => {
      const orderDate = new Date(order.orderDate).toISOString().split("T")[0];
      const inDateRange = orderDate >= filter.startDate && orderDate <= filter.endDate;
      const matchEmployee = !filter.employeeId || (order.employeeId || order.createdBy) == filter.employeeId;
      const isPaid = ["PAID", "COMPLETED"].includes(order.status);
      return inDateRange && matchEmployee && isPaid && order.totalAmount > 0;
    });
  }, [orders, filter]);

  // === DỮ LIỆU BIỂU ĐỒ THEO NGÀY ===
  const dailyData = useMemo(() => {
    const map = {};
    filteredOrders.forEach(order => {
      const date = new Date(order.orderDate).toISOString().split("T")[0];
      const day = date.slice(8, 10) + "/" + date.slice(5, 7);
      if (!map[day]) map[day] = { date: day, revenue: 0, count: 0 };
      map[day].revenue += order.totalAmount;
      map[day].count += 1;
    });
    return Object.values(map).sort((a, b) => a.date.localeCompare(b.date));
  }, [filteredOrders]);

  // === DỮ LIỆU BIỂU ĐỒ THEO THÁNG ===
  const monthlyData = useMemo(() => {
    const map = {};
    filteredOrders.forEach(order => {
      const date = new Date(order.orderDate);
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      const monthLabel = `${date.getMonth() + 1}/${date.getFullYear()}`;
      if (!map[monthKey]) map[monthKey] = { month: monthLabel, revenue: 0 };
      map[monthKey].revenue += order.totalAmount;
    });
    return Object.values(map).sort((a, b) => a.month.localeCompare(b.month));
  }, [filteredOrders]);

  // Tổng quan
  const totalSales = filteredOrders.reduce((sum, o) => sum + o.totalAmount, 0);
  const totalTransactions = filteredOrders.length;
  const aov = totalTransactions > 0 ? totalSales / totalTransactions : 0;

  return (
    <div className="p-6 bg-gray-100 min-h-screen">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-4xl font-bold mb-8 text-gray-800 flex items-center gap-3">
          Báo Cáo Doanh Thu & Hiệu Suất Nhân Viên
        </h1>

        {/* Bộ lọc */}
        <div className="bg-white p-6 rounded-xl shadow-lg mb-8">
          <h2 className="text-xl font-bold mb-4">Bộ lọc</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div>
              <label className="block text-sm font-medium mb-2">Nhân viên</label>
              <select
                className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-teal-500"
                value={filter.employeeId}
                onChange={(e) => setFilter({ ...filter, employeeId: e.target.value })}
              >
                <option value="">Tất cả nhân viên</option>
                {employees.map(emp => (
                  <option key={emp.id} value={emp.id}>
                    {emp.name} ({emp.position || "Nhân viên"})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Từ ngày</label>
              <input type="date" className="w-full px-4 py-3 border rounded-lg" value={filter.startDate}
                onChange={(e) => setFilter({ ...filter, startDate: e.target.value })} />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Đến ngày</label>
              <input type="date" className="w-full px-4 py-3 border rounded-lg" value={filter.endDate}
                onChange={(e) => setFilter({ ...filter, endDate: e.target.value })} />
            </div>
            <div className="flex items-end">
              <button onClick={fetchAllOrders} disabled={loading}
                className="w-full px-6 py-3 bg-teal-600 text-white font-bold rounded-lg hover:bg-teal-700 transition">
                {loading ? "Đang tải..." : "Tải lại dữ liệu"}
              </button>
            </div>
          </div>
        </div>

        {/* Tổng quan */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-gradient-to-br from-teal-500 to-teal-600 text-white p-6 rounded-xl shadow-lg">
            <p className="text-lg opacity-90">Tổng doanh thu</p>
            <p className="text-3xl font-bold mt-2">{totalSales.toLocaleString("vi-VN")} đ</p>
          </div>
          <div className="bg-gradient-to-br from-blue-500 to-blue-600 text-white p-6 rounded-xl shadow-lg">
            <p className="text-lg opacity-90">Tổng hóa đơn</p>
            <p className="text-3xl font-bold mt-2">{totalTransactions}</p>
          </div>
          <div className="bg-gradient-to-br from-purple-500 to-purple-600 text-white p-6 rounded-xl shadow-lg">
            <p className="text-lg opacity-90">AOV</p>
            <p className="text-3xl font-bold mt-2">{aov.toFixed(0).toLocaleString("vi-VN")} đ</p>
          </div>
          <div className="bg-gradient-to-br from-orange-500 to-red-500 text-white p-6 rounded-xl shadow-lg">
            <p className="text-lg opacity-90">Hóa đơn hôm nay</p>
            <p className="text-3xl font-bold mt-2">
              {orders.filter(o => {
                const d = new Date(o.orderDate).toISOString().split("T")[0];
                return d === filter.endDate && ["PAID", "COMPLETED"].includes(o.status);
              }).length}
            </p>
          </div>
        </div>

        {/* BIỂU ĐỒ THEO NGÀY */}
        <div className="bg-white p-6 rounded-xl shadow-xl mb-8">
          <h3 className="text-2xl font-bold mb-4 text-teal-700">Doanh thu theo ngày</h3>
          {dailyData.length === 0 ? (
            <p className="text-center text-gray-500 py-20">Không có dữ liệu trong khoảng thời gian này</p>
          ) : (
            <ResponsiveContainer width="100%" height={400}>
              <LineChart data={dailyData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis tickFormatter={(v) => (v / 1000000).toFixed(1) + "tr"} />
                <Tooltip formatter={(v) => v.toLocaleString("vi-VN") + " đ"} />
                <Legend />
                <Line type="monotone" dataKey="revenue" name="Doanh thu" stroke="#14b8a6" strokeWidth={4} dot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* BIỂU ĐỒ THEO THÁNG */}
        <div className="bg-white p-6 rounded-xl shadow-xl mb-8">
          <h3 className="text-2xl font-bold mb-4 text-purple-700">Doanh thu theo tháng</h3>
          {monthlyData.length === 0 ? (
            <p className="text-center text-gray-500 py-20">Không có dữ liệu</p>
          ) : (
            <ResponsiveContainer width="100%" height={400}>
              <BarChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis tickFormatter={(v) => (v / 1000000).toFixed(0) + "tr"} />
                <Tooltip formatter={(v) => v.toLocaleString("vi-VN") + " đ"} />
                <Bar dataKey="revenue" name="Doanh thu" fill="#8b5cf6" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Bảng hiệu suất nhân viên (giữ nguyên như cũ nếu cần) */}
        {/* ... bạn có thể thêm lại phần bảng nếu muốn ... */}
      </div>
    </div>
  );
}