import React, { useState, useEffect } from "react";
import { apiClient } from "../api/api"; 

const PATH = "/categories"; 

export default function Category() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    id: null,
    name: "",
    description: "",
  });

  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    fetchCategories();
  }, []);

  // Lấy danh sách danh mục
  const fetchCategories = async () => {
    try {
      const res = await apiClient.get(PATH);
      if (Array.isArray(res.data)) {
        setCategories(res.data);
      } else {
        setCategories([]);
      }
    } catch (error) {
      console.error("Lỗi tải danh mục:", error);
      // Nếu lỗi 401, Interceptor trong apiClient sẽ tự đá bạn ra trang login
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  // Thêm hoặc Cập nhật
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.name.trim()) {
      alert("Tên danh mục không được để trống!");
      return;
    }

    try {
      setLoading(true);
      if (isEditing && formData.id !== null) {
        // Gửi lệnh PUT để sửa
        await apiClient.put(`${PATH}/${formData.id}`, formData);
        alert("Cập nhật thành công!");
      } else {
        // Gửi lệnh POST để thêm mới
        const payload = {
          name: formData.name,
          description: formData.description
        };
        await apiClient.post(PATH, payload);
        alert("Thêm danh mục thành công!");
      }
      resetForm();
      fetchCategories();
    } catch (error) {
      console.error("Lỗi lưu danh mục:", error);
      alert("Có lỗi xảy ra khi lưu! Kiểm tra quyền ADMIN.");
    } finally {
      setLoading(false);
    }
  };

  // Xóa danh mục
  const handleDelete = async (id) => {
    if (window.confirm("Bạn có chắc chắn muốn xóa không?")) {
      try {
        await apiClient.delete(`${PATH}/${id}`);
        alert("Đã xóa thành công!");
        fetchCategories();
      } catch (error) {
        console.error(error);
        alert("Xóa thất bại! Danh mục có thể đang được sử dụng.");
      }
    }
  };

  const handleEditClick = (category) => {
    setFormData({
      id: category.id,
      name: category.name,
      description: category.description || "",
    });
    setIsEditing(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const resetForm = () => {
    setFormData({ id: null, name: "", description: "" });
    setIsEditing(false);
  };

  return (
    <div className="p-6 bg-gray-100 min-h-screen">
      <h1 className="text-3xl font-bold mb-6 text-gray-800">Quản Lý Danh Mục</h1>

      {/* --- FORM THÊM/SỬA --- */}
      <div className="bg-white p-6 rounded-lg shadow-md mb-8">
        <h2 className="text-xl font-semibold mb-4 text-blue-600">
          {isEditing ? "Chỉnh sửa danh mục" : "Thêm danh mục mới"}
        </h2>
        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Tên Danh Mục (*)</label>
            <input
              type="text"
              name="name"
              required
              className="mt-1 block w-full p-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
              value={formData.name}
              onChange={handleInputChange}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Mô tả</label>
            <input
              type="text"
              name="description"
              className="mt-1 block w-full p-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
              value={formData.description}
              onChange={handleInputChange}
            />
          </div>

          <div className="md:col-span-2 flex gap-3 mt-2">
            <button
              type="submit"
              disabled={loading}
              className={`px-6 py-2 rounded text-white font-bold transition ${
                loading ? "bg-gray-400" : "bg-blue-600 hover:bg-blue-700 shadow-lg"
              }`}
            >
              {loading ? "Đang xử lý..." : isEditing ? "Cập Nhật" : "Thêm Mới"}
            </button>

            {isEditing && (
              <button
                type="button"
                onClick={resetForm}
                className="px-6 py-2 bg-gray-500 text-white rounded hover:bg-gray-600 transition"
              >
                Hủy bỏ
              </button>
            )}
          </div>
        </form>
      </div>

      {/* --- DANH SÁCH BẢNG --- */}
      <div className="bg-white rounded-lg shadow overflow-hidden border border-gray-200">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">ID</th>
              <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Tên Danh Mục</th>
              <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Mô tả</th>
              <th className="px-6 py-3 text-right text-xs font-bold text-gray-500 uppercase tracking-wider">Hành động</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {categories.length > 0 ? (
              categories.map((cat) => (
                <tr key={cat.id} className="hover:bg-gray-50 transition">
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">#{cat.id}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-gray-800">{cat.name}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                    {cat.description || <span className="italic text-gray-400">Không có mô tả</span>}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <button
                      onClick={() => handleEditClick(cat)}
                      className="text-indigo-600 hover:text-indigo-900 mr-4 font-semibold"
                    >
                      Sửa
                    </button>
                    <button
                      onClick={() => handleDelete(cat.id)}
                      className="text-red-600 hover:text-red-900 font-semibold"
                    >
                      Xóa
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={4} className="text-center py-8 text-gray-500">
                  Chưa có danh mục nào hoặc đang tải dữ liệu...
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}