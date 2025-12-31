"use client";

import { useState, useEffect } from "react";
import AdminGuard from "@/components/admin/AdminGuard";
import Link from "next/link";

interface User {
    id: number;
    username: string;
    display_name: string;
    role: string;
    created_at: string;
}

interface Notification {
    id: number;
    content: string;
    type: string;
    is_active: boolean;
    created_at: string;
}

interface Reward {
    id: number;
    title: string;
    description: string;
    download_link: string;
    is_active: boolean;
}

export default function AdminPage() {
    const [users, setUsers] = useState<User[]>([]);
    const [allNotifications, setAllNotifications] = useState<Notification[]>([]);
    const [rewards, setRewards] = useState<Reward[]>([]);
    const [adminMessages, setAdminMessages] = useState<any[]>([]);
    const [stats, setStats] = useState({ totalUsers: 0, scores: 0, notifications: 0 });
    const [maintenance, setMaintenance] = useState(false);
    const [loading, setLoading] = useState(true);

    // Form States
    const [noteContent, setNoteContent] = useState("");
    const [noteType, setNoteType] = useState("info");
    const [rewardForm, setRewardForm] = useState({ title: "", description: "", download_link: "" });
    const [msgForm, setMsgForm] = useState({ receiver_id: 0, content: "" });
    const [message, setMessage] = useState("");

    const fetchData = async () => {
        try {
            const [usersRes, notesRes, rewardRes, settingsRes, msgRes] = await Promise.all([
                fetch("/api/admin/users"),
                fetch("/api/admin/notifications?all=true"),
                fetch("/api/admin/rewards?all=true"),
                fetch("/api/admin/settings?key=maintenance_mode"),
                fetch("/api/admin/messages")
            ]);

            const [userData, noteData, rewardData, settingsData, msgData] = await Promise.all([
                usersRes.json(), notesRes.json(), rewardRes.json(), settingsRes.json(), msgRes.json()
            ]);

            if (userData.users) {
                setUsers(userData.users);
                setStats({
                    totalUsers: parseInt(userData.stats.totalUsers),
                    scores: parseInt(userData.stats.scores),
                    notifications: parseInt(userData.stats.notifications)
                });
            }
            if (noteData.notifications) setAllNotifications(noteData.notifications);
            if (rewardData.rewards) setRewards(rewardData.rewards);
            if (settingsData.value) setMaintenance(settingsData.value === 'true');
            if (msgData.messages) setAdminMessages(msgData.messages);

        } catch (error) {
            console.error("Failed to fetch data", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const toggleMaintenance = async () => {
        const newVal = !maintenance;
        try {
            const res = await fetch("/api/admin/settings", {
                method: "POST",
                body: JSON.stringify({ key: "maintenance_mode", value: String(newVal) })
            });
            if (res.ok) setMaintenance(newVal);
        } catch (error) {
            alert("Lỗi kết nối");
        }
    };

    const postNotification = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const res = await fetch("/api/admin/notifications", {
                method: "POST",
                body: JSON.stringify({ content: noteContent, type: noteType })
            });
            const data = await res.json();
            if (data.success) {
                setMessage("✅ Đã đăng thông báo!");
                setNoteContent("");
                fetchData();
            }
        } catch (error) {
            setMessage("❌ Lỗi kết nối");
        }
    };

    const addReward = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const res = await fetch("/api/admin/rewards", {
                method: "POST",
                body: JSON.stringify(rewardForm)
            });
            if (res.ok) {
                setRewardForm({ title: "", description: "", download_link: "" });
                fetchData();
            }
        } catch (error) {
            alert("Lỗi kết nối");
        }
    };

    const sendDM = async (e: React.FormEvent) => {
        e.preventDefault();
        if (msgForm.receiver_id === 0) return alert("Vui lòng chọn người nhận");
        try {
            const res = await fetch("/api/admin/messages", {
                method: "POST",
                body: JSON.stringify(msgForm)
            });
            if (res.ok) {
                setMsgForm({ receiver_id: 0, content: "" });
                alert("Đã gửi tin nhắn!");
            }
        } catch (error) {
            alert("Lỗi kết nối");
        }
    };

    const deleteUser = async (id: number) => {
        if (!confirm("Xóa người dùng này?")) return;
        await fetch("/api/admin/users", { method: "DELETE", body: JSON.stringify({ id }) });
        fetchData();
    };

    const deleteReward = async (id: number) => {
        if (!confirm("Xóa phần thưởng này?")) return;
        await fetch("/api/admin/rewards", { method: "DELETE", body: JSON.stringify({ id }) });
        fetchData();
    };

    const cleanupNeonDashScores = async () => {
        if (!confirm("Xóa TẤT CẢ điểm Neon Dash khỏi Leaderboard?")) return;
        try {
            const res = await fetch("/api/admin/cleanup-scores", { method: "DELETE" });
            const data = await res.json();
            if (data.success) {
                alert(`✅ Đã xóa ${data.deleted} điểm Neon Dash!`);
            } else {
                alert("❌ Lỗi: " + (data.error || "Không xác định"));
            }
        } catch (error) {
            alert("❌ Lỗi kết nối");
        }
    };

    const toggleNotification = async (id: number, current: boolean) => {
        await fetch("/api/admin/notifications", { method: "PATCH", body: JSON.stringify({ id, is_active: !current }) });
        fetchData();
    };

    return (
        <AdminGuard>
            <div className="min-h-screen bg-[#0d1117] text-white p-8">
                <div className="max-w-7xl mx-auto space-y-12">
                    {/* Header */}
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                        <div>
                            <h1 className="text-4xl font-bold text-yellow-500 font-decorative">🛠️ Admin Dashboard</h1>
                            <p className="text-white/50 mt-2">Quản lý nâng cao hệ thống Tết 2026</p>
                        </div>
                        <div className="flex items-center gap-4">
                            <button
                                onClick={cleanupNeonDashScores}
                                className="px-4 py-2 bg-orange-600 hover:bg-orange-700 rounded-full font-bold text-sm transition"
                            >
                                🗑️ Xóa điểm Neon Dash
                            </button>
                            <button
                                onClick={toggleMaintenance}
                                className={`px-6 py-2 rounded-full font-bold transition ${maintenance ? 'bg-red-600 hover:bg-red-700' : 'bg-green-600 hover:bg-green-700'}`}
                            >
                                {maintenance ? "🔴 ĐANG BẢO TRÌ" : "🟢 ĐANG HOẠT ĐỘNG"}
                            </button>
                            <Link href="/" className="px-6 py-2 bg-white/10 rounded-full hover:bg-white/20 transition">Thoát</Link>
                        </div>
                    </div>

                    {/* Stats */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="bg-white/5 border border-yellow-500/20 rounded-2xl p-6 shadow-xl">
                            <div className="text-white/50 text-sm">Users</div>
                            <div className="text-3xl font-bold text-yellow-500 font-decorative">{stats.totalUsers}</div>
                        </div>
                        <div className="bg-white/5 border border-yellow-500/20 rounded-2xl p-6 shadow-xl">
                            <div className="text-white/50 text-sm">Game Plays</div>
                            <div className="text-3xl font-bold text-yellow-500 font-decorative">{stats.scores}</div>
                        </div>
                        <div className="bg-white/5 border border-yellow-500/20 rounded-2xl p-6 shadow-xl">
                            <div className="text-white/50 text-sm">Active Alerts</div>
                            <div className="text-3xl font-bold text-yellow-500 font-decorative">{stats.notifications}</div>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                        {/* 1. User & Messaging */}
                        <div className="space-y-8">
                            <div className="bg-white/5 border border-white/10 rounded-2xl p-8 shadow-xl">
                                <h2 className="text-2xl font-bold mb-6 flex items-center gap-3">👥 Users & Direct Messages</h2>
                                <div className="space-y-6">
                                    <div className="max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
                                        <table className="w-full text-left text-sm">
                                            <thead className="sticky top-0 bg-[#0d1117] text-white/40">
                                                <tr>
                                                    <th className="pb-3 px-2">User</th>
                                                    <th className="pb-3 px-2">Role</th>
                                                    <th className="pb-3 px-2 text-right">Actions</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-white/5">
                                                {users.map(u => (
                                                    <tr key={u.id} className="hover:bg-white/[0.02]">
                                                        <td className="py-3 px-2">
                                                            <div className="font-bold">{u.username}</div>
                                                            <div className="text-[10px] text-white/30">{u.display_name}</div>
                                                        </td>
                                                        <td className="py-3 px-2">
                                                            <span className={`px-2 py-0.5 rounded text-[10px] ${u.role === 'admin' ? 'bg-red-500/20 text-red-400' : 'bg-blue-500/20 text-blue-400'}`}>
                                                                {u.role}
                                                            </span>
                                                        </td>
                                                        <td className="py-3 px-2 text-right space-x-2">
                                                            <button onClick={() => setMsgForm({ ...msgForm, receiver_id: u.id })} className="text-yellow-500 hover:scale-110 transition">💬</button>
                                                            {u.role !== 'admin' && <button onClick={() => deleteUser(u.id)} className="text-red-500 hover:scale-110 transition">🗑️</button>}
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>

                                    {/* Send DM Form */}
                                    {msgForm.receiver_id !== 0 && (
                                        <form onSubmit={sendDM} className="p-4 bg-white/5 rounded-xl border border-yellow-500/20 animate-fade-in">
                                            <div className="flex justify-between items-center mb-3">
                                                <span className="text-xs font-bold text-yellow-500 uppercase tracking-widest">Gửi tin nhắn riêng tới: {users.find(u => u.id === msgForm.receiver_id)?.username}</span>
                                                <button type="button" onClick={() => setMsgForm({ receiver_id: 0, content: "" })} className="text-white/40 text-xs">Hủy</button>
                                            </div>
                                            <textarea
                                                value={msgForm.content}
                                                onChange={e => setMsgForm({ ...msgForm, content: e.target.value })}
                                                placeholder="Nhập nội dung tin nhắn..."
                                                className="w-full bg-black/40 border border-white/10 rounded-lg p-3 text-sm h-20 outline-none focus:border-yellow-500/50"
                                                required
                                            />
                                            <button className="w-full mt-3 bg-yellow-500 text-black font-bold py-2 rounded-lg hover:bg-yellow-400 transition text-sm">GỬI NGAY</button>
                                        </form>
                                    )}
                                </div>
                            </div>

                            {/* 2. Notifications Management */}
                            <div className="bg-white/5 border border-white/10 rounded-2xl p-8 shadow-xl">
                                <h2 className="text-2xl font-bold mb-6 flex items-center gap-3">📢 Global Alerts</h2>
                                <form onSubmit={postNotification} className="space-y-4 mb-8">
                                    <textarea
                                        value={noteContent}
                                        onChange={e => setNoteContent(e.target.value)}
                                        placeholder="Nhập nội dung thông báo toàn website..."
                                        className="w-full bg-black/40 border border-white/10 rounded-xl p-4 text-sm h-24 outline-none focus:border-yellow-500/50"
                                        required
                                    />
                                    <div className="flex gap-3">
                                        <select
                                            value={noteType}
                                            onChange={e => setNoteType(e.target.value)}
                                            className="bg-black/40 border border-white/10 rounded-xl px-4 py-2 text-sm"
                                        >
                                            <option value="info">Info</option>
                                            <option value="important">Important</option>
                                            <option value="warning">Warning</option>
                                        </select>
                                        <button className="flex-1 bg-yellow-500 text-black font-bold py-2 rounded-xl hover:bg-yellow-400 transition shadow-lg shadow-yellow-500/10">ĐĂNG TIN</button>
                                    </div>
                                    {message && <p className="text-center text-xs text-yellow-500 font-bold">{message}</p>}
                                </form>

                                <div className="space-y-3">
                                    {allNotifications.slice(0, 3).map(n => (
                                        <div key={n.id} className="p-3 bg-white/5 rounded-lg flex justify-between items-center text-sm border border-white/5">
                                            <div className="flex-1 mr-4">
                                                <p className="line-clamp-1">{n.content}</p>
                                                <span className="text-[10px] text-white/30">{new Date(n.created_at).toLocaleDateString()}</span>
                                            </div>
                                            <div className="flex items-center gap-3">
                                                <button onClick={() => toggleNotification(n.id, n.is_active)} className={`p-1 rounded ${n.is_active ? 'text-green-400' : 'text-white/20'}`}>👁️</button>
                                                <button onClick={() => deleteReward(n.id)} className="text-red-400">🗑️</button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* 3. Reward Management */}
                        <div className="space-y-8">
                            <div className="bg-white/5 border border-white/10 rounded-2xl p-8 shadow-xl">
                                <h2 className="text-2xl font-bold mb-6 flex items-center gap-3">🎁 Digital Rewards</h2>
                                <form onSubmit={addReward} className="space-y-4 border-b border-white/10 pb-8 mb-8">
                                    <input
                                        value={rewardForm.title}
                                        onChange={e => setRewardForm({ ...rewardForm, title: e.target.value })}
                                        placeholder="Tên phần thưởng (VD: Geometry Dash Code)"
                                        className="w-full bg-black/40 border border-white/10 rounded-xl p-3 text-sm outline-none focus:border-yellow-500/50"
                                        required
                                    />
                                    <textarea
                                        value={rewardForm.description}
                                        onChange={e => setRewardForm({ ...rewardForm, description: e.target.value })}
                                        placeholder="Mô tả ngắn..."
                                        className="w-full bg-black/40 border border-white/10 rounded-xl p-3 text-sm h-20 outline-none focus:border-yellow-500/50"
                                    />
                                    <input
                                        value={rewardForm.download_link}
                                        onChange={e => setRewardForm({ ...rewardForm, download_link: e.target.value })}
                                        placeholder="Direct Download Link (Drive/Mega/...)"
                                        className="w-full bg-black/40 border border-white/10 rounded-xl p-3 text-sm outline-none focus:border-yellow-500/50"
                                        required
                                    />
                                    <button className="w-full bg-gradient-to-r from-yellow-600 to-yellow-400 text-black font-bold py-3 rounded-xl hover:scale-[1.02] transition shadow-xl">
                                        THÊM VÀO KHO QUÀ
                                    </button>
                                </form>

                                <div className="grid grid-cols-1 gap-4">
                                    {rewards.map(r => (
                                        <div key={r.id} className="p-4 bg-white/5 rounded-2xl border border-white/5 flex flex-col gap-3">
                                            <div className="flex justify-between items-start">
                                                <h4 className="font-bold text-yellow-500">{r.title}</h4>
                                                <button onClick={() => deleteReward(r.id)} className="text-red-500 hover:bg-red-500/10 p-1 rounded">🗑️</button>
                                            </div>
                                            <p className="text-xs text-white/40 line-clamp-2">{r.description}</p>
                                            <div className="text-[10px] bg-black/30 p-2 rounded truncate text-white/50">{r.download_link}</div>
                                        </div>
                                    ))}
                                    {rewards.length === 0 && <p className="text-center text-white/20 italic py-4">Chưa có quà trong kho.</p>}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </AdminGuard>
    );
}
