// File: src/pos/ClientEntry.jsx
import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useWebSocket } from "../hook/useWebSocket"; // Hook socket của bạn
import { Loader2, MonitorSmartphone } from "lucide-react";

export default function ClientEntry() {
    const navigate = useNavigate();
    
    // Kết nối socket (tham số null vì chưa biết bàn nào, lắng nghe kênh chung)
    const { lastMessage } = useWebSocket(null); 

    useEffect(() => {
        if (lastMessage?.type === "TABLE_UPDATE") {
            const { tableId, status } = lastMessage.payload;

            // NẾU NHÂN VIÊN VỪA MỞ MỘT BÀN NÀO ĐÓ (OCCUPIED)
            // -> CHUYỂN HƯỚNG MÀN HÌNH NÀY VÀO BÀN ĐÓ NGAY
            if (status === "OCCUPIED") {
                console.log(`Phát hiện nhân viên mở bàn ${tableId}, đang đồng bộ...`);
                navigate(`/client/${tableId}`);
            }
        }
    }, [lastMessage, navigate]);

    return (
        <div className="h-screen bg-slate-900 flex flex-col items-center justify-center text-white">
            <MonitorSmartphone size={64} className="text-blue-500 mb-6 animate-bounce"/>
            <h1 className="text-3xl font-bold mb-2">MÀN HÌNH KHÁCH HÀNG</h1>
            <p className="text-slate-400 mb-8">Đang chờ tín hiệu từ máy nhân viên...</p>
            
            <div className="flex items-center gap-2 text-sm bg-white/10 px-4 py-2 rounded-full">
                <Loader2 className="animate-spin" size={16}/> 
                <span>Đang lắng nghe Socket...</span>
            </div>
            
            <p className="fixed bottom-5 text-xs text-slate-600">
                Lưu ý: Khi nhân viên chọn bàn, màn hình này sẽ tự động chuyển theo.
            </p>
        </div>
    );
}