'use client';

import { usePathname } from 'next/navigation';

export default function LeftSidebar() {
    const pathname = usePathname();

    const isActive = (path: string) => {
        if (path === '/') {
            return pathname === '/';
        }
        return pathname?.startsWith(path);
    };

    return (
        <aside className="hidden md:flex w-64 flex-col bg-white border-r border-slate-200 shadow-sm h-full">
            <nav className="flex-1 p-4 space-y-2">
                <a 
                    className={`block px-4 py-3 rounded-lg text-sm font-semibold transition-all duration-200 ${
                        isActive('/dusetting') 
                            ? 'bg-slate-900 text-white shadow-sm' 
                            : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                    }`} 
                    href="/dusetting"
                >
                    D&U
                </a>
                <a 
                    className={`block px-4 py-3 rounded-lg text-sm font-semibold transition-all duration-200 ${
                        isActive('/collections') 
                            ? 'bg-slate-900 text-white shadow-sm' 
                            : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                    }`} 
                    href="/collections"
                >
                    Collections
                </a>
                <a 
                    className={`block px-4 py-3 rounded-lg text-sm font-semibold transition-all duration-200 ${
                        isActive('/products') 
                            ? 'bg-slate-900 text-white shadow-sm' 
                            : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                    }`} 
                    href="/products"
                >
                    Products
                </a>
            </nav>
        </aside>
    );
}