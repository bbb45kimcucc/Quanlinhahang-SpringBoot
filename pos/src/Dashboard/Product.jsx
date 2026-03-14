// src/Dashboard/Product.jsx
import React, { useState, useEffect } from "react";
import axios from "axios"; // Giữ lại axios chỉ để upload ảnh lên Cloudinary
import { apiClient } from "../api/api"; // Dùng apiClient để gọi Backend (có Token)

const PATH_PRODUCTS = "/products";
const PATH_CATEGORIES = "/categories";

const CLOUD_NAME = "duda01ehm";
const UPLOAD_PRESET = "upload-";

export default function Product() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    id: null,
    name: "",
    price: "",
    categoryId: "",
    image: "",
    discountPrice: "",
  });

  const [imageFile, setImageFile] = useState(null);
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    fetchProducts();
    fetchCategories();
  }, []);

  // 1. Lấy danh sách sản phẩm (Dùng apiClient)
  const fetchProducts = async () => {
    try {
      const res = await apiClient.get(PATH_PRODUCTS);
      if (Array.isArray(res.data)) {
        setProducts(res.data);
      } else {
        setProducts([]);
      }
    } catch (error) {
      console.error("Lỗi tải món ăn:", error);
    }
  };

  // 2. Lấy danh sách danh mục (Dùng apiClient)
  const fetchCategories = async () => {
    try {
      const res = await apiClient.get(PATH_CATEGORIES);
      setCategories(res.data);
    } catch (error) {
      console.error("Lỗi tải danh mục:", error);
    }
  };

  // 3. Upload ảnh lên Cloudinary (Dùng axios thuần vì không cần gửi JWT token sang Cloudinary)
  const uploadImageToCloudinary = async () => {
    if (!imageFile) return formData.image;

    const data = new FormData();
    data.append("file", imageFile);
    data.append("upload_preset", UPLOAD_PRESET);

    try {
      setLoading(true);
      const res = await axios.post(
        `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`,
        data
      );
      setLoading(false);
      return res.data.secure_url;
    } catch (error) {
      setLoading(false);
      console.error("Lỗi upload Cloudinary:", error);
      alert("Lỗi upload ảnh!");
      return "";
    }
  };

  // 4. Thêm hoặc Sửa sản phẩm (Dùng apiClient)
  const handleSubmit = async (e) => {
    e.preventDefault();
    const imageUrl = await uploadImageToCloudinary();

    const payload = {
      name: formData.name,
      price: parseFloat(formData.price),
      discountPrice: formData.discountPrice ? parseFloat(formData.discountPrice) : 0,
      image: imageUrl,
      available: true,
      category: { id: Number(formData.categoryId) },
    };

    try {
      if (isEditing && formData.id) {
        await apiClient.put(`${PATH_PRODUCTS}/${formData.id}`, payload);
        alert("Cập nhật thành công!");
      } else {
        await apiClient.post(PATH_PRODUCTS, payload);
        alert("Thêm món mới thành công!");
      }
      resetForm();
      fetchProducts();
    } catch (error) {
      console.error("Lỗi lưu DB:", error);
      alert("Có lỗi khi lưu vào Database!");
    }
  };

  // 5. Xóa sản phẩm (Dùng apiClient)
  const handleDelete = async (id) => {
    if (window.confirm("Bạn có chắc muốn xóa món này?")) {
      try {
        await apiClient.delete(`${PATH_PRODUCTS}/${id}`);
        fetchProducts();
      } catch (error) {
        alert("Xóa thất bại!");
      }
    }
  };

  const resetForm = () => {
    setFormData({ id: null, name: "", price: "", categoryId: "", image: "", discountPrice: ""});
    setImageFile(null);
    setIsEditing(false);
  };

  const handleEditClick = (product) => {
    setFormData({
      id: product.id,
      name: product.name,
      price: product.price.toString(),
      discountPrice: product.discountPrice ? product.discountPrice.toString() : "",
      categoryId: product.category ? product.category.id.toString() : "",
      image: product.image,
    });
    setIsEditing(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleImageChange = (e) => {
    if (e.target.files) setImageFile(e.target.files[0]);
  };

  return (
    <div className="p-6 bg-gray-100 min-h-screen">
      <h1 className="text-3xl font-bold mb-6 text-gray-800">Quản Lý Thực Đơn</h1>

      <div className="bg-white p-6 rounded-lg shadow-md mb-8">
        <h2 className="text-xl font-semibold mb-4">
          {isEditing ? "Chỉnh sửa món ăn" : "Thêm món mới"}
        </h2>
        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Tên món</label>
            <input
              type="text"
              required
              className="mt-1 block w-full p-2 border rounded-md"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-red-600 font-bold">Giá Khuyến Mãi (VNĐ)</label>
            <input
              type="number"
              className="mt-1 block w-full p-2 border border-red-300 rounded-md focus:ring-red-500"
              placeholder="Để trống nếu không giảm"
              value={formData.discountPrice || ""}
              onChange={(e) => setFormData({ ...formData, discountPrice: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Giá (VNĐ)</label>
            <input
              type="number"
              required
              className="mt-1 block w-full p-2 border rounded-md"
              value={formData.price}
              onChange={(e) => setFormData({ ...formData, price: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Danh mục</label>
            <select
              required
              className="mt-1 block w-full p-2 border rounded-md"
              value={formData.categoryId}
              onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
            >
              <option value="">-- Chọn danh mục --</option>
              {categories && categories.length > 0 && categories.map((cat) => (
                <option key={cat.id} value={cat.id}>{cat.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Hình ảnh</label>
            <input
              type="file"
              accept="image/*"
              className="mt-1 block w-full"
              onChange={handleImageChange}
            />
            {(formData.image || imageFile) && (
              <img
                src={imageFile ? URL.createObjectURL(imageFile) : formData.image}
                alt="Preview"
                className="mt-2 h-20 w-20 object-cover rounded"
              />
            )}
          </div>

          <div className="md:col-span-2 flex gap-2 mt-4">
            <button
              type="submit"
              disabled={loading}
              className={`px-4 py-2 rounded text-white font-bold ${loading ? "bg-gray-400" : "bg-blue-600 hover:bg-blue-700"}`}
            >
              {loading ? "Đang xử lý..." : isEditing ? "Cập Nhật" : "Thêm Mới"}
            </button>
            {isEditing && (
              <button
                type="button"
                onClick={resetForm}
                className="px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-600"
              >
                Hủy bỏ
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Ảnh</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Tên món</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Giá</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-red-500 uppercase">Giá KM</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Danh mục</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Hành động</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {products.map((product) => (
              <tr key={product.id}>
                <td className="px-6 py-4 whitespace-nowrap">
                  {product.image ? (
                    <img src={product.image} alt={product.name} className="h-12 w-12 object-cover rounded-md" />
                  ) : (
                    <span className="text-gray-400">No img</span>
                  )}
                </td>
                <td className="px-6 py-4 whitespace-nowrap font-medium text-gray-900">{product.name}</td>
                <td className="px-6 py-4 whitespace-nowrap text-gray-600">
                  {product.price.toLocaleString('vi-VN')}đ
                </td>

                {/* CỘT GIÁ KHUYẾN MÃI (MỚI THÊM) */}
                <td className="px-6 py-4 whitespace-nowrap">
                  {product.discountPrice > 0 ? (
                    <span className="px-2 py-1 bg-red-100 text-red-700 rounded-full font-bold text-sm">
                      {product.discountPrice.toLocaleString('vi-VN')}đ
                    </span>
                  ) : (
                    <span className="text-gray-400 text-sm italic">Không giảm</span>
                  )}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-gray-500">{product.category?.name || "Chưa phân loại"}</td>
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                  <button onClick={() => handleEditClick(product)} className="text-indigo-600 hover:text-indigo-900 mr-4">Sửa</button>
                  <button onClick={() => handleDelete(product.id)} className="text-red-600 hover:text-red-900">Xóa</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}