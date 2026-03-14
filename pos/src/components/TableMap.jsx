import React, { useEffect, useState } from 'react';
import { TransformWrapper, TransformComponent } from "react-zoom-pan-pinch";
import floorPlan from '../assets/floor-plan.png';

// --- 1. DỮ LIỆU MENU NHÀ HÀNG (Chia theo danh mục) ---
const RESTAURANT_MENU = {
    "Khai vị": [
        { id: 1, name: "Súp cua bể", price: 45000, img: "🍲" },
        { id: 2, name: "Salad rong nho", price: 65000, img: "🥗" },
        { id: 3, name: "Khoai tây chiên", price: 35000, img: "🍟" },
    ],
    "Món chính": [
        { id: 4, name: "Bò bít tết sốt tiêu", price: 180000, img: "🥩" },
        { id: 5, name: "Cá hồi áp chảo", price: 210000, img: "🐟" },
        { id: 6, name: "Sườn nướng BBQ", price: 150000, img: "🍖" },
        { id: 7, name: "Cơm chiên hải sản", price: 95000, img: "🍛" },
    ],
    "Lẩu & Nướng": [
        { id: 8, name: "Lẩu Thái Tomyum", price: 350000, img: "🥘" },
        { id: 9, name: "Combo Nướng thượng hạng", price: 450000, img: "🔥" },
    ],
    "Đồ uống": [
        { id: 10, name: "Bia Heineken", price: 25000, img: "🍺" },
        { id: 11, name: "Coca Cola", price: 15000, img: "🥤" },
        { id: 12, name: "Rượu vang đỏ", price: 850000, img: "🍷" },
    ]
};

