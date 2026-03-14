import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios'; // Đã thêm import axios
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faLock, faUser, faUtensils } from '@fortawesome/free-solid-svg-icons';

const Loginemp = () => {
    // 1. Khởi tạo state rỗng để không có dữ liệu mặc định
    const [credentials, setCredentials] = useState({ username: '', password: '' });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        try {
            const res = await axios.post('http://localhost:8080/api/auth/login', {
                username: credentials.username,
                password: credentials.password
            });

            // Lấy dữ liệu từ Backend trả về
            const { accessToken, role, fullName, username } = res.data;

            if (accessToken) {
                localStorage.setItem('accessToken', accessToken);
                localStorage.setItem('role', role);

                // CÁCH LẤY TÊN NÈ MÁ: Ưu tiên fullName > username > tên vừa gõ
                const nameToDisplay = fullName || username || credentials.username;
                localStorage.setItem('userDisplayName', nameToDisplay);

                if (role === 'USER' || role === 'ADMIN') {
                    navigate('/dashboard-emp');
                } else {
                    setError("Tài khoản không có quyền!");
                }
            }
        } catch (err) {
            setError(err.response?.data?.error || 'Sai tài khoản hoặc mật khẩu!');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
            <div className="max-w-md w-full bg-white rounded-3xl shadow-xl overflow-hidden">
                <div className="bg-indigo-600 p-8 text-center text-white">
                    <div className="inline-flex items-center justify-center w-16 h-16 bg-white/20 rounded-full mb-4">
                        <FontAwesomeIcon icon={faUtensils} className="text-2xl" />
                    </div>
                    <h2 className="text-2xl font-bold">Golden Daisy</h2>
                    <p className="text-indigo-100 text-sm">Vui lòng đăng nhập để bắt đầu ca làm</p>
                </div>

                {/* Thêm autoComplete="off" vào form */}
                <form onSubmit={handleLogin} className="p-8 space-y-6" autoComplete="off">
                    {error && (
                        <div className="bg-red-50 text-red-500 p-3 rounded-lg text-sm text-center font-medium border border-red-100">
                            {error}
                        </div>
                    )}

                    <div>
                        <label className="block text-sm font-bold text-gray-700 mb-1">Tên đăng nhập</label>
                        <div className="relative">
                            <FontAwesomeIcon icon={faUser} className="absolute left-3 top-3 text-gray-400" />
                            <input
                                type="text"
                                required
                                autoComplete="off" // Chặn trình duyệt tự điền
                                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 transition"
                                placeholder="Nhập username..."
                                value={credentials.username}
                                onChange={(e) => setCredentials({ ...credentials, username: e.target.value })}
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-bold text-gray-700 mb-1">Mật khẩu</label>
                        <div className="relative">
                            <FontAwesomeIcon icon={faLock} className="absolute left-3 top-3 text-gray-400" />
                            <input
                                type="password"
                                required
                                autoComplete="new-password" // Chặn trình duyệt tự điền mật khẩu cũ
                                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 transition"
                                placeholder="Nhập mật mã"
                                value={credentials.password}
                                onChange={(e) => setCredentials({ ...credentials, password: e.target.value })}
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-indigo-600 text-white py-3 rounded-xl font-bold hover:bg-indigo-700 transition shadow-lg shadow-indigo-200 disabled:bg-gray-400"
                    >
                        {loading ? "Đang kiểm tra..." : "VÀO CA LÀM VIỆC"}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default Loginemp;