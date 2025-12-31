"use client";

import Link from "next/link";
import dynamic from "next/dynamic";

const SakuraEffect = dynamic(() => import("./SakuraEffect"), { ssr: false });

export default function MaintenanceView() {
    return (
        <div className="fixed inset-0 z-[9999] bg-[#0a0a1a] flex items-center justify-center p-4">
            <SakuraEffect count={20} />
            <div className="max-w-2xl w-full text-center space-y-8 bg-white/5 backdrop-blur-xl border border-yellow-500/20 p-12 rounded-[2.5rem] shadow-[0_0_50px_rgba(255,215,0,0.1)]">
                <div className="text-8xl animate-bounce">🛠️</div>
                <h1 className="text-4xl md:text-5xl font-bold font-decorative bg-gradient-to-r from-yellow-400 to-yellow-600 bg-clip-text text-transparent">
                    Đang chuẩn bị pháo hoa...
                </h1>
                <p className="text-white/60 text-lg leading-relaxed">
                    Hệ thống đang được bảo trì định kỳ để chuẩn bị cho màn bắn pháo hoa đêm giao thừa Tết Bính Ngọ 2026. <br />
                    Vui lòng quay lại sau ít phút nhé!
                </p>
                <div className="pt-4">
                    <div className="inline-block px-4 py-2 bg-yellow-500/10 rounded-full border border-yellow-500/30 text-yellow-500 text-sm font-bold uppercase tracking-widest">
                        Năm mới đang đến gần
                    </div>
                </div>
            </div>
        </div>
    );
}
