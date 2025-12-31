"use client";

import Link from "next/link";
import NeonDash from "@/components/games/NeonDash";

export default function NeonDashPage() {
    return (
        <main className="min-h-screen p-8 flex flex-col items-center justify-center space-y-8">
            <div className="max-w-4xl w-full flex justify-between items-center">
                <Link href="/" className="text-yellow-500 hover:underline">← Quay lại trang chủ</Link>
                <h1 className="text-3xl font-bold font-decorative text-yellow-500">NEON DASH TẾT 2026</h1>
                <div />
            </div>

            <div className="max-w-4xl w-full h-[600px] relative overflow-hidden rounded-3xl border-4 border-yellow-500/30 shadow-2xl">
                <NeonDash />
            </div>

            <div className="max-w-2xl text-center text-white/60 text-sm">
                <p>Điều khiển: Phím <b>Space</b> hoặc <b>Mũi tên lên</b> để nhảy/bay. <br /> Tránh các gai nhọn và khối vuông để về đích!</p>
            </div>
        </main>
    );
}
