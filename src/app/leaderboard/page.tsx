"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface LeaderboardEntry {
    playerName: string;
    totalScore: number;
    games: Record<string, number>;
}

interface LeaderboardData {
    overall: LeaderboardEntry[];
}

export default function LeaderboardPage() {
    const [data, setData] = useState<LeaderboardData | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchLeaderboard();
    }, []);

    const fetchLeaderboard = async () => {
        try {
            const res = await fetch("/api/leaderboard");
            const json = await res.json();
            setData(json);
        } catch (error) {
            console.error("Failed to fetch leaderboard:", error);
        } finally {
            setLoading(false);
        }
    };

    const getRankEmoji = (rank: number) => {
        switch (rank) {
            case 1: return "🥇";
            case 2: return "🥈";
            case 3: return "🥉";
            default: return `#${rank}`;
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-[#1a1a2e] to-[#16213e] p-4">
            <div className="max-w-4xl mx-auto">
                {/* Header */}
                <div className="flex justify-between items-center mb-8">
                    <Link href="/" className="text-yellow-500 hover:text-yellow-400 text-lg">
                        ← Trang chủ
                    </Link>
                    <h1 className="text-3xl font-bold text-yellow-500 font-decorative">
                        🏆 Bảng Xếp Hạng
                    </h1>
                    <div className="w-20" />
                </div>

                {/* Loading */}
                {loading && (
                    <div className="text-center py-20">
                        <div className="text-5xl animate-bounce mb-4">🏆</div>
                        <p className="text-white/70">Đang tải bảng xếp hạng...</p>
                    </div>
                )}

                {/* Leaderboard Table */}
                {!loading && data && (
                    <div className="bg-white/5 backdrop-blur-md border border-yellow-500/30 rounded-2xl overflow-hidden">
                        <div className="p-4">
                            <table className="w-full">
                                <thead>
                                    <tr className="text-yellow-500 border-b border-yellow-500/20">
                                        <th className="py-3 text-left">Hạng</th>
                                        <th className="py-3 text-left">Người Chơi</th>
                                        <th className="py-3 text-right hidden md:table-cell">🐲</th>
                                        <th className="py-3 text-right hidden md:table-cell">🧧</th>
                                        <th className="py-3 text-right hidden md:table-cell">🐉</th>
                                        <th className="py-3 text-right hidden md:table-cell">🟦</th>
                                        <th className="py-3 text-right">Tổng</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {data.overall.length === 0 ? (
                                        <tr>
                                            <td colSpan={7} className="py-8 text-center text-white/50">
                                                Chưa có ai trong bảng xếp hạng. Hãy là người đầu tiên!
                                            </td>
                                        </tr>
                                    ) : (
                                        data.overall.map((entry, i) => (
                                            <tr
                                                key={entry.playerName}
                                                className={`border-b border-white/5 ${i < 3 ? "bg-yellow-500/10" : ""}`}
                                            >
                                                <td className="py-4 text-2xl">{getRankEmoji(i + 1)}</td>
                                                <td className="py-4">
                                                    <span className="text-white font-semibold">{entry.playerName}</span>
                                                </td>
                                                <td className="py-4 text-right text-white/70 hidden md:table-cell">
                                                    {entry.games.dragon_race || "-"}
                                                </td>
                                                <td className="py-4 text-right text-white/70 hidden md:table-cell">
                                                    {entry.games.lucky_money || "-"}
                                                </td>
                                                <td className="py-4 text-right text-white/70 hidden md:table-cell">
                                                    {entry.games.tower_climb || "-"}
                                                </td>
                                                <td className="py-4 text-right text-white/70 hidden md:table-cell">
                                                    {entry.games["neon-dash"] || "-"}
                                                </td>
                                                <td className="py-4 text-right">
                                                    <span className="text-yellow-500 font-bold text-lg">
                                                        {entry.totalScore.toLocaleString()}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {/* Play Games CTA */}
                <div className="mt-8 text-center">
                    <p className="text-white/70 mb-4">Chơi game để lên bảng xếp hạng!</p>
                    <div className="flex flex-wrap justify-center gap-4">
                        <Link
                            href="/games/dragon-race"
                            className="px-6 py-3 bg-gradient-to-r from-red-600 to-orange-500 text-white font-semibold rounded-full hover:scale-105 transition"
                        >
                            🐲 Đua Rồng
                        </Link>
                        <Link
                            href="/games/lucky-money"
                            className="px-6 py-3 bg-gradient-to-r from-yellow-500 to-red-500 text-white font-semibold rounded-full hover:scale-105 transition"
                        >
                            🧧 Săn Lì Xì
                        </Link>
                        <Link
                            href="/games/tower-climb"
                            className="px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-500 text-white font-semibold rounded-full hover:scale-105 transition"
                        >
                            🐉 Leo Tháp
                        </Link>
                        <Link
                            href="/games/neon-dash"
                            className="px-6 py-3 bg-gradient-to-r from-blue-600 to-cyan-500 text-white font-semibold rounded-full hover:scale-105 transition"
                        >
                            🟦 Neon Dash
                        </Link>
                    </div>
                </div>

                {/* Decorations */}
                <div className="flex justify-center gap-6 mt-8 text-4xl">
                    <span className="lantern">🏮</span>
                    <span className="animate-float">🏆</span>
                    <span className="lantern lantern-delayed">🏮</span>
                </div>
            </div>
        </div>
    );
}
