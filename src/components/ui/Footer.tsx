import Link from "next/link";

export default function Footer() {
    return (
        <footer className="relative z-10 py-8 border-t border-yellow-500/20 bg-[#0d1117] mt-auto">
            <div className="max-w-6xl mx-auto px-4 text-center">
                <div className="flex items-center justify-center gap-2 mb-2">
                    <span className="text-2xl">🧧</span>
                    <span className="text-xl font-decorative text-yellow-500">Tết Bính Ngọ 2026</span>
                </div>
                <p className="text-white/50 text-sm">Chúc Mừng Năm Mới! An Khang Thịnh Vượng 🐴</p>
                <div className="text-white/30 text-xs mt-4 flex flex-col gap-1">
                    <p>© 2026 Tết Bính Ngọ. Thiết kế với ❤️</p>
                    <p>Powered by <span className="text-yellow-500 font-bold">Nhutcoder</span></p>
                </div>
            </div>
        </footer>
    );
}
