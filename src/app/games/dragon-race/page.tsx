"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import Link from "next/link";
import AuthGuard from "@/components/AuthGuard";
import { useAuthStore } from "@/lib/store";

interface Dragon {
    x: number;
    y: number;
    speed: number;
    color: string;
    name: string;
    keys: { up: string; down: string; boost: string };
}

function DragonRaceGameContent() {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [gameState, setGameState] = useState<"waiting" | "playing" | "finished">("waiting");
    const [winner, setWinner] = useState<string | null>(null);
    const [countdown, setCountdown] = useState(3);
    const { user } = useAuthStore();

    const dragonsRef = useRef<Dragon[]>([]);
    const keysRef = useRef<Set<string>>(new Set());
    const animationRef = useRef<number>(0);
    const finishLineRef = useRef(0);
    const frameCountRef = useRef(0);

    // Decorations
    const lanternsRef = useRef<{ x: number; y: number; swing: number }[]>([]);
    const flagsRef = useRef<{ x: number; y: number }[]>([]);

    const initGame = useCallback(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        finishLineRef.current = canvas.width - 100;
        frameCountRef.current = 0;

        dragonsRef.current = [
            {
                x: 50,
                y: canvas.height * 0.3,
                speed: 0,
                color: "#ff4444",
                name: "Rồng Đỏ (P1)",
                keys: { up: "w", down: "s", boost: "d" },
            },
            {
                x: 50,
                y: canvas.height * 0.7,
                speed: 0,
                color: "#4444ff",
                name: "Rồng Xanh (P2)",
                keys: { up: "ArrowUp", down: "ArrowDown", boost: "ArrowRight" },
            },
        ];

        lanternsRef.current = Array.from({ length: 8 }, (_, i) => ({
            x: (canvas.width / 8) * i + 50,
            y: 30,
            swing: Math.random() * Math.PI,
        }));

        flagsRef.current = Array.from({ length: 10 }, (_, i) => ({
            x: (canvas.width / 10) * i + 30,
            y: canvas.height - 30,
        }));
    }, []);

    const startGame = useCallback(() => {
        initGame();
        setGameState("playing");
        setWinner(null);
        setCountdown(3);

        let count = 3;
        const countdownInterval = setInterval(() => {
            count--;
            setCountdown(count);
            if (count <= 0) {
                clearInterval(countdownInterval);
            }
        }, 1000);
    }, [initGame]);

    // Game loop
    useEffect(() => {
        if (gameState !== "playing") return;

        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        const gameLoop = () => {
            frameCountRef.current++;
            ctx.clearRect(0, 0, canvas.width, canvas.height);

            // Background
            const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
            gradient.addColorStop(0, "#1a1a2e");
            gradient.addColorStop(1, "#16213e");
            ctx.fillStyle = gradient;
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            // Track lines
            ctx.strokeStyle = "rgba(255, 215, 0, 0.3)";
            ctx.lineWidth = 2;
            ctx.setLineDash([20, 10]);
            ctx.beginPath();
            ctx.moveTo(0, canvas.height / 2);
            ctx.lineTo(canvas.width, canvas.height / 2);
            ctx.stroke();
            ctx.setLineDash([]);

            // Lanterns
            lanternsRef.current.forEach((lantern) => {
                lantern.swing += 0.02;
                const swingOffset = Math.sin(lantern.swing) * 5;
                ctx.font = "30px Arial";
                ctx.fillText("🏮", lantern.x + swingOffset, lantern.y);
            });

            // Flags
            flagsRef.current.forEach((flag, i) => {
                ctx.font = "25px Arial";
                ctx.fillText(i % 2 === 0 ? "🚩" : "🎌", flag.x, flag.y);
            });

            // Finish line
            ctx.fillStyle = "#ffd700";
            ctx.fillRect(finishLineRef.current, 0, 10, canvas.height);
            ctx.font = "20px Arial";
            ctx.fillStyle = "#fff";
            ctx.fillText("🏁 FINISH", finishLineRef.current - 30, 20);

            // Dragons
            dragonsRef.current.forEach((dragon, index) => {
                if (countdown <= 0) {
                    if (keysRef.current.has(dragon.keys.boost)) {
                        dragon.speed = Math.min(dragon.speed + 0.5, 8);
                    } else {
                        dragon.speed = Math.max(dragon.speed - 0.1, 0);
                    }

                    if (keysRef.current.has(dragon.keys.up)) {
                        dragon.y = Math.max(dragon.y - 3, 50);
                    }
                    if (keysRef.current.has(dragon.keys.down)) {
                        dragon.y = Math.min(dragon.y + 3, canvas.height - 50);
                    }

                    dragon.x += dragon.speed;
                }

                ctx.font = "50px Arial";
                const dragonEmoji = index === 0 ? "🐲" : "🐉";
                ctx.fillText(dragonEmoji, dragon.x, dragon.y);

                if (dragon.speed > 3) {
                    ctx.fillStyle = `${dragon.color}40`;
                    for (let i = 1; i <= 3; i++) {
                        ctx.globalAlpha = 0.3 - i * 0.1;
                        ctx.fillText(dragonEmoji, dragon.x - i * 20, dragon.y);
                    }
                    ctx.globalAlpha = 1;
                }

                ctx.font = "14px Arial";
                ctx.fillStyle = dragon.color;
                ctx.fillText(dragon.name, dragon.x, dragon.y + 30);

                if (dragon.x >= finishLineRef.current && !winner) {
                    setWinner(dragon.name);
                    setGameState("finished");

                    const score = Math.floor(10000 / (frameCountRef.current / 60));
                    fetch("/api/scores", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                            gameType: "dragon_race",
                            score,
                        }),
                    });
                }
            });

            // Countdown
            if (countdown > 0) {
                ctx.font = "bold 100px Arial";
                ctx.fillStyle = "#ffd700";
                ctx.textAlign = "center";
                ctx.fillText(countdown.toString(), canvas.width / 2, canvas.height / 2);
                ctx.textAlign = "start";
            }

            // Instructions
            ctx.font = "14px Arial";
            ctx.fillStyle = "#ffffff80";
            ctx.fillText("P1: W/S để di chuyển, D để tăng tốc", 10, canvas.height - 50);
            ctx.fillText("P2: ↑/↓ để di chuyển, → để tăng tốc", 10, canvas.height - 30);

            if (gameState === "playing") {
                animationRef.current = requestAnimationFrame(gameLoop);
            }
        };

        gameLoop();

        return () => cancelAnimationFrame(animationRef.current);
    }, [gameState, countdown, winner]);

    // Key handlers
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => keysRef.current.add(e.key);
        const handleKeyUp = (e: KeyboardEvent) => keysRef.current.delete(e.key);

        window.addEventListener("keydown", handleKeyDown);
        window.addEventListener("keyup", handleKeyUp);

        return () => {
            window.removeEventListener("keydown", handleKeyDown);
            window.removeEventListener("keyup", handleKeyUp);
        };
    }, []);

    return (
        <div className="min-h-screen bg-gradient-to-br from-[#1a1a2e] to-[#16213e] p-4">
            <div className="max-w-6xl mx-auto">
                <div className="flex justify-between items-center mb-6">
                    <Link href="/" className="text-yellow-500 hover:text-yellow-400 transition flex items-center gap-2">
                        ← Quay lại
                    </Link>
                    <h1 className="text-3xl font-bold text-yellow-500 font-decorative">
                        🐲 Cuộc Đua Rồng Tết 🐉
                    </h1>
                    <div className="text-white/70">
                        👤 {user?.displayName}
                    </div>
                </div>

                <div className="relative rounded-2xl overflow-hidden border-4 border-yellow-500/30">
                    <canvas ref={canvasRef} width={1000} height={400} className="w-full bg-[#1a1a2e]" />

                    {gameState === "waiting" && (
                        <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center">
                            <h2 className="text-4xl font-bold text-yellow-500 mb-8">🐲 Cuộc Đua Rồng Tết 🐉</h2>
                            <p className="text-white/70 mb-4">Chơi với tên: <span className="text-yellow-500 font-bold">{user?.displayName}</span></p>

                            <button
                                onClick={startGame}
                                className="px-10 py-4 bg-gradient-to-r from-red-600 to-orange-500 text-white font-bold text-xl rounded-full hover:scale-105 transition"
                            >
                                🎮 Bắt Đầu Chơi!
                            </button>

                            <div className="mt-8 text-white/60 text-center">
                                <p className="mb-2">🎮 Cách chơi:</p>
                                <p>Player 1: W/S di chuyển, D tăng tốc</p>
                                <p>Player 2: ↑/↓ di chuyển, → tăng tốc</p>
                            </div>
                        </div>
                    )}

                    {gameState === "finished" && winner && (
                        <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center">
                            <h2 className="text-5xl font-bold text-yellow-500 mb-4">🎉 Chúc Mừng! 🎉</h2>
                            <p className="text-3xl text-white mb-8">{winner} đã thắng!</p>
                            <div className="flex gap-4">
                                <button
                                    onClick={() => { setGameState("waiting"); setWinner(null); }}
                                    className="px-8 py-3 bg-gradient-to-r from-yellow-500 to-orange-500 text-white font-bold rounded-full hover:scale-105 transition"
                                >
                                    🔄 Chơi Lại
                                </button>
                                <Link href="/leaderboard" className="px-8 py-3 bg-gradient-to-r from-purple-600 to-pink-500 text-white font-bold rounded-full hover:scale-105 transition">
                                    🏆 Xem Bảng Xếp Hạng
                                </Link>
                            </div>
                        </div>
                    )}
                </div>

                <div className="flex justify-center gap-4 mt-6 text-4xl">
                    <span className="lantern">🏮</span>
                    <span className="lantern lantern-delayed">🏮</span>
                    <span className="lantern">🏮</span>
                </div>
            </div>
        </div>
    );
}

export default function DragonRaceGame() {
    return (
        <AuthGuard>
            <DragonRaceGameContent />
        </AuthGuard>
    );
}
