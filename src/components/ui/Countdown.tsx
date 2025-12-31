"use client";

import { useEffect, useState } from "react";

interface CountdownProps {
    targetDate: Date;
}

export default function Countdown({ targetDate }: CountdownProps) {
    const [timeLeft, setTimeLeft] = useState({
        days: 0,
        hours: 0,
        minutes: 0,
        seconds: 0,
    });

    useEffect(() => {
        const calculate = () => {
            const diff = targetDate.getTime() - Date.now();

            if (diff <= 0) {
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
    }, [targetDate]);

    const boxes = [
        { value: timeLeft.days, label: "Ngày" },
        { value: timeLeft.hours, label: "Giờ" },
        { value: timeLeft.minutes, label: "Phút" },
        { value: timeLeft.seconds, label: "Giây" },
    ];

    return (
        <div className="flex justify-center items-center gap-2 md:gap-5 flex-wrap">
            {boxes.map((box, i) => (
                <div key={box.label} className="flex items-center gap-2 md:gap-5">
                    <div className="bg-white/5 backdrop-blur-md border border-yellow-500/30 rounded-2xl p-4 md:p-8 text-center min-w-[80px] md:min-w-[140px] card-glow">
                        <div className="text-3xl md:text-6xl font-bold bg-gradient-to-r from-yellow-400 to-yellow-600 bg-clip-text text-transparent">
                            {String(box.value).padStart(2, "0")}
                        </div>
                        <div className="text-xs md:text-sm text-white/70 uppercase tracking-widest mt-2">
                            {box.label}
                        </div>
                    </div>
                    {i < boxes.length - 1 && (
                        <span className="text-2xl md:text-4xl text-yellow-500 font-bold animate-pulse">:</span>
                    )}
                </div>
            ))}
        </div>
    );
}
