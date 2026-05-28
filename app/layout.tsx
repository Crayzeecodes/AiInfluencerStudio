import type { Metadata } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import { Toaster } from "react-hot-toast";
import Sidebar from "@/components/Sidebar";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-display",
});

export const metadata: Metadata = {
  title: "Ai Influencer Studio",
  description: "Create and manage AI influencers with consistent identity",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} ${playfair.variable}`}>
      <body className="font-sans antialiased">
        <div className="flex min-h-screen bg-luxury-black">
          <Sidebar />
          <main className="flex-1 lg:ml-64 p-4 md:p-8 overflow-auto">
            {children}
          </main>
        </div>
        <Toaster
          position="bottom-right"
          toastOptions={{
            style: {
              background: "#1a1a1a",
              color: "#f5f5f5",
              border: "1px solid #d4af37",
            },
            success: { iconTheme: { primary: "#d4af37", secondary: "#0a0a0a" } },
          }}
        />
      </body>
    </html>
  );
}
