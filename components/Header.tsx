'use client'
import { useEffect, useState, ChangeEvent, KeyboardEvent } from "react";
import { useAppContext } from "@/app/provider/context";
import { usePathname, useRouter } from "next/navigation";

export default function Header() {
    const { storeUrl, setStoreUrl } = useAppContext();
    const [value, setValue] = useState<string>("")
    const pathname = usePathname();
    const router = useRouter();

    useEffect(()=>{
        setValue(storeUrl);
    }, [storeUrl])

    // Get page title based on pathname
    const getPageTitle = () => {
        if (pathname === '/products' || pathname?.startsWith('/products')) {
            return 'Products';
        } else if (pathname === '/collections' || pathname?.startsWith('/collections')) {
            return 'Collections';
        } else if (pathname === '/dusetting') {
            return 'D&U Settings';
        } else if (pathname === '/about') {
            return 'About';
        } else if (pathname === '/') {
            return 'Home';
        }
        return 'Page';
    };
    
    const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
        setValue(e.target.value);
    };

    const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
        if (e.key === "Enter") {
            changeStoreUrl();
        }
    };

    const changeStoreUrl = () => {
        localStorage.setItem("storeUrl", value)
        setStoreUrl(value);
        
        // Redirect to products page if not already on collections or products page
        if (pathname && !pathname.startsWith('/collections') && !pathname.startsWith('/products')) {
            router.push('/products');
        }
    }

    return (
        <header className="bg-white border-b border-slate-200 shadow-sm sticky top-0 z-40">
            <div className="px-4 sm:px-6 lg:px-8 py-4">
                <div className="flex items-center justify-between gap-4">
                    {/* Page Title */}
                    <div className="flex-shrink-0">
                        <h2 className="text-lg font-bold text-slate-900 whitespace-nowrap">
                            {getPageTitle()}
                        </h2>
                    </div>

                    {/* Right Section: Input and Button */}
                    <div className="flex items-center gap-3">
                        <input
                            type="url"
                            placeholder="Enter your Shopify store URL..."
                            className="w-80 px-4 py-3 text-sm font-medium text-slate-900 bg-white border-2 border-slate-200 rounded-lg shadow-sm hover:border-slate-300 focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-slate-500 transition-all placeholder:text-slate-400"
                            value={value}
                            onKeyDown={handleKeyDown}
                            onChange={handleChange}
                        />

                        <button 
                            className="px-6 py-3 text-sm font-semibold text-white bg-slate-900 rounded-lg shadow-sm hover:bg-slate-800 active:bg-slate-900 transition-all duration-200 whitespace-nowrap" 
                            onClick={changeStoreUrl}
                        >
                            Connect Store
                        </button>
                    </div>
                </div>
            </div>
        </header>
    );
}
