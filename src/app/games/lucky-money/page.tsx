"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import AuthGuard from "@/components/AuthGuard";
import { useAuthStore } from "@/lib/store";

interface Puzzle {
    id: number;
    question: string;
    options: string[];
    timeLimit: number;
}

const generatePuzzle = (): Puzzle => {
    const types = ["math", "pattern", "logic"];
    const type = types[Math.floor(Math.random() * types.length)];

    if (type === "math") {
        const a = Math.floor(Math.random() * 50) + 1;
        const b = Math.floor(Math.random() * 50) + 1;
        const ops = ["+", "-", "×"];
        const op = ops[Math.floor(Math.random() * ops.length)];
        let answer: number;

        switch (op) {
            case "+": answer = a + b; break;
            case "-": answer = a - b; break;
            case "×": answer = a * b; break;
            default: answer = a + b;
        }

        const options = [answer];
        while (options.length < 4) {
            const wrong = answer + Math.floor(Math.random() * 20) - 10;
            if (!options.includes(wrong) && wrong !== answer) {
                options.push(wrong);
            }
        }

        return {
            id: Date.now(),
            question: `${a} ${op} ${b} = ?`,
            options: options.sort(() => Math.random() - 0.5).map(String),
            timeLimit: 10,
        };
    } else if (type === "pattern") {
        const patterns = [
            { seq: [2, 4, 6, 8], next: 10, name: "2, 4, 6, 8, ?" },
            { seq: [1, 3, 5, 7], next: 9, name: "1, 3, 5, 7, ?" },
            { seq: [1, 4, 9, 16], next: 25, name: "1, 4, 9, 16, ?" },
            { seq: [2, 6, 12, 20], next: 30, name: "2, 6, 12, 20, ?" },
            { seq: [1, 1, 2, 3, 5], next: 8, name: "1, 1, 2, 3, 5, ?" },
            { seq: [3, 6, 9, 12], next: 15, name: "3, 6, 9, 12, ?" },
        ];

        const pattern = patterns[Math.floor(Math.random() * patterns.length)];
        const options = [pattern.next];
        while (options.length < 4) {
            const wrong = pattern.next + Math.floor(Math.random() * 10) - 5;
            if (!options.includes(wrong) && wrong !== pattern.next && wrong > 0) {
                options.push(wrong);
            }
        }

        return {
            id: Date.now(),
            question: pattern.name,
            options: options.sort(() => Math.random() - 0.5).map(String),
            timeLimit: 15,
        };
    } else {
        const logicPuzzles = [
            { q: "Tết Nguyên Đán 2026 là năm con gì?", a: "Ngựa", wrong: ["Rồng", "Rắn", "Dê"] },
            { q: "Màu nào tượng trưng cho may mắn ngày Tết?", a: "Đỏ", wrong: ["Xanh", "Trắng", "Đen"] },
            { q: "Món ăn truyền thống ngày Tết miền Bắc?", a: "Bánh chưng", wrong: ["Bánh tét", "Phở", "Bún"] },
            { q: "Lì xì thường được đựng trong bao màu gì?", a: "Đỏ", wrong: ["Vàng", "Xanh", "Trắng"] },
            { q: "Người đầu tiên đến nhà đầu năm gọi là gì?", a: "Xông đất", wrong: ["Chúc Tết", "Thăm nhà", "Đến chơi"] },
        ];

        const puzzle = logicPuzzles[Math.floor(Math.random() * logicPuzzles.length)];
        const options = [puzzle.a, ...puzzle.wrong].sort(() => Math.random() - 0.5);

        return {
            id: Date.now(),
            question: puzzle.q,
            options,
            timeLimit: 12,
        };
    }
};

