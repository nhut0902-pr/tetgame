"use client";

import { useEffect, useState } from "react";

interface SakuraProps {
    count?: number;
}

export default function SakuraEffect({ count = 20 }: SakuraProps) {
    const [sakuras, setSakuras] = useState<
        { id: number; left: number; size: number; duration: number; delay: number }[]
    >([]);

    useEffect(() => {
        const types = ["🌸", "💮", "🏵️", "✿"];
        const newSakuras = Array.from({ length: count }, (_, i) => ({
            id: i,
            left: Math.random() * 100,
            size: Math.random() * 20 + 15,
            duration: Math.random() * 5 + 5,
            delay: Math.random() * 5,
        }));
        setSakuras(newSakuras);
    }, [count]);

    return (
        <div className="fixed inset-0 pointer-events-none overflow-hidden z-[40]">
            {sakuras.map((s) => (
                <div
                    key={s.id}
                    className="text-pink-300"
                    style={{
                        position: 'fixed',
                        top: '-10vh',
                        left: `${s.left}vw`,
                        fontSize: `${s.size}px`,
                        pointerEvents: 'none',
                        zIndex: 40,
                        animationName: 'sakura-fall',
                        animationDuration: `${s.duration}s`,
                        animationDelay: `${s.delay}s`,
                        animationTimingFunction: 'linear',
                        animationIterationCount: 'infinite',
                        willChange: 'transform',
                    }}
                >
                    🌸
                </div>
            ))}
        </div>
    );
}
