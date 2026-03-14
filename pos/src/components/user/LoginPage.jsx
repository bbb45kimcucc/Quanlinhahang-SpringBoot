import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faUserShield, faLock, faUser, faChartLine } from '@fortawesome/free-solid-svg-icons';

const LoginPage = () => {
    // Khởi tạo rỗng để không có dữ liệu mặc định
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(''); 
        try {
            const res = await axios.post('http://localhost:8080/api/auth/login', { username, password });

            // Kiểm tra log ở F12 xem có 'role' chưa
            console.log("Dữ liệu nhận được:", res.data);

            const token = res.data.accessToken;
            const role = res.data.role;

            if (token) {
                if (role === 'ADMIN') {
                    localStorage.setItem('token', token);
                    localStorage.setItem('role', role);
                    navigate('/admin/dashboards');
                } else {
                    setError("BẠN KHÔNG CÓ QUYỀN TRUY CẬP!");
                    localStorage.removeItem('token');
                }
            }
        } catch (err) {
            setError("Tài khoản hoặc mật khẩu không chính xác!");
        } finally {
            setLoading(false);
        }
    };

    const s = {
        container: {
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'linear-gradient(135deg, #1a1a1a 0%, #333333 100%)',
            padding: '16px',
            fontFamily: '"Inter", sans-serif'
        },
        card: {
            maxWidth: '400px',
            width: '100%',
            backgroundColor: '#ffffff',
            borderRadius: '24px',
            boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
            overflow: 'hidden'
        },
        header: {
            backgroundColor: '#000000',
            padding: '40px 20px',
            textAlign: 'center',
            color: '#f39c12'
        },
        iconCircle: {
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '60px',
            height: '60px',
            backgroundColor: 'rgba(243, 156, 18, 0.15)',
            borderRadius: '50%',
            marginBottom: '16px',
            border: '1px solid #f39c12'
        },
        form: { padding: '32px' },
        label: {
            display: 'block',
            fontSize: '13px',
            fontWeight: '700',
            color: '#4b5563',
            marginBottom: '6px',
            textTransform: 'uppercase'
        },
        inputWrapper: { position: 'relative', marginBottom: '20px' },
        inputIcon: {
            position: 'absolute',
            left: '14px',
            top: '50%',
            transform: 'translateY(-50%)',
            color: '#9ca3af'
        },
        input: {
            width: '100%',
            padding: '14px 14px 14px 45px',
            border: '2px solid #e5e7eb',
            borderRadius: '12px',
            outline: 'none',
            fontSize: '15px',
            boxSizing: 'border-box'
        },
        button: {
            width: '100%',
            backgroundColor: '#f39c12',
            color: 'white',
            padding: '15px',
            borderRadius: '12px',
            fontSize: '16px',
            fontWeight: 'bold',
            border: 'none',
            cursor: 'pointer',
            marginTop: '10px'
        },
        errorMsg: {
            color: '#dc2626',
            backgroundColor: '#fef2f2',
            padding: '12px',
            borderRadius: '8px',
            fontSize: '14px',
            textAlign: 'center',
            marginBottom: '20px',
            border: '1px solid #fee2e2'
        }
    };

    return (
        <div style={s.container}>
            <div style={s.card}>
                <div style={s.header}>
                    <div style={s.iconCircle}>
                        <FontAwesomeIcon icon={faUserShield} style={{ fontSize: '28px' }} />
                    </div>
                    <h2 style={{ margin: 0, fontSize: '22px', letterSpacing: '2px' }}>ADMIN PORTAL</h2>
                    <p style={{ margin: '8px 0 0', color: '#888', fontSize: '13px' }}>Hệ thống quản trị Golden Daisy</p>
                </div>

                {/* autoComplete="off" để chặn trình duyệt tự điền */}
                <form onSubmit={handleLogin} style={s.form} autoComplete="off">
                    {error && <div style={s.errorMsg}>{error}</div>}

                    <div>
                        <label style={s.label}>Quản trị viên</label>
                        <div style={s.inputWrapper}>
                            <FontAwesomeIcon icon={faUser} style={s.inputIcon} />
                            <input
                                type="text"
                                placeholder="Nhập Username"
                                style={s.input}
                                value={username}
                                onChange={e => setUsername(e.target.value)}
                                required
                                autoComplete="off"
                            />
                        </div>
                    </div>

                    <div>
                        <label style={s.label}>Mật mã bảo mật</label>
                        <div style={s.inputWrapper}>
                            <FontAwesomeIcon icon={faLock} style={s.inputIcon} />
                            <input
                                type="password"
                                placeholder="Nhập mật mã"
                                style={s.input}
                                value={password}
                                onChange={e => setPassword(e.target.value)}
                                required
                                autoComplete="new-password" 
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        style={{
                            ...s.button,
                            backgroundColor: loading ? '#9ca3af' : '#f39c12'
                        }}
                    >
                        {loading ? "ĐANG XÁC THỰC..." : "ĐĂNG NHẬP HỆ THỐNG"}
                    </button>

                    <div style={{ textAlign: 'center', marginTop: '20px' }}>
                        <FontAwesomeIcon icon={faChartLine} style={{ color: '#ccc', marginRight: '8px' }} />
                        <span style={{ color: '#999', fontSize: '12px' }}>Dashboard v2.0</span>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default LoginPage;