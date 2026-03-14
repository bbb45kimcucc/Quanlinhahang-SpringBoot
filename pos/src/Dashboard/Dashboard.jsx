import React, { useEffect, useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import productApi from '../../api/productApi';

// 1. Khai báo dữ liệu mẫu (Mock Data)
const MOCK_PRODUCTS = [
    { id: 1, name: 'Cà phê Muối', sku: 'CF-001', price: 35000, finalPrice: 28000, discountPercent: 20, discountActive: true, categoryName: 'Cà phê', active: true, imageUrl: null },
    { id: 2, name: 'Trà Đào Cam Sả', sku: 'TR-002', price: 45000, finalPrice: 45000, discountPercent: 0, discountActive: false, categoryName: 'Trà trái cây', active: true, imageUrl: null },
    { id: 3, name: 'Bánh Mì Thịt Nướng', sku: 'BM-003', price: 25000, finalPrice: 25000, discountPercent: 0, discountActive: false, categoryName: 'Đồ ăn sáng', active: true, imageUrl: null },
    { id: 4, name: 'Cà phê Đen Đá', sku: 'CF-004', price: 20000, finalPrice: 15000, discountPercent: 25, discountActive: true, categoryName: 'Cà phê', active: false, imageUrl: null },
    { id: 5, name: 'Trà Sữa Trân Châu', sku: 'TS-005', price: 40000, finalPrice: 40000, discountPercent: 0, discountActive: false, categoryName: 'Trà sữa', active: true, imageUrl: null },
    { id: 6, name: 'Nước Ép Cam', sku: 'NE-006', price: 30000, finalPrice: 30000, discountPercent: 0, discountActive: false, categoryName: 'Nước ép', active: true, imageUrl: null },
    { id: 7, name: 'Croissant Bơ', sku: 'BA-007', price: 22000, finalPrice: 11000, discountPercent: 50, discountActive: true, categoryName: 'Bánh ngọt', active: true, imageUrl: null },
    { id: 8, name: 'Cacao Nóng', sku: 'DU-008', price: 35000, finalPrice: 35000, discountPercent: 0, discountActive: false, categoryName: 'Đồ uống nóng', active: true, imageUrl: null },
    { id: 9, name: 'Bạc Xỉu', sku: 'CF-009', price: 29000, finalPrice: 29000, discountPercent: 0, discountActive: false, categoryName: 'Cà phê', active: true, imageUrl: null },
    { id: 10, name: 'Sữa Chua Trái Cây', sku: 'SC-010', price: 38000, finalPrice: 38000, discountPercent: 0, discountActive: false, categoryName: 'Tráng miệng', active: true, imageUrl: null },
];

const ProductListPage = () => {
    const navigate = useNavigate();

    const [keyword, setKeyword] = useState('');
    const [loading, setLoading] = useState(false);
    const [pageInfo, setPageInfo] = useState({
        page: 0,
        size: 10,
        totalPages: 1,
    });

    // Gán dữ liệu mẫu vào state
    const [products, setProducts] = useState(MOCK_PRODUCTS);

    const unitPrice = (p) => (typeof p?.finalPrice === 'number' ? p.finalPrice : p?.price ?? 0);
    const hasPromo = (p) => typeof p?.discountPercent === 'number' && p.discountPercent > 0 && p?.discountActive === true;

    // Hàm load dữ liệu (Tạm đóng API để dùng Mock Data)
    const loadProducts = async (page = 0) => {
        setLoading(true);
        try {
            // Khi có API thật, hãy bỏ comment đoạn dưới:
            /*
            const res = await productApi.getAll({
                page,
                size: pageInfo.size,
                keyword: keyword || undefined,
            });
            const data = res.data;
            setProducts(data.content);
            setPageInfo({
                page: data.number,
                size: data.size,
                totalPages: data.totalPages,
            });
            */
            
            // Giả lập delay tải dữ liệu cho mượt
            setTimeout(() => {
                setLoading(false);
            }, 300);
        } catch (err) {
            console.error(err);
            setLoading(false);
        }
    };

    useEffect(() => {
        loadProducts(0);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const handleSearch = (e) => {
        e.preventDefault();
        // Logic tìm kiếm giả lập trên Mock Data
        const filtered = MOCK_PRODUCTS.filter(p => 
            p.name.toLowerCase().includes(keyword.toLowerCase()) || 
            p.sku.toLowerCase().includes(keyword.toLowerCase())
        );
        setProducts(filtered);
    };

    const handleDelete = async (p) => {
        if (!window.confirm(`Xóa sản phẩm "${p.name}"?`)) return;
        setProducts(products.filter(item => item.id !== p.id));
    };

    const handleDeactivate = (p) => {
        setProducts(products.map(item => item.id === p.id ? { ...item, active: false } : item));
    };

    const handleActivate = (p) => {
        setProducts(products.map(item => item.id === p.id ? { ...item, active: true } : item));
    };

    return (
        <div className="p-6">
            <div className="page-header mb-6">
                <h1 className="text-2xl font-bold">Quản lý sản phẩm</h1>
                <p className="text-gray-500">Danh sách các món ăn và đồ uống trong hệ thống</p>
            </div>

            <div className="card shadow-sm border p-4 bg-white rounded-lg mb-6">
                <form onSubmit={handleSearch} className="flex gap-4 items-end">
                    <div className="flex-1">
                        <label className="block text-sm font-medium mb-1">Tìm theo tên hoặc SKU</label>
                        <input
                            className="w-full border rounded px-3 py-2"
                            value={keyword}
                            onChange={(e) => setKeyword(e.target.value)}
                            placeholder="Nhập tên sản phẩm hoặc mã SKU..."
                        />
                    </div>
                    <button type="submit" className="bg-gray-800 text-white px-4 py-2 rounded hover:bg-gray-700">Tìm kiếm</button>
                    <button type="button" className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700" onClick={() => navigate('/products/new')}>
                        + Thêm sản phẩm
                    </button>
                </form>
            </div>

            <div className="card shadow-sm border bg-white rounded-lg overflow-hidden">
                {loading ? (
                    <p className="p-10 text-center">Đang tải dữ liệu...</p>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead className="bg-gray-50 border-b">
                                <tr>
                                    <th className="p-4 font-bold text-sm w-16">ID</th>
                                    <th className="p-4 font-bold text-sm w-20">Ảnh</th>
                                    <th className="p-4 font-bold text-sm">Tên sản phẩm</th>
                                    <th className="p-4 font-bold text-sm">SKU</th>
                                    <th className="p-4 font-bold text-sm text-right">Giá bán</th>
                                    <th className="p-4 font-bold text-sm">Danh mục</th>
                                    <th className="p-4 font-bold text-sm text-right">Thao tác</th>
                                </tr>
                            </thead>
                            <tbody>
                                {products.length === 0 ? (
                                    <tr><td colSpan="7" className="p-10 text-center text-gray-400">Không tìm thấy sản phẩm nào</td></tr>
                                ) : (
                                    products.map((p) => {
                                        const price = unitPrice(p);
                                        const inactive = p.active === false;
                                        return (
                                            <tr key={p.id} className={`border-b hover:bg-gray-50 transition-colors ${inactive ? 'opacity-50' : ''}`}>
                                                <td className="p-4 text-sm">{p.id}</td>
                                                <td className="p-4">
                                                    <div className="w-12 h-12 bg-gray-100 rounded flex items-center justify-center text-[10px] text-gray-400 border">
                                                        No Img
                                                    </div>
                                                </td>
                                                <td className="p-4">
                                                    <div className="font-bold">{p.name}</div>
                                                    {inactive && <span className="text-[10px] bg-red-100 text-red-600 px-2 py-0.5 rounded-full font-bold">NGỪNG KINH DOANH</span>}
                                                </td>
                                                <td className="p-4 text-sm text-gray-600">{p.sku}</td>
                                                <td className="p-4 text-right">
                                                    <div className="font-bold">{price.toLocaleString()}đ</div>
                                                    {hasPromo(p) && <div className="text-xs line-through text-gray-400">{p.price.toLocaleString()}đ</div>}
                                                </td>
                                                <td className="p-4 text-sm">{p.categoryName}</td>
                                                <td className="p-4 text-right">
                                                    <div className="flex justify-end gap-2">
                                                        <button onClick={() => navigate(`/products/${p.id}`)} className="text-blue-600 hover:underline text-sm font-bold">Sửa</button>
                                                        {inactive ? (
                                                            <button onClick={() => handleActivate(p)} className="text-green-600 hover:underline text-sm font-bold">Mở lại</button>
                                                        ) : (
                                                            <button onClick={() => handleDeactivate(p)} className="text-orange-600 hover:underline text-sm font-bold">Tạm dừng</button>
                                                        )}
                                                        <button onClick={() => handleDelete(p)} className="text-red-600 hover:underline text-sm font-bold">Xóa</button>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })
                                )}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ProductListPage;