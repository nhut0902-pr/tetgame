"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function AuthPage() {
    const router = useRouter();
    const [isLogin, setIsLogin] = useState(true);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const [formData, setFormData] = useState({
        username: "",
        password: "",
        displayName: "",
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            const endpoint = isLogin ? "/api/auth/login" : "/api/auth/register";
            const body = isLogin
                ? { username: formData.username, password: formData.password }
                : formData;

            const res = await fetch(endpoint, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(body),
            });

            const data = await res.json();

            if (!res.ok) {
                setError(data.error || "Có lỗi xảy ra");
                return;
            }

            // Redirect to home
            router.push("/");
            router.refresh();
        } catch {
            setError("Lỗi kết nối server");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-[#1a1a2e] to-[#16213e] flex items-center justify-center p-4">
            <div className="w-full max-w-md">
                {/* Logo */}
                <div className="text-center mb-8">
                    <Link href="/" className="inline-block">
                        <span className="text-6xl">🧧</span>
                        <h1 className="text-3xl font-bold text-yellow-500 font-decorative mt-2">
                            Tết Bính Ngọ 2026
                        </h1>
                    </Link>
                </div>

                {/* Auth Card */}
                <div className="bg-white/5 backdrop-blur-md border border-yellow-500/30 rounded-2xl p-8">
                    {/* Tabs */}
                    <div className="flex mb-8">
                        <button
                            onClick={() => setIsLogin(true)}
                            className={`flex-1 py-3 text-center font-semibold transition ${isLogin
                                    ? "text-yellow-500 border-b-2 border-yellow-500"
                                    : "text-white/50 border-b border-white/20"
                                }`}
                        >
                            Đăng Nhập
                        </button>
                        <button
                            onClick={() => setIsLogin(false)}
                            className={`flex-1 py-3 text-center font-semibold transition ${!isLogin
                                    ? "text-yellow-500 border-b-2 border-yellow-500"
                                    : "text-white/50 border-b border-white/20"
                                }`}
                        >
                            Đăng Ký
                        </button>
                    </div>

                    {/* Form */}
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="block text-white/70 text-sm mb-2">
                                Tên đăng nhập
                            </label>
                            <input
                                type="text"
                                value={formData.username}
                                onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                                className="w-full px-4 py-3 rounded-lg bg-white/10 border border-yellow-500/30 text-white focus:outline-none focus:border-yellow-500"
                                placeholder="Nhập tên đăng nhập"
                                required
                            />
                        </div>

                        {!isLogin && (
                            <div>
                                <label className="block text-white/70 text-sm mb-2">
                                    Tên hiển thị
                                </label>
                                <input
                                    type="text"
                                    value={formData.displayName}
                                    onChange={(e) => setFormData({ ...formData, displayName: e.target.value })}
                                    className="w-full px-4 py-3 rounded-lg bg-white/10 border border-yellow-500/30 text-white focus:outline-none focus:border-yellow-500"
                                    placeholder="Tên sẽ hiển thị trên bảng xếp hạng"
                                    required={!isLogin}
                                />
                            </div>
                        )}

                        <div>
                            <label className="block text-white/70 text-sm mb-2">
                                Mật khẩu
                            </label>
                            <input
                                type="password"
                                value={formData.password}
                                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                className="w-full px-4 py-3 rounded-lg bg-white/10 border border-yellow-500/30 text-white focus:outline-none focus:border-yellow-500"
                                placeholder="Nhập mật khẩu"
                                required
                            />
                        </div>

                        {error && (
                            <div className="text-red-400 text-sm text-center p-3 bg-red-500/10 rounded-lg">
                                ⚠️ {error}
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full py-4 bg-gradient-to-r from-red-600 to-yellow-500 text-white font-bold text-lg rounded-lg hover:scale-[1.02] transition disabled:opacity-50"
                        >
                            {loading ? "⏳ Đang xử lý..." : isLogin ? "🔓 Đăng Nhập" : "📝 Đăng Ký"}
                        </button>
                    </form>

                    {/* Info */}
                    <p className="text-center text-white/50 text-sm mt-6">
                        {isLogin
                            ? "Chưa có tài khoản? Nhấn Đăng Ký để tạo mới."
                            : "Đã có tài khoản? Nhấn Đăng Nhập."
                        }
                    </p>
                </div>

                {/* Back to home */}
                <div className="text-center mt-6">
                    <Link href="/" className="text-yellow-500 hover:text-yellow-400 transition">
                        ← Quay lại trang chủ
                    </Link>
                </div>

                {/* Decorations */}
                <div className="flex justify-center gap-6 mt-8 text-4xl">
                    <span className="lantern">🏮</span>
                    <span className="animate-float">🐴</span>
                    <span className="lantern lantern-delayed">🏮</span>
                </div>
            </div>
        </div>
    );
}
