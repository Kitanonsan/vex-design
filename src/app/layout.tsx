import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { Navbar } from "../components/navbar/Navbar";
import { Sidebar } from "../components/sidebar/Sidebar";
import "@xyflow/react/dist/style.css";
import "katex/dist/katex.min.css";
import Error from "@/components/global-dialog/Error";
import Logs from "@/components/global-dialog/Logs";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
});

export const metadata: Metadata = {
  title: "VEx Design",
  description: "Laser System Simulation Software",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${jetbrainsMono.variable}`}>
      <body className="h-screen flex flex-col bg-white overflow-hidden">
        <header className="h-16 w-full border-b flex-none">
          <Navbar />
        </header>

        <div className="flex flex-1 overflow-hidden">
          <aside className="w-16 flex-none border-r">
            <Sidebar />
          </aside>

          <main className="flex-1 overflow-hidden bg-gray-50 hidden xl:block">
            <div className="w-full h-full">{children}</div>
          </main>
        </div>

        <Error />
        <Logs />
      </body>
    </html>
  );
}
