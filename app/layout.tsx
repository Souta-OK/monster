import './globals.css';
import TopNavBar from '@/components/TopNavBar';
import ConditionalLayout from '@/components/ConditionalLayout';
import { AppProvider } from "@/app/provider/context";
export const metadata = {
  title: "Shopify Sync App",
};


export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <AppProvider>
      <html lang="en" className="h-full overflow-hidden">
        <body className="h-full bg-slate-50 text-slate-900 antialiased overflow-hidden">
          <div className="h-full w-full bg-slate-50 font-sans flex flex-col overflow-hidden">
            {/* Navigation Bar - Top (Full Width) */}
            <TopNavBar />
            
            {/* Conditional Layout - Shows sidebar/header for all pages except About */}
            <ConditionalLayout>
              {children}
            </ConditionalLayout>
          </div>
        </body>
      </html>
    </AppProvider>
  );
}