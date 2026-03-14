import React, { useState, useEffect, useCallback } from "react";
// 1. Dùng apiClient để tự động gửi kèm Token
import { apiClient } from "../api/api"; 
import { Trash2, PlusCircle, LayoutGrid, Beaker, RefreshCw } from "lucide-react";
import toast, { Toaster } from 'react-hot-toast';

export default function RecipeManagement() {
    const [products, setProducts] = useState([]);
    const [ingredients, setIngredients] = useState([]);
    const [recipes, setRecipes] = useState([]);
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({ productId: "", ingredientId: "", quantity: "" });

    // Lấy dữ liệu từ Server
    const fetchData = useCallback(async () => {
        try {
            setLoading(true);
            const [resP, resI, resR] = await Promise.all([
                apiClient.get("/products"),
                apiClient.get("/ingredients"),
                apiClient.get("/product-ingredients")
            ]);
            setProducts(resP.data || []);
            setIngredients(resI.data || []);
            setRecipes(resR.data || []);
        } catch (error) {
            console.error("Lỗi tải dữ liệu kho:", error);
            toast.error("Không thể tải dữ liệu nguyên liệu!");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    // Thêm định mức mới
    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            setLoading(true);
            const payload = {
                product: { id: parseInt(formData.productId) },
                ingredient: { id: parseInt(formData.ingredientId) },
                quantityRequired: parseFloat(formData.quantity)
            };
            
            await apiClient.post("/product-ingredients", payload);
            toast.success("Thiết lập định mức thành công!");
            setFormData({ ...formData, ingredientId: "", quantity: "" });
            fetchData();
        } catch (error) {
            toast.error("Lỗi khi lưu định mức! Kiểm tra lại dữ liệu.");
        } finally {
            setLoading(false);
        }
    };

    // Xóa định mức
    const handleDelete = async (id) => {
        if (window.confirm("Bạn có chắc chắn muốn xóa định mức này không?")) {
            try {
                await apiClient.delete(`/product-ingredients/${id}`);
                toast.success("Đã xóa định mức");
                fetchData();
            } catch (error) {
                toast.error("Xóa thất bại!");
            }
        }
    };

    return (
        <div className="p-6 bg-gray-100 min-h-screen">
            <Toaster position="top-right" />
            
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h1 className="text-3xl font-bold text-gray-800">Quản Lý Định Mức</h1>
                    <p className="text-gray-500">Thiết lập nguyên liệu tiêu hao cho từng món ăn</p>
                </div>
                <button onClick={fetchData} className="p-2 bg-white border rounded-full hover:bg-gray-50 shadow-sm">
                    <RefreshCw size={20} className={loading ? "animate-spin" : ""} />
                </button>
            </div>

            {/* --- FORM THIẾT LẬP (Giống style Category) --- */}
            <div className="bg-white p-6 rounded-lg shadow-md mb-8 border border-gray-200">
                <h2 className="text-lg font-semibold mb-4 flex items-center gap-2 text-blue-600">
                    <PlusCircle size={20} /> Thiết lập định mức mới
                </h2>
                <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div>
                        <label className="block text-xs font-bold text-gray-600 mb-1 uppercase text-left">Món Ăn</label>
                        <select 
                            className="w-full border border-gray-300 p-2 rounded-md outline-none focus:ring-2 focus:ring-blue-500"
                            value={formData.productId}
                            onChange={(e) => setFormData({...formData, productId: e.target.value})}
                            required
                        >
                            <option value="">-- Chọn món --</option>
                            {products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                        </select>
                    </div>

                    <div>
                        <label className="block text-xs font-bold text-gray-600 mb-1 uppercase text-left">Nguyên Liệu</label>
                        <select 
                            className="w-full border border-gray-300 p-2 rounded-md outline-none focus:ring-2 focus:ring-blue-500"
                            value={formData.ingredientId}
                            onChange={(e) => setFormData({...formData, ingredientId: e.target.value})}
                            required
                        >
                            <option value="">-- Chọn nguyên liệu --</option>
                            {ingredients.map(i => <option key={i.id} value={i.id}>{i.name} ({i.unit})</option>)}
                        </select>
                    </div>

                    <div>
                        <label className="block text-xs font-bold text-gray-600 mb-1 uppercase text-left">Số lượng tiêu hao</label>
                        <input 
                            type="number" step="0.001"
                            className="w-full border border-gray-300 p-2 rounded-md outline-none focus:ring-2 focus:ring-blue-500"
                            placeholder="VD: 0.5"
                            value={formData.quantity}
                            onChange={(e) => setFormData({...formData, quantity: e.target.value})}
                            required
                        />
                    </div>

                    <div className="flex items-end">
                        <button 
                            type="submit" 
                            disabled={loading}
                            className="w-full bg-blue-600 text-white p-2 rounded-md font-bold hover:bg-blue-700 transition shadow-md disabled:bg-gray-400"
                        >
                            {loading ? "ĐANG LƯU..." : "LƯU ĐỊNH MỨC"}
                        </button>
                    </div>
                </form>
            </div>

            {/* --- BẢNG DANH SÁCH --- */}
            <div className="bg-white rounded-lg shadow overflow-hidden border border-gray-200">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Món Ăn</th>
                            <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Nguyên Liệu</th>
                            <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Định Mức Tiêu Hao</th>
                            <th className="px-6 py-3 text-right text-xs font-bold text-gray-500 uppercase tracking-wider">Hành động</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {recipes.length > 0 ? (
                            recipes.map((r) => (
                                <tr key={r.id} className="hover:bg-gray-50 transition">
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="flex items-center gap-2">
                                            <LayoutGrid size={16} className="text-gray-400" />
                                            <span className="font-bold text-gray-800">{r.product?.name}</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                                        <div className="flex items-center gap-2">
                                            <Beaker size={16} className="text-indigo-500" />
                                            {r.ingredient?.name}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-orange-600">
                                        {r.quantityRequired} <span className="text-gray-400 font-normal">{r.ingredient?.unit}</span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                        <button 
                                            onClick={() => handleDelete(r.id)}
                                            className="text-red-600 hover:text-red-900 flex items-center gap-1 ml-auto"
                                        >
                                            <Trash2 size={16} /> Xóa
                                        </button>
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan={4} className="text-center py-10 text-gray-400 italic">
                                    Chưa có định mức nào được thiết lập.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}