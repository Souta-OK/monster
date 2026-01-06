'use client';

import { usePathname } from 'next/navigation';

export default function TopNavBar() {
    const pathname = usePathname();

    const isActive = (path: string) => {
        return pathname === path;
    };

    return (
        <nav className="bg-white border-b border-slate-200 shadow-sm sticky top-0 z-50">
            <div className="px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between">
                    {/* Logo */}
                    <div className="flex items-center gap-3">
                        <h1 className="text-xl font-bold text-slate-900">
                            D&U-AUTO
                        </h1>
                        <p className="text-xs text-slate-500 hidden sm:block">Store Management</p>
                    </div>
                    
                    {/* Navigation Links */}
                    <div className="flex items-center gap-1">
                        <a 
                            href="/"
                            className={`px-4 py-3 text-sm font-semibold transition-all duration-200 border-b-2 ${
                                isActive('/') 
                                    ? 'text-slate-900 border-slate-900' 
                                    : 'text-slate-600 border-transparent hover:text-slate-900 hover:border-slate-300'
                            }`}
                        >
                            Home
                        </a>
                        <a 
                            href="/about"
                            className={`px-4 py-3 text-sm font-semibold transition-all duration-200 border-b-2 ${
                                isActive('/about') 
                                    ? 'text-slate-900 border-slate-900' 
                                    : 'text-slate-600 border-transparent hover:text-slate-900 hover:border-slate-300'
                            }`}
                        >
                            About
                        </a>
                    </div>
                </div>
            </div>
        </nav>
    );
}

