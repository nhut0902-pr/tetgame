"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import Countdown from "@/components/ui/Countdown";
import { useAuthStore } from "@/lib/store";

const SakuraEffect = dynamic(() => import("@/components/ui/SakuraEffect"), { ssr: false });
const FireworksCanvas = dynamic(() => import("@/components/ui/FireworksCanvas"), { ssr: false });

const TET_DATE = new Date("2026-02-17T00:00:00");

const games = [
  { id: "dragon-race", title: "🐲 Cuộc Đua Rồng Tết", description: "2 rồng chạy đua về đích! Điều khiển bằng W/A/S/D hoặc phím mũi tên.", gradient: "from-red-600 to-orange-500" },
  { id: "lucky-money", title: "🧧 Săn Lì Xì", description: "Giải puzzle nhanh để nhận lì xì! Chống hack với server-side validation.", gradient: "from-yellow-500 to-red-500" },
  { id: "tower-climb", title: "🐉 Rồng Leo Tháp", description: "Leo tháp, né bẫy, canh timing chuẩn! 1 sai là rớt tầng.", gradient: "from-purple-600 to-pink-500" },
  { id: "neon-dash", title: "🟦 Neon Dash Tết", description: "Game nhảy vượt chướng ngại vật cực cuốn! Cần phản xạ cực nhanh.", gradient: "from-blue-600 to-cyan-500" },
];

const wishes = [
  { icon: "🎊", title: "Sức Khỏe", text: "Chúc bạn và gia đình luôn mạnh khỏe, bình an." },
  { icon: "💰", title: "Tài Lộc", text: "Năm mới phát tài, tiền vào như nước." },
  { icon: "❤️", title: "Hạnh Phúc", text: "Gia đình hạnh phúc, sum vầy đoàn tụ." },
  { icon: "🌟", title: "Thành Công", text: "Công việc hanh thông, sự nghiệp thăng tiến." },
];

const tetHistory = [
  {
    year: "Cổ đại",
    title: "Nguồn gốc Tết Nguyên Đán",
    description: "Tết Nguyên Đán bắt nguồn từ nền văn minh lúa nước, đánh dấu chu kỳ canh tác nông nghiệp và sự chuyển giao giữa năm cũ và năm mới theo lịch âm.",
  },
  {
    year: "Thế kỷ 10",
    title: "Thời Lý - Trần",
    description: "Tết được tổ chức long trọng trong cung đình, với các nghi lễ tế trời đất, cầu mưa thuận gió hòa, mùa màng bội thu.",
  },
  {
    year: "Thế kỷ 19",
    title: "Thời Nguyễn",
    description: "Hình thành nhiều phong tục Tết như xông đất, chúc Tết, tảo mộ, gói bánh chưng bánh tét được chuẩn hóa.",
  },
  {
    year: "1968",
    title: "Tết Mậu Thân",
    description: "Sự kiện lịch sử quan trọng trong lịch sử Việt Nam, đánh dấu bước ngoặt của cuộc kháng chiến chống Mỹ.",
  },
  {
    year: "Hiện đại",
    title: "Tết ngày nay",
    description: "Tết vẫn giữ nguyên ý nghĩa đoàn viên gia đình, nhưng được hiện đại hóa với du xuân, du lịch, và lì xì điện tử.",
  },
];

const tetMilestones = [
  { date: "23 tháng Chạp", event: "Tiễn ông Táo về trời", icon: "🐟", description: "Cúng ông Công ông Táo, thả cá chép" },
  { date: "25-29 tháng Chạp", event: "Dọn dẹp, mua sắm Tết", icon: "🧹", description: "Dọn nhà, mua hoa, mua quà biếu" },
  { date: "30 tháng Chạp", event: "Tất niên", icon: "🍲", description: "Cúng tất niên, sum họp gia đình, chờ giao thừa" },
  { date: "Giao thừa", event: "Đón năm mới", icon: "🎆", description: "Xem pháo hoa, xông đất, chúc năm mới" },
  { date: "Mùng 1", event: "Chúc Tết ông bà", icon: "👴", description: "Đi chúc Tết họ hàng nội, lì xì, du xuân" },
  { date: "Mùng 2", event: "Chúc Tết bên ngoại", icon: "👵", description: "Thăm gia đình bên ngoại" },
  { date: "Mùng 3", event: "Chúc Tết thầy cô", icon: "👨‍🏫", description: "Tôn sư trọng đạo, thăm thầy cô giáo" },
  { date: "Mùng 4-9", event: "Khai xuân, đi chùa", icon: "🙏", description: "Khai xuân, cầu an, xin lộc đầu năm" },
];

