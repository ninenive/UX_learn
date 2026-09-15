import type { Metadata } from 'next';
import { Inter, Outfit } from 'next/font/google';
import '@/styles/globals.css';
import Navbar from '@/components/Navbar';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
});

const outfit = Outfit({
  subsets: ['latin'],
  variable: '--font-outfit',
});

export const metadata: Metadata = {
  title: 'LearnAdaptive | Adaptive Multimodal Learning & Assessment Platform',
  description:
    'Ingest unstructured multimodal materials, generate Gemini 2.5 Flash checkpoint micro-quizzes, and master competency-gated curricula with an 80% passing threshold.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} ${outfit.variable} dark`}>
      <body className="min-h-screen bg-[#070913] text-slate-100 antialiased selection:bg-indigo-500 selection:text-white flex flex-col font-sans">
        <Navbar />
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
          {children}
        </main>
        <footer className="border-t border-white/5 py-8 text-center text-xs text-slate-500">
          <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center space-x-2">
              <span className="font-bold text-slate-400">LearnAdaptive</span>
              <span>— Zero-Cost Multimodal Intelligence Platform</span>
            </div>
            <div>Powered by Next.js 15, Supabase & Google AI Studio (Gemini 2.5 Flash)</div>
          </div>
        </footer>
      </body>
    </html>
  );
}
