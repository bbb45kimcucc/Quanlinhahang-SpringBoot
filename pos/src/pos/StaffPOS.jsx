import React, { useState, useEffect } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { apiClient, formatMoney } from "../api/api";
import {
    ArrowLeft, Save, Trash2, Printer, Grid, X,
    CheckCircle, Clock, BellRing, CircleDollarSign
} from "lucide-react";
import { useWebSocket } from "../hook/useWebSocket";

export default function StaffPOS() {
    const { tableId } = useParams();
    const navigate = useNavigate();
    const location = useLocation();

    // Hook WebSocket
    const { sendMessage, lastMessage } = useWebSocket("table-updates");
    const [tableName, setTableName] = useState(location.state?.tableName || "");
    const [products, setProducts] = useState([]);
    const [cart, setCart] = useState([]);
    const [tables, setTables] = useState([]);
    const [showTableModal, setShowTableModal] = useState(false);
    const [cashConfirmAlert, setCashConfirmAlert] = useState(null);
    const [newOrderAlert, setNewOrderAlert] = useState(null);
    const [ingredients, setIngredients] = useState([]);
    const [recipes, setRecipes] = useState([]);

    /* ================== INIT DATA ================== */
    useEffect(() => {
        apiClient.get(`/tables/${tableId}`).then(res => setTableName(res.data.name));
        apiClient.get("/products").then(res => setProducts(res.data));
        apiClient.get("/tables").then(res => setTables(res.data));
        apiClient.get("/ingredients").then(res => setIngredients(res.data || []));
        apiClient.get("/product-ingredients").then(res => setRecipes(res.data || []));
    }, [tableId]);

    useEffect(() => {
        if (!tableId) return;

        apiClient.post(`/orders/open/${tableId}`).then(() => {
            sendMessage("/app/sync-cart", {
                type: "SERVER_OPEN_TABLE",
                tableId: tableId,
                status: "OCCUPIED"
            });
        });
    }, [tableId]);

    const getPrice = (p) => {
        return (p.discountPrice && p.discountPrice > 0) ? p.discountPrice : p.price;
    };

    useEffect(() => {
        if (!lastMessage) return;
        const { type, items, tableId: msgTableId, tableName: msgTableName } = lastMessage;

        switch (type) {
            case "ORDER_SUBMITTED":
                setNewOrderAlert(lastMessage);
                break;
            case "PAYMENT_REQUESTED":
                setCashConfirmAlert(lastMessage);
                break;
            case "PAYMENT_SUCCESS": {
                const audio = new Audio("/ting.mp3");
                audio.play();
                if (String(msgTableId) === String(tableId)) setCart([]);
                alert(`💰 THANH TOÁN THÀNH CÔNG!\nBàn: ${msgTableName || `Bàn ${msgTableId}`}\nSố tiền: ${(lastMessage.amount || 0).toLocaleString("vi-VN")}đ`);
                break;
            }
            case "CART_UPDATE":
                if (String(msgTableId) === String(tableId)) setCart(items || []);
                break;
            default:
                break;
        }
    }, [lastMessage, tableId]);

    const handleAcceptOrder = async (order) => {
        try {
            await apiClient.post(`/orders/${order.tableId}/confirm-order`, order.items);
            const itemsToDeduct = order.items.map(item => ({
                productId: item.product.id,
                quantity: item.quantity
            }));
            await apiClient.post("/ingredients/deduct-stock", itemsToDeduct);
            sendMessage("/app/sync-cart", { type: 'ORDER_ACCEPTED', tableId: order.tableId });
            setNewOrderAlert(null);
            alert("✅ Đã nhận đơn và lưu vào hệ thống!");
        } catch (error) {
            alert("❌ Lỗi: " + error.message);
        }
    };

    const syncCart = (newItems) => {
        setCart(newItems);
        sendMessage("/app/sync-cart", {
            type: "CART_UPDATE",
            tableId: tableId,
            items: newItems
        });
    };

    const addToCart = (p) => {
        const next = [...cart];
        const idx = next.findIndex(i => i.product.id === p.id);
        if (idx >= 0) next[idx].quantity++;
        else next.push({ product: p, quantity: 1 });
        syncCart(next);
    };

    const removeFromCart = (id) => {
        const next = cart.filter(i => i.product.id !== id);
        syncCart(next);
    };

    const handleCheckout = async () => {
        if (cart.length === 0) return;
        const total = cart.reduce((s, i) => s + getPrice(i.product) * i.quantity, 0);
        if (!window.confirm(`Xác nhận gửi yêu cầu thu ${total.toLocaleString('vi-VN')}đ?`)) return;

        try {
            const formattedItems = cart.map(item => ({
                productId: item.product.id,
                quantity: item.quantity
            }));
            const response = await apiClient.post(`/orders/${tableId}/confirm-order`, formattedItems);
            sendMessage("/app/sync-cart", {
                type: "PAYMENT_REQUESTED",
                tableId: tableId,
                tableName: `Bàn ${tableId}`,
                total: total,
                orderId: response.data.id
            });
            alert("📢 Đã gửi yêu cầu thanh toán!");
            setCart([]);
        } catch (e) {
            alert("❌ Lỗi: " + e.message);
        }
    };

    const handleStaffConfirmCashPopup = async () => {
        try {
            if (!cashConfirmAlert) return;
            let orderId = cashConfirmAlert.orderId;
            const tableIdOfAlert = cashConfirmAlert.tableId;

            if (!orderId) {
                const res = await apiClient.get(`/orders/current/${tableIdOfAlert}`);
                if (res.data && res.data.orderId) orderId = res.data.orderId;
            }

            if (!orderId) return alert("Lỗi: Không tìm thấy ID đơn hàng!");

            const currentName = localStorage.getItem('userDisplayName') || "Nhân viên";
            const currentId = localStorage.getItem('userId');

            await apiClient.post(`/orders/${orderId}/confirm-cash-payment`, {
                method: "CASH", staffId: currentId, staffName: currentName
            });

            if (String(tableIdOfAlert) === String(tableId)) setCart([]);

            sendMessage("/app/sync-cart", {
                type: "PAYMENT_SUCCESS",
                tableId: tableIdOfAlert,
                tableName: cashConfirmAlert.tableName,
                amount: cashConfirmAlert.total,
                method: "CASH"
            });

            const resTables = await apiClient.get("/tables");
            setTables(resTables.data);
            setCashConfirmAlert(null);
            alert(`✅ Thanh toán thành công! Bàn đã được reset.`);
        } catch (e) {
            alert("❌ Lỗi: " + (e.response?.data?.message || e.message));
        }
    };

    const getAvailableQuantity = (productId) => {
        const itemRecipes = recipes.filter(r => r.product?.id === productId);
        if (itemRecipes.length === 0) return 0;
        let maxPossible = Infinity;

        itemRecipes.forEach(recipe => {
            const stockItem = ingredients.find(i => i.id === recipe.ingredient?.id);
            if (!stockItem) {
                maxPossible = 0;
            } else {
                const rawStock = stockItem.stockQuantity || 0;
                const currentStock = typeof rawStock === 'string' ? parseFloat(rawStock.replace(/\./g, '').replace(',', '.')) : rawStock;
                const required = typeof recipe.quantityRequired === 'string' ? parseFloat(recipe.quantityRequired.replace(/\./g, '').replace(',', '.')) : recipe.quantityRequired;

                if (required <= 0 || isNaN(currentStock)) {
                    maxPossible = 0;
                } else {
                    const possible = Math.floor(currentStock / required);
                    if (possible < maxPossible) maxPossible = possible;
                }
            }
        });
        return maxPossible === Infinity ? 0 : maxPossible;
    };

    const handleConfirmAndPrint = async (data) => {
        await handleStaffConfirmCashPopup();
        window.print();
        setCashConfirmAlert(null);
    };

    const switchTable = (table) => {
        setShowTableModal(false);
        if (table.id == tableId) return;
        sendMessage("/app/leave-table", { tableId });
        navigate(`/staff/pos/${table.id}`, { state: { tableName: table.name } });
    };

    return (
        <div className="h-screen flex bg-slate-100 overflow-hidden font-sans text-slate-900">
            {/* CỘT TRÁI - MENU SẢN PHẨM */}
            <div className="flex-1 flex flex-col min-w-0">
                <header className="h-16 bg-white border-b px-6 flex items-center justify-between shadow-sm z-10">
                    <div className="flex items-center gap-4">
                        <button onClick={() => navigate("/")} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
                            <ArrowLeft size={20} />
                        </button>
                        <h1 className="text-xl font-extrabold tracking-tight">POS: <span className="text-blue-600">{tableName}</span></h1>
                    </div>
                    <button onClick={() => setShowTableModal(true)} className="flex items-center gap-2 bg-blue-600 text-white px-5 py-2 rounded-xl font-bold hover:bg-blue-700 shadow-lg shadow-blue-100 transition-all active:scale-95">
                        <Grid size={18} /> Đổi bàn
                    </button>
                </header>

                <main className="flex-1 overflow-y-auto p-6 custom-scrollbar">
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
                        {products.map(p => {
                            const availableQty = getAvailableQuantity(p.id);
                            const isOutOfStock = availableQty <= 0;
                            return (
                                <div key={p.id}
                                    className={`bg-white rounded-3xl shadow-md border border-slate-100 overflow-hidden flex flex-col transition-all relative group
                    ${isOutOfStock ? 'opacity-70' : 'hover:shadow-xl hover:-translate-y-1'}`}>

                                    {/* Hình ảnh sản phẩm */}
                                    <div className="aspect-square bg-slate-100 relative overflow-hidden">
                                        <img src={p.image || "https://via.placeholder.com/150"} alt={p.name} className="w-full h-full object-cover" />

                                        {/* Nhãn Giảm giá (Nếu có) */}
                                        {p.discountPrice > 0 && (
                                            <div className="absolute top-3 left-3 bg-red-500 text-white text-[10px] font-bold px-2 py-1 rounded-lg shadow-sm">
                                                GIẢM GIÁ
                                            </div>
                                        )}

                                        {/* Nhãn Kho hàng */}
                                        {!isOutOfStock && (
                                            <div className={`absolute top-3 right-3 px-2 py-1 rounded-lg text-[10px] font-black text-white ${availableQty < 10 ? 'bg-orange-500' : 'bg-emerald-500'}`}>
                                                KHO: {availableQty}
                                            </div>
                                        )}

                                        {isOutOfStock && (
                                            <div className="absolute inset-0 bg-black/40 flex items-center justify-center backdrop-blur-[2px]">
                                                <span className="bg-white text-red-600 px-3 py-1 rounded-full text-xs font-black uppercase shadow-lg">Hết hàng</span>
                                            </div>
                                        )}
                                    </div>

                                    {/* Nội dung thông tin */}
                                    <div className="p-4 flex flex-col flex-1">
                                        <h3 className="font-bold text-slate-800 text-sm line-clamp-2 mb-1 h-10 leading-tight">
                                            {p.name}
                                        </h3>

                                        <div className="flex items-center gap-2 mb-4">
                                            <p className="text-orange-600 font-black text-lg">
                                                {formatMoney(getPrice(p))}
                                            </p>
                                            {p.discountPrice > 0 && (
                                                <span className="bg-red-50 text-red-500 text-[10px] font-bold px-1.5 py-0.5 rounded">
                                                    -{Math.round((1 - p.discountPrice / p.price) * 100)}%
                                                </span>
                                            )}
                                        </div>

                                        {/* NÚT THÊM (+) GIỐNG TRONG ẢNH */}
                                        <button
                                            onClick={() => !isOutOfStock && addToCart(p)}
                                            disabled={isOutOfStock}
                                            className={`w-full py-2.5 rounded-xl font-bold flex items-center justify-center gap-2 transition-all active:scale-95
                            ${isOutOfStock
                                                    ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                                                    : 'bg-orange-500 text-white hover:bg-orange-600 shadow-lg shadow-orange-100'}`}
                                        >
                                            <span className="text-xl leading-none">+</span> Thêm
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </main>
            </div>

            {/* CỘT PHẢI - GIỎ HÀNG */}
            <div className="w-[380px] bg-white border-l border-slate-200 flex flex-col shadow-2xl z-20">
                <div className="p-5 bg-slate-900 text-white flex justify-between items-center">
                    <div className="flex items-center gap-2">
                        <Printer size={20} className="text-blue-400" />
                        <h2 className="font-bold">Chi tiết đơn hàng</h2>
                    </div>
                    <span className="bg-slate-700 text-[10px] px-2 py-1 rounded-md font-mono">TABLE_{tableId}</span>
                </div>

                <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50 custom-scrollbar">
                    {cart.length === 0 ? (
                        <div className="h-full flex flex-col items-center justify-center text-slate-400 opacity-40 italic text-center px-10">
                            <CircleDollarSign size={64} strokeWidth={1} />
                            <p className="mt-4 text-sm">Chưa có món nào được chọn</p>
                        </div>
                    ) : (
                        cart.map((item) => (
                            <div key={item.product.id} className="bg-white p-3 rounded-xl border border-slate-200 shadow-sm flex items-center gap-3 animate-in fade-in slide-in-from-right-4">
                                <div className="w-12 h-12 rounded-lg bg-slate-100 overflow-hidden flex-shrink-0">
                                    <img src={item.product.image} className="w-full h-full object-cover" alt="" />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="font-bold text-slate-800 text-sm truncate">{item.product.name}</p>
                                    <div className="flex justify-between items-center mt-1">
                                        <p className="text-xs text-slate-500 font-medium">
                                            {formatMoney(getPrice(item.product))} x <span className="text-blue-600 font-bold">{item.quantity}</span>
                                        </p>
                                        <p className="text-sm font-black text-slate-900">{formatMoney(getPrice(item.product) * item.quantity)}</p>
                                    </div>
                                </div>
                                <button onClick={() => removeFromCart(item.product.id)} className="p-2 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors">
                                    <Trash2 size={16} />
                                </button>
                            </div>
                        ))
                    )}
                </div>

                <div className="p-5 bg-white border-t border-slate-100 space-y-4">
                    <div className="flex justify-between items-end">
                        <span className="text-slate-500 font-medium">Tổng tiền:</span>
                        <span className="text-2xl font-black text-red-600 leading-none">
                            {cart.reduce((s, i) => s + getPrice(i.product) * i.quantity, 0).toLocaleString('vi-VN')}đ
                        </span>
                    </div>
                    <button onClick={handleCheckout} disabled={cart.length === 0}
                        className="w-full py-4 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-200 disabled:text-slate-400 text-white rounded-2xl font-black shadow-lg shadow-emerald-100 transition-all active:scale-95 flex items-center justify-center gap-2">
                        <Save size={20} /> THANH TOÁN & ĐÓNG BÀN
                    </button>
                </div>
            </div>

            {/* MODAL CHỌN BÀN */}
            {showTableModal && (
                <div className="fixed inset-0 z-[100] bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-6">
                    <div className="bg-white w-full max-w-4xl max-h-[85vh] rounded-[2rem] shadow-2xl flex flex-col overflow-hidden">
                        <div className="p-6 border-b flex justify-between items-center">
                            <h2 className="text-2xl font-black text-slate-800 flex items-center gap-3">
                                <Grid className="text-blue-600" size={28} /> Danh sách bàn
                            </h2>
                            <button onClick={() => setShowTableModal(false)} className="p-2 hover:bg-slate-100 rounded-full transition-colors"><X size={28} /></button>
                        </div>
                        <div className="p-6 overflow-y-auto bg-slate-50 flex-1 custom-scrollbar">
                            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                                {tables.map(t => {
                                    const isCurrent = t.id == tableId;
                                    const isOccupied = t.status === "OCCUPIED";
                                    return (
                                        <div key={t.id} onClick={() => switchTable(t)}
                                            className={`h-28 rounded-2xl border-2 cursor-pointer flex flex-col items-center justify-center gap-2 transition-all 
                                            ${isCurrent ? 'bg-blue-600 border-blue-600 text-white shadow-lg scale-105' :
                                                    isOccupied ? 'bg-rose-50 border-rose-200 text-rose-700 hover:border-rose-400' : 'bg-white border-slate-200 hover:border-blue-400 text-slate-700 hover:shadow-md'}`}>
                                            <span className="font-black text-xl">{t.name}</span>
                                            <div className={`px-2 py-0.5 rounded-full text-[10px] font-bold flex items-center gap-1 uppercase ${isCurrent ? 'bg-white/20 text-white' : isOccupied ? 'bg-rose-100 text-rose-600' : 'bg-emerald-100 text-emerald-600'}`}>
                                                {isOccupied ? <Clock size={10} /> : <CheckCircle size={10} />} {isOccupied ? 'Có khách' : 'Trống'}
                                            </div>
                                        </div>
                                    )
                                })}
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* POPUP YÊU CẦU THANH TOÁN (CASH) */}
            {cashConfirmAlert && (
                <div className="fixed inset-0 z-[110] bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
                    <div className="bg-white w-full max-w-sm rounded-[2.5rem] shadow-2xl overflow-hidden animate-in zoom-in-95">
                        <div className="bg-emerald-500 p-8 text-white text-center">
                            <BellRing className="mx-auto mb-4 animate-bounce" size={48} />
                            <h3 className="text-2xl font-black uppercase tracking-tight">Thu tiền mặt</h3>
                            <p className="text-emerald-100 text-sm opacity-90">Vui lòng kiểm tra tiền trước khi xác nhận</p>
                        </div>
                        <div className="p-8 text-center">
                            <p className="text-slate-400 text-xs font-bold uppercase tracking-widest mb-1">{cashConfirmAlert.tableName}</p>
                            <div className="bg-slate-50 rounded-3xl p-6 mb-8 border border-slate-100">
                                <p className="text-4xl font-black text-slate-900">{formatMoney(cashConfirmAlert.total)}</p>
                            </div>
                            <div className="space-y-3">
                                <button onClick={() => handleConfirmAndPrint(cashConfirmAlert)} className="w-full py-4 bg-emerald-600 text-white font-black rounded-2xl flex items-center justify-center gap-2 shadow-xl shadow-emerald-100 hover:bg-emerald-700 transition-colors">
                                    <Printer size={20} /> XÁC NHẬN & IN BILL
                                </button>
                                <div className="grid grid-cols-2 gap-3">
                                    <button onClick={() => setCashConfirmAlert(null)} className="py-3 bg-slate-100 text-slate-500 font-bold rounded-xl hover:bg-slate-200 transition-colors">Để sau</button>
                                    <button onClick={handleStaffConfirmCashPopup} className="py-3 bg-slate-900 text-white font-bold rounded-xl hover:bg-black transition-colors">Chỉ xác nhận</button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* POPUP ĐƠN MỚI */}
            {newOrderAlert && (
                <div className="fixed inset-0 z-[120] bg-slate-900/90 backdrop-blur-md flex items-center justify-center p-4">
                    <div className="bg-white w-full max-w-md rounded-[3rem] shadow-2xl overflow-hidden animate-in slide-in-from-bottom-10 duration-500">
                        <div className="bg-orange-500 p-8 text-white text-center relative">
                            <BellRing className="mx-auto mb-2 animate-pulse" size={56} />
                            <h3 className="text-3xl font-black italic uppercase">Món mới!</h3>
                            <p className="text-orange-100 font-medium">{newOrderAlert.tableName} vừa nhấn đặt món</p>
                        </div>
                        <div className="p-8">
                            <div className="max-h-52 overflow-y-auto mb-8 space-y-2 pr-2 custom-scrollbar">
                                {newOrderAlert.items?.map((item, idx) => (
                                    <div key={idx} className="flex justify-between items-center bg-slate-50 p-4 rounded-2xl border border-slate-100">
                                        <span className="font-bold text-slate-700 truncate mr-4">{item.product.name}</span>
                                        <span className="bg-orange-100 text-orange-600 px-3 py-1 rounded-xl font-black flex-shrink-0">x{item.quantity}</span>
                                    </div>
                                ))}
                            </div>
                            <div className="flex gap-4">
                                <button onClick={() => setNewOrderAlert(null)} className="flex-1 py-4 bg-slate-100 text-slate-500 font-bold rounded-2xl hover:bg-slate-200 transition-colors">Bỏ qua</button>
                                <button onClick={() => handleAcceptOrder(newOrderAlert)} className="flex-[2] py-4 bg-orange-600 text-white font-black rounded-2xl shadow-xl shadow-orange-100 hover:bg-orange-700 active:scale-95 transition-all flex items-center justify-center gap-2">
                                    <CheckCircle size={22} /> XÁC NHẬN LÀM MÓN
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}