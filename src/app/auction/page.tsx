"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import Countdown from "@/components/ui/Countdown";

const SakuraEffect = dynamic(() => import("@/components/ui/SakuraEffect"), { ssr: false });

export default function AuctionPage() {
    // Auction starts in 3 days from now
    const [auctionDate, setAuctionDate] = useState<Date | null>(null);

    useEffect(() => {
        const date = new Date();
        date.setDate(date.getDate() + 3);
        setAuctionDate(date);
    }, []);

    const codes = [
        { id: 1, name: "🚀 Bộ Code Geometry Dash Full", desc: "Source code hoàn chỉnh, đầy đủ level, hiệu ứng skin cao cấp.", status: "Chờ đấu giá" },
        { id: 2, name: "📱 Tool TikTok No-Logo Pro", desc: "Hệ thống download video hàng loạt, tự động xóa watermark.", status: "Chờ đấu giá" },
        { id: 3, name: "🧱 Block Blast Remake Level Max", desc: "Game puzzle hot, cấu trúc code tối ưu, dễ dàng reskin.", status: "Chờ đấu giá" }
    ];

    return (
        <div className="min-h-screen bg-[#0a0a1a] text-white relative overflow-hidden">
            <SakuraEffect count={30} />

            {/* Animated Background Glow */}
            <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-purple-900/20 via-transparent to-blue-900/20 pointer-events-none" />

            <div className="max-w-6xl mx-auto px-4 py-20 relative z-10">
                {/* Header */}
                <div className="text-center mb-16">
                    <Link href="/" className="text-yellow-500 hover:scale-105 transition inline-block mb-4">
                        ← Quay lại trang chủ
                    </Link>
                    <h1 className="text-5xl md:text-7xl font-bold font-decorative bg-gradient-to-r from-yellow-400 via-yellow-200 to-yellow-600 bg-clip-text text-transparent animate-glow mb-6">
                        🔥 Đấu Giá Code Tết
                    </h1>
                    <p className="text-xl text-white/60">Sở hữu những bộ mã nguồn đỉnh cao nhất mùa Tết này!</p>
                </div>

                {/* Countdown Panel */}
                <div className="bg-white/5 backdrop-blur-xl border border-yellow-500/30 rounded-[2rem] p-12 mb-20 text-center shadow-[0_0_50px_rgba(255,215,0,0.1)]">
                    <h2 className="text-3xl font-bold text-yellow-500 mb-8 flex items-center justify-center gap-3">
                        <span className="animate-pulse">⏳</span> SỰ KIỆN SẼ DIỄN RA SAU
                    </h2>
                    {auctionDate && <Countdown targetDate={auctionDate} />}
                    <div className="mt-8 p-4 bg-yellow-500/10 rounded-xl inline-block border border-yellow-500/20 text-yellow-200 text-sm md:text-base">
                        📍 Thời gian dự kiến: {auctionDate?.toLocaleString('vi-VN')}
                    </div>
                </div>

                {/* Items Grid */}
                <h3 className="text-2xl font-bold text-center mb-10 text-white/80">3 BỘ CODE ĐẤU GIÁ SẮP TỚI</h3>
                <div className="grid md:grid-cols-3 gap-8">
                    {codes.map((item) => (
                        <div
                            key={item.id}
                            className="bg-gradient-to-b from-white/10 to-transparent border border-white/10 rounded-3xl p-8 flex flex-col items-center text-center group hover:border-yellow-500/50 transition-all duration-500 hover:-translate-y-2 card-glow"
                        >
                            <div className="text-6xl mb-6 group-hover:scale-110 transition-transform duration-500">
                                {item.id === 1 ? '🎮' : item.id === 2 ? '📱' : '🧱'}
                            </div>
                            <h4 className="text-xl font-bold text-yellow-500 mb-4 h-14 flex items-center uppercase tracking-wider">
                                {item.name}
                            </h4>
                            <p className="text-white/60 text-sm mb-8 leading-relaxed">
                                {item.desc}
                            </p>
                            <div className="mt-auto w-full">
                                <span className="block w-full py-3 bg-white/5 border border-white/20 rounded-xl text-white/40 cursor-not-allowed uppercase text-sm font-bold">
                                    {item.status}
                                </span>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Footer Tip */}
                <div className="mt-20 text-center text-white/30 text-sm">
                    💡 <span className="italic">Gợi ý: Hãy tích lũy điểm thưởng từ Mini Games để có lợi thế khi đấu giá!</span>
                </div>
            </div>
        </div>
    );
}
