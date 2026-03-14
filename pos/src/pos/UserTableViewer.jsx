import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiClient, formatMoney } from "../api/api";
import { useWebSocket } from "../hook/useWebSocket";
import { 
    Users, CheckCircle, Clock, Coffee, Receipt, X, 
    ArrowRight, Loader2, AlertCircle, UserCircle, RefreshCcw 
} from "lucide-react";

export default function UserTableViewer({ viewRole = "STAFF" }) {
    const [tables, setTables] = useState([]);
    const [selectedTable, setSelectedTable] = useState(null);
    const [orderSummary, setOrderSummary] = useState(null);
    const [isLoadingOrder, setIsLoadingOrder] = useState(false);
    const [showEmptyAlert, setShowEmptyAlert] = useState(false);
    const navigate = useNavigate();
    const { lastMessage } = useWebSocket(null); 

    useEffect(() => {
        loadTables();
    }, []);

    const loadTables = () => {
        apiClient.get("/tables")
            .then((res) => setTables(res.data))
            .catch(err => console.error("Lỗi tải danh sách bàn:", err));
    };

    useEffect(() => {
        if (lastMessage?.type === "TABLE_UPDATE") {
            loadTables(); // Reload lại toàn bộ để cập nhật lastOrderTotal đồng bộ
        }
    }, [lastMessage]);

    const handleTableClick = async (table) => {
        if (viewRole === "CLIENT") {
            navigate(`/client/${table.id}`, { state: { tableName: table.name } });
            return;
        }

        if (table.status === "OCCUPIED") {
            setSelectedTable(table);
            setIsLoadingOrder(true);
            try {
                const res = await apiClient.get(`/orders/current/${table.id}`);
                setOrderSummary(res.data || { items: [], total: 0 });
            } catch (error) {
                setOrderSummary({ items: [], total: 0 });
            } finally {
                setIsLoadingOrder(false);
            }
            return;
        }

        setShowEmptyAlert({
            name: table.name,
            msg: table.status === "AVAILABLE" ? "Bàn trống. Vào POS để mở bàn." : "Khách đang chọn món."
        });
        setTimeout(() => setShowEmptyAlert(false), 3000);
    };

    // --- HÀM RESET BÀN VỀ XANH ---
    const handleResetToAvailable = async () => {
        if (!selectedTable) return;
        const totalAmount = orderSummary?.total || 0;

        try {
            // Gọi API reset bàn (kèm số tiền đơn cuối)
            await apiClient.post(`/tables/${selectedTable.id}/reset?amount=${totalAmount}`);
            
            // Cập nhật local state để UI mượt mà
            setTables(prev => prev.map(t => 
                t.id === selectedTable.id 
                ? { ...t, status: "AVAILABLE", lastOrderTotal: totalAmount } 
                : t
            ));
            setSelectedTable(null);
        } catch (error) {
            alert("Không thể reset bàn. Vui lòng thử lại.");
        }
    };

    const getStatusStyle = (status) => {
        switch(status) {
            case "AVAILABLE": return "bg-emerald-500 hover:bg-emerald-600 border-emerald-400";
            case "SELECTING": return "bg-amber-400 hover:bg-amber-500 border-amber-300";
            case "OCCUPIED": return "bg-rose-500 hover:bg-rose-600 border-rose-400";
            default: return "bg-gray-400 border-gray-300";
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 p-8 font-sans">
            {showEmptyAlert && (
                <div className="fixed top-10 left-1/2 -translate-x-1/2 z-[100] bg-white border-l-4 border-amber-500 p-4 shadow-2xl rounded-r-lg flex items-center gap-4 w-full max-w-sm">
                    <AlertCircle className="text-amber-600" size={24} />
                    <div>
                        <p className="font-bold text-slate-800">{showEmptyAlert.name}</p>
                        <p className="text-sm text-slate-600">{showEmptyAlert.msg}</p>
                    </div>
                </div>
            )}

            <h1 className="text-3xl font-extrabold text-slate-800 flex items-center gap-3 mb-8">
                <Coffee size={32} className="text-blue-600"/> QUẢN LÝ BÀN
            </h1>

            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6">
                {tables.map(table => (
                    <div 
                        key={table.id} 
                        onClick={() => handleTableClick(table)}
                        className={`${getStatusStyle(table.status)} aspect-square rounded-2xl shadow-xl cursor-pointer transition-all transform hover:-translate-y-1 active:scale-95 flex flex-col justify-center items-center text-white border-b-4 relative overflow-hidden`}
                    >
                        <div className="absolute top-3 right-3">
                            {table.status === 'AVAILABLE' ? <CheckCircle className="opacity-60" size={20} /> : <Clock className="animate-pulse" size={20} />}
                        </div>

                        {/* HIỂN THỊ DOANH THU CUỐI GÓC DƯỚI */}
                        {table.status === 'AVAILABLE' && table.lastOrderTotal > 0 && (
                            <div className="absolute bottom-2 right-2 bg-black/20 px-2 py-0.5 rounded text-[10px] font-bold backdrop-blur-sm">
                                {formatMoney(table.lastOrderTotal)}
                            </div>
                        )}

                        <h3 className="text-3xl font-black">{table.name}</h3>
                        <p className="mt-1 font-bold text-[10px] uppercase tracking-widest">
                            {table.status === 'AVAILABLE' ? 'Trống' : 'Đang dùng'}
                        </p>
                    </div>
                ))}
            </div>

            {selectedTable && (
                <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
                    <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl flex flex-col max-h-[85vh]">
                        <div className="bg-slate-50 p-5 border-b flex justify-between items-center">
                            <h2 className="text-xl font-bold flex items-center gap-2"><Receipt size={22}/> {selectedTable.name}</h2>
                            <button onClick={() => setSelectedTable(null)}><X size={24}/></button>
                        </div>

                        <div className="p-6 overflow-y-auto flex-1">
                            {isLoadingOrder ? (
                                <div className="flex justify-center py-10"><Loader2 className="animate-spin" size={30}/></div>
                            ) : (
                                <div className="space-y-3">
                                    {orderSummary?.items?.map((item, i) => (
                                        <div key={i} className="flex justify-between border-b pb-2">
                                            <span>x{item.quantity} {item.productName}</span>
                                            <span className="font-bold">{formatMoney(item.price * item.quantity)}</span>
                                        </div>
                                    ))}
                                    <div className="pt-4 flex justify-between text-xl font-black text-rose-600">
                                        <span>Tổng cộng:</span>
                                        <span>{formatMoney(orderSummary?.total || 0)}</span>
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="p-5 bg-gray-50 space-y-3">
                            {/* NÚT QUAN TRỌNG NHẤT: RESET BÀN */}
                            <button 
                                onClick={handleResetToAvailable}
                                className="w-full py-4 rounded-xl font-bold text-white bg-emerald-500 hover:bg-emerald-600 flex items-center justify-center gap-2 shadow-lg"
                            >
                                <RefreshCcw size={20}/> Hoàn tất dọn bàn & Reset xanh
                            </button>
                            
                            <button 
                                onClick={() => navigate(`/staff/pos/${selectedTable.id}`)}
                                className="w-full py-3 rounded-xl font-bold text-blue-600 border border-blue-200 hover:bg-blue-50 transition"
                            >
                                Xem chi tiết POS
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}