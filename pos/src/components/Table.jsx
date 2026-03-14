import React, { useEffect, useState, useMemo, useCallback } from "react";
// 1. Dùng apiClient để tự động đính kèm Token
import { apiClient } from "../api/api"; 
import {
    Plus, Edit3, Trash2, LayoutGrid, List,
    MapPin, Save, X, RotateCw, Settings, Info
} from "lucide-react";

// --- COMPONENT: CARD BÀN ---
const TableCard = ({ table, onClickEdit, onClickDelete }) => {
    const statusConfig = {
        AVAILABLE: { color: "bg-emerald-500 hover:bg-emerald-600", text: "Trống" },
        OCCUPIED: { color: "bg-rose-500 hover:bg-rose-600", text: "Đang dùng" },
        BOOKED: { color: "bg-amber-500 hover:bg-amber-600", text: "Đặt trước" },
        CLEANING: { color: "bg-cyan-500 hover:bg-cyan-600", text: "Chờ dọn" },
        MAINTENANCE: { color: "bg-slate-500 hover:bg-slate-600", text: "Bảo trì" },
    };

    const currentStatus = statusConfig[table.status] || statusConfig.MAINTENANCE;

    const shapeClasses = 
        table.type === 'round' ? 'rounded-full h-20 w-20' : 
        table.type === 'sofa' ? 'rounded-xl h-14 w-32' : 
        'rounded-lg h-20 w-24';

    return (
        <div className={`
            p-4 rounded-2xl text-white shadow-md transition-all hover:shadow-xl hover:-translate-y-1
            flex flex-col justify-between cursor-pointer border-2 border-white/20 group relative min-h-[190px]
            ${currentStatus.color}
        `}>
            <div className="flex justify-between items-start">
                <h3 className="text-lg font-black tracking-tight uppercase">{table.name}</h3>
                {table.currentOrderId && (
                    <span className="text-[10px] bg-black/20 backdrop-blur-md px-2 py-0.5 rounded-full font-bold">
                        #{table.currentOrderId}
                    </span>
                )}
            </div>

            <div className="flex justify-center items-center py-3">
                <div className={`${shapeClasses} border-[3px] border-white/40 flex flex-col items-center justify-center bg-white/10 backdrop-blur-sm shadow-inner`}>
                    <span className="text-lg font-black">{table.capacity}</span>
                    <span className="text-[10px] uppercase font-bold opacity-80">Ghế</span>
                </div>
            </div>
            
            <div className="flex justify-between items-center mt-auto pt-2 border-t border-white/20">
                <span className="text-xs font-bold uppercase tracking-wider">{currentStatus.text}</span>
                <span className="text-[10px] font-medium bg-black/10 px-2 py-0.5 rounded italic opacity-90">
                    {table.type === 'round' ? 'Tròn' : table.type === 'sofa' ? 'Sofa' : 'Chữ nhật'}
                </span>
            </div>

            {/* Overlay Actions */}
            <div className="absolute inset-0 bg-gray-900/40 backdrop-blur-[2px] opacity-0 group-hover:opacity-100 transition-all flex items-center justify-center gap-3 rounded-2xl">
                <button onClick={(e) => { e.stopPropagation(); onClickEdit(table); }} className="p-2.5 bg-white text-gray-800 rounded-full hover:scale-110 transition shadow-lg"><Settings size={18} /></button>
                <button onClick={(e) => { e.stopPropagation(); onClickDelete(table.id); }} className="p-2.5 bg-rose-600 text-white rounded-full hover:scale-110 transition shadow-lg"><Trash2 size={18} /></button>
            </div>
        </div>
    );
};

