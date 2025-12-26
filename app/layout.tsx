import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Text-LaTeX Editor | Rich Text Editor with Math Equations",
  description: "A modern rich text editor with LaTeX equation support, real-time KaTeX rendering, and export to LaTeX documents. Perfect for academic writing, scientific documentation, and mathematical content.",
  keywords: ["latex editor", "math equations", "katex", "rich text editor", "academic writing", "scientific writing", "equation editor", "markdown"],
  authors: [{ name: "Atlas" }],
  openGraph: {
    title: "Text-LaTeX Editor",
    description: "Write beautiful documents with mathematical equations. Export to LaTeX instantly.",
    type: "website",
    
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
