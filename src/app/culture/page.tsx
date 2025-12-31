"use client";

import { useState } from "react";
import Link from "next/link";

const tetHistory = [
    {
        year: "Cổ đại",
        title: "Nguồn gốc Tết Nguyên Đán",
        description: "Tết Nguyên Đán bắt nguồn từ nền văn minh lúa nước, đánh dấu chu kỳ canh tác nông nghiệp và sự chuyển giao giữa năm cũ và năm mới theo lịch âm.",
    },
    {
        year: "Thế kỷ 10",
        title: "Thời Lý - Trần",
        description: "Tết được tổ chức long trọng trong cung đình, với các nghi lễ tế trời đất, cầu mưa thuận gió hòa, mùa màng bội thu.",
    },
    {
        year: "Thế kỷ 19",
        title: "Thời Nguyễn",
        description: "Hình thành nhiều phong tục Tết như xông đất, chúc Tết, tảo mộ, gói bánh chưng bánh tét được chuẩn hóa.",
    },
    {
        year: "1968",
        title: "Tết Mậu Thân",
        description: "Sự kiện lịch sử quan trọng trong lịch sử Việt Nam, đánh dấu bước ngoặt của cuộc kháng chiến chống Mỹ.",
    },
    {
        year: "Hiện đại",
        title: "Tết ngày nay",
        description: "Tết vẫn giữ nguyên ý nghĩa đoàn viên gia đình, nhưng được hiện đại hóa với du xuân, du lịch, và lì xì điện tử.",
    },
];

const tetMilestones = [
    { date: "23 tháng Chạp", event: "Tiễn ông Táo về trời", icon: "🐟", description: "Cúng ông Công ông Táo, thả cá chép" },
    { date: "25-29 tháng Chạp", event: "Dọn dẹp, mua sắm Tết", icon: "🧹", description: "Dọn nhà, mua hoa, mua quà biếu" },
    { date: "30 tháng Chạp", event: "Tất niên", icon: "🍲", description: "Cúng tất niên, sum họp gia đình, chờ giao thừa" },
    { date: "Giao thừa", event: "Đón năm mới", icon: "🎆", description: "Xem pháo hoa, xông đất, chúc năm mới" },
    { date: "Mùng 1", event: "Chúc Tết ông bà", icon: "👴", description: "Đi chúc Tết họ hàng nội, lì xì, du xuân" },
    { date: "Mùng 2", event: "Chúc Tết bên ngoại", icon: "👵", description: "Thăm gia đình bên ngoại" },
    { date: "Mùng 3", event: "Chúc Tết thầy cô", icon: "👨‍🏫", description: "Tôn sư trọng đạo, thăm thầy cô giáo" },
    { date: "Mùng 4-9", event: "Khai xuân, đi chùa", icon: "🙏", description: "Khai xuân, cầu an, xin lộc đầu năm" },
];

const tetTaboos = [
    { title: "Không quét nhà", description: "Mùng 1-3 không quét nhà vì sợ quét đi tài lộc, may mắn.", icon: "🧹" },
    { title: "Không cho vay tiền", description: "Đầu năm cho vay tiền sẽ khiến tiền bạc đi ra cả năm.", icon: "💸" },
    { title: "Không làm vỡ đồ", description: "Làm vỡ bát đĩa, gương là điềm xui xẻo, chia ly.", icon: "🍶" },
    { title: "Không khóc lóc, cãi vã", description: "Để tránh cả năm buồn rầu, mâu thuẫn.", icon: "😢" },
    { title: "Không mặc đồ trắng/đen", description: "Hai màu này tượng trưng cho tang tóc, không may mắn.", icon: "👕" },
    { title: "Không nói điều xui rủi", description: "Kiêng các từ như 'chết', 'bệnh', 'khổ', 'nghèo'.", icon: "🤐" },
    { title: "Không ăn mực, cá mè", description: "Mực có màu đen (đen đủi), cá mè (mè nheo, hay kiện cáo).", icon: "🦑" },
    { title: "Không đòi nợ đầu năm", description: "Sẽ khiến người bị đòi nợ gặp xui cả năm.", icon: "📋" },
];