// --- COMPONENT: MODAL ---
const TableModal = ({ isOpen, onClose, data, onSave, existingZones }) => {
    const [form, setForm] = useState({ name: "", status: "AVAILABLE", capacity: 4, type: "rect", zone: "" });
    const [newZoneName, setNewZoneName] = useState("");
    const [isAddingNewZone, setIsAddingNewZone] = useState(false);

    useEffect(() => {
        if (data) {
            setForm({ ...data, zone: data.zone || existingZones[0] || "SẢNH TẦNG 1" });
        } else {
            setForm({ name: "", status: "AVAILABLE", capacity: 4, type: "rect", zone: existingZones[0] || "SẢNH TẦNG 1" });
        }
        setIsAddingNewZone(false);
    }, [data, isOpen, existingZones]);

    if (!isOpen) return null;

    const handleSaveWrapper = () => {
        const finalZone = isAddingNewZone ? newZoneName.trim().toUpperCase() : form.zone;
        if (!form.name || !finalZone) return alert("Vui lòng điền đủ Tên và Khu vực");
        onSave({ ...form, zone: finalZone });
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200">
                <div className="bg-indigo-600 px-6 py-4 flex justify-between items-center text-white">
                    <h3 className="font-bold text-lg">{data?.id ? "Cập Nhật Bàn" : "Thêm Bàn Mới"}</h3>
                    <button onClick={onClose} className="hover:rotate-90 transition-transform"><X size={22} /></button>
                </div>

                <div className="p-6 space-y-5">
                    <div>
                        <label className="text-xs font-bold text-gray-400 uppercase">Tên bàn</label>
                        <input value={form.name} onChange={e => setForm({...form, name: e.target.value})} className="w-full border-b-2 border-gray-100 py-2 focus:border-indigo-500 outline-none transition-colors text-lg font-bold" placeholder="Ví dụ: BÀN 01" />
                    </div>
                    
                    <div>
                        <label className="text-xs font-bold text-gray-400 uppercase">Khu vực</label>
                        {isAddingNewZone ? (
                            <div className="flex gap-2 mt-1">
                                <input value={newZoneName} onChange={e => setNewZoneName(e.target.value)} className="flex-1 border rounded-lg px-3 py-2 bg-gray-50 outline-none focus:ring-2 focus:ring-indigo-500" placeholder="Tên khu vực mới..." autoFocus />
                                <button onClick={() => setIsAddingNewZone(false)} className="p-2 text-rose-500 hover:bg-rose-50 rounded-lg"><X size={20} /></button>
                            </div>
                        ) : (
                            <div className="flex gap-2 mt-1">
                                <select value={form.zone} onChange={e => setForm({...form, zone: e.target.value})} className="flex-1 border rounded-lg px-3 py-2 bg-gray-50 font-medium">
                                    {existingZones.map(z => <option key={z} value={z}>{z}</option>)}
                                    {existingZones.length === 0 && <option value="SẢNH CHÍNH">SẢNH CHÍNH</option>}
                                </select>
                                <button onClick={() => setIsAddingNewZone(true)} className="p-2 bg-indigo-50 text-indigo-600 rounded-lg hover:bg-indigo-100"><Plus size={20} /></button>
                            </div>
                        )}
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="text-xs font-bold text-gray-400 uppercase">Loại bàn</label>
                            <select value={form.type} onChange={e => setForm({...form, type: e.target.value})} className="w-full border rounded-lg px-3 py-2 mt-1 bg-gray-50">
                                <option value="rect">Chữ nhật</option>
                                <option value="round">Bàn tròn</option>
                                <option value="sofa">Sofa</option>
                            </select>
                        </div>
                        <div>
                            <label className="text-xs font-bold text-gray-400 uppercase">Số ghế</label>
                            <input type="number" value={form.capacity} onChange={e => setForm({...form, capacity: e.target.value})} className="w-full border rounded-lg px-3 py-2 mt-1 bg-gray-50" />
                        </div>
                    </div>
                </div>

                <div className="p-4 bg-gray-50 flex justify-end gap-3">
                    <button onClick={onClose} className="px-5 py-2 text-gray-500 font-bold hover:text-gray-700 transition">HỦY</button>
                    <button onClick={handleSaveWrapper} className="px-6 py-2 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 shadow-lg shadow-indigo-200 flex items-center gap-2">
                        <Save size={18} /> LƯU LẠI
                    </button>
                </div>
            </div>
        </div>
    );
};