function LuckyMoneyGameContent() {
    const { user } = useAuthStore();
    const [gameState, setGameState] = useState<"waiting" | "playing" | "result">("waiting");
    const [puzzle, setPuzzle] = useState<Puzzle | null>(null);
    const [timeLeft, setTimeLeft] = useState(0);
    const [score, setScore] = useState(0);
    const [streak, setStreak] = useState(0);
    const [round, setRound] = useState(0);
    const [maxRounds] = useState(10);
    const [result, setResult] = useState<"correct" | "wrong" | "timeout" | null>(null);
    const [totalReward, setTotalReward] = useState(0);

    const startGame = () => {
        setGameState("playing");
        setScore(0);
        setStreak(0);
        setRound(0);
        setTotalReward(0);
        nextPuzzle();
    };

    const nextPuzzle = useCallback(() => {
        const newPuzzle = generatePuzzle();
        setPuzzle(newPuzzle);
        setTimeLeft(newPuzzle.timeLimit);
        setResult(null);
        setRound((r) => r + 1);
    }, []);

    useEffect(() => {
        if (gameState !== "playing" || !puzzle || result) return;

        if (timeLeft <= 0) {
            handleTimeout();
            return;
        }

        const timer = setTimeout(() => setTimeLeft((t) => t - 1), 1000);
        return () => clearTimeout(timer);
    }, [timeLeft, gameState, puzzle, result]);

    const handleTimeout = () => {
        setResult("timeout");
        setStreak(0);
        setTimeout(() => {
            if (round >= maxRounds) endGame();
            else nextPuzzle();
        }, 1500);
    };

    const handleAnswer = (answer: string) => {
        if (result) return;

        const isCorrect = checkAnswer(answer);

        if (isCorrect) {
            setResult("correct");
            const bonus = Math.floor(timeLeft * 10 * (1 + streak * 0.1));
            setScore((s) => s + bonus);
            setStreak((s) => s + 1);
            setTotalReward((r) => r + Math.floor(bonus / 10));
        } else {
            setResult("wrong");
            setStreak(0);
        }

        setTimeout(() => {
            if (round >= maxRounds) endGame();
            else nextPuzzle();
        }, 1000);
    };

    const checkAnswer = (answer: string): boolean => {
        if (!puzzle) return false;

        if (puzzle.question.includes("=")) {
            const parts = puzzle.question.replace(" = ?", "").split(" ");
            const a = parseInt(parts[0]);
            const op = parts[1];
            const b = parseInt(parts[2]);
            let correct: number;
            switch (op) {
                case "+": correct = a + b; break;
                case "-": correct = a - b; break;
                case "×": correct = a * b; break;
                default: correct = a + b;
            }
            return answer === String(correct);
        }

        if (puzzle.question.includes(",")) {
            const patternAnswers: Record<string, number> = {
                "2, 4, 6, 8, ?": 10,
                "1, 3, 5, 7, ?": 9,
                "1, 4, 9, 16, ?": 25,
                "2, 6, 12, 20, ?": 30,
                "1, 1, 2, 3, 5, ?": 8,
                "3, 6, 9, 12, ?": 15,
            };
            return answer === String(patternAnswers[puzzle.question]);
        }

        const logicAnswers: Record<string, string> = {
            "Tết Nguyên Đán 2026 là năm con gì?": "Ngựa",
            "Màu nào tượng trưng cho may mắn ngày Tết?": "Đỏ",
            "Món ăn truyền thống ngày Tết miền Bắc?": "Bánh chưng",
            "Lì xì thường được đựng trong bao màu gì?": "Đỏ",
            "Người đầu tiên đến nhà đầu năm gọi là gì?": "Xông đất",
        };
        return answer === logicAnswers[puzzle.question];
    };

    const endGame = async () => {
        setGameState("result");

        try {
            await fetch("/api/scores", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    gameType: "lucky_money",
                    score,
                }),
            });
        } catch (error) {
            console.error("Failed to save score:", error);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-[#1a1a2e] to-[#16213e] p-4">
            <div className="max-w-2xl mx-auto">
                <div className="flex justify-between items-center mb-6">
                    <Link href="/" className="text-yellow-500 hover:text-yellow-400">← Quay lại</Link>
                    <h1 className="text-2xl font-bold text-yellow-500 font-decorative">🧧 Săn Lì Xì 🧧</h1>
                    <span className="text-white/70">👤 {user?.displayName}</span>
                </div>

                {gameState === "waiting" && (
                    <div className="bg-white/5 backdrop-blur-md border border-yellow-500/30 rounded-2xl p-8 text-center">
                        <div className="text-8xl mb-6">🧧</div>
                        <h2 className="text-3xl font-bold text-yellow-500 mb-4">Săn Lì Xì Tết 2026</h2>
                        <p className="text-white/70 mb-6">Giải 10 câu đố nhanh nhất để nhận lì xì! Chơi với: <span className="text-yellow-500 font-bold">{user?.displayName}</span></p>

                        <button onClick={startGame} className="px-10 py-4 bg-gradient-to-r from-red-600 to-yellow-500 text-white font-bold text-xl rounded-full hover:scale-105 transition">
                            🎮 Bắt Đầu Săn Lì Xì!
                        </button>
                    </div>
                )}

                {gameState === "playing" && puzzle && (
                    <div className="bg-white/5 backdrop-blur-md border border-yellow-500/30 rounded-2xl p-6">
                        <div className="flex justify-between items-center mb-6">
                            <div className="text-yellow-500"><span className="text-2xl font-bold">{score}</span><span className="text-sm ml-1">điểm</span></div>
                            <div className="text-center"><span className="text-white/70">Câu {round}/{maxRounds}</span></div>
                            <div className="text-orange-500"><span className="text-sm mr-1">🔥</span><span className="text-xl font-bold">{streak}</span></div>
                        </div>

                        <div className="mb-6">
                            <div className="h-3 bg-white/10 rounded-full overflow-hidden">
                                <div className={`h-full transition-all duration-1000 rounded-full ${timeLeft <= 3 ? "bg-red-500" : timeLeft <= 5 ? "bg-yellow-500" : "bg-green-500"}`} style={{ width: `${(timeLeft / puzzle.timeLimit) * 100}%` }} />
                            </div>
                            <div className="text-center mt-2 text-2xl font-bold text-white">{timeLeft}s</div>
                        </div>

                        <div className="text-center mb-8">
                            <div className="text-5xl mb-4">🤔</div>
                            <h3 className="text-2xl font-bold text-white">{puzzle.question}</h3>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            {puzzle.options.map((option, i) => (
                                <button key={i} onClick={() => handleAnswer(option)} disabled={!!result}
                                    className={`p-4 rounded-xl font-bold text-lg transition ${result ? checkAnswer(option) ? "bg-green-500 text-white" : "bg-white/10 text-white/50" : "bg-white/10 hover:bg-yellow-500/30 text-white border border-yellow-500/30 hover:border-yellow-500"}`}>
                                    {option}
                                </button>
                            ))}
                        </div>

                        {result && (
                            <div className={`mt-6 text-center text-2xl font-bold ${result === "correct" ? "text-green-500" : "text-red-500"}`}>
                                {result === "correct" && "✅ Đúng rồi!"}
                                {result === "wrong" && "❌ Sai rồi!"}
                                {result === "timeout" && "⏰ Hết giờ!"}
                            </div>
                        )}
                    </div>
                )}

                {gameState === "result" && (
                    <div className="bg-white/5 backdrop-blur-md border border-yellow-500/30 rounded-2xl p-8 text-center">
                        <div className="text-8xl mb-4">🎊</div>
                        <h2 className="text-3xl font-bold text-yellow-500 mb-2">Kết Quả</h2>
                        <p className="text-white/70 mb-6">Bạn đã hoàn thành {maxRounds} câu đố!</p>

                        <div className="bg-gradient-to-r from-yellow-500/20 to-red-500/20 rounded-xl p-6 mb-6">
                            <p className="text-4xl font-bold text-yellow-500">{score} điểm</p>
                            <p className="text-white/70 mt-2">🧧 Lì xì: {totalReward} xu</p>
                        </div>

                        <div className="flex gap-4 justify-center">
                            <button onClick={() => { setGameState("waiting"); setScore(0); setRound(0); }} className="px-8 py-3 bg-gradient-to-r from-yellow-500 to-orange-500 text-white font-bold rounded-full hover:scale-105 transition">🔄 Chơi Lại</button>
                            <Link href="/leaderboard" className="px-8 py-3 bg-gradient-to-r from-purple-600 to-pink-500 text-white font-bold rounded-full hover:scale-105 transition">🏆 Xem Bảng Xếp Hạng</Link>
                        </div>
                    </div>
                )}

                <div className="flex justify-center gap-8 mt-8 text-5xl">
                    <span className="lantern">🏮</span>
                    <span className="animate-float">🧧</span>
                    <span className="lantern lantern-delayed">🏮</span>
                </div>
            </div>
        </div>
    );
}

export default function LuckyMoneyGame() {
    return (
        <AuthGuard>
            <LuckyMoneyGameContent />
        </AuthGuard>
    );
}
