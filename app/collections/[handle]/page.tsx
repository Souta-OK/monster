"use client";

import { useEffect, useState, use, useRef } from "react";
import { useAppContext } from "@/app/provider/context";


const urlRegex = /^(https?|ftp):\/\/[^\s/$.?#].[^\s]*$/i;
export default function CollectionsPageByHandle({ params }: { params: Promise<{ handle: string }> }) {
  const { handle } = use(params);

    const { storeUrl, productViewMode, toggleProductViewMode, toggleProductSelection, isProductSelected } = useAppContext();
    const [collectionsByHandle, setCollectionsByHandle] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage, setItemsPerPage] = useState(10);
    const [hasNextPage, setHasNextPage] = useState(false);
    const [hasPrevPage, setHasPrevPage] = useState(false);
    const [pageInputValue, setPageInputValue] = useState<string>('1');

    async function getAllProducts(page: number = 1, limit: number = 10) {
        if (urlRegex.test(storeUrl)) {
            try {
                setLoading(true);
                const url = `${storeUrl}/collections/${handle}/products.json?page=${page}&limit=${limit}`;
                const res = await fetch(url);
                const data = await res.json();

                console.log("Fetched data:", data);

                // Extract pagination info from Link header if available
                const linkHeader = res.headers.get('Link');
                let hasNext = false;
                let hasPrev = false;
                
                if (linkHeader) {
                    hasNext = linkHeader.includes('rel="next"');
                    hasPrev = linkHeader.includes('rel="previous"');
                }

                let productsData: any[] = [];

                // Case 1: API returns an array
                if (Array.isArray(data)) {
                    productsData = data;
                }
                // Case 2: API returns { products: [...] }
                else if (data && Array.isArray(data.products)) {
                    productsData = data.products;
                }
                // Unexpected shape
                else {
                    console.warn("Unexpected products format:", data);
                    productsData = [];
                }

                setCollectionsByHandle(productsData);
                
                // Update pagination state based on Link header
                setHasNextPage(hasNext);
                setHasPrevPage(hasPrev);
                
                // If no Link header, infer from data length
                if (!linkHeader) {
                    setHasNextPage(productsData.length === limit);
                    setHasPrevPage(page > 1);
                }
            } catch (err) {
                console.error("Error fetching products:", err);
                setCollectionsByHandle([]);
            } finally {
                setLoading(false);
            }
        } else {
            alert("input Eror")
        }
    }
    
    // Reset to page 1 when store URL actually changes (not on initial mount)
    const prevStoreUrlRef = useRef<string>(storeUrl);
    useEffect(() => {
        if (storeUrl !== "" && prevStoreUrlRef.current !== storeUrl && prevStoreUrlRef.current !== "") {
            setCurrentPage(1);
        }
        prevStoreUrlRef.current = storeUrl;
    }, [storeUrl]);

    useEffect(() => {
        if(storeUrl !== "") {
            getAllProducts(currentPage, itemsPerPage);
        } else {
            setLoading(false);
        }
    }, [storeUrl, handle, currentPage, itemsPerPage]);

    // Update page input when currentPage changes
    useEffect(() => {
        setPageInputValue(currentPage.toString());
    }, [currentPage]);

    const handlePageChange = (newPage: number) => {
        if (newPage >= 1) {
            setCurrentPage(newPage);
            setPageInputValue(newPage.toString());
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    };

    const handlePageInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setPageInputValue(e.target.value);
    };

    const handlePageInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') {
            const pageNum = parseInt(pageInputValue);
            // Estimate total pages based on current page and hasNextPage
            // If we're on page 1 and there's a next page, we know there are at least 2 pages
            // This is an approximation - ideally we'd fetch the total count
            const estimatedTotalPages = hasNextPage ? currentPage + 10 : currentPage; // Conservative estimate
            if (!isNaN(pageNum) && pageNum >= 1 && pageNum <= estimatedTotalPages) {
                handlePageChange(pageNum);
            } else {
                setPageInputValue(currentPage.toString());
            }
        }
    };

    const handlePageInputBlur = () => {
        setPageInputValue(currentPage.toString());
    };

    // Estimate total pages (conservative estimate)
    const estimatedTotalPages = hasNextPage ? currentPage + 10 : currentPage;

    const handleItemsPerPageChange = (newLimit: number) => {
        setItemsPerPage(newLimit);
        setCurrentPage(1); // Reset to first page when changing items per page
    };

    const handleSelectAll = () => {
        // Check if all current page products are selected
        const allSelected = collectionsByHandle.every((product: any) => {
            const productId = product.id?.toString() || product.handle || `${product.title}-${product.variants?.[0]?.id || ''}`;
            return isProductSelected(productId);
        });

        if (allSelected) {
            // Deselect all products on current page
            collectionsByHandle.forEach((product: any) => {
                const productId = product.id?.toString() || product.handle || `${product.title}-${product.variants?.[0]?.id || ''}`;
                if (isProductSelected(productId)) {
                    toggleProductSelection(product);
                }
            });
        } else {
            // Select all products on current page
            collectionsByHandle.forEach((product: any) => {
                const productId = product.id?.toString() || product.handle || `${product.title}-${product.variants?.[0]?.id || ''}`;
                if (!isProductSelected(productId)) {
                    toggleProductSelection(product);
                }
            });
        }
    };

    // Check if all products on current page are selected
    const allPageProductsSelected = collectionsByHandle.length > 0 && collectionsByHandle.every((product: any) => {
        const productId = product.id?.toString() || product.handle || `${product.title}-${product.variants?.[0]?.id || ''}`;
        return isProductSelected(productId);
    });

    const showCollection = (collectionHandle: string) => {
        const url = './collections/' + collectionHandle;
        location.href = url;
    }

    return (
        <div className="bg-slate-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-24">
                {/* Pagination Controls - Top (Sticky) */}
                <div className="sticky top-0 z-[100] mb-8 bg-white border-b border-slate-200 shadow-sm">
                    <div className="px-4 sm:px-6 py-2">
                        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
                            {/* Left: Items per page and Products count */}
                            <div className="flex items-center gap-4">
                                <div className="flex items-center gap-3">
                                    <label htmlFor="itemsPerPage" className="text-sm font-semibold text-slate-700 whitespace-nowrap">
                                        Show:
                                    </label>
                                    <select
                                        id="itemsPerPage"
                                        value={itemsPerPage}
                                        onChange={(e) => handleItemsPerPageChange(Number(e.target.value))}
                                        className="px-3 py-1.5 text-sm font-medium text-slate-900 bg-white border-2 border-slate-200 rounded-lg shadow-sm hover:border-slate-300 focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-slate-500 transition-all cursor-pointer"
                                    >
                                        <option value={5}>5 per page</option>
                                        <option value={10}>10 per page</option>
                                        <option value={20}>20 per page</option>
                                        <option value={50}>50 per page</option>
                                    </select>
                                </div>
                                {!loading && (
                                    <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-100 border-2 border-slate-200 rounded-lg">
                                        <span className="text-sm font-medium text-slate-600">Products:</span>
                                        <span className="text-sm font-bold text-slate-900">{collectionsByHandle.length}</span>
                                    </div>
                                )}
                            </div>
                            
                            {/* Right: View Toggle Button and Select All */}
                            <div className="flex items-center gap-2">
                                {!loading && collectionsByHandle.length > 0 && (
                                    <button
                                        onClick={handleSelectAll}
                                        className={`px-3 py-1.5 text-xs font-semibold rounded-lg shadow-sm transition-all duration-200 ${
                                            allPageProductsSelected
                                                ? 'bg-slate-900 text-white hover:bg-slate-800'
                                                : 'bg-white text-slate-700 border-2 border-slate-300 hover:bg-slate-50 hover:border-slate-400'
                                        }`}
                                    >
                                        {allPageProductsSelected ? 'Deselect All' : 'Select All'}
                                    </button>
                                )}
                                
                                <div className="flex items-center gap-0.5 bg-slate-100 border-2 border-slate-200 rounded-lg p-0.5">
                                    <button
                                        onClick={() => toggleProductViewMode()}
                                        className={`px-2 py-1 rounded-md text-xs font-semibold transition-all duration-200 ${
                                            productViewMode === 'card'
                                                ? 'bg-white text-slate-900 shadow-sm'
                                                : 'text-slate-600 hover:text-slate-900'
                                        }`}
                                        title="Card View"
                                    >
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                                        </svg>
                                    </button>
                                    <button
                                        onClick={() => toggleProductViewMode()}
                                        className={`px-2 py-1 rounded-md text-xs font-semibold transition-all duration-200 ${
                                            productViewMode === 'list'
                                                ? 'bg-white text-slate-900 shadow-sm'
                                                : 'text-slate-600 hover:text-slate-900'
                                        }`}
                                        title="List View"
                                    >
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                                        </svg>
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Loading State */}
                {loading && storeUrl !== ""  && (
                    <div className="flex flex-col items-center justify-center py-24">
                        <div className="relative">
                            <div className="w-16 h-16 border-4 border-slate-200 border-t-slate-600 rounded-full animate-spin"></div>
                        </div>
                        <p className="mt-6 text-lg font-semibold text-slate-600">Loading products...</p>
                    </div>
                )}
                {storeUrl === "" && !loading && (
                    <div className="flex flex-col items-center justify-center py-24">
                        <div className="text-slate-300 text-7xl mb-6">🏪</div>
                        <p className="text-2xl font-bold text-slate-700 mb-2">No Store URL</p>
                        <p className="text-slate-500">Please input a store URL to view products.</p>
                    </div>
                )}
                {/* Products - Card View */}
                {!loading && productViewMode === 'card' && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
                        {collectionsByHandle.map((product: any, index: number) => {
                            const productId = product.id?.toString() || product.handle || `${product.title}-${product.variants?.[0]?.id || ''}`;
                            const selected = isProductSelected(productId);
                            
                            return (
                            <article
                                key={index}
                                className="group bg-white rounded-lg shadow-md border border-slate-200 overflow-hidden hover:shadow-lg hover:-translate-y-0.5 transform transition-all duration-300 cursor-pointer relative"
                            >
                                {/* Checkbox */}
                                <div 
                                    className="absolute top-2 left-2 z-20"
                                >
                                    <label className="relative inline-flex items-center cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={selected}
                                            onChange={(e) => {
                                                e.stopPropagation();
                                                toggleProductSelection(product);
                                            }}
                                            onClick={(e) => {
                                                e.stopPropagation();
                                            }}
                                            className="sr-only peer"
                                        />
                                        <div className="w-5 h-5 bg-white border-2 border-slate-400 rounded-md shadow-sm peer-checked:bg-slate-900 peer-checked:border-slate-900 peer-focus:ring-2 peer-focus:ring-slate-500 peer-focus:ring-offset-2 transition-all duration-200 flex items-center justify-center">
                                            {selected && (
                                                <svg className="w-3.5 h-3.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                                                </svg>
                                            )}
                                        </div>
                                    </label>
                                </div>
                                
                                <div className="relative h-28 bg-slate-100 overflow-hidden">
                                    {product.images && product.images[0] && (
                                        <img 
                                            src={product.images[0].src} 
                                            alt={product.title || 'Product image'} 
                                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                        />
                                    )}
                                    <div className="absolute inset-0 bg-gradient-to-t from-black/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                                </div>
                                <div className="p-2">
                                    <h2 className="text-xs font-semibold text-slate-900 mb-1.5 line-clamp-2 group-hover:text-slate-700 transition-colors min-h-[2rem]">
                                        {product.title}
                                    </h2>
                                    <div className="flex items-center justify-between pt-1.5 border-t border-slate-100">
                                        <span className="text-sm font-bold text-slate-900">
                                            ${product.variants && product.variants[0] ? product.variants[0].price : '0.00'}
                                        </span>
                                    </div>
                                </div>
                            </article>
                            );
                        })}
                    </div>
                )}

                {/* Products - List View */}
                {!loading && productViewMode === 'list' && (
                    <div>
                        {collectionsByHandle.map((product: any, index: number) => {
                            const productId = product.id?.toString() || product.handle || `${product.title}-${product.variants?.[0]?.id || ''}`;
                            const selected = isProductSelected(productId);
                            
                            return (
                <article
                    key={index}
                                className="group bg-white border border-slate-200 overflow-hidden transition-all duration-300 cursor-pointer relative"
                            >
                                {/* Checkbox */}
                                <div 
                                    className="absolute top-3 left-3 z-20"
                                >
                                    <label className="relative inline-flex items-center cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={selected}
                                            onChange={(e) => {
                                                e.stopPropagation();
                                                toggleProductSelection(product);
                                            }}
                                            onClick={(e) => {
                                                e.stopPropagation();
                                            }}
                                            className="sr-only peer"
                                        />
                                        <div className="w-5 h-5 bg-white border-2 border-slate-400 rounded-md shadow-sm peer-checked:bg-slate-900 peer-checked:border-slate-900 peer-focus:ring-2 peer-focus:ring-slate-500 peer-focus:ring-offset-2 transition-all duration-200 flex items-center justify-center">
                                            {selected && (
                                                <svg className="w-3.5 h-3.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                                                </svg>
                                            )}
                                        </div>
                                    </label>
                                </div>
                                
                                <div className="flex flex-col sm:flex-row">
                                    <div className="relative w-full sm:w-24 h-24 sm:h-auto bg-slate-100 overflow-hidden flex-shrink-0">
                                        {product.images && product.images[0] && (
                                            <img 
                                                src={product.images[0].src} 
                                                alt={product.title || 'Product image'} 
                                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                            />
                                        )}
                                    </div>
                                    <div className="flex-1 p-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                                        <div className="flex-1">
                                            <h2 className="text-sm font-semibold text-slate-900 mb-0.5 group-hover:text-slate-700 transition-colors">
                                                {product.title}
                                            </h2>
                                            {product.variants && product.variants[0] && (
                                                <p className="text-[10px] text-slate-500">SKU: {product.variants[0].sku || 'N/A'}</p>
                                            )}
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <span className="text-base font-bold text-slate-900">
                                                ${product.variants && product.variants[0] ? product.variants[0].price : '0.00'}
                                            </span>
                    </div>
                        </div>
                    </div>
                </article>
                            );
                        })}
                    </div>
                )}

                {/* Empty State */}
                {!loading && collectionsByHandle.length === 0 && (
                    <div className="text-center py-24">
                        <div className="text-slate-300 text-7xl mb-6">📦</div>
                        <p className="text-2xl font-bold text-slate-700 mb-2">No products found</p>
                        <p className="text-slate-500">This collection is empty or products are not available.</p>
                    </div>
                )}

                {/* Bottom Pagination - Fixed at bottom */}
                <div className="fixed bottom-0 left-0 md:left-64 right-0 z-[100] bg-white border-t border-slate-200 shadow-sm">
                    <div className="px-4 sm:px-6 py-2">
                        <div className="flex items-center justify-center gap-2">
                            <button
                                onClick={() => handlePageChange(1)}
                                disabled={currentPage === 1 || loading}
                                className="p-1.5 text-slate-700 bg-white border-2 border-slate-300 rounded-lg shadow-sm hover:bg-slate-50 hover:border-slate-400 hover:text-slate-900 disabled:bg-slate-100 disabled:text-slate-400 disabled:border-slate-200 disabled:cursor-not-allowed transition-all duration-200"
                                title="First Page"
                            >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 19l-7-7 7-7m8 14l-7-7 7-7" />
                                </svg>
                            </button>
                            <button
                                onClick={() => handlePageChange(currentPage - 1)}
                                disabled={!hasPrevPage || loading}
                                className="p-1.5 text-slate-700 bg-white border-2 border-slate-300 rounded-lg shadow-sm hover:bg-slate-50 hover:border-slate-400 hover:text-slate-900 disabled:bg-slate-100 disabled:text-slate-400 disabled:border-slate-200 disabled:cursor-not-allowed transition-all duration-200"
                                title="Previous Page"
                            >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                                </svg>
                            </button>
                            
                            <div className="flex items-center gap-1.5 px-2 py-1 bg-slate-100 border-2 border-slate-300 rounded-lg">
                                <span className="text-xs font-medium text-slate-600">Page</span>
                                <input
                                    type="text"
                                    value={pageInputValue}
                                    onChange={handlePageInputChange}
                                    onKeyDown={handlePageInputKeyDown}
                                    onBlur={handlePageInputBlur}
                                    className="w-10 px-1.5 py-0.5 text-xs font-bold text-slate-900 bg-white border border-slate-300 rounded text-center focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-slate-500"
                                />
                                {hasNextPage ? (
                                    <span className="text-xs font-medium text-slate-600">+</span>
                                ) : (
                                    <span className="text-xs font-medium text-slate-600">of {estimatedTotalPages}</span>
                                )}
                            </div>
                            
                            <button
                                onClick={() => handlePageChange(currentPage + 1)}
                                disabled={!hasNextPage || loading}
                                className="p-1.5 text-slate-700 bg-white border-2 border-slate-300 rounded-lg shadow-sm hover:bg-slate-50 hover:border-slate-400 hover:text-slate-900 disabled:bg-slate-100 disabled:text-slate-400 disabled:border-slate-200 disabled:cursor-not-allowed transition-all duration-200"
                                title="Next Page"
                            >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                </svg>
                            </button>
                            {!hasNextPage && (
                                <button
                                    onClick={() => handlePageChange(estimatedTotalPages)}
                                    disabled={currentPage === estimatedTotalPages || loading}
                                    className="p-1.5 text-slate-700 bg-white border-2 border-slate-300 rounded-lg shadow-sm hover:bg-slate-50 hover:border-slate-400 hover:text-slate-900 disabled:bg-slate-100 disabled:text-slate-400 disabled:border-slate-200 disabled:cursor-not-allowed transition-all duration-200"
                                    title="Last Page"
                                >
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 5l7 7-7 7M5 5l7 7-7 7" />
                                    </svg>
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