// --- MAIN COMPONENT ---
const Table = () => {
    const [tables, setTables] = useState([]);
    const [viewMode, setViewMode] = useState("grid");
    const [modalOpen, setModalOpen] = useState(false);
    const [modalData, setModalData] = useState(null);
    const [loading, setLoading] = useState(false);
    
    const fetchTables = useCallback(async () => {
        setLoading(true);
        try {
            const res = await apiClient.get("/tables"); 
            setTables(res.data || []);
        } catch (error) {
            console.error("Lỗi tải bàn:", error);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => { fetchTables(); }, [fetchTables]);

    const handleSave = async (payload) => {
        try {
            if (payload.id) {
                const res = await apiClient.put(`/tables/${payload.id}`, payload);
                setTables(prev => prev.map(t => t.id === payload.id ? res.data : t));
            } else {
                const res = await apiClient.post("/tables", payload);
                setTables(prev => [...prev, res.data]);
            }
            setModalOpen(false);
        } catch (error) {
            alert("Không thể lưu thông tin bàn. Vui lòng thử lại.");
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Bạn có chắc muốn xóa bàn này?")) return;
        try {
            await apiClient.delete(`/tables/${id}`);
            setTables(prev => prev.filter(t => t.id !== id));
        } catch (error) {
            alert("Lỗi khi xóa bàn!");
        }
    };

    const { groupedTables, existingZones } = useMemo(() => {
        const groups = {};
        const zones = new Set();
        tables.forEach(t => {
            const z = t.zone || "KHU VỰC CHUNG";
            zones.add(z);
            if (!groups[z]) groups[z] = [];
            groups[z].push(t);
        });
        return { 
            groupedTables: Object.entries(groups).sort((a,b) => a[0].localeCompare(b[0])),
            existingZones: Array.from(zones).sort()
        };
    }, [tables]);

    return (
        <div className="min-h-screen bg-slate-50 p-4 md:p-8">
            <div className="max-w-7xl mx-auto space-y-6">
                {/* HEADER */}
                <div className="flex flex-col md:flex-row justify-between items-center gap-4 bg-white p-5 rounded-2xl shadow-sm border border-gray-100">
                    <div>
                        <h1 className="text-3xl font-black text-slate-800 flex items-center gap-2">
                           <LayoutGrid className="text-indigo-600" /> Sơ Đồ Bàn POS
                        </h1>
                        <p className="text-slate-400 font-medium">Sắp xếp và quản lý không gian nhà hàng của bạn</p>
                    </div>

                    <div className="flex items-center gap-3">
                        <div className="bg-slate-100 p-1 rounded-xl flex border border-slate-200">
                            <button onClick={() => setViewMode("grid")} className={`p-2 rounded-lg transition-all ${viewMode === "grid" ? "bg-white shadow-sm text-indigo-600" : "text-slate-400"}`}><LayoutGrid size={20} /></button>
                            <button onClick={() => setViewMode("list")} className={`p-2 rounded-lg transition-all ${viewMode === "list" ? "bg-white shadow-sm text-indigo-600" : "text-slate-400"}`}><List size={20} /></button>
                        </div>
                        <button onClick={() => { setModalData(null); setModalOpen(true); }} className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl font-bold flex items-center gap-2 shadow-lg shadow-indigo-100 transition-all active:scale-95">
                            <Plus size={20} /> THÊM BÀN
                        </button>
                        <button onClick={fetchTables} className="p-2.5 bg-white border border-slate-200 text-slate-500 rounded-xl hover:bg-slate-50 transition shadow-sm"><RotateCw size={20} className={loading ? "animate-spin" : ""} /></button>
                    </div>
                </div>

                {/* CONTENT */}
                {loading ? (
                    <div className="flex flex-col items-center justify-center py-20 text-slate-400">
                        <RotateCw size={40} className="animate-spin mb-4 text-indigo-500" />
                        <p className="font-bold animate-pulse">Đang tải sơ đồ...</p>
                    </div>
                ) : groupedTables.length === 0 ? (
                    <div className="bg-white p-20 rounded-3xl border-2 border-dashed border-slate-200 text-center space-y-4">
                        <div className="bg-slate-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto text-slate-300"><Info size={40} /></div>
                        <h2 className="text-xl font-bold text-slate-600">Sơ đồ hiện tại đang trống</h2>
                        <button onClick={() => setModalOpen(true)} className="text-indigo-600 font-bold hover:underline">Hãy bắt đầu bằng việc thêm bàn đầu tiên</button>
                    </div>
                ) : (
                    viewMode === "grid" ? (
                        <div className="space-y-10 animate-in fade-in duration-500">
                            {groupedTables.map(([zone, zoneTables]) => (
                                <div key={zone}>
                                    <div className="flex items-center gap-3 mb-6">
                                        <div className="bg-indigo-600 w-1 h-6 rounded-full"></div>
                                        <h2 className="text-xl font-black text-slate-700 uppercase tracking-tight flex items-center gap-2">
                                            {zone} <span className="text-sm font-bold text-slate-300 bg-slate-100 px-2 py-0.5 rounded-lg">{zoneTables.length}</span>
                                        </h2>
                                    </div>
                                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 xl:grid-cols-6 gap-5">
                                        {zoneTables.map(t => (
                                            <TableCard key={t.id} table={t} onClickEdit={(data) => { setModalData(data); setModalOpen(true); }} onClickDelete={handleDelete} />
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden animate-in slide-in-from-bottom-4 duration-500">
                            <table className="w-full text-left">
                                <thead className="bg-slate-50 border-b border-slate-100">
                                    <tr>
                                        <th className="px-6 py-4 text-xs font-black text-slate-400 uppercase">Tên Bàn</th>
                                        <th className="px-6 py-4 text-xs font-black text-slate-400 uppercase">Khu Vực</th>
                                        <th className="px-6 py-4 text-xs font-black text-slate-400 uppercase">Thông Số</th>
                                        <th className="px-6 py-4 text-xs font-black text-slate-400 uppercase">Trạng Thái</th>
                                        <th className="px-6 py-4 text-xs font-black text-slate-400 uppercase text-right">Thao Tác</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-50">
                                    {tables.map(t => (
                                        <tr key={t.id} className="hover:bg-indigo-50/30 transition-colors group">
                                            <td className="px-6 py-4 font-black text-slate-700">{t.name}</td>
                                            <td className="px-6 py-4 font-bold text-slate-400">{t.zone}</td>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-2">
                                                    <span className="bg-slate-100 text-slate-600 px-2 py-0.5 rounded text-[10px] font-bold uppercase">{t.type}</span>
                                                    <span className="text-slate-400 text-sm font-bold">{t.capacity} Ghế</span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase shadow-sm
                                                    ${t.status === 'AVAILABLE' ? 'bg-emerald-100 text-emerald-600' : 'bg-rose-100 text-rose-600'}`}>
                                                    {t.status}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                    <button onClick={() => { setModalData(t); setModalOpen(true) }} className="p-2 text-indigo-600 bg-indigo-50 rounded-lg hover:bg-indigo-100"><Edit3 size={16} /></button>
                                                    <button onClick={() => handleDelete(t.id)} className="p-2 text-rose-600 bg-rose-50 rounded-lg hover:bg-rose-100"><Trash2 size={16} /></button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )
                )}

                <TableModal
                    isOpen={modalOpen}
                    onClose={() => { setModalOpen(false); setModalData(null); }}
                    data={modalData}
                    onSave={handleSave}
                    existingZones={existingZones}
                />
            </div>
        </div>
    );
};

export default Table;