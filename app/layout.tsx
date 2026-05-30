import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import AnnouncementBar from "@/components/AnnouncementBar";

const inter = Inter({ subsets: ["latin"], weight: ["300", "400", "500", "600", "700", "800"] });

export const metadata: Metadata = {
    title: "SmartPrice — Best Electronics Deals in India",
    description:
        "Compare electronics prices across Amazon, Flipkart, Croma, Reliance Digital and more. Find the best deals on smartphones, laptops, headphones, and TVs.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
    return (
        <html lang="en">
            <body className={inter.className}>
                <AnnouncementBar />
                <Navbar />
                <main>{children}</main>
                <Footer />
            </body>
        </html>
    );
}