// --- 2. MODAL MENU NHÀ HÀNG (Có Tab chọn loại món) ---
const RestaurantMenuModal = ({ table, onClose }) => {
    // State để lưu danh mục đang chọn (Mặc định là Khai vị)
    const [activeCategory, setActiveCategory] = useState("Khai vị");
    const categories = Object.keys(RESTAURANT_MENU);

    if (!table) return null;

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
            <div className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[80vh] animate-fade-in-up">

                {/* Header: Tên bàn & Nút đóng */}
                <div className="bg-orange-600 p-4 flex justify-between items-center text-white shrink-0">
                    <div>
                        <h2 className="text-xl font-bold">Thực đơn - {table.name}</h2>
                        <p className="text-xs opacity-90">Vui lòng chọn món để lên đơn</p>
                    </div>
                    <button onClick={onClose} className="hover:bg-orange-700 p-2 rounded-full transition-colors">
                        ✕
                    </button>
                </div>

                <div className="flex flex-1 overflow-hidden">

                    <div className="w-1/3 bg-gray-50 border-r overflow-y-auto">
                        {categories.map((cat) => (
                            <button
                                key={cat}
                                onClick={() => setActiveCategory(cat)}
                                className={`w-full text-left p-4 font-semibold text-sm transition-all border-l-4 ${activeCategory === cat
                                    ? "bg-white border-orange-500 text-orange-600 shadow-sm"
                                    : "border-transparent text-gray-600 hover:bg-gray-100"
                                    }`}
                            >
                                {cat}
                            </button>
                        ))}
                    </div>

                    <div className="w-2/3 p-4 overflow-y-auto bg-white">
                        <h3 className="font-bold text-gray-800 text-lg mb-4 border-b pb-2">{activeCategory}</h3>
                        <div className="space-y-3">
                            {RESTAURANT_MENU[activeCategory].map((item) => (
                                <div key={item.id} className="flex justify-between items-center p-3 border rounded-lg hover:shadow-md transition-shadow group">
                                    <div className="flex items-center gap-3">
                                        <span className="text-2xl">{item.img}</span>
                                        <div>
                                            <div className="font-bold text-gray-800">{item.name}</div>
                                            <div className="text-orange-600 font-medium text-sm">{item.price.toLocaleString()}đ</div>
                                        </div>
                                    </div>
                                    <button
                                        onClick={() => alert(`Đã thêm ${item.name} vào ${table.name}`)}
                                        className="bg-orange-100 text-orange-700 w-8 h-8 rounded-full flex items-center justify-center font-bold hover:bg-orange-500 hover:text-white transition-all"
                                    >
                                        +
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Footer */}
                <div className="p-3 border-t bg-gray-50 flex justify-end shrink-0">
                    <button
                        onClick={onClose}
                        className="px-5 py-2 bg-gray-200 text-gray-700 rounded-lg font-bold hover:bg-gray-300 transition-colors"
                    >
                        Đóng lại
                    </button>
                </div>
            </div>
        </div>
    );
};

const TableNode = ({ type, status, name }) => {
    const colors = {
        AVAILABLE: { fill: "#e6fffa", stroke: "#10b981", text: "#047857", chair: "#34d399" },
        BOOKED: { fill: "#ffe4e6", stroke: "#f43f5e", text: "#be123c", chair: "#fb7185" }
    };

    const theme = colors[status] || colors.AVAILABLE;

    const renderShape = () => {
        switch (type) {
            case 'round':
                return (
                    <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-md">
                        <circle cx="70" cy="15" r="10" fill={theme.chair} stroke="white" strokeWidth="2" />
                        <circle cx="50" cy="85" r="10" fill={theme.chair} stroke="white" strokeWidth="2" />
                        <circle cx="15" cy="50" r="10" fill={theme.chair} stroke="white" strokeWidth="2" />
                        <circle cx="85" cy="50" r="10" fill={theme.chair} stroke="white" strokeWidth="2" />

                        <circle cx="50" cy="50" r="30" fill={theme.fill} stroke={theme.stroke} strokeWidth="3" />
                    </svg>
                );
            case 'sofa':
                return (
                    <svg viewBox="0 0 100 60" className="w-full h-full drop-shadow-md">
                        <path d="M10,50 Q10,10 50,10 Q90,10 90,50" fill="none" stroke={theme.chair} strokeWidth="12" strokeLinecap="round" />

                        <rect x="20" y="25" width="60" height="25" rx="5" fill={theme.fill} stroke={theme.stroke} strokeWidth="2" />
                    </svg>
                );
            case 'rect':
            default:
                return (
                    <svg viewBox="0 0 100 80" className="w-full h-full drop-shadow-md">
                        <rect x="20" y="0" width="20" height="15" rx="3" fill={theme.chair} />
                        <rect x="60" y="0" width="20" height="15" rx="3" fill={theme.chair} />

                        <rect x="20" y="65" width="20" height="15" rx="3" fill={theme.chair} />
                        <rect x="60" y="65" width="20" height="15" rx="3" fill={theme.chair} />

                        <rect x="10" y="18" width="80" height="44" rx="4" fill={theme.fill} stroke={theme.stroke} strokeWidth="2" />
                    </svg>
                );
        }
    };

    return (
        <div className="relative w-full h-full transition-all duration-300 group-hover:scale-110">
            {renderShape()}
            <div
                className="absolute inset-0 flex items-center justify-center text-[10px] font-bold select-none pointer-events-none"
                style={{ color: theme.text }}
            >
                {name.replace(/[^0-9]/g, '')}
            </div>
        </div>
    );
};


const TableMap = () => {
    const [tables, setTables] = useState([]);
    const [mapRotation, setMapRotation] = useState(0);

    // STATE CHO MENU
    const [selectedTable, setSelectedTable] = useState(null);
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    useEffect(() => {
        const mockTables = [
            { id: 1, name: "Bàn 01", status: "BOOKED", x: 350, y: 90, type: 'rect', rotation: 0 },
            { id: 2, name: "Bàn 02", status: "BOOKED", x: 500, y: 200, type: 'rect', rotation: 0 },
            { id: 3, name: "Bàn 03", status: "BOOKED", x: 950, y: 110, type: 'rect', rotation: 0 },
            { id: 7, name: "Bàn 07", status: "BOOKED", x: 270, y: 350, type: 'round', rotation: 50 },
            { id: 8, name: "Bàn 08", status: "AVAILABLE", x: 450, y: 350, type: 'round', rotation: 0 },
            { id: 9, name: "Bàn 09", status: "AVAILABLE", x: 650, y: 450, type: 'round', rotation: 0 },
            { id: 10, name: "Bàn 10", status: "BOOKED", x: 750, y: 350, type: 'rect', rotation: 0 },
            { id: 11, name: "Bàn 11", status: "BOOKED", x: 1020, y: 350, type: 'rect', rotation: 0 },
            { id: 13, name: "Bàn 13", status: "AVAILABLE", x: 1000, y: 470, type: 'round', rotation: 0 },
            { id: 12, name: "Bàn 12", status: "BOOKED", x: 800, y: 700, type: 'rect', rotation: 0 },
            { id: 14, name: "Bàn 14", status: "AVAILABLE", x: 1020, y: 700, type: 'round', rotation: 0 },
        ];
        setTables(mockTables);
    }, []);

    // LOGIC KHI CLICK VÀO BÀN
    const handleTableClick = (e, table) => {
        e.stopPropagation();

        // Nếu bàn trống -> Mở Menu nhà hàng
        if (table.status === 'AVAILABLE') {
            setSelectedTable(table);
            setIsMenuOpen(true);
        } else {
            // Bàn đã đặt -> Thông báo như cũ
            alert(`Bàn ${table.name} đang có khách hoặc đã đặt!`);
        }
    };

    const rotateMap = (direction) => {
        setMapRotation(prev => prev + direction);
    };

    return (
        <div className="w-full h-screen bg-gray-900 flex flex-col items-center justify-center overflow-hidden relative">

            {/* HIỂN THỊ MENU MODAL NẾU ĐANG OPEN */}
            {isMenuOpen && (
                <RestaurantMenuModal
                    table={selectedTable}
                    onClose={() => setIsMenuOpen(false)}
                />
            )}

            {/* Header Legend */}
            <div className="absolute top-4 z-50 bg-white/90 px-4 py-2 rounded-full shadow-lg flex gap-6 text-sm font-bold text-gray-700">
                <div className="flex items-center gap-2">
                    <div className="w-4 h-4 bg-[#e6fffa] border-2 border-[#10b981] rounded"></div> Trống
                </div>
                <div className="flex items-center gap-2">
                    <div className="w-4 h-4 bg-[#ffe4e6] border-2 border-[#f43f5e] rounded"></div> Đã đặt
                </div>
            </div>

            <div className="w-full h-full bg-gray-800 relative overflow-hidden">
                <TransformWrapper
                    initialScale={0.8}
                    minScale={0.5}
                    maxScale={2.0}
                    centerOnInit={true}
                    limitToBounds={true}

                    // Bật lại các thao tác zoom
                    disabled={false}
                    wheel={{ disabled: false }}
                    pinch={{ disabled: false }}
                    doubleClick={{ disabled: false }}
                >
                    {({ zoomIn, zoomOut, resetTransform }) => (
                        <>
                            {/* Controls */}
                            <div className="absolute bottom-8 right-8 z-50 flex flex-col gap-3">
                                {/* Rotate Buttons */}
                                <div className="flex flex-col bg-white rounded-xl shadow-xl overflow-hidden text-gray-700">
                                    <button onClick={() => rotateMap(-90)} className="p-3 hover:bg-gray-100 border-b">↩️</button>
                                    <button onClick={() => rotateMap(90)} className="p-3 hover:bg-gray-100">↪️</button>
                                </div>
                                <div className="flex flex-col gap-2">
                                    {/* Zoom In/Out Buttons */}
                                    <button
                                        onClick={() => zoomIn()}
                                        className="bg-white w-12 h-12 rounded-full shadow-xl font-bold text-2xl hover:scale-110 text-gray-800"
                                    >+</button>
                                    <button
                                        onClick={() => zoomOut()}
                                        className="bg-white w-12 h-12 rounded-full shadow-xl font-bold text-2xl hover:scale-110 text-gray-800"
                                    >-</button>

                                    {/* Reset Button */}
                                    <button onClick={() => { resetTransform(); setMapRotation(0); }} className="bg-blue-600 text-white w-12 h-12 rounded-full shadow-xl text-xs font-bold hover:bg-blue-700">Reset</button>
                                </div>
                            </div>

                            <TransformComponent
                                wrapperStyle={{ width: "100%", height: "100%" }}
                                contentStyle={{ width: "100%", height: "800px" }}
                            >
                                <div
                                    style={{
                                        transform: `rotate(${mapRotation}deg)`,
                                        transition: "transform 0.5s ease-in-out",
                                        transformOrigin: "center center"
                                    }}
                                    className="relative"
                                >
                                    <div className="relative shadow-2xl" style={{ width: "1200px", height: "800px" }}>
                                        <img
                                            src={floorPlan}
                                            onError={(e) => e.target.style.display = 'none'}
                                            alt="Floor Plan"
                                            className="w-full h-full object-cover opacity-50"
                                        />
                                        {tables.map((table) => (
                                            <div
                                                key={table.id}
                                                onClick={(e) => handleTableClick(e, table)}
                                                className="absolute cursor-pointer group"
                                                style={{
                                                    left: `${table.x}px`,
                                                    top: `${table.y}px`,
                                                    transform: `translate(-50%, -50%) rotate(${table.rotation}deg)`,
                                                    width: table.type === 'sofa' ? '100px' : (table.type === 'round' ? '80px' : '90px'),
                                                    height: table.type === 'sofa' ? '60px' : (table.type === 'round' ? '80px' : '70px'),
                                                    zIndex: 20
                                                }}
                                            >
                                                <TableNode type={table.type} status={table.status} name={table.name} />
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </TransformComponent>
                        </>
                    )}
                </TransformWrapper>
            </div>
        </div>
    );
};

export default TableMap;