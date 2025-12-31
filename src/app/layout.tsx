import type { Metadata } from "next";
import { cookies } from "next/headers";
import "./globals.css";
import GlobalNotification from "@/components/ui/GlobalNotification";
import { sql } from "@/lib/db";
import { verifyUserToken } from "@/lib/auth";
import MaintenanceView from "@/components/ui/MaintenanceView";
import Footer from "@/components/ui/Footer";

export const metadata: Metadata = {
  title: "Tết Bính Ngọ 2026 🐴 | Games & Lì Xì",
  description: "Chào mừng Tết Nguyên Đán 2026 - Năm Bính Ngọ. Chơi game, săn lì xì, và xem bảng xếp hạng!",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // Check maintenance mode
  const settings = await sql`SELECT value FROM system_settings WHERE key = 'maintenance_mode'`;
  const isMaintenance = settings[0]?.value === 'true';

  // Check if admin
  const cookieStore = await cookies();
  const token = cookieStore.get("auth_token")?.value;
  const user = token ? await verifyUserToken(token) : null;
  const isAdmin = user?.role === 'admin';

  return (
    <html lang="vi">
      <body className="antialiased min-h-screen bg-gradient-to-br from-[#1a1a2e] to-[#16213e] text-white">
        {isMaintenance && !isAdmin ? (
          <MaintenanceView />
        ) : (
          <>
            <GlobalNotification />
            {children}
            <Footer />
          </>
        )}
      </body>
    </html>
  );
}
