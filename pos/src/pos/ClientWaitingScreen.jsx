// File: src/components/ClientWaitingScreen.jsx
import React from "react";
import { Coffee, Loader2 } from "lucide-react";

export default function ClientWaitingScreen({ tableName }) {
    return (
        <div className="h-screen bg-slate-900 flex flex-col items-center justify-center text-white relative overflow-hidden">
            {/* Background Animation (Optional) */}
            <div className="absolute inset-0 opacity-10 bg-[url('https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?q=80&w=2070')] bg-cover bg-center"></div>
            
            <div className="z-10 text-center p-8 animate-in fade-in zoom-in duration-700">
                <div className="inline-block p-6 rounded-full bg-white/10 backdrop-blur-md mb-6 shadow-[0_0_40px_rgba(255,165,0,0.3)]">
                    <Coffee size={64} className="text-orange-500" />
                </div>
                <h1 className="text-4xl md:text-6xl font-black tracking-tighter mb-4">
                    XIN CHÀO QUÝ KHÁCH
                </h1>
                <h2 className="text-2xl font-bold text-orange-400 mb-8">{tableName}</h2>
                
                <div className="flex flex-col items-center gap-3 text-slate-400">
                    <Loader2 size={24} className="animate-spin text-orange-500"/>
                    <p className="text-lg font-light">Vui lòng đợi nhân viên mở bàn...</p>
                </div>
            </div>

            <div className="absolute bottom-10 text-slate-600 text-sm">
                Powered by SmartPOS System
            </div>
        </div>
    );
}