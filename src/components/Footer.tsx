'use client';

import React from 'react';
import { usePathname } from 'next/navigation';

export default function Footer() {
  const pathname = usePathname();

  // Hide footer on root default page and login page
  if (pathname === '/' || pathname === '/login') {
    return null;
  }

  return (
    <footer className="border-t border-white/5 py-6 text-center text-xs text-slate-500">
      <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex items-center space-x-2">
          <span className="font-semibold text-slate-400">LearnYouX</span>
          <span>•</span>
          <span>Adaptive Multimodal Learning Platform</span>
        </div>
        <div className="text-slate-600">
          © {new Date().getFullYear()} LearnYouX. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
