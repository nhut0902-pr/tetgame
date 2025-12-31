"use client";

import { useEffect, useState } from "react";

interface Notification {
    id: number;
    content: string;
    type: string;
}

export default function GlobalNotification() {
    const [notifications, setNotifications] = useState<Notification[]>([]);

    useEffect(() => {
        const fetchNotifications = async () => {
            try {
                const res = await fetch("/api/admin/notifications");
                const data = await res.json();
                if (data.notifications) {
                    setNotifications(data.notifications);
                }
            } catch (error) {
                console.error("Failed to fetch notifications", error);
            }
        };

        fetchNotifications();
        // Polling every 1 minute
        const interval = setInterval(fetchNotifications, 60000);
        return () => clearInterval(interval);
    }, []);

    if (notifications.length === 0) return null;

    return (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-[60] w-full max-w-2xl px-4 space-y-2 pointer-events-none">
            {notifications.map((note) => (
                <div
                    key={note.id}
                    className={`p-4 rounded-xl backdrop-blur-md border shadow-lg animate-bounce-subtle pointer-events-auto flex justify-between items-center ${note.type === 'important'
                            ? 'bg-red-500/20 border-red-500/50 text-red-200'
                            : note.type === 'warning'
                                ? 'bg-orange-500/20 border-orange-500/50 text-orange-200'
                                : 'bg-yellow-500/20 border-yellow-500/50 text-yellow-200'
                        }`}
                >
                    <div className="flex gap-3 items-center">
                        <span className="text-xl">
                            {note.type === 'important' ? '🚨' : note.type === 'warning' ? '⚠️' : '📢'}
                        </span>
                        <p className="font-semibold text-sm md:text-base">{note.content}</p>
                    </div>
                    <button
                        onClick={() => setNotifications(prev => prev.filter(n => n.id !== note.id))}
                        className="text-white/50 hover:text-white"
                    >
                        ✕
                    </button>
                </div>
            ))}
        </div>
    );
}
