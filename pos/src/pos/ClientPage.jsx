import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { apiClient, formatMoney } from "../api/api";
import PaymentModal from "./PaymentModal";
import {
    Utensils, ShoppingCart,
    Plus, Minus, Search, ChevronRight
} from "lucide-react";
import { useWebSocket } from "../hook/useWebSocket";
import ClientWaitingScreen from "./ClientWaitingScreen";

export default function ClientPage() {
    const { tableId: urlTableId } = useParams();
    const navigate = useNavigate();

    // ===== 1. STATE =====
    const [screen, setScreen] = useState(urlTableId ? "MENU" : "WAITING");
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [selectedCategory, setSelectedCategory] = useState("ALL");
    const [cart, setCart] = useState([]);
    const [tableName, setTableName] = useState("");
    const [searchQuery, setSearchQuery] = useState("");
    const [showPayment, setShowPayment] = useState(false);
    const [ingredients, setIngredients] = useState([]);
    const [recipes, setRecipes] = useState([]);

    const { lastMessage, sendMessage } = useWebSocket("table-updates");

    // ===== 2. LOAD DATA =====
    useEffect(() => {
        apiClient.get("/products").then(res => setProducts(res.data));
        apiClient.get("/categories").then(res => setCategories(res.data));
        apiClient.get("/ingredients").then(res => setIngredients(res.data));
        apiClient.get("/product-ingredients").then(res => setRecipes(res.data));

        if (urlTableId) {
            apiClient.get(`/tables/${urlTableId}`)
                .then(res => {
                    setTableName(res.data.name);
                    setScreen("MENU");
                })
                .catch(() => setScreen("WAITING"));
        }
    }, [urlTableId]);

    // ===== 3. SOCKET =====
    useEffect(() => {
        if (!lastMessage) return;

        const msgType = lastMessage.type || lastMessage.updatedBy;
        const msgTableId = lastMessage.tableId ? String(lastMessage.tableId) : null;
        const currentTableId = urlTableId ? String(urlTableId) : null;

        if (msgType === "SERVER_OPEN_TABLE") {
            navigate(`/client/${msgTableId}`);
            setScreen("MENU");
            return;
        }

        switch (msgType) {
            case "TABLE_UPDATE":
                if (currentTableId === msgTableId && lastMessage.status === "AVAILABLE") {
                    setScreen("WAITING");
                    navigate("/client");
                }
                break;
            case "CART_UPDATE":
                if (currentTableId === msgTableId) setCart(lastMessage.items || []);
                break;
            case "ORDER_ACCEPTED":
                if (currentTableId === msgTableId) {
                    alert("✅ Nhà hàng đã nhận đơn!");
                    setCart([]);
                    setScreen("WAITING");
                    navigate("/client");
                }
                break;
            case "PAYMENT_SUCCESS":
                if (currentTableId === msgTableId) {
                    setShowPayment(false);
                    setCart([]);
                    alert("✅ Thanh toán thành công!");
                    setScreen("WAITING");
                    navigate("/client");
                }
                break;
            default:
                break;
        }
    }, [lastMessage, urlTableId, navigate]);

    // ===== 4. CART =====
    const syncCart = (items) => {
        setCart(items);
        if (!urlTableId) return;
        sendMessage("/app/sync-cart", { type: "CART_UPDATE", tableId: urlTableId, items });
    };

    const addToCart = (product) => {
        if (!isAvailable(product.id)) {
            alert("❌ Món này đã hết nguyên liệu!");
            return;
        }

        const next = [...cart];
        const idx = next.findIndex(i => i.product.id === product.id);
        if (idx >= 0) next[idx].quantity += 1;
        else next.push({ product, quantity: 1 });
        syncCart(next);
    };


    const updateQuantity = (productId, delta) => {
        const next = cart
            .map(i => i.product.id === productId ? { ...i, quantity: i.quantity + delta } : i)
            .filter(i => i.quantity > 0);
        syncCart(next);
    };

    const handleConfirmOrder = () => {
        if (cart.length === 0) return;
        sendMessage("/app/sync-cart", {
            type: "ORDER_SUBMITTED",
            tableId: urlTableId,
            tableName,
            items: cart
        });
        setShowPayment(true);
    };

    // ===== 🔥 FIX DUY NHẤT: HẾT HÀNG =====
    const toNumber = (v) => {
        if (typeof v === "number") return v;
        if (!v) return 0;
        return Number(v.toString().replace(/\./g, "").replace(",", "."));
    };

    const isAvailable = (productId) => {
        const itemRecipes = recipes.filter(r => r.product?.id === productId);

        // 🔥 CHƯA KHAI BÁO NGUYÊN LIỆU → KHÔNG CHO BÁN
        if (itemRecipes.length === 0) return false;

        return itemRecipes.every(recipe => {
            const stockItem = ingredients.find(i => i.id === recipe.ingredient?.id);
            if (!stockItem) return false;

            const currentStock = toNumber(stockItem.stockQuantity);
            const required = toNumber(recipe.quantityRequired);

            if (required <= 0) return false;

            const canMake = Math.floor(currentStock / required);
            return canMake > 0;
        });
    };



    // ===== 5. FILTER =====
    const filteredProducts = products.filter(p => {
        const matchSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase());
        const catId = p.category ? p.category.id : null;
        const matchCategory =
            selectedCategory === "ALL" || String(catId) === String(selectedCategory);
        return matchSearch && matchCategory;
    });

    const getPrice = (product) => {
        return product.discountPrice && product.discountPrice > 0
            ? product.discountPrice
            : product.price;
    };

    const total = cart.reduce(
        (s, i) => s + getPrice(i.product) * i.quantity,
        0
    );

    if (screen === "WAITING") return <ClientWaitingScreen />;

    return (
        <div className="h-screen flex flex-col md:flex-row bg-gray-50 overflow-hidden">

            {/* DANH MỤC SIDEBAR (Desktop) */}
            <div className="w-[240px] bg-white border-r p-4 hidden md:block overflow-y-auto">
                <h3 className="font-black text-xs uppercase text-gray-400 mb-4">Danh mục</h3>
                <div className="flex flex-col gap-2">
                    <button
                        onClick={() => setSelectedCategory("ALL")}
                        className={`w-full text-left px-4 py-3 rounded-xl font-bold transition-all ${selectedCategory === "ALL" ? "bg-orange-500 text-white shadow-lg" : "hover:bg-gray-100 text-gray-600"}`}
                    >
                        🍽️ Tất cả
                    </button>
                    {categories.map(c => (
                        <button
                            key={c.id}
                            onClick={() => setSelectedCategory(c.id)}
                            className={`w-full text-left px-4 py-3 rounded-xl font-bold transition-all ${String(selectedCategory) === String(c.id) ? "bg-orange-500 text-white shadow-lg" : "hover:bg-gray-100 text-gray-600"}`}
                        >
                            {c.name}
                        </button>
                    ))}
                </div>
            </div>

            {/* THỰC ĐƠN CHÍNH */}
            <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
                <div className="p-4 bg-white border-b shadow-sm">
                    <h1 className="text-xl font-black flex items-center gap-2 mb-4">
                        <Utensils className="text-orange-500" /> {tableName || "Bàn ăn"}
                    </h1>
                    <div className="relative mb-2">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                        <input
                            className="w-full pl-10 pr-4 py-3 bg-gray-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-orange-500"
                            placeholder="Tìm món ngon..."
                            onChange={e => setSearchQuery(e.target.value)}
                        />
                    </div>
                    {/* Danh mục cuộn ngang (Mobile) */}
                    <div className="flex md:hidden gap-2 overflow-x-auto pb-2 no-scrollbar">
                        <button
                            onClick={() => setSelectedCategory("ALL")}
                            className={`px-4 py-2 rounded-full whitespace-nowrap font-bold text-sm ${selectedCategory === "ALL" ? "bg-orange-500 text-white" : "bg-gray-100 text-gray-600"}`}
                        >
                            Tất cả
                        </button>
                        {categories.map(c => (
                            <button
                                key={c.id}
                                onClick={() => setSelectedCategory(c.id)}
                                className={`px-4 py-2 rounded-full whitespace-nowrap font-bold text-sm ${String(selectedCategory) === String(c.id) ? "bg-orange-500 text-white" : "bg-gray-100 text-gray-600"}`}
                            >
                                {c.name}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Grid linh hoạt: Tự động lấp đầy khoảng trống, không bị hở ở giữa */}
                {/* Grid linh hoạt */}
                <div className="flex-1 overflow-y-auto p-6 grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {filteredProducts.map((p) => {
                        const stockOk = isAvailable(p.id);
                        const discountPercent =
                            p.discountPrice > 0 && p.discountPrice < p.price
                                ? Math.round(((p.price - p.discountPrice) / p.price) * 100)
                                : 0;
                        const toNumber = (v) => {
                            if (typeof v === "number") return v;
                            if (!v) return 0;
                            return Number(v.toString().replace(/\./g, "").replace(",", "."));
                        };

                        return (
                            <div key={p.id} className="bg-white rounded-3xl p-4 shadow-sm border border-gray-100 flex flex-col hover:shadow-xl hover:-translate-y-1 transition-all duration-300 relative group">

                                {/* Ảnh món ăn */}
                                <div className="relative overflow-hidden rounded-2xl mb-4">
                                    <img src={p.image} className="h-40 w-full object-cover group-hover:scale-110 transition-transform duration-500" alt={p.name} />

                                    {/* HIỆN TAG GIẢM GIÁ NẾU CÓ */}
                                    {p.discountPrice > 0 && (
                                        <div className="absolute top-2 left-2 bg-red-600 text-white text-[10px] font-bold px-2 py-1 rounded-lg shadow-lg">
                                            GIẢM GIÁ
                                        </div>
                                    )}

                                    {!stockOk && (
                                        <div className="absolute inset-0 bg-black/20 flex items-center justify-center">
                                            <span className="bg-white/90 text-black text-[10px] font-bold px-3 py-1 rounded-full shadow-lg">TẠM HẾT</span>
                                        </div>
                                    )}
                                </div>

                                <h3 className="font-bold text-gray-800 text-base line-clamp-1 mb-1">{p.name}</h3>

                                {/* --- ĐOẠN THAY THẾ ĐÂY NÈ MÁ --- */}
                                <div className="mb-4">
                                    {p.discountPrice > 0 ? (
                                        <div className="flex flex-col">
                                            <div className="flex items-center gap-2">
                                                {/* Giá khuyến mãi */}
                                                <span className="text-red-600 font-black text-lg">
                                                    {formatMoney(p.discountPrice)}
                                                </span>

                                                {/* TÍNH PHẦN TRĂM GIẢM GIÁ (SỐ CHẴN) */}
                                                {discountPercent > 0 && (
                                                    <span className="bg-red-100 text-red-600 text-[10px] px-1.5 py-0.5 rounded font-bold">
                                                        -{discountPercent}%
                                                    </span>
                                                )}

                                            </div>

                                            {/* Giá gốc gạch ngang */}
                                            <span className="text-gray-400 text-xs line-through">
                                                {formatMoney(p.price)}
                                            </span>
                                        </div>
                                    ) : (
                                        <span className="text-orange-600 font-black text-lg">
                                            {formatMoney(p.price)}
                                        </span>
                                    )}
                                </div>
                                {/* ---------------------------- */}

                                <button
                                    onClick={() => stockOk && addToCart(p)}
                                    disabled={!stockOk}
                                    className={`mt-auto w-full py-3 rounded-2xl font-bold flex items-center justify-center gap-2 transition-all
            ${stockOk
                                            ? "bg-orange-500 text-white shadow-lg shadow-orange-200 active:scale-95"
                                            : "bg-gray-100 text-gray-400 cursor-not-allowed"
                                        }`}
                                >
                                    {stockOk ? (
                                        <>
                                            <Plus size={18} /> Thêm
                                        </>
                                    ) : (
                                        "Hết hàng"
                                    )}
                                </button>
                            </div>
                        );
                    })}
                </div>
            </div>
            {/* GIỎ HÀNG */}
            <div className="w-full md:w-[350px] bg-white border-t md:border-t-0 md:border-l flex flex-col h-[45vh] md:h-full">
                <div className="p-4 border-b flex justify-between items-center bg-white">
                    <h2 className="font-black flex items-center gap-2">
                        <ShoppingCart className="text-orange-500" /> Giỏ hàng ({cart.length})
                    </h2>
                </div>
                <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50/50">
                    {cart.map(i => (
                        <div key={i.product.id} className="flex gap-3 bg-white p-2 rounded-2xl shadow-sm">
                            <img src={i.product.image} className="w-12 h-12 object-cover rounded-xl" alt="" />
                            <div className="flex-1 min-w-0">
                                <h4 className="font-bold text-xs truncate">{i.product.name}</h4>
                                <p className="text-orange-600 font-black text-xs">
                                    {formatMoney(getPrice(i.product))}
                                </p>
                            </div>
                            <div className="flex items-center gap-2 bg-gray-100 px-2 py-1 rounded-lg">
                                <button onClick={() => updateQuantity(i.product.id, -1)} className="text-orange-500"><Minus size={14} /></button>
                                <span className="font-bold text-xs">{i.quantity}</span>
                                <button onClick={() => updateQuantity(i.product.id, 1)} className="text-orange-500"><Plus size={14} /></button>
                            </div>
                        </div>
                    ))}
                    {cart.length === 0 && <p className="text-center text-gray-400 mt-10 italic">Giỏ hàng trống...</p>}
                </div>
                <div className="p-4 bg-white border-t shadow-[0_-4px_10px_rgba(0,0,0,0.03)]">
                    <div className="flex justify-between items-center mb-4">
                        <span className="font-bold text-gray-400">TỔNG CỘNG</span>
                        <span className="text-2xl font-black text-orange-600">{formatMoney(total)}</span>
                    </div>
                    <button
                        onClick={handleConfirmOrder}
                        disabled={cart.length === 0}
                        className="w-full bg-black text-white py-4 rounded-2xl font-black flex items-center justify-center gap-2 disabled:bg-gray-300"
                    >
                        XÁC NHẬN GỌI MÓN <ChevronRight />
                    </button>
                </div>
            </div>

            {showPayment && (
                <PaymentModal
                    total={total}
                    tableId={urlTableId}
                    tableName={tableName}
                    onClose={() => setShowPayment(false)}
                    sendMessage={sendMessage}
                />
            )}
        </div>
    );
}