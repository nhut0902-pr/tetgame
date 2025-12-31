"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

const REWARD_DATE = new Date("2026-02-12T00:00:00"); // Ngày 28 Tết 2026

const rewards = [
    {
        id: 1,
        title: "🎮 Source Code Geometry Dash",
        description: "Bộ source code game Geometry Dash hoàn chỉnh, có thể customize và phát triển thêm.",
        icon: "🎮",
        color: "from-purple-600 to-pink-500",
    },
    {
        id: 2,
        title: "📱 Tool TikTok No Logo",
        description: "Tool chuyển đổi link TikTok không có watermark, dễ dàng download video.",
        icon: "📱",
        color: "from-cyan-500 to-blue-500",
    },
    {
        id: 3,
        title: "🧱 Block Blast Game",
        description: "Source code game Block Blast puzzle, có thể custom và publish lên store.",
        icon: "🧱",
        color: "from-orange-500 to-red-500",
    },
];

export default function RewardsPage() {
    const [timeLeft, setTimeLeft] = useState({
        days: 0,
        hours: 0,
        minutes: 0,
        seconds: 0,
    });
    const [isUnlocked, setIsUnlocked] = useState(false);

    useEffect(() => {
        const calculate = () => {
            const diff = REWARD_DATE.getTime() - Date.now();

            if (diff <= 0) {
                setIsUnlocked(true);
                setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
                return;
            }

            setTimeLeft({
                days: Math.floor(diff / (1000 * 60 * 60 * 24)),
                hours: Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
                minutes: Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60)),
                seconds: Math.floor((diff % (1000 * 60)) / 1000),
            });
        };

        calculate();
        const interval = setInterval(calculate, 1000);
        return () => clearInterval(interval);
    }, []);

    return (
        <div className="min-h-screen bg-gradient-to-br from-[#1a1a2e] to-[#16213e] p-4">
            <div className="max-w-5xl mx-auto">
                {/* Header */}
                <div className="flex justify-between items-center mb-8">
                    <Link href="/" className="text-yellow-500 hover:text-yellow-400 text-lg">
                        ← Trang chủ
                    </Link>
                    <h1 className="text-3xl font-bold text-yellow-500 font-decorative">
                        🎁 Phần Thưởng Tết
                    </h1>
                    <div className="flex gap-4">
                        <Link href="/culture" className="text-yellow-500 hover:text-yellow-400">
                            🌸 Văn Hóa Tết
                        </Link>
                        <Link href="/leaderboard" className="text-yellow-500 hover:text-yellow-400">
                            🏆 Bảng xếp hạng
                        </Link>
                    </div>
                </div>

                {/* Countdown */}
                <div className="bg-gradient-to-r from-yellow-500/20 to-red-500/20 border border-yellow-500/30 rounded-2xl p-8 mb-8 text-center">
                    <h2 className="text-2xl font-bold text-yellow-500 mb-4">
                        {isUnlocked ? "🎊 Phần Thưởng Đã Mở Khóa! 🎊" : "⏰ Mở Khóa Ngày 28 Tết"}
                    </h2>

                    {!isUnlocked && (
                        <>
                            <div className="flex justify-center gap-4 mb-4">
                                {[
                                    { value: timeLeft.days, label: "Ngày" },
                                    { value: timeLeft.hours, label: "Giờ" },
                                    { value: timeLeft.minutes, label: "Phút" },
                                    { value: timeLeft.seconds, label: "Giây" },
                                ].map((item) => (
                                    <div key={item.label} className="bg-white/10 rounded-xl p-4 min-w-[80px]">
                                        <div className="text-3xl font-bold text-yellow-500">
                                            {String(item.value).padStart(2, "0")}
                                        </div>
                                        <div className="text-xs text-white/70">{item.label}</div>
                                    </div>
                                ))}
                            </div>
                            <p className="text-white/70">
                                Ngày 28 Tết (12/02/2026) - Phần thưởng sẽ được trao!
                            </p>
                        </>
                    )}
                </div>

                {/* Reward Rules */}
                <div className="bg-white/5 backdrop-blur-md border border-yellow-500/20 rounded-2xl p-6 mb-8">
                    <h3 className="text-xl font-bold text-yellow-500 mb-4 text-center">🏆 Quy Tắc Nhận Thưởng</h3>
                    <div className="grid md:grid-cols-3 gap-4 text-center">
                        <div className="bg-yellow-500/10 rounded-xl p-4 border border-yellow-500/30">
                            <div className="text-4xl mb-2">🥇</div>
                            <h4 className="text-yellow-500 font-bold">Top 1 Overall</h4>
                            <p className="text-white/70 text-sm mt-2">Được chọn <span className="text-yellow-500 font-bold">1 trong 3</span> phần thưởng</p>
                        </div>
                        <div className="bg-gray-500/10 rounded-xl p-4 border border-gray-500/30">
                            <div className="text-4xl mb-2">🥈</div>
                            <h4 className="text-gray-400 font-bold">Top 2 Overall</h4>
                            <p className="text-white/70 text-sm mt-2">Được chọn <span className="text-gray-400 font-bold">1 trong 2</span> phần thưởng còn lại</p>
                        </div>
                        <div className="bg-orange-500/10 rounded-xl p-4 border border-orange-500/30">
                            <div className="text-4xl mb-2">🥉</div>
                            <h4 className="text-orange-400 font-bold">Top 3 Overall</h4>
                            <p className="text-white/70 text-sm mt-2">Nhận <span className="text-orange-400 font-bold">phần thưởng cuối cùng</span></p>
                        </div>
                    </div>
                </div>

                {/* Rewards Grid */}
                <div className="grid md:grid-cols-3 gap-6 mb-8">
                    {rewards.map((reward, i) => (
                        <div
                            key={reward.id}
                            className={`bg-white/5 backdrop-blur-md border border-yellow-500/20 rounded-2xl p-6 card-glow relative overflow-hidden ${!isUnlocked ? "opacity-80" : ""
                                }`}
                        >
                            {!isUnlocked && (
                                <div className="absolute inset-0 bg-black/50 flex items-center justify-center z-10">
                                    <span className="text-6xl">🔒</span>
                                </div>
                            )}

                            <div className={`absolute -right-10 -top-10 text-[120px] opacity-10`}>
                                {reward.icon}
                            </div>

                            <div className="relative z-0">
                                <div className={`inline-block px-3 py-1 rounded-full bg-gradient-to-r ${reward.color} text-white text-xs font-semibold mb-4`}>
                                    Phần thưởng {i + 1}
                                </div>

                                <div className="text-5xl mb-4">{reward.icon}</div>

                                <h3 className="text-lg font-bold text-yellow-500 mb-2">
                                    {reward.title}
                                </h3>

                                <p className="text-white/70 text-sm">
                                    {reward.description}
                                </p>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Play CTA */}
                <div className="mt-8 text-center">
                    <p className="text-white/70 mb-4">Chơi game để có cơ hội vào Top 3 và nhận thưởng!</p>
                    <div className="flex flex-wrap justify-center gap-4">
                        <Link href="/games/dragon-race" className="px-6 py-3 bg-gradient-to-r from-red-600 to-orange-500 text-white font-semibold rounded-full hover:scale-105 transition">
                            🐲 Đua Rồng
                        </Link>
                        <Link href="/games/lucky-money" className="px-6 py-3 bg-gradient-to-r from-yellow-500 to-red-500 text-white font-semibold rounded-full hover:scale-105 transition">
                            🧧 Săn Lì Xì
                        </Link>
                        <Link href="/games/tower-climb" className="px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-500 text-white font-semibold rounded-full hover:scale-105 transition">
                            🐉 Leo Tháp
                        </Link>
                    </div>
                </div>

                {/* Decorations */}
                <div className="flex justify-center gap-6 mt-8 text-4xl">
                    <span className="lantern">🏮</span>
                    <span className="animate-float">🎁</span>
                    <span className="lantern lantern-delayed">🏮</span>
                </div>
            </div>
        </div>
    );
}
