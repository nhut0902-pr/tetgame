"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import Link from "next/link";
import AuthGuard from "@/components/AuthGuard";
import { useAuthStore } from "@/lib/store";

interface Platform {
    x: number;
    y: number;
    width: number;
    type: "normal" | "trap" | "bonus";
}

interface Dragon {
    x: number;
    y: number;
    vy: number;
    jumping: boolean;
}

function TowerClimbGameContent() {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const { user } = useAuthStore();
    const [gameState, setGameState] = useState<"waiting" | "playing" | "gameover">("waiting");
    const [score, setScore] = useState(0);
    const [highScore, setHighScore] = useState(0);

    const dragonRef = useRef<Dragon>({ x: 200, y: 500, vy: 0, jumping: false });
    const platformsRef = useRef<Platform[]>([]);
    const cameraYRef = useRef(0);
    const animationRef = useRef<number>(0);
    const scoreRef = useRef(0);

    const initGame = useCallback(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        dragonRef.current = { x: canvas.width / 2, y: canvas.height - 100, vy: 0, jumping: false };
        platformsRef.current = [];
        cameraYRef.current = 0;
        scoreRef.current = 0;
        setScore(0);

        for (let i = 0; i < 20; i++) {
            platformsRef.current.push({
                x: Math.random() * (canvas.width - 100) + 20,
                y: canvas.height - i * 80 - 50,
                width: Math.random() * 60 + 60,
                type: Math.random() < 0.15 ? "trap" : Math.random() < 0.1 ? "bonus" : "normal",
            });
        }
    }, []);

    const startGame = () => {
        initGame();
        setGameState("playing");
    };

    useEffect(() => {
        if (gameState !== "playing") return;

        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        const gravity = 0.5;
        const jumpForce = -15;

        const gameLoop = () => {
            const dragon = dragonRef.current;
            const platforms = platformsRef.current;

            ctx.clearRect(0, 0, canvas.width, canvas.height);

            const bgGradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
            bgGradient.addColorStop(0, "#0f0c29");
            bgGradient.addColorStop(0.5, "#302b63");
            bgGradient.addColorStop(1, "#24243e");
            ctx.fillStyle = bgGradient;
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            for (let i = 0; i < 30; i++) {
                ctx.fillStyle = "rgba(255, 255, 255, 0.5)";
                ctx.beginPath();
                ctx.arc((i * 47 + cameraYRef.current * 0.1) % canvas.width, (i * 31) % canvas.height, 1, 0, Math.PI * 2);
                ctx.fill();
            }

            dragon.vy += gravity;
            dragon.y += dragon.vy;

            for (const platform of platforms) {
                const displayY = platform.y - cameraYRef.current;

                if (dragon.vy > 0 && dragon.x > platform.x - 20 && dragon.x < platform.x + platform.width + 20 && dragon.y > displayY - 30 && dragon.y < displayY + 20) {
                    if (platform.type === "trap") {
                        endGame();
                        return;
                    }

                    dragon.y = displayY - 25;
                    dragon.vy = jumpForce;
                    dragon.jumping = true;

                    if (platform.type === "bonus") {
                        scoreRef.current += 50;
                        setScore(scoreRef.current);
                    }
                }
            }

            if (dragon.y < canvas.height * 0.4) {
                const diff = canvas.height * 0.4 - dragon.y;
                cameraYRef.current -= diff;
                dragon.y = canvas.height * 0.4;

                scoreRef.current = Math.max(scoreRef.current, Math.floor(-cameraYRef.current / 10));
                setScore(scoreRef.current);
            }

            const topPlatform = Math.min(...platforms.map((p) => p.y));
            while (topPlatform > cameraYRef.current - 200) {
                platforms.push({
                    x: Math.random() * (canvas.width - 100) + 20,
                    y: topPlatform - 80 - Math.random() * 40,
                    width: Math.random() * 60 + 50,
                    type: Math.random() < 0.2 ? "trap" : Math.random() < 0.1 ? "bonus" : "normal",
                });
                break;
            }

            platformsRef.current = platforms.filter((p) => p.y - cameraYRef.current < canvas.height + 100);

            for (const platform of platformsRef.current) {
                const displayY = platform.y - cameraYRef.current;

                if (platform.type === "trap") {
                    ctx.font = "20px Arial";
                    ctx.fillText("💥", platform.x + platform.width / 2 - 10, displayY);
                } else if (platform.type === "bonus") {
                    ctx.font = "20px Arial";
                    ctx.fillText("⭐", platform.x + platform.width / 2 - 10, displayY - 15);
                }

                const gradient = ctx.createLinearGradient(platform.x, displayY, platform.x, displayY + 15);
                if (platform.type === "trap") {
                    gradient.addColorStop(0, "#ff6b6b");
                    gradient.addColorStop(1, "#c0392b");
                } else if (platform.type === "bonus") {
                    gradient.addColorStop(0, "#f1c40f");
                    gradient.addColorStop(1, "#f39c12");
                } else {
                    gradient.addColorStop(0, "#e74c3c");
                    gradient.addColorStop(1, "#c0392b");
                }

                ctx.fillStyle = gradient;
                ctx.beginPath();
                ctx.roundRect(platform.x, displayY, platform.width, 15, 5);
                ctx.fill();

                if (platform.type === "normal" && platform.x % 3 < 1) {
                    ctx.font = "15px Arial";
                    ctx.fillText("🏮", platform.x + platform.width / 2 - 7, displayY - 5);
                }
            }

            ctx.font = "40px Arial";
            const dragonEmoji = dragon.vy < 0 ? "🐉" : "🐲";
            ctx.fillText(dragonEmoji, dragon.x - 20, dragon.y);

            ctx.font = "bold 24px Arial";
            ctx.fillStyle = "#ffd700";
            ctx.fillText(`🏆 ${scoreRef.current}`, 20, 40);

            if (dragon.y > canvas.height + 50) {
                endGame();
                return;
            }

            animationRef.current = requestAnimationFrame(gameLoop);
        };

        gameLoop();

        return () => cancelAnimationFrame(animationRef.current);
    }, [gameState]);

    useEffect(() => {
        if (gameState !== "playing") return;

        const handleKeyDown = (e: KeyboardEvent) => {
            const dragon = dragonRef.current;
            if (e.key === "ArrowLeft" || e.key === "a") dragon.x = Math.max(dragon.x - 15, 20);
            if (e.key === "ArrowRight" || e.key === "d") dragon.x = Math.min(dragon.x + 15, (canvasRef.current?.width || 400) - 20);
        };

        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [gameState]);

    useEffect(() => {
        if (gameState !== "playing") return;

        const canvas = canvasRef.current;
        if (!canvas) return;

        const handleClick = (e: MouseEvent | TouchEvent) => {
            const rect = canvas.getBoundingClientRect();
            const x = "touches" in e ? e.touches[0].clientX - rect.left : e.clientX - rect.left;

            if (x < canvas.width / 2) dragonRef.current.x = Math.max(dragonRef.current.x - 30, 20);
            else dragonRef.current.x = Math.min(dragonRef.current.x + 30, canvas.width - 20);
        };

        canvas.addEventListener("click", handleClick);
        canvas.addEventListener("touchstart", handleClick);

        return () => {
            canvas.removeEventListener("click", handleClick);
            canvas.removeEventListener("touchstart", handleClick);
        };
    }, [gameState]);

    const endGame = async () => {
        cancelAnimationFrame(animationRef.current);
        setGameState("gameover");

        if (scoreRef.current > highScore) setHighScore(scoreRef.current);

        try {
            await fetch("/api/scores", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    gameType: "tower_climb",
                    score: scoreRef.current,
                }),
            });
        } catch (error) {
            console.error("Failed to save score:", error);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-[#1a1a2e] to-[#16213e] p-4">
            <div className="max-w-lg mx-auto">
                <div className="flex justify-between items-center mb-4">
                    <Link href="/" className="text-yellow-500 hover:text-yellow-400">← Quay lại</Link>
                    <h1 className="text-xl font-bold text-yellow-500 font-decorative">🐉 Rồng Leo Tháp</h1>
                    <span className="text-white/70 text-sm">👤 {user?.displayName}</span>
                </div>

                <div className="relative rounded-2xl overflow-hidden border-4 border-yellow-500/30">
                    <canvas ref={canvasRef} width={400} height={600} className="w-full bg-[#1a1a2e]" />

                    {gameState === "waiting" && (
                        <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center p-6">
                            <div className="text-7xl mb-4">🐉</div>
                            <h2 className="text-3xl font-bold text-yellow-500 mb-4">Rồng Leo Tháp</h2>
                            <p className="text-white/70 text-center mb-6">Chơi với: <span className="text-yellow-500 font-bold">{user?.displayName}</span></p>

                            <button onClick={startGame} className="px-10 py-4 bg-gradient-to-r from-purple-600 to-pink-500 text-white font-bold text-xl rounded-full hover:scale-105 transition">
                                🎮 Bắt Đầu!
                            </button>

                            <p className="text-white/50 text-sm mt-4">← → hoặc A/D để di chuyển</p>
                        </div>
                    )}

                    {gameState === "gameover" && (
                        <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center p-6">
                            <div className="text-6xl mb-4">💫</div>
                            <h2 className="text-3xl font-bold text-red-500 mb-2">Rớt Tầng!</h2>

                            <div className="bg-white/10 rounded-xl p-6 mb-6 text-center">
                                <p className="text-yellow-500 text-4xl font-bold">{score}</p>
                                <p className="text-white/70">điểm</p>
                                {score >= highScore && score > 0 && <p className="text-green-400 mt-2">🎉 Kỷ lục mới!</p>}
                            </div>

                            <div className="flex gap-4">
                                <button onClick={startGame} className="px-8 py-3 bg-gradient-to-r from-yellow-500 to-orange-500 text-white font-bold rounded-full hover:scale-105 transition">🔄 Thử Lại</button>
                                <Link href="/leaderboard" className="px-8 py-3 bg-gradient-to-r from-purple-600 to-pink-500 text-white font-bold rounded-full hover:scale-105 transition">🏆 Bảng Xếp Hạng</Link>
                            </div>
                        </div>
                    )}
                </div>

                {gameState === "playing" && <div className="text-center text-white/50 text-sm mt-4">← → di chuyển | Tránh 💥 | Thu ⭐</div>}
            </div>
        </div>
    );
}

export default function TowerClimbGame() {
    return (
        <AuthGuard>
            <TowerClimbGameContent />
        </AuthGuard>
    );
}
