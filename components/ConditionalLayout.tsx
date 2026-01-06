'use client';

import { usePathname } from 'next/navigation';
import LeftSidebar from '@/components/LeftSidebar';
import Header from '@/components/Header';

export default function ConditionalLayout({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    const isAboutPage = pathname === '/about';

    if (isAboutPage) {
        // About page: no sidebar, no header, just content
        return (
            <div className="flex-1 overflow-y-auto h-full">
                {children}
            </div>
        );
    }

    // Other pages: show sidebar and header
    return (
        <div className="flex-1 flex overflow-hidden h-full">
            {/* Sidebar */}
            <LeftSidebar />

            {/* Main Content */}
            <div className="flex-1 flex flex-col overflow-hidden h-full">
                {/* Top Bar */}
                <Header />

                {/* Page Content - Only this scrolls */}
                <main className="flex-1 overflow-y-auto h-full">
                    {children}
                </main>
            </div>
        </div>
    );
}