const tetTaboos = [
  { title: "Không quét nhà", description: "Mùng 1-3 không quét nhà vì sợ quét đi tài lộc, may mắn.", icon: "🧹" },
  { title: "Không cho vay tiền", description: "Đầu năm cho vay tiền sẽ khiến tiền bạc đi ra cả năm.", icon: "💸" },
  { title: "Không làm vỡ đồ", description: "Làm vỡ bát đĩa, gương là điềm xui xẻo, chia ly.", icon: "🍶" },
  { title: "Không khóc lóc, cãi vã", description: "Để tránh cả năm buồn rầu, mâu thuẫn.", icon: "😢" },
  { title: "Không mặc đồ trắng/đen", description: "Hai màu này tượng trưng cho tang tóc, không may mắn.", icon: "👕" },
  { title: "Không nói điều xui rủi", description: "Kiêng các từ như 'chết', 'bệnh', 'khổ', 'nghèo'.", icon: "🤐" },
  { title: "Không ăn mực, cá mè", description: "Mực có màu đen (đen đủi), cá mè (mè nheo, hay kiện cáo).", icon: "🦑" },
  { title: "Không đòi nợ đầu năm", description: "Sẽ khiến người bị đòi nợ gặp xui cả năm.", icon: "📋" },
];

function MessageCard({ m, onReply }: { m: any, onReply: () => void }) {
  const [showReply, setShowReply] = useState(false);
  const [replyContent, setReplyContent] = useState("");

  const handleReply = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/admin/messages", {
        method: "POST",
        body: JSON.stringify({ receiver_id: m.sender_id, content: replyContent })
      });
      if (res.ok) {
        setShowReply(false);
        setReplyContent("");
        alert("Đã gửi phản hồi!");
        onReply();
      }
    } catch (error) {
      alert("Lỗi kết nối");
    }
  };

  return (
    <div className={`p-4 rounded-xl border ${m.is_read ? 'bg-white/5 border-white/5' : 'bg-yellow-500/10 border-yellow-500/20'} transition hover:bg-white/10`}>
      <div className="flex justify-between items-start mb-2">
        <span className="text-[10px] font-bold text-yellow-500 uppercase tracking-widest">Từ: {m.sender_name}</span>
        <span className="text-[8px] text-white/30">{new Date(m.created_at).toLocaleDateString()}</span>
      </div>
      <p className="text-sm text-white/80 leading-relaxed whitespace-pre-wrap mb-3">{m.content}</p>

      {!showReply ? (
        <button
          onClick={() => setShowReply(true)}
          className="text-[10px] font-bold text-yellow-500 hover:underline"
        >
          ↩ TRẢ LỜI
        </button>
      ) : (
        <form onSubmit={handleReply} className="mt-3 space-y-2 animate-fade-in">
          <textarea
            value={replyContent}
            onChange={e => setReplyContent(e.target.value)}
            placeholder="Nhập phản hồi của bạn..."
            className="w-full bg-black/40 border border-white/10 rounded-lg p-2 text-xs h-16 outline-none focus:border-yellow-500/50"
            required
          />
          <div className="flex gap-2">
            <button type="submit" className="flex-1 bg-yellow-500 text-black font-bold py-1 rounded text-[10px]">GỬI</button>
            <button type="button" onClick={() => setShowReply(false)} className="px-2 py-1 bg-white/5 text-white/40 rounded text-[10px]">HỦY</button>
          </div>
        </form>
      )}
    </div>
  );
}

export default function Home() {
  const { user, loading, checkAuth, logout } = useAuthStore();
  const [activeTab, setActiveTab] = useState<"history" | "milestones" | "taboos">("history");
  const [messages, setMessages] = useState<any[]>([]);
  const [showInbox, setShowInbox] = useState(false);

  const fetchMessages = async () => {
    if (user) {
      const res = await fetch("/api/admin/messages");
      const data = await res.json();
      if (data.messages) setMessages(data.messages);
    }
  };

  useEffect(() => {
    fetchMessages();
  }, [user]);

  const cultureTabs = [
    { id: "history", label: "📜 Lịch Sử Tết" },
    { id: "milestones", label: "📅 Cột Mốc Tết" },
    { id: "taboos", label: "⚠️ Điều Kiêng Kị" },
  ];

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  return (
    <main className="relative min-h-screen overflow-hidden">
      <SakuraEffect count={40} />
      <FireworksCanvas />

      {/* Navigation */}
      <nav className="fixed top-0 left-0 w-full z-50 bg-[#1a1a2e]/90 backdrop-blur-md border-b border-yellow-500/20">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <Link href="/" className="text-2xl font-bold text-yellow-500 font-decorative">
            🧧 Tết 2026
          </Link>
          <div className="flex items-center gap-6">
            <Link href="#games" className="text-white hover:text-yellow-500 transition">Games</Link>
            <Link href="/leaderboard" className="text-white hover:text-yellow-500 transition">Bảng Xếp Hạng</Link>
            <Link href="/rewards" className="text-white hover:text-yellow-500 transition">Phần Thưởng</Link>
            <Link href="#culture" className="text-white hover:text-yellow-500 transition">Văn Hóa Tết</Link>
            <Link href="/auction" className="px-4 py-1 bg-gradient-to-r from-yellow-600 to-yellow-400 text-black font-bold rounded-lg hover:scale-105 transition">Đấu Giá</Link>

            {loading ? (
              <span className="text-white/50">...</span>
            ) : user ? (
              <div className="flex items-center gap-4">
                <button
                  onClick={() => setShowInbox(!showInbox)}
                  className="relative p-2 bg-white/5 hover:bg-white/10 rounded-full transition"
                  title="Hộp thư"
                >
                  <span className="text-xl">📩</span>
                  {messages.some(m => !m.is_read) && (
                    <span className="absolute top-0 right-0 w-3 h-3 bg-red-500 rounded-full border-2 border-[#1a1a2e]"></span>
                  )}
                </button>
                {user.role === 'admin' && (
                  <Link href="/admin" className="text-yellow-500 hover:underline text-sm font-bold">🛠️ Quản Trị</Link>
                )}
                <span className="text-yellow-500">👤 {user.displayName}</span>
                <button
                  onClick={logout}
                  className="px-4 py-2 bg-red-600/20 text-red-400 rounded-full text-sm hover:bg-red-600/30 transition"
                >
                  Đăng xuất
                </button>
              </div>
            ) : (
              <Link
                href="/auth"
                className="px-4 py-2 bg-gradient-to-r from-yellow-500 to-orange-500 text-white rounded-full text-sm font-semibold hover:scale-105 transition"
              >
                Đăng nhập
              </Link>
            )}
          </div>
        </div>

        {/* User Inbox Overlay */}
        {showInbox && (
          <div className="absolute top-20 right-4 w-[350px] bg-[#1a1a2e] border border-yellow-500/30 rounded-2xl shadow-2xl animate-fade-in overflow-hidden z-[60]">
            <div className="p-4 bg-yellow-500 text-black font-bold flex justify-between items-center">
              <span>HỘP THƯ CỦA BẠN 🧧</span>
              <button onClick={() => setShowInbox(false)}>✕</button>
            </div>
            <div className="max-h-[400px] overflow-y-auto p-2 space-y-2 custom-scrollbar">
              {messages.length === 0 ? (
                <div className="p-8 text-center text-white/30 italic">Hộp thư trống...</div>
              ) : (
                messages.map(m => (
                  <MessageCard key={m.id} m={m} onReply={fetchMessages} />
                ))
              )}
            </div>
            <div className="p-3 bg-white/5 text-[10px] text-center text-white/40 italic border-t border-white/5">
              Chúc mừng năm mới!
            </div>
          </div>
        )}
      </nav>

      {/* Hero Section */}
      <section className="relative z-10 min-h-screen flex flex-col justify-center items-center text-center px-4 pt-20">
        <div className="relative">
          <span className="absolute -left-20 top-0 text-5xl lantern">🏮</span>
          <span className="absolute -right-20 top-0 text-5xl lantern lantern-delayed">🏮</span>

          <p className="text-lg md:text-2xl text-yellow-300/80 tracking-[0.3em] uppercase mb-4">
            Chào Mừng
          </p>
          <h1 className="text-4xl md:text-7xl font-bold font-decorative bg-gradient-to-r from-yellow-400 via-yellow-500 to-yellow-600 bg-clip-text text-transparent animate-glow">
            Tết Bính Ngọ 2026
          </h1>
        </div>

        {/* Horse Icon */}
        <div className="my-8 md:my-12">
          <div className="text-[120px] md:text-[180px] animate-float drop-shadow-[0_10px_30px_rgba(255,215,0,0.4)]">
            🐴
          </div>
          <p className="text-xl md:text-2xl text-yellow-500 font-semibold">Năm Con Ngựa</p>
        </div>

        <p className="text-lg md:text-xl text-white/80 max-w-2xl mb-8">
          Chúc Mừng Năm Mới! Vạn Sự Như Ý - An Khang Thịnh Vượng
        </p>

        {user ? (
          <Link href="#games" className="game-btn px-8 py-4 rounded-full text-white font-semibold text-lg flex items-center gap-3">
            <span>Chơi Game Ngay</span>
            <span className="text-2xl animate-pulse">🎮</span>
          </Link>
        ) : (
          <Link href="/auth" className="game-btn px-8 py-4 rounded-full text-white font-semibold text-lg flex items-center gap-3">
            <span>Đăng Ký Để Chơi</span>
            <span className="text-2xl">🔐</span>
          </Link>
        )}
      </section>

      {/* Countdown Section */}
      <section className="relative z-10 py-20 bg-gradient-to-b from-transparent via-[#16213e]/50 to-transparent">
        <div className="max-w-6xl mx-auto px-4">
          <h2 className="text-3xl md:text-4xl font-bold text-center text-yellow-500 mb-12 flex items-center justify-center gap-4">
            <span>⏰</span> Đếm Ngược Đến Tết 2026
          </h2>
          <Countdown targetDate={TET_DATE} />
          <p className="text-center text-white/70 mt-8 text-lg">
            Mùng 1 Tết: 17 Tháng 2, 2026
          </p>
        </div>
      </section>

      {/* Games Section */}
      <section id="games" className="relative z-10 py-20">
        <div className="max-w-6xl mx-auto px-4">
          <h2 className="text-3xl md:text-4xl font-bold text-center text-yellow-500 mb-12 flex items-center justify-center gap-4">
            <span>🎮</span> Mini Games Tết
          </h2>

          {!user && (
            <div className="text-center mb-8 p-4 bg-yellow-500/10 border border-yellow-500/30 rounded-xl">
              <p className="text-yellow-500">🔒 Bạn cần <Link href="/auth" className="underline font-bold">đăng nhập</Link> để chơi game và ghi điểm!</p>
            </div>
          )}

          <div className="grid md:grid-cols-3 gap-8">
            {games.map((game) => (
              <Link
                key={game.id}
                href={user ? `/games/${game.id}` : "/auth"}
                className="group bg-white/5 backdrop-blur-md border border-yellow-500/20 rounded-2xl p-6 card-glow"
              >
                <div className={`text-5xl mb-4 p-4 rounded-xl bg-gradient-to-r ${game.gradient} inline-block`}>
                  {game.title.split(" ")[0]}
                </div>
                <h3 className="text-xl font-bold text-yellow-500 mb-2">
                  {game.title.split(" ").slice(1).join(" ")}
                </h3>
                <p className="text-white/70">{game.description}</p>
                <div className="mt-4 text-yellow-500 group-hover:translate-x-2 transition-transform">
                  {user ? "Chơi ngay →" : "Đăng nhập để chơi →"}
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Wishes Section */}
      <section className="relative z-10 py-20 bg-gradient-to-b from-transparent via-[#16213e]/50 to-transparent">
        <div className="max-w-6xl mx-auto px-4">
          <h2 className="text-3xl md:text-4xl font-bold text-center text-yellow-500 mb-12 flex items-center justify-center gap-4">
            <span>💝</span> Lời Chúc Năm Mới
          </h2>

          <div className="grid md:grid-cols-4 gap-6">
            {wishes.map((wish) => (
              <div key={wish.title} className="bg-white/5 backdrop-blur-md border border-yellow-500/20 rounded-2xl p-6 text-center card-glow">
                <div className="text-4xl mb-4">{wish.icon}</div>
                <h3 className="text-lg font-bold text-yellow-500 mb-2">{wish.title}</h3>
                <p className="text-white/70 text-sm">{wish.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Culture Section */}
      <section id="culture" className="relative z-10 py-20">
        <div className="max-w-5xl mx-auto px-4">
          <h2 className="text-3xl md:text-4xl font-bold text-center text-yellow-500 mb-8 flex items-center justify-center gap-4">
            <span>🌸</span> Văn Hóa Lịch Sử Tết
          </h2>

          <div className="flex flex-wrap justify-center gap-2 mb-8">
            {cultureTabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as typeof activeTab)}
                className={`px-4 py-2 rounded-full font-semibold transition ${activeTab === tab.id
                  ? "bg-gradient-to-r from-yellow-500 to-orange-500 text-white"
                  : "bg-white/10 text-white/70 hover:bg-white/20"
                  }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {activeTab === "history" && (
            <div className="bg-white/5 backdrop-blur-md border border-yellow-500/20 rounded-2xl p-6 animate-fade-in">
              <div className="relative">
                <div className="absolute left-8 top-0 bottom-0 w-1 bg-gradient-to-b from-yellow-500 to-red-500 rounded-full" />
                {tetHistory.map((item, i) => (
                  <div key={i} className="relative pl-20 pb-8 last:pb-0 group">
                    <div className="absolute left-5 top-2 w-6 h-6 bg-gradient-to-r from-yellow-500 to-orange-500 rounded-full border-4 border-[#1a1a2e] group-hover:scale-125 transition-transform" />
                    <div className="bg-white/5 rounded-xl p-4 border border-yellow-500/20 hover:bg-white/10 transition">
                      <span className="inline-block px-3 py-1 bg-yellow-500/20 text-yellow-500 text-sm font-bold rounded-full mb-2">
                        {item.year}
                      </span>
                      <h4 className="text-lg font-bold text-white mb-2">{item.title}</h4>
                      <p className="text-white/70 leading-relaxed">{item.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === "milestones" && (
            <div className="bg-white/5 backdrop-blur-md border border-yellow-500/20 rounded-2xl p-6 animate-fade-in">
              <div className="grid md:grid-cols-2 gap-4">
                {tetMilestones.map((item, i) => (
                  <div key={i} className="bg-white/5 rounded-xl p-4 border border-yellow-500/20 flex gap-4 items-start hover:bg-white/10 transition hover:scale-[1.02]">
                    <div className="text-4xl filter drop-shadow-lg">{item.icon}</div>
                    <div>
                      <div className="text-yellow-500 font-bold text-sm mb-1">{item.date}</div>
                      <h4 className="text-white font-semibold text-lg mb-1">{item.event}</h4>
                      <p className="text-white/60 text-sm">{item.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === "taboos" && (
            <div className="bg-white/5 backdrop-blur-md border border-yellow-500/20 rounded-2xl p-6 animate-fade-in">
              <div className="grid md:grid-cols-2 gap-4">
                {tetTaboos.map((item, i) => (
                  <div key={i} className="bg-red-500/10 rounded-xl p-4 border border-red-500/20 flex gap-4 items-start hover:bg-red-500/20 transition hover:scale-[1.02]">
                    <div className="text-4xl filter drop-shadow-lg">{item.icon}</div>
                    <div>
                      <h4 className="text-red-400 font-bold text-lg mb-1">{item.title}</h4>
                      <p className="text-white/70 text-sm">{item.description}</p>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-8 p-4 bg-yellow-500/10 rounded-xl border border-yellow-500/30 text-center animate-pulse">
                <p className="text-yellow-500 text-lg">
                  💡 <strong>Mẹo:</strong> Nếu lỡ làm điều gì xui, hãy nói "Mọi điều xui rủi tan biến!" để hóa giải!
                </p>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Quick Links */}
      <section className="relative z-10 py-20">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <div className="flex flex-wrap justify-center gap-4">
            <Link href="/leaderboard" className="px-8 py-4 bg-gradient-to-r from-purple-600 to-pink-600 rounded-full text-white font-semibold hover:scale-105 transition">
              🏆 Xem Bảng Xếp Hạng
            </Link>
            <Link href="/rewards" className="px-8 py-4 bg-gradient-to-r from-yellow-500 to-orange-500 rounded-full text-white font-semibold hover:scale-105 transition">
              🎁 Phần Thưởng
            </Link>
            <Link href="/culture" className="px-8 py-4 bg-gradient-to-r from-pink-500 to-red-500 rounded-full text-white font-semibold hover:scale-105 transition">
              🌸 Văn Hóa Lịch Sử
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 py-10 border-t border-yellow-500/20 bg-[#0d1117]">
        <div className="max-w-6xl mx-auto px-4 text-center">
          <div className="flex items-center justify-center gap-3 mb-4">
            <span className="text-4xl">🧧</span>
            <span className="text-2xl font-decorative text-yellow-500">Tết Bính Ngọ 2026</span>
          </div>
          <p className="text-white/50">Chúc Mừng Năm Mới! An Khang Thịnh Vượng 🐴</p>
          <p className="text-white/30 text-sm mt-4">© 2026 Tết Bính Ngọ. Thiết kế với ❤️</p>
        </div>
      </footer>
    </main>
  );
}