export default function CulturePage() {
    const [activeTab, setActiveTab] = useState<"history" | "milestones" | "taboos">("history");

    const tabs = [
        { id: "history", label: "📜 Lịch Sử Tết" },
        { id: "milestones", label: "📅 Cột Mốc Tết" },
        { id: "taboos", label: "⚠️ Điều Kiêng Kị" },
    ];

    return (
        <div className="min-h-screen bg-gradient-to-br from-[#1a1a2e] to-[#16213e] p-4">
            <div className="max-w-5xl mx-auto">
                {/* Header */}
                <div className="flex justify-between items-center mb-8">
                    <Link href="/" className="text-yellow-500 hover:text-yellow-400 text-lg">
                        ← Trang chủ
                    </Link>
                    <h1 className="text-3xl font-bold text-yellow-500 font-decorative">
                        🌸 Văn Hóa Lịch Sử Tết
                    </h1>
                    <div className="flex gap-4">
                        <Link href="/leaderboard" className="text-yellow-500 hover:text-yellow-400">
                            🏆 Bảng xếp hạng
                        </Link>
                    </div>
                </div>

                {/* Tabs */}
                <div className="flex flex-wrap justify-center gap-2 mb-8">
                    {tabs.map((tab) => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id as typeof activeTab)}
                            className={`px-4 py-2 rounded-full font-semibold transition ${activeTab === tab.id
                                    ? "bg-gradient-to-r from-yellow-500 to-orange-500 text-white"
                                    : "bg-white/10 text-white/70 hover:bg-white/20"
                                }`}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>

                {/* History Tab */}
                {activeTab === "history" && (
                    <div className="bg-white/5 backdrop-blur-md border border-yellow-500/20 rounded-2xl p-6 animate-fade-in">
                        <h3 className="text-2xl font-bold text-yellow-500 mb-6 text-center">📜 Lịch Sử Ngày Tết Việt Nam</h3>

                        <div className="relative">
                            {/* Timeline line */}
                            <div className="absolute left-8 top-0 bottom-0 w-1 bg-gradient-to-b from-yellow-500 to-red-500 rounded-full" />

                            {tetHistory.map((item, i) => (
                                <div key={i} className="relative pl-20 pb-8 last:pb-0 group">
                                    {/* Timeline dot */}
                                    <div className="absolute left-5 top-2 w-6 h-6 bg-gradient-to-r from-yellow-500 to-orange-500 rounded-full border-4 border-[#1a1a2e] group-hover:scale-125 transition-transform" />

                                    <div className="bg-white/5 rounded-xl p-4 border border-yellow-500/20 hover:bg-white/10 transition">
                                        <span className="inline-block px-3 py-1 bg-yellow-500/20 text-yellow-500 text-sm font-bold rounded-full mb-2">
                                            {item.year}
                                        </span>
                                        <h4 className="text-lg font-bold text-white mb-2">{item.title}</h4>
                                        <p className="text-white/70 leading-relaxed">{item.description}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Milestones Tab */}
                {activeTab === "milestones" && (
                    <div className="bg-white/5 backdrop-blur-md border border-yellow-500/20 rounded-2xl p-6 animate-fade-in">
                        <h3 className="text-2xl font-bold text-yellow-500 mb-6 text-center">📅 Các Cột Mốc Quan Trọng Ngày Tết</h3>

                        <div className="grid md:grid-cols-2 gap-4">
                            {tetMilestones.map((item, i) => (
                                <div key={i} className="bg-white/5 rounded-xl p-4 border border-yellow-500/20 flex gap-4 items-start hover:bg-white/10 transition hover:scale-[1.02]">
                                    <div className="text-4xl filter drop-shadow-lg">{item.icon}</div>
                                    <div>
                                        <div className="text-yellow-500 font-bold text-sm mb-1">{item.date}</div>
                                        <h4 className="text-white font-semibold text-lg mb-1">{item.event}</h4>
                                        <p className="text-white/60 text-sm">{item.description}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Taboos Tab */}
                {activeTab === "taboos" && (
                    <div className="bg-white/5 backdrop-blur-md border border-yellow-500/20 rounded-2xl p-6 animate-fade-in">
                        <h3 className="text-2xl font-bold text-yellow-500 mb-6 text-center">⚠️ Những Điều Kiêng Kị Ngày Tết</h3>

                        <div className="grid md:grid-cols-2 gap-4">
                            {tetTaboos.map((item, i) => (
                                <div key={i} className="bg-red-500/10 rounded-xl p-4 border border-red-500/20 flex gap-4 items-start hover:bg-red-500/20 transition hover:scale-[1.02]">
                                    <div className="text-4xl filter drop-shadow-lg">{item.icon}</div>
                                    <div>
                                        <h4 className="text-red-400 font-bold text-lg mb-1">{item.title}</h4>
                                        <p className="text-white/70 text-sm">{item.description}</p>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="mt-8 p-4 bg-yellow-500/10 rounded-xl border border-yellow-500/30 text-center animate-pulse">
                            <p className="text-yellow-500 text-lg">
                                💡 <strong>Mẹo:</strong> Nếu lỡ làm điều gì xui, hãy nói "Mọi điều xui rủi tan biến!" để hóa giải!
                            </p>
                        </div>
                    </div>
                )}

                {/* Navigation Footer */}
                <div className="mt-12 text-center grid grid-cols-2 gap-4 max-w-2xl mx-auto">
                    <Link href="/rewards" className="block p-4 bg-white/5 rounded-xl border border-yellow-500/20 hover:bg-yellow-500/10 transition group">
                        <div className="text-3xl mb-2 group-hover:scale-110 transition-transform">🎁</div>
                        <div className="font-bold text-yellow-500">Xem Phần Thưởng</div>
                    </Link>
                    <Link href="/#games" className="block p-4 bg-white/5 rounded-xl border border-yellow-500/20 hover:bg-yellow-500/10 transition group">
                        <div className="text-3xl mb-2 group-hover:scale-110 transition-transform">🎮</div>
                        <div className="font-bold text-yellow-500">Chơi Game Ngay</div>
                    </Link>
                </div>

                {/* Decorations */}
                <div className="flex justify-center gap-6 mt-12 text-5xl opacity-50">
                    <span className="lantern animate-float delay-100">🌸</span>
                    <span className="lantern animate-float delay-300">🏮</span>
                    <span className="lantern animate-float delay-500">🌸</span>
                </div>
            </div>
        </div>
    );
}
