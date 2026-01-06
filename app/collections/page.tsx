'use client';

import { useEffect, useState, useRef, useMemo } from "react";
import { useAppContext } from "@/app/provider/context";


const urlRegex = /^(https?|ftp):\/\/[^\s/$.?#].[^\s]*$/i;
export default function CollectionsPage() {
    const { storeUrl, collectionViewMode, toggleCollectionViewMode, toggleCollectionSelection, isCollectionSelected } = useAppContext();
    const [collections, setCollections] = useState<any[]>([]);
    const [allCollections, setAllCollections] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage, setItemsPerPage] = useState(10);
    const [hasNextPage, setHasNextPage] = useState(false);
    const [hasPrevPage, setHasPrevPage] = useState(false);
    const [totalCollectionsCount, setTotalCollectionsCount] = useState<number | null>(null);
    const [pageInputValue, setPageInputValue] = useState<string>('1');
    const [searchQuery, setSearchQuery] = useState<string>('');
    const [isSearching, setIsSearching] = useState(false);
    
    // Modal state
    const [showProductsModal, setShowProductsModal] = useState(false);
    const [selectedCollection, setSelectedCollection] = useState<any>(null);
    const [modalProducts, setModalProducts] = useState<any[]>([]);
    const [loadingProducts, setLoadingProducts] = useState(false);
    
    // Modal pagination state
    const [modalCurrentPage, setModalCurrentPage] = useState(1);
    const [modalItemsPerPage, setModalItemsPerPage] = useState(12);
    const [modalPageInputValue, setModalPageInputValue] = useState<string>('1');

    // Use allCollections length as total count (allCollections is already fetched for search)
    // Only update when not currently searching/fetching to avoid setting to 0
    useEffect(() => {
        if (!isSearching && allCollections.length > 0) {
            setTotalCollectionsCount(allCollections.length);
        } else if (!isSearching && allCollections.length === 0 && storeUrl === "") {
            // Reset to null when store URL is cleared
            setTotalCollectionsCount(null);
        }
    }, [allCollections.length, isSearching, storeUrl]);

    async function getAllProducts(page: number = 1, limit: number = 10) {
        if (urlRegex.test(storeUrl)) {
            try {
                setLoading(true);
                const url = `${storeUrl}/collections.json?page=${page}&limit=${limit}`;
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

                let collectionsData: any[] = [];

                // Case 1: API returns an array
                if (Array.isArray(data)) {
                    collectionsData = data;
                }
                // Case 2: API returns { collections: [...] }
                else if (data && Array.isArray(data.collections)) {
                    collectionsData = data.collections;
                }
                // Unexpected shape
                else {
                    console.warn("Unexpected collections format:", data);
                    collectionsData = [];
                }

                setCollections(collectionsData);
                
                // Update pagination state based on Link header
                setHasNextPage(hasNext);
                setHasPrevPage(hasPrev);
                
                // If no Link header, infer from data length
                if (!linkHeader) {
                    setHasNextPage(collectionsData.length === limit);
                    setHasPrevPage(page > 1);
                }
            } catch (err) {
                console.error("Error fetching collections:", err);
                setCollections([]);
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


    // Fetch all collections for search
    async function fetchAllCollections() {
        if (urlRegex.test(storeUrl)) {
            try {
                setIsSearching(true);
                let allCollectionsData: any[] = [];
                let page = 1;
                let hasMore = true;

                while (hasMore) {
                    const url = `${storeUrl}/collections.json?page=${page}&limit=250`;
                    const res = await fetch(url);
                    const data = await res.json();

                    let collectionsData: any[] = [];
                    if (Array.isArray(data)) {
                        collectionsData = data;
                    } else if (data && Array.isArray(data.collections)) {
                        collectionsData = data.collections;
                    }

                    allCollectionsData = [...allCollectionsData, ...collectionsData];

                    const linkHeader = res.headers.get('Link');
                    hasMore = linkHeader?.includes('rel="next"') || collectionsData.length === 250;
                    page++;
                }

                setAllCollections(allCollectionsData);
                // Set total count after fetching all collections
                setTotalCollectionsCount(allCollectionsData.length);
            } catch (err) {
                console.error("Error fetching all collections:", err);
                setAllCollections([]);
                setTotalCollectionsCount(0);
            } finally {
                setIsSearching(false);
            }
        }
    }

    useEffect(() => {
        if (storeUrl !== "") {
            getAllProducts(currentPage, itemsPerPage);
            // Fetch all collections when store URL changes for search functionality
            fetchAllCollections();
        } else {
            setLoading(false);
            setAllCollections([]);
        }
    }, [storeUrl]);

    useEffect(() => {
        if (storeUrl !== "" && !searchQuery) {
            getAllProducts(currentPage, itemsPerPage);
        }
    }, [currentPage, itemsPerPage, searchQuery]);

    // Filter collections based on search query
    const filteredCollections = useMemo(() => {
        if (!searchQuery.trim()) {
            return collections;
        }
        const query = searchQuery.toLowerCase();
        return allCollections.filter((collection: any) => {
            const title = (collection.title || '').toLowerCase();
            return title.includes(query);
        });
    }, [searchQuery, allCollections, collections]);

    // Paginate filtered collections
    const paginatedFilteredCollections = useMemo(() => {
        if (!searchQuery.trim()) {
            return filteredCollections;
        }
        const startIndex = (currentPage - 1) * itemsPerPage;
        const endIndex = startIndex + itemsPerPage;
        return filteredCollections.slice(startIndex, endIndex);
    }, [filteredCollections, currentPage, itemsPerPage, searchQuery]);

    // Update pagination when search results change
    useEffect(() => {
        if (searchQuery.trim()) {
            const totalPages = Math.ceil(filteredCollections.length / itemsPerPage);
            setHasNextPage(currentPage < totalPages);
            setHasPrevPage(currentPage > 1);
            if (currentPage > totalPages && totalPages > 0) {
                setCurrentPage(1);
            }
        }
    }, [filteredCollections.length, itemsPerPage, searchQuery, currentPage]);

    // Update pagination when NOT searching (based on totalCollectionsCount from allCollections)
    useEffect(() => {
        if (!searchQuery.trim() && totalCollectionsCount !== null) {
            const totalPages = totalCollectionsCount > 0 ? Math.ceil(totalCollectionsCount / itemsPerPage) : 1;
            setHasNextPage(currentPage < totalPages);
            setHasPrevPage(currentPage > 1);
            if (currentPage > totalPages && totalPages > 0) {
                setCurrentPage(1);
            }
        }
    }, [totalCollectionsCount, itemsPerPage, searchQuery, currentPage]);

    // Update page input when currentPage changes
    useEffect(() => {
        setPageInputValue(currentPage.toString());
    }, [currentPage]);

    const showCollection = async (collection: any) => {
        setSelectedCollection(collection);
        setShowProductsModal(true);
        setLoadingProducts(true);
        setModalProducts([]);
        setModalCurrentPage(1);
        setModalPageInputValue('1');
        
        // Fetch products from the collection
        if (urlRegex.test(storeUrl) && collection.handle) {
            try {
                const url = `${storeUrl}/collections/${collection.handle}/products.json`;
                let allProducts: any[] = [];
                let page = 1;
                let hasMore = true;
                
                while (hasMore) {
                    const response = await fetch(`${url}?page=${page}&limit=250`);
                    if (response.ok) {
                        const data = await response.json();
                        if (data.products && data.products.length > 0) {
                            allProducts.push(...data.products);
                            const linkHeader = response.headers.get('Link');
                            hasMore = linkHeader?.includes('rel="next"') || data.products.length === 250;
                            page++;
                        } else {
                            hasMore = false;
                        }
                    } else {
                        hasMore = false;
                    }
                }
                
                setModalProducts(allProducts);
            } catch (error) {
                console.error('Error fetching products:', error);
                setModalProducts([]);
            } finally {
                setLoadingProducts(false);
            }
        } else {
            setLoadingProducts(false);
        }
    }

    // Modal pagination calculations
    const modalTotalPages = Math.ceil(modalProducts.length / modalItemsPerPage);
    const modalStartIndex = (modalCurrentPage - 1) * modalItemsPerPage;
    const modalEndIndex = modalStartIndex + modalItemsPerPage;
    const paginatedModalProducts = useMemo(() => {
        return modalProducts.slice(modalStartIndex, modalEndIndex);
    }, [modalProducts, modalStartIndex, modalEndIndex]);

    const modalHasNextPage = modalCurrentPage < modalTotalPages;
    const modalHasPrevPage = modalCurrentPage > 1;

    // Modal pagination handlers
    const handleModalPageChange = (newPage: number) => {
        if (newPage >= 1 && newPage <= modalTotalPages) {
            setModalCurrentPage(newPage);
            setModalPageInputValue(newPage.toString());
        }
    };

    const handleModalPageInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setModalPageInputValue(e.target.value);
    };

    const handleModalPageInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') {
            const pageNum = parseInt(modalPageInputValue);
            if (!isNaN(pageNum) && pageNum >= 1 && pageNum <= modalTotalPages) {
                handleModalPageChange(pageNum);
            } else {
                setModalPageInputValue(modalCurrentPage.toString());
            }
        }
    };

    const handleModalPageInputBlur = () => {
        setModalPageInputValue(modalCurrentPage.toString());
    };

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
            const totalPages = totalCollectionsCount ? Math.ceil(totalCollectionsCount / itemsPerPage) : 1;
            if (!isNaN(pageNum) && pageNum >= 1 && pageNum <= totalPages) {
                handlePageChange(pageNum);
            } else {
                setPageInputValue(currentPage.toString());
            }
        }
    };

    const handlePageInputBlur = () => {
        setPageInputValue(currentPage.toString());
    };

    // Calculate total pages
    const totalPages = searchQuery 
        ? Math.ceil(filteredCollections.length / itemsPerPage) 
        : (totalCollectionsCount ? Math.ceil(totalCollectionsCount / itemsPerPage) : 1);

    const handleItemsPerPageChange = (newLimit: number) => {
        setItemsPerPage(newLimit);
        setCurrentPage(1); // Reset to first page when changing items per page
    };

    return (
        <div className="bg-slate-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-24">
                {/* Pagination Controls - Top (Sticky) */}
                <div className="sticky top-0 z-[100] mb-8 bg-white border-b border-slate-200 shadow-sm">
                    <div className="px-4 sm:px-6 py-2">
                        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
                            {/* Left: Items per page and Collections count */}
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
                                {!searchQuery && (
                                    <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-100 border-2 border-slate-200 rounded-lg">
                                        <span className="text-sm font-medium text-slate-600">Total Collections:</span>
                                        <span className="text-sm font-bold text-slate-900">{loading ? 0 : (totalCollectionsCount !== null ? totalCollectionsCount : 0)}</span>
                                    </div>
                                )}
                                {searchQuery && (
                                    <div className="flex items-center gap-2 px-3 py-1.5 bg-blue-100 border-2 border-blue-200 rounded-lg">
                                        <span className="text-sm font-medium text-blue-600">Search Results:</span>
                                        <span className="text-sm font-bold text-blue-900">{filteredCollections.length}</span>
                                    </div>
                                )}
                            </div>
                            
                            {/* Right: Search Bar, Select All, and View Toggle Button */}
                            <div className="flex items-center gap-2">
                                {/* Search Bar */}
                                <div className="relative w-64">
                                    <input
                                        type="text"
                                        value={searchQuery}
                                        onChange={(e) => {
                                            setSearchQuery(e.target.value);
                                            setCurrentPage(1);
                                        }}
                                        placeholder="Search collections by name..."
                                        className="w-full px-4 py-2 pl-10 text-sm border-2 border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-slate-500"
                                    />
                                    <svg className="absolute left-3 top-2.5 w-5 h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                    </svg>
                                    {searchQuery && (
                                        <button
                                            onClick={() => {
                                                setSearchQuery('');
                                                setCurrentPage(1);
                                            }}
                                            className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600"
                                        >
                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                            </svg>
                                        </button>
                                    )}
                                </div>
                                <button
                                    onClick={() => {
                                        const displayCollections = searchQuery ? paginatedFilteredCollections : collections;
                                        const allSelected = displayCollections.length > 0 && displayCollections.every((collection: any) => {
                                            const collectionId = collection.id?.toString() || collection.handle || `${collection.title || ''}`;
                                            return isCollectionSelected(collectionId);
                                        });
                                        displayCollections.forEach((collection: any) => {
                                            const collectionId = collection.id?.toString() || collection.handle || `${collection.title || ''}`;
                                            const isSelected = isCollectionSelected(collectionId);
                                            if (allSelected && isSelected) {
                                                toggleCollectionSelection(collection);
                                            } else if (!allSelected && !isSelected) {
                                                toggleCollectionSelection(collection);
                                            }
                                        });
                                    }}
                                    disabled={loading || (searchQuery ? filteredCollections.length === 0 : collections.length === 0)}
                                    className={`px-3 py-1.5 text-xs font-semibold rounded-lg shadow-sm transition-all duration-200 ${
                                        loading || (searchQuery ? filteredCollections.length === 0 : collections.length === 0)
                                            ? 'bg-slate-100 text-slate-400 border-2 border-slate-200 cursor-not-allowed'
                                            : (() => {
                                                const displayCollections = searchQuery ? paginatedFilteredCollections : collections;
                                                return displayCollections.length > 0 && displayCollections.every((collection: any) => {
                                                    const collectionId = collection.id?.toString() || collection.handle || `${collection.title || ''}`;
                                                    return isCollectionSelected(collectionId);
                                                });
                                            })()
                                                ? 'bg-slate-900 text-white hover:bg-slate-800'
                                                : 'bg-white text-slate-700 border-2 border-slate-300 hover:bg-slate-50 hover:border-slate-400'
                                    }`}
                                >
                                    {(() => {
                                        const displayCollections = searchQuery ? paginatedFilteredCollections : collections;
                                        return displayCollections.length > 0 && displayCollections.every((collection: any) => {
                                            const collectionId = collection.id?.toString() || collection.handle || `${collection.title || ''}`;
                                            return isCollectionSelected(collectionId);
                                        });
                                    })() ? 'Deselect All' : 'Select All'}
                                </button>
                                
                                <div className="flex items-center gap-0.5 bg-slate-100 border-2 border-slate-200 rounded-lg p-0.5">
                                <button
                                    onClick={() => toggleCollectionViewMode()}
                                    className={`px-2 py-1 rounded-md text-xs font-semibold transition-all duration-200 ${
                                        collectionViewMode === 'card'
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
                                    onClick={() => toggleCollectionViewMode()}
                                    className={`px-2 py-1 rounded-md text-xs font-semibold transition-all duration-200 ${
                                        collectionViewMode === 'list'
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
                {(loading || (storeUrl !== "" && totalCollectionsCount === null)) && (
                    <div className="flex flex-col items-center justify-center py-24">
                        <div className="relative">
                            <div className="w-16 h-16 border-4 border-slate-200 border-t-slate-600 rounded-full animate-spin"></div>
                        </div>
                        <p className="mt-6 text-lg font-semibold text-slate-600">Loading collections...</p>
                    </div>
                )}
                
                {/* Empty State - No Store URL */}
                {storeUrl === "" && !loading && (
                    <div className="flex flex-col items-center justify-center py-24">
                        <div className="text-slate-300 text-7xl mb-6">🏪</div>
                        <p className="text-2xl font-bold text-slate-700 mb-2">No Store URL</p>
                        <p className="text-slate-500">Please input a store URL to view collections.</p>
                    </div>
                )}

                {/* Collections - Card View */}
                {!loading && storeUrl !== "" && totalCollectionsCount !== null && collectionViewMode === 'card' && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
                        {(searchQuery ? paginatedFilteredCollections : collections).map((collection: any, index: number) => {
                            const collectionId = collection.id?.toString() || collection.handle || `${collection.title || ''}`;
                            const selected = isCollectionSelected(collectionId);
                            
                            return (
                            <article
                                key={index}
                                className="group bg-white rounded-lg shadow-md border border-slate-200 overflow-hidden hover:shadow-lg hover:-translate-y-0.5 transform transition-all duration-300 cursor-pointer relative"
                                onClick={() => showCollection(collection)}
                            >
                                {/* Checkbox */}
                                <div 
                                    className="absolute top-2 left-2 z-20"
                                    onClick={(e) => e.stopPropagation()}
                                >
                                    <label className="relative inline-flex items-center cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={selected}
                                            onChange={(e) => {
                                                e.stopPropagation();
                                                toggleCollectionSelection(collection);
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
                                
                                <div className="relative h-28 bg-gradient-to-br from-slate-100 to-slate-200 overflow-hidden">
                                    {collection.images && (
                                        <img 
                                            src={collection.images} 
                                            alt={collection.title || 'Collection image'} 
                                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                        />
                                    )}
                                    <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                                    <div className="absolute top-4 right-4 bg-white/95 backdrop-blur-sm px-3 py-1.5 rounded-full shadow-lg">
                                        <span className="text-xs font-bold text-slate-700">{collection.products_count || 0} items</span>
                                    </div>
                                </div>
                                <div className="p-2">
                                    <h2 className="text-xs font-semibold text-slate-900 mb-1.5 line-clamp-2 group-hover:text-slate-700 transition-colors min-h-[2rem]">
                                        {collection.title}
                                    </h2>
                                    <div className="flex items-center gap-2 pt-1.5 border-t border-slate-100">
                                        <span className="text-xs font-medium text-slate-500">Products:</span>
                                        <span className="text-xs font-bold text-slate-900">{collection.products_count || 0}</span>
                                    </div>
                                </div>
                            </article>
                            );
                        })}
                    </div>
                )}

                {/* Collections - List View */}
                {!loading && storeUrl !== "" && totalCollectionsCount !== null && collectionViewMode === 'list' && (
                    <div>
                        {(searchQuery ? paginatedFilteredCollections : collections).map((collection: any, index: number) => {
                            const collectionId = collection.id?.toString() || collection.handle || `${collection.title || ''}`;
                            const selected = isCollectionSelected(collectionId);
                            
                            return (
                            <article
                                key={index}
                                className="group bg-white border border-slate-200 overflow-hidden transition-all duration-300 cursor-pointer relative"
                                onClick={() => showCollection(collection)}
                            >
                                {/* Checkbox */}
                                <div 
                                    className="absolute top-3 left-3 z-20"
                                    onClick={(e) => e.stopPropagation()}
                                >
                                    <label className="relative inline-flex items-center cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={selected}
                                            onChange={(e) => {
                                                e.stopPropagation();
                                                toggleCollectionSelection(collection);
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
                                    <div className="relative w-full sm:w-24 h-24 sm:h-auto bg-gradient-to-br from-slate-100 to-slate-200 overflow-hidden flex-shrink-0">
                                        {collection.images && (
                                            <img 
                                                src={collection.images} 
                                                alt={collection.title || 'Collection image'} 
                                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                            />
                                        )}
                                    </div>
                                    <div className="flex-1 p-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                                        <div className="flex-1">
                                            <h2 className="text-sm font-semibold text-slate-900 mb-0.5 group-hover:text-slate-700 transition-colors">
                                                {collection.title}
                                            </h2>
                                            <p className="text-[10px] text-slate-500">Collection</p>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <div className="text-right">
                                                <p className="text-[10px] font-medium text-slate-500">Products</p>
                                                <p className="text-base font-bold text-slate-900">{collection.products_count || 0}</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </article>
                            );
                        })}
                    </div>
                )}

                {/* Empty State */}
                {!loading && storeUrl !== "" && totalCollectionsCount !== null && (searchQuery ? filteredCollections.length === 0 : collections.length === 0) && (
                    <div className="text-center py-24">
                        <div className="text-slate-300 text-7xl mb-6">📚</div>
                        <p className="text-2xl font-bold text-slate-700 mb-2">No collections found</p>
                        <p className="text-slate-500">
                            {searchQuery ? `No collections match "${searchQuery}". Try a different search term.` : 'Try adjusting your filters or check back later.'}
                        </p>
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
                                <span className="text-xs font-medium text-slate-600">of {totalPages}</span>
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
                            <button
                                onClick={() => handlePageChange(totalPages)}
                                disabled={currentPage === totalPages || loading}
                                className="p-1.5 text-slate-700 bg-white border-2 border-slate-300 rounded-lg shadow-sm hover:bg-slate-50 hover:border-slate-400 hover:text-slate-900 disabled:bg-slate-100 disabled:text-slate-400 disabled:border-slate-200 disabled:cursor-not-allowed transition-all duration-200"
                                title="Last Page"
                            >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 5l7 7-7 7M5 5l7 7-7 7" />
                                </svg>
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Products Modal */}
            {showProductsModal && selectedCollection && (
                <div 
                    className="fixed inset-0 bg-black/50 flex items-center justify-center z-[200] p-4"
                    onClick={(e) => {
                        // Close modal when clicking outside (on the backdrop)
                        if (e.target === e.currentTarget) {
                            setShowProductsModal(false);
                            setSelectedCollection(null);
                            setModalProducts([]);
                            setModalCurrentPage(1);
                            setModalPageInputValue('1');
                        }
                    }}
                >
                    <div 
                        className="bg-white rounded-lg shadow-xl max-w-6xl w-full max-h-[90vh] flex flex-col"
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* Modal Header */}
                        <div className="flex items-center justify-between p-6 border-b border-slate-200">
                            <div>
                                <h3 className="text-xl font-semibold text-slate-900">{selectedCollection.title}</h3>
                                <p className="text-sm text-slate-600 mt-1">
                                    {loadingProducts ? 'Loading products...' : modalTotalPages > 1 
                                        ? `Showing ${modalStartIndex + 1}-${Math.min(modalEndIndex, modalProducts.length)} of ${modalProducts.length} product${modalProducts.length !== 1 ? 's' : ''}`
                                        : `${modalProducts.length} product${modalProducts.length !== 1 ? 's' : ''}`
                                    }
                                </p>
                            </div>
                            <button
                                onClick={() => {
                                    setShowProductsModal(false);
                                    setSelectedCollection(null);
                                    setModalProducts([]);
                                    setModalCurrentPage(1);
                                    setModalPageInputValue('1');
                                }}
                                className="text-slate-400 hover:text-slate-600 transition-colors"
                            >
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>

                        {/* Modal Content */}
                        <div className="flex-1 overflow-y-auto p-6 pb-20">
                            {loadingProducts ? (
                                <div className="flex items-center justify-center py-12">
                                    <svg className="animate-spin h-8 w-8 text-slate-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                </div>
                            ) : modalProducts.length === 0 ? (
                                <div className="text-center py-12">
                                    <p className="text-slate-500">No products found in this collection.</p>
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                                    {paginatedModalProducts.map((product: any, index: number) => (
                                        <div
                                            key={index}
                                            className="bg-white rounded-lg shadow-md border border-slate-200 overflow-hidden hover:shadow-lg transition-all duration-300"
                                        >
                                            <div className="relative h-40 bg-slate-100 overflow-hidden">
                                                {product.images && product.images[0] && (
                                                    <img 
                                                        src={product.images[0].src} 
                                                        alt={product.title || 'Product image'} 
                                                        className="w-full h-full object-cover"
                                                    />
                                                )}
                                                {(!product.images || !product.images[0]) && (
                                                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200">
                                                        <span className="text-4xl">📦</span>
                                                    </div>
                                                )}
                                            </div>
                                            <div className="p-3">
                                                <h4 className="text-sm font-semibold text-slate-900 mb-2 line-clamp-2 min-h-[2.5rem]">
                                                    {product.title || 'Untitled Product'}
                                                </h4>
                                                <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                                                    <span className="text-sm font-bold text-slate-900">
                                                        ${product.variants && product.variants[0] ? product.variants[0].price : '0.00'}
                                                    </span>
                                                    {product.variants && product.variants[0] && (
                                                        <span className="text-xs text-slate-500">
                                                            SKU: {product.variants[0].sku || 'N/A'}
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Pagination - Sticky at bottom */}
                        {modalProducts.length > 0 && (
                            <div className="sticky bottom-0 bg-white border-t border-slate-200 px-6 py-2">
                                <div className="flex items-center justify-center gap-2">
                                    <button
                                        onClick={() => handleModalPageChange(1)}
                                        disabled={modalCurrentPage === 1}
                                        className="p-1.5 text-slate-700 bg-white border-2 border-slate-300 rounded-lg shadow-sm hover:bg-slate-50 hover:border-slate-400 hover:text-slate-900 disabled:bg-slate-100 disabled:text-slate-400 disabled:border-slate-200 disabled:cursor-not-allowed transition-all duration-200"
                                        title="First Page"
                                    >
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 19l-7-7 7-7m8 14l-7-7 7-7" />
                                        </svg>
                                    </button>
                                    <button
                                        onClick={() => handleModalPageChange(modalCurrentPage - 1)}
                                        disabled={!modalHasPrevPage}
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
                                            value={modalPageInputValue}
                                            onChange={handleModalPageInputChange}
                                            onKeyDown={handleModalPageInputKeyDown}
                                            onBlur={handleModalPageInputBlur}
                                            className="w-10 px-1.5 py-0.5 text-xs font-bold text-slate-900 bg-white border border-slate-300 rounded text-center focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-slate-500"
                                        />
                                        <span className="text-xs font-medium text-slate-600">of {modalTotalPages}</span>
                                    </div>
                                    
                                    <button
                                        onClick={() => handleModalPageChange(modalCurrentPage + 1)}
                                        disabled={!modalHasNextPage}
                                        className="p-1.5 text-slate-700 bg-white border-2 border-slate-300 rounded-lg shadow-sm hover:bg-slate-50 hover:border-slate-400 hover:text-slate-900 disabled:bg-slate-100 disabled:text-slate-400 disabled:border-slate-200 disabled:cursor-not-allowed transition-all duration-200"
                                        title="Next Page"
                                    >
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                        </svg>
                                    </button>
                                    <button
                                        onClick={() => handleModalPageChange(modalTotalPages)}
                                        disabled={modalCurrentPage === modalTotalPages}
                                        className="p-1.5 text-slate-700 bg-white border-2 border-slate-300 rounded-lg shadow-sm hover:bg-slate-50 hover:border-slate-400 hover:text-slate-900 disabled:bg-slate-100 disabled:text-slate-400 disabled:border-slate-200 disabled:cursor-not-allowed transition-all duration-200"
                                        title="Last Page"
                                    >
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 5l7 7-7 7M5 5l7 7-7 7" />
                                        </svg>
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
