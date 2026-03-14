import React, { useState, useEffect } from 'react';
import { apiClient } from "../api/api"; 
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faTrash, faUserPlus, faUser, faInfoCircle, faTimes, faLock, faSignature } from '@fortawesome/free-solid-svg-icons';

const User = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedUser, setSelectedUser] = useState(null); 
    
    // State cho Modal Đăng ký
    const [isRegisterOpen, setIsRegisterOpen] = useState(false);
    const [formData, setFormData] = useState({
        username: '',
        password: '',
        fullName: ''
    });

    // 1. Lấy danh sách nhân viên
    const fetchUsers = async () => {
        setLoading(true);
        try {
            const res = await apiClient.get('/auth/users');
            setUsers(res.data);
        } catch (error) {
            console.error("Lỗi tải danh sách:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchUsers(); }, []);

    // 2. Hàm Đăng ký nhân viên mới
    const handleRegister = async (e) => {
        e.preventDefault();
        try {
            // Gọi đến API register-staff ở Backend của bạn
            await apiClient.post('/auth/register-staff', formData);
            
            alert("Đăng ký nhân viên thành công!");
            setIsRegisterOpen(false); // Đóng modal
            setFormData({ username: '', password: '', fullName: '' }); // Reset form
            fetchUsers(); // Tải lại danh sách ngay lập tức
        } catch (error) {
            console.error("Lỗi đăng ký:", error);
            alert(error.response?.data || "Có lỗi xảy ra khi đăng ký");
        }
    };

    // 3. Hàm Xóa nhân viên
    const handleDelete = async (id) => {
        if (window.confirm("Bạn có chắc chắn muốn xóa nhân viên này không?")) {
            try {
                await apiClient.delete(`/auth/users/${id}`);
                alert("Xóa thành công!");
                fetchUsers(); // Cập nhật lại danh sách
            } catch (error) {
                alert("Lỗi khi xóa: " + (error.response?.data || "Không xác định"));
            }
        }
    };

    const formatDate = (dateString) => {
        if (!dateString) return "Chưa cập nhật";
        const date = new Date(dateString);
        return date.toLocaleDateString('vi-VN') + ' ' + date.toLocaleTimeString('vi-VN', {hour: '2-digit', minute:'2-digit'});
    };

    return (
        <div className="p-6 bg-gray-50 min-h-screen relative">
            {/* HEADER */}
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">Quản Lý Nhân Viên</h1>
                    <p className="text-sm text-gray-500">Danh sách tài khoản nhân viên trong hệ thống</p>
                </div>
                <button 
                    onClick={() => setIsRegisterOpen(true)}
                    className="bg-indigo-600 text-white px-5 py-2.5 rounded-xl flex items-center hover:bg-indigo-700 transition shadow-md"
                >
                    <FontAwesomeIcon icon={faUserPlus} className="mr-2" /> Thêm Nhân Viên
                </button>
            </div>

            {/* BẢNG DANH SÁCH */}
            <div className="bg-white rounded-2xl shadow-sm overflow-hidden border border-gray-100">
                <table className="w-full text-left">
                    <thead className="bg-gray-50 border-b border-gray-100">
                        <tr>
                            <th className="p-4 font-semibold text-gray-600 text-sm">ID</th>
                            <th className="p-4 font-semibold text-gray-600 text-sm">Họ Tên</th>
                            <th className="p-4 font-semibold text-gray-600 text-sm">Username</th>
                            <th className="p-4 font-semibold text-gray-600 text-sm">Ngày Đăng Ký</th>
                            <th className="p-4 font-semibold text-gray-600 text-sm text-center">Hành Động</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                        {loading ? (
                            <tr><td colSpan="5" className="p-10 text-center text-gray-400">Đang tải dữ liệu...</td></tr>
                        ) : users.map((user) => (
                            <tr key={user.id} className="hover:bg-indigo-50/30 transition group">
                                <td className="p-4 text-gray-400 text-sm">#{user.id}</td>
                                <td className="p-4 font-medium text-gray-800">{user.fullName}</td>
                                <td className="p-4 text-gray-600 italic">{user.username}</td>
                                <td className="p-4 text-gray-500 text-sm">{formatDate(user.createdAt)}</td>
                                <td className="p-4 text-center space-x-1">
                                    <button 
                                        onClick={() => setSelectedUser(user)}
                                        className="text-blue-500 hover:bg-blue-100 p-2 rounded-lg transition"
                                        title="Xem chi tiết"
                                    >
                                        <FontAwesomeIcon icon={faInfoCircle} />
                                    </button>
                                    <button 
                                        onClick={() => handleDelete(user.id)}
                                        className="text-red-500 hover:bg-red-100 p-2 rounded-lg transition"
                                        title="Xóa"
                                    >
                                        <FontAwesomeIcon icon={faTrash} />
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* MODAL 1: ĐĂNG KÝ NHÂN VIÊN MỚI */}
            {isRegisterOpen && (
                <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-[60] p-4">
                    <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200">
                        <div className="bg-indigo-600 p-5 flex justify-between items-center text-white">
                            <h3 className="text-lg font-bold flex items-center gap-2">
                                <FontAwesomeIcon icon={faUserPlus} /> Đăng ký nhân viên
                            </h3>
                            <button onClick={() => setIsRegisterOpen(false)} className="hover:rotate-90 transition-transform">
                                <FontAwesomeIcon icon={faTimes} />
                            </button>
                        </div>
                        
                        <form onSubmit={handleRegister} className="p-8 space-y-5">
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-1">Họ và Tên</label>
                                <div className="relative">
                                    <FontAwesomeIcon icon={faSignature} className="absolute left-3 top-3 text-gray-400" />
                                    <input 
                                        type="text" required placeholder="Nguyễn Văn A"
                                        className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition"
                                        value={formData.fullName}
                                        onChange={(e) => setFormData({...formData, fullName: e.target.value})}
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-1">Tên đăng nhập (Username)</label>
                                <div className="relative">
                                    <FontAwesomeIcon icon={faUser} className="absolute left-3 top-3 text-gray-400" />
                                    <input 
                                        type="text" required placeholder="nhanvien01"
                                        className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 transition"
                                        value={formData.username}
                                        onChange={(e) => setFormData({...formData, username: e.target.value})}
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-1">Mật khẩu</label>
                                <div className="relative">
                                    <FontAwesomeIcon icon={faLock} className="absolute left-3 top-3 text-gray-400" />
                                    <input 
                                        type="password" required placeholder="••••••••"
                                        className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 transition"
                                        value={formData.password}
                                        onChange={(e) => setFormData({...formData, password: e.target.value})}
                                    />
                                </div>
                            </div>
                            
                            <div className="flex gap-3 pt-4">
                                <button 
                                    type="button"
                                    onClick={() => setIsRegisterOpen(false)}
                                    className="flex-1 bg-gray-100 text-gray-600 py-3 rounded-xl font-bold hover:bg-gray-200 transition"
                                >
                                    Hủy
                                </button>
                                <button 
                                    type="submit"
                                    className="flex-1 bg-indigo-600 text-white py-3 rounded-xl font-bold hover:bg-indigo-700 transition shadow-lg shadow-indigo-200"
                                >
                                    Xác nhận tạo
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* MODAL 2: CHI TIẾT NHÂN VIÊN (Giữ nguyên của bạn và tối ưu thêm) */}
            {selectedUser && (
                <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-200">
                        <div className="bg-indigo-600 p-5 flex justify-between items-center text-white">
                            <h3 className="text-lg font-bold">Thông tin chi tiết</h3>
                            <button onClick={() => setSelectedUser(null)}><FontAwesomeIcon icon={faTimes} /></button>
                        </div>
                        <div className="p-8 flex flex-col items-center">
                            <div className="w-24 h-24 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center text-4xl mb-4 shadow-inner">
                                <FontAwesomeIcon icon={faUser} />
                            </div>
                            <h2 className="text-2xl font-black text-gray-800">{selectedUser.fullName}</h2>
                            <span className="mt-1 px-4 py-1 bg-indigo-100 text-indigo-700 rounded-full text-xs font-bold uppercase tracking-wider">
                                {selectedUser.role || 'NHÂN VIÊN'}
                            </span>

                            <div className="w-full mt-8 grid grid-cols-2 gap-6 border-t pt-6">
                                <div>
                                    <p className="text-[10px] font-bold text-gray-400 uppercase">Username</p>
                                    <p className="font-semibold text-gray-700">{selectedUser.username}</p>
                                </div>
                                <div>
                                    <p className="text-[10px] font-bold text-gray-400 uppercase">Mã ID</p>
                                    <p className="font-semibold text-gray-700">#{selectedUser.id}</p>
                                </div>
                                <div className="col-span-2">
                                    <p className="text-[10px] font-bold text-gray-400 uppercase">Ngày tham gia</p>
                                    <p className="font-semibold text-indigo-600">{formatDate(selectedUser.createdAt)}</p>
                                </div>
                            </div>
                            <button 
                                onClick={() => setSelectedUser(null)}
                                className="mt-8 w-full bg-gray-900 text-white py-3 rounded-xl font-bold hover:bg-black transition shadow-lg"
                            >
                                Đóng cửa sổ
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default User;