'use client';

import { useState, useMemo, useEffect } from "react";
import { useAppContext } from "@/app/provider/context";

export default function DuSettingPage() {
  const { 
    selectedProducts, 
    clearSelectedProducts, 
    selectedCollections,
    clearSelectedCollections,
    duProductViewMode,
    toggleDuProductViewMode,
    duCollectionViewMode,
    toggleDuCollectionViewMode,
    toggleProductSelection,
    toggleCollectionSelection,
    storeUrl
  } = useAppContext();
  
  // Modal states
  const [showCollectionsUploadModal, setShowCollectionsUploadModal] = useState(false);
  const [showProductsUploadModal, setShowProductsUploadModal] = useState(false);
  
  // Upload states
  const [isUploadingProducts, setIsUploadingProducts] = useState(false);
  const [isUploadingCollections, setIsUploadingCollections] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<{ success: boolean; message: string } | null>(null);
  const [collectionsUploadStatus, setCollectionsUploadStatus] = useState<{ success: boolean; message: string } | null>(null);
  
  // Credentials for uploads
  const [productsApiToken, setProductsApiToken] = useState('');
  const [productsStoreDomain, setProductsStoreDomain] = useState('');
  const [collectionsApiToken, setCollectionsApiToken] = useState('');
  const [collectionsStoreDomain, setCollectionsStoreDomain] = useState('');
  
  // Price multiplier (default 1)
  const [productsPriceMultiplier, setProductsPriceMultiplier] = useState<number>(1);
  const [collectionsPriceMultiplier, setCollectionsPriceMultiplier] = useState<number>(1);
  const [productsPriceMultiplierInput, setProductsPriceMultiplierInput] = useState<string>('1');
  const [collectionsPriceMultiplierInput, setCollectionsPriceMultiplierInput] = useState<string>('1');
  
  // Collections pagination
  const [collectionsCurrentPage, setCollectionsCurrentPage] = useState(1);
  const [collectionsItemsPerPage, setCollectionsItemsPerPage] = useState(10);
  const [collectionsPageInputValue, setCollectionsPageInputValue] = useState<string>('1');
  
  // Products pagination
  const [productsCurrentPage, setProductsCurrentPage] = useState(1);
  const [productsItemsPerPage, setProductsItemsPerPage] = useState(10);
  const [productsPageInputValue, setProductsPageInputValue] = useState<string>('1');

  // Collections pagination calculations
  const collectionsTotalPages = Math.ceil(selectedCollections.length / collectionsItemsPerPage);
  const collectionsStartIndex = (collectionsCurrentPage - 1) * collectionsItemsPerPage;
  const collectionsEndIndex = collectionsStartIndex + collectionsItemsPerPage;
  const paginatedCollections = useMemo(() => {
    return selectedCollections.slice(collectionsStartIndex, collectionsEndIndex);
  }, [selectedCollections, collectionsStartIndex, collectionsEndIndex]);

  const collectionsHasNextPage = collectionsCurrentPage < collectionsTotalPages;
  const collectionsHasPrevPage = collectionsCurrentPage > 1;

  // Products pagination calculations
  const productsTotalPages = Math.ceil(selectedProducts.length / productsItemsPerPage);
  const productsStartIndex = (productsCurrentPage - 1) * productsItemsPerPage;
  const productsEndIndex = productsStartIndex + productsItemsPerPage;
  const paginatedProducts = useMemo(() => {
    return selectedProducts.slice(productsStartIndex, productsEndIndex);
  }, [selectedProducts, productsStartIndex, productsEndIndex]);

  const productsHasNextPage = productsCurrentPage < productsTotalPages;
  const productsHasPrevPage = productsCurrentPage > 1;

  // Collections pagination handlers
  const handleCollectionsPageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= collectionsTotalPages) {
      setCollectionsCurrentPage(newPage);
      setCollectionsPageInputValue(newPage.toString());
    }
  };

  const handleCollectionsPageInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setCollectionsPageInputValue(e.target.value);
  };

  const handleCollectionsPageInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      const pageNum = parseInt(collectionsPageInputValue);
      if (!isNaN(pageNum) && pageNum >= 1 && pageNum <= collectionsTotalPages) {
        handleCollectionsPageChange(pageNum);
      } else {
        setCollectionsPageInputValue(collectionsCurrentPage.toString());
      }
    }
  };

  const handleCollectionsPageInputBlur = () => {
    setCollectionsPageInputValue(collectionsCurrentPage.toString());
  };

  const handleCollectionsItemsPerPageChange = (newLimit: number) => {
    setCollectionsItemsPerPage(newLimit);
    setCollectionsCurrentPage(1);
  };

  // Products pagination handlers
  const handleProductsPageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= productsTotalPages) {
      setProductsCurrentPage(newPage);
      setProductsPageInputValue(newPage.toString());
    }
  };

  const handleProductsPageInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setProductsPageInputValue(e.target.value);
  };

  const handleProductsPageInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      const pageNum = parseInt(productsPageInputValue);
      if (!isNaN(pageNum) && pageNum >= 1 && pageNum <= productsTotalPages) {
        handleProductsPageChange(pageNum);
      } else {
        setProductsPageInputValue(productsCurrentPage.toString());
      }
    }
  };

  const handleProductsPageInputBlur = () => {
    setProductsPageInputValue(productsCurrentPage.toString());
  };

  const handleProductsItemsPerPageChange = (newLimit: number) => {
    setProductsItemsPerPage(newLimit);
    setProductsCurrentPage(1);
  };

  // Reset pagination when items change
  useEffect(() => {
    if (selectedCollections.length > 0 && collectionsCurrentPage > Math.ceil(selectedCollections.length / collectionsItemsPerPage)) {
      setCollectionsCurrentPage(1);
    }
  }, [selectedCollections.length, collectionsItemsPerPage, collectionsCurrentPage]);

  useEffect(() => {
    if (selectedProducts.length > 0 && productsCurrentPage > Math.ceil(selectedProducts.length / productsItemsPerPage)) {
      setProductsCurrentPage(1);
    }
  }, [selectedProducts.length, productsItemsPerPage, productsCurrentPage]);

  // Update page inputs when currentPage changes
  useEffect(() => {
    setCollectionsPageInputValue(collectionsCurrentPage.toString());
  }, [collectionsCurrentPage]);

  useEffect(() => {
    setProductsPageInputValue(productsCurrentPage.toString());
  }, [productsCurrentPage]);

  return (
    <div className="bg-slate-50 h-full overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 h-full flex flex-col">
        {/* Two Column Layout: Collections (Left) and Products (Right) */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 flex-1 min-h-0">
          {/* Left Side: Collections */}
          <div className="flex flex-col h-full overflow-hidden">
            {/* Collections Controls Section */}
            <div className="bg-white border-b border-slate-200 shadow-sm">
              <div className="px-4 py-2">
                <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
                  {/* Left: Items per page and Collections count */}
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-2">
                      <label htmlFor="collectionsItemsPerPage" className="text-xs font-semibold text-slate-700 whitespace-nowrap">
                        Show:
                      </label>
                      <select
                        id="collectionsItemsPerPage"
                        value={collectionsItemsPerPage}
                        onChange={(e) => handleCollectionsItemsPerPageChange(Number(e.target.value))}
                        className="px-2 py-1 text-xs font-medium text-slate-900 bg-white border-2 border-slate-200 rounded-lg shadow-sm hover:border-slate-300 focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-slate-500 transition-all cursor-pointer"
                      >
                        <option value={5}>5</option>
                        <option value={10}>10</option>
                        <option value={20}>20</option>
                        <option value={50}>50</option>
                      </select>
                    </div>
                    {selectedCollections.length > 0 && (
                      <div className="flex items-center gap-2 px-2 py-1 bg-slate-100 border-2 border-slate-200 rounded-lg">
                        <span className="text-xs font-medium text-slate-600">Collections:</span>
                        <span className="text-xs font-bold text-slate-900">{selectedCollections.length}</span>
                      </div>
                    )}
                  </div>
                  
                  {/* Right: Clear Button, Upload Button, and View Toggle Button */}
                  <div className="flex items-center gap-2">
                    {selectedCollections.length > 0 && (
                      <button
                        onClick={clearSelectedCollections}
                        className="px-3 py-1.5 text-xs font-semibold text-white bg-red-600 rounded-lg shadow-sm hover:bg-red-700 transition-all duration-200"
                      >
                        Clear All
                      </button>
                    )}
                    
                    {/* Upload Button */}
                    <button
                      onClick={() => setShowCollectionsUploadModal(true)}
                      disabled={selectedCollections.length === 0}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-lg shadow-sm transition-all duration-200 flex items-center gap-1.5 ${
                        selectedCollections.length === 0
                          ? 'bg-blue-300 text-white cursor-not-allowed'
                          : 'bg-blue-600 text-white hover:bg-blue-700'
                      }`}
                      title="Upload Collections"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                      </svg>
                      <span>Upload</span>
                    </button>
                    
                    <div className="flex items-center gap-0.5 bg-slate-100 border-2 border-slate-200 rounded-lg p-0.5">
                      <button
                        onClick={() => toggleDuCollectionViewMode()}
                        className={`px-2 py-1 rounded-md text-xs font-semibold transition-all duration-200 ${
                          duCollectionViewMode === 'card'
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
                        onClick={() => toggleDuCollectionViewMode()}
                        className={`px-2 py-1 rounded-md text-xs font-semibold transition-all duration-200 ${
                          duCollectionViewMode === 'list'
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
            
            <div className="flex-1 overflow-y-auto space-y-4">
            {/* Collections - Card View */}
            {selectedCollections.length > 0 && duCollectionViewMode === 'card' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {paginatedCollections.map((collection: any, index: number) => (
                  <article
                    key={index}
                    className="group bg-white rounded-lg shadow-md border border-slate-200 overflow-hidden hover:shadow-lg hover:-translate-y-0.5 transform transition-all duration-300"
                  >
                    <div className="relative h-28 bg-gradient-to-br from-slate-100 to-slate-200 overflow-hidden">
                      {collection.images && (
                        <img 
                          src={collection.images} 
                          alt={collection.title || 'Collection image'} 
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                      <div className="absolute top-2 right-2 bg-white/95 backdrop-blur-sm px-2 py-1 rounded-full shadow-lg">
                        <span className="text-xs font-bold text-slate-700">{collection.products_count || 0}</span>
                      </div>
                      {/* Remove Button */}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleCollectionSelection(collection);
                        }}
                        className="absolute top-2 left-2 z-20 bg-red-600 hover:bg-red-700 text-white p-1.5 rounded-md shadow-lg transition-all duration-200 flex items-center justify-center"
                        title="Remove collection"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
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
                ))}
              </div>
            )}

            {/* Collections - List View */}
            {selectedCollections.length > 0 && duCollectionViewMode === 'list' && (
              <div>
                {paginatedCollections.map((collection: any, index: number) => (
                  <article
                    key={index}
                    className="group bg-white border border-slate-200 overflow-hidden transition-all duration-300"
                  >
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
                          {/* Remove Button */}
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleCollectionSelection(collection);
                            }}
                            className="bg-red-600 hover:bg-red-700 text-white p-1.5 rounded-md shadow-sm transition-all duration-200 flex items-center justify-center"
                            title="Remove collection"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}

            {/* Collections Empty State */}
            {selectedCollections.length === 0 && (
              <div className="text-center py-12 bg-white rounded-lg border border-slate-200">
                <div className="text-slate-300 text-5xl mb-4">📁</div>
                <p className="text-lg font-semibold text-slate-700 mb-2">No Collections Selected</p>
                <p className="text-sm text-slate-500">Select collections from the Collections page.</p>
              </div>
            )}
            </div>
            
            {/* Collections Bottom Pagination - Sticky at bottom */}
            {selectedCollections.length > 0 && (
              <div className="bg-white border-t border-slate-200 shadow-sm">
                <div className="px-4 py-2">
                  <div className="flex items-center justify-center gap-2">
                  <button
                    onClick={() => handleCollectionsPageChange(1)}
                    disabled={collectionsCurrentPage === 1}
                    className="p-1.5 text-slate-700 bg-white border-2 border-slate-300 rounded-lg shadow-sm hover:bg-slate-50 hover:border-slate-400 hover:text-slate-900 disabled:bg-slate-100 disabled:text-slate-400 disabled:border-slate-200 disabled:cursor-not-allowed transition-all duration-200"
                    title="First Page"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 19l-7-7 7-7m8 14l-7-7 7-7" />
                    </svg>
                  </button>
                  <button
                    onClick={() => handleCollectionsPageChange(collectionsCurrentPage - 1)}
                    disabled={!collectionsHasPrevPage}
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
                      value={collectionsPageInputValue}
                      onChange={handleCollectionsPageInputChange}
                      onKeyDown={handleCollectionsPageInputKeyDown}
                      onBlur={handleCollectionsPageInputBlur}
                      className="w-10 px-1.5 py-0.5 text-xs font-bold text-slate-900 bg-white border border-slate-300 rounded text-center focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-slate-500"
                    />
                    <span className="text-xs font-medium text-slate-600">of {collectionsTotalPages}</span>
                  </div>
                  
                  <button
                    onClick={() => handleCollectionsPageChange(collectionsCurrentPage + 1)}
                    disabled={!collectionsHasNextPage}
                    className="p-1.5 text-slate-700 bg-white border-2 border-slate-300 rounded-lg shadow-sm hover:bg-slate-50 hover:border-slate-400 hover:text-slate-900 disabled:bg-slate-100 disabled:text-slate-400 disabled:border-slate-200 disabled:cursor-not-allowed transition-all duration-200"
                    title="Next Page"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </button>
                  <button
                    onClick={() => handleCollectionsPageChange(collectionsTotalPages)}
                    disabled={collectionsCurrentPage === collectionsTotalPages}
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
            )}
          </div>

          {/* Right Side: Products */}
          <div className="flex flex-col h-full overflow-hidden">
            {/* Products Controls Section */}
            <div className="bg-white border-b border-slate-200 shadow-sm">
              <div className="px-4 py-2">
                <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
                  {/* Left: Items per page and Products count */}
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-2">
                      <label htmlFor="productsItemsPerPage" className="text-xs font-semibold text-slate-700 whitespace-nowrap">
                        Show:
                      </label>
                      <select
                        id="productsItemsPerPage"
                        value={productsItemsPerPage}
                        onChange={(e) => handleProductsItemsPerPageChange(Number(e.target.value))}
                        className="px-2 py-1 text-xs font-medium text-slate-900 bg-white border-2 border-slate-200 rounded-lg shadow-sm hover:border-slate-300 focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-slate-500 transition-all cursor-pointer"
                      >
                        <option value={5}>5</option>
                        <option value={10}>10</option>
                        <option value={20}>20</option>
                        <option value={50}>50</option>
                      </select>
                    </div>
                    {selectedProducts.length > 0 && (
                      <div className="flex items-center gap-2 px-2 py-1 bg-slate-100 border-2 border-slate-200 rounded-lg">
                        <span className="text-xs font-medium text-slate-600">Products:</span>
                        <span className="text-xs font-bold text-slate-900">{selectedProducts.length}</span>
                      </div>
                    )}
                  </div>
                  
                  {/* Right: Clear Button, Upload Button, and View Toggle Button */}
                  <div className="flex items-center gap-2">
                    {selectedProducts.length > 0 && (
                      <button
                        onClick={clearSelectedProducts}
                        className="px-3 py-1.5 text-xs font-semibold text-white bg-red-600 rounded-lg shadow-sm hover:bg-red-700 transition-all duration-200"
                      >
                        Clear All
                      </button>
                    )}
                    
                    {/* Upload Button */}
                    <button
                      onClick={() => setShowProductsUploadModal(true)}
                      disabled={selectedProducts.length === 0}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-lg shadow-sm transition-all duration-200 flex items-center gap-1.5 ${
                        selectedProducts.length === 0
                          ? 'bg-blue-300 text-white cursor-not-allowed'
                          : 'bg-blue-600 text-white hover:bg-blue-700'
                      }`}
                      title="Upload Products"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                      </svg>
                      <span>Upload</span>
                    </button>
                    
                    <div className="flex items-center gap-0.5 bg-slate-100 border-2 border-slate-200 rounded-lg p-0.5">
                      <button
                        onClick={() => toggleDuProductViewMode()}
                        className={`px-2 py-1 rounded-md text-xs font-semibold transition-all duration-200 ${
                          duProductViewMode === 'card'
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
                        onClick={() => toggleDuProductViewMode()}
                        className={`px-2 py-1 rounded-md text-xs font-semibold transition-all duration-200 ${
                          duProductViewMode === 'list'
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
            
            <div className="flex-1 overflow-y-auto space-y-4">
            {/* Products - Card View */}
            {selectedProducts.length > 0 && duProductViewMode === 'card' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {paginatedProducts.map((product: any, index: number) => (
                  <article
                    key={index}
                    className="group bg-white rounded-lg shadow-md border border-slate-200 overflow-hidden hover:shadow-lg hover:-translate-y-0.5 transform transition-all duration-300"
                  >
                    <div className="relative h-28 bg-slate-100 overflow-hidden">
                      {product.images && product.images[0] && (
                        <img 
                          src={product.images[0].src} 
                          alt={product.title || 'Product image'} 
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      )}
                      {(!product.images || !product.images[0]) && (
                        <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200">
                          <span className="text-4xl">📦</span>
                        </div>
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                      {/* Remove Button */}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleProductSelection(product);
                        }}
                        className="absolute top-2 left-2 z-20 bg-red-600 hover:bg-red-700 text-white p-1.5 rounded-md shadow-lg transition-all duration-200 flex items-center justify-center"
                        title="Remove product"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </div>
                    <div className="p-2">
                      <h2 className="text-xs font-semibold text-slate-900 mb-1.5 line-clamp-2 group-hover:text-slate-700 transition-colors min-h-[2rem]">
                        {product.title || 'Untitled Product'}
                      </h2>
                      <div className="flex items-center justify-between pt-1.5 border-t border-slate-100">
                        <span className="text-sm font-bold text-slate-900">
                          ${product.variants && product.variants[0] ? product.variants[0].price : '0.00'}
                        </span>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}

            {/* Products - List View */}
            {selectedProducts.length > 0 && duProductViewMode === 'list' && (
              <div>
                {paginatedProducts.map((product: any, index: number) => (
                  <article
                    key={index}
                    className="group bg-white border border-slate-200 overflow-hidden transition-all duration-300"
                  >
                    <div className="flex flex-col sm:flex-row">
                      <div className="relative w-full sm:w-24 h-24 sm:h-auto bg-slate-100 overflow-hidden flex-shrink-0">
                        {product.images && product.images[0] && (
                          <img 
                            src={product.images[0].src} 
                            alt={product.title || 'Product image'} 
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                        )}
                        {(!product.images || !product.images[0]) && (
                          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200">
                            <span className="text-4xl">📦</span>
                          </div>
                        )}
                      </div>
                      <div className="flex-1 p-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                        <div className="flex-1">
                          <h2 className="text-sm font-semibold text-slate-900 mb-0.5 group-hover:text-slate-700 transition-colors">
                            {product.title || 'Untitled Product'}
                          </h2>
                          {product.variants && product.variants[0] && (
                            <p className="text-[10px] text-slate-500">SKU: {product.variants[0].sku || 'N/A'}</p>
                          )}
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="text-base font-bold text-slate-900">
                            ${product.variants && product.variants[0] ? product.variants[0].price : '0.00'}
                          </span>
                          {/* Remove Button */}
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleProductSelection(product);
                            }}
                            className="bg-red-600 hover:bg-red-700 text-white p-1.5 rounded-md shadow-sm transition-all duration-200 flex items-center justify-center"
                            title="Remove product"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}

            {/* Products Empty State */}
            {selectedProducts.length === 0 && (
              <div className="text-center py-12 bg-white rounded-lg border border-slate-200">
                <div className="text-slate-300 text-5xl mb-4">📦</div>
                <p className="text-lg font-semibold text-slate-700 mb-2">No Products Selected</p>
                <p className="text-sm text-slate-500">Select products from the Products or Collections pages.</p>
              </div>
            )}
            </div>
            
            {/* Products Bottom Pagination - Sticky at bottom */}
            {selectedProducts.length > 0 && (
              <div className="bg-white border-t border-slate-200 shadow-sm">
                <div className="px-4 py-2">
                  <div className="flex items-center justify-center gap-2">
                  <button
                    onClick={() => handleProductsPageChange(1)}
                    disabled={productsCurrentPage === 1}
                    className="p-1.5 text-slate-700 bg-white border-2 border-slate-300 rounded-lg shadow-sm hover:bg-slate-50 hover:border-slate-400 hover:text-slate-900 disabled:bg-slate-100 disabled:text-slate-400 disabled:border-slate-200 disabled:cursor-not-allowed transition-all duration-200"
                    title="First Page"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 19l-7-7 7-7m8 14l-7-7 7-7" />
                    </svg>
                  </button>
                  <button
                    onClick={() => handleProductsPageChange(productsCurrentPage - 1)}
                    disabled={!productsHasPrevPage}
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
                      value={productsPageInputValue}
                      onChange={handleProductsPageInputChange}
                      onKeyDown={handleProductsPageInputKeyDown}
                      onBlur={handleProductsPageInputBlur}
                      className="w-10 px-1.5 py-0.5 text-xs font-bold text-slate-900 bg-white border border-slate-300 rounded text-center focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-slate-500"
                    />
                    <span className="text-xs font-medium text-slate-600">of {productsTotalPages}</span>
                  </div>
                  
                  <button
                    onClick={() => handleProductsPageChange(productsCurrentPage + 1)}
                    disabled={!productsHasNextPage}
                    className="p-1.5 text-slate-700 bg-white border-2 border-slate-300 rounded-lg shadow-sm hover:bg-slate-50 hover:border-slate-400 hover:text-slate-900 disabled:bg-slate-100 disabled:text-slate-400 disabled:border-slate-200 disabled:cursor-not-allowed transition-all duration-200"
                    title="Next Page"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </button>
                  <button
                    onClick={() => handleProductsPageChange(productsTotalPages)}
                    disabled={productsCurrentPage === productsTotalPages}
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
            )}
          </div>
        </div>

      </div>

      {/* Collections Upload Modal */}
      {showCollectionsUploadModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[200]">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-slate-900">Upload Collections</h3>
                <button
                  onClick={() => {
                    setShowCollectionsUploadModal(false);
                    setCollectionsApiToken('');
                    setCollectionsStoreDomain('');
                    setCollectionsUploadStatus(null);
                    setCollectionsPriceMultiplier(1);
                    setCollectionsPriceMultiplierInput('1');
                  }}
                  className="text-slate-400 hover:text-slate-600 transition-colors"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              <p className="text-sm text-slate-600 mb-4">
                Are you sure you want to upload <span className="font-semibold text-slate-900">{selectedCollections.length}</span> selected collection{selectedCollections.length !== 1 ? 's' : ''}? Products in each collection will be uploaded automatically.
              </p>
              
              {/* Credentials Input */}
              <div className="mb-6 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Shopify Store Domain
                  </label>
                  <input
                    type="text"
                    value={collectionsStoreDomain}
                    onChange={(e) => setCollectionsStoreDomain(e.target.value)}
                    placeholder="your-store.myshopify.com"
                    disabled={isUploadingCollections}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-slate-100 disabled:cursor-not-allowed"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Admin API Token
                  </label>
                  <input
                    type="password"
                    value={collectionsApiToken}
                    onChange={(e) => setCollectionsApiToken(e.target.value)}
                    placeholder="shpat_..."
                    disabled={isUploadingCollections}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-slate-100 disabled:cursor-not-allowed"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Price Multiplier
                  </label>
                  <input
                    type="number"
                    value={collectionsPriceMultiplierInput}
                    onChange={(e) => {
                      const inputValue = e.target.value;
                      setCollectionsPriceMultiplierInput(inputValue);
                      if (inputValue === '' || inputValue === '.') {
                        return;
                      }
                      const value = parseFloat(inputValue);
                      if (!isNaN(value) && value > 0) {
                        setCollectionsPriceMultiplier(value);
                      }
                    }}
                    onBlur={(e) => {
                      const value = parseFloat(e.target.value);
                      if (isNaN(value) || value <= 0 || e.target.value === '' || e.target.value === '.') {
                        setCollectionsPriceMultiplier(1);
                    setCollectionsPriceMultiplierInput('1');
                        setCollectionsPriceMultiplierInput('1');
                      } else {
                        setCollectionsPriceMultiplierInput(value.toString());
                      }
                    }}
                    min="0.01"
                    step="0.01"
                    placeholder="1"
                    disabled={isUploadingCollections}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-slate-100 disabled:cursor-not-allowed"
                  />
                  <p className="mt-1 text-xs text-slate-500">
                    Multiply all product prices by this value (e.g., 2 = double prices, 0.5 = half prices). Default: 1
                  </p>
                </div>
              </div>
              {collectionsUploadStatus && (
                <div className={`mb-4 p-3 rounded-lg ${
                  collectionsUploadStatus.success 
                    ? 'bg-green-50 border border-green-200' 
                    : 'bg-red-50 border border-red-200'
                }`}>
                  <p className={`text-sm ${
                    collectionsUploadStatus.success ? 'text-green-800' : 'text-red-800'
                  }`}>
                    {collectionsUploadStatus.message}
                  </p>
                </div>
              )}
              <div className="flex items-center justify-end gap-3">
                <button
                  onClick={() => {
                    setShowCollectionsUploadModal(false);
                    setCollectionsUploadStatus(null);
                    setIsUploadingCollections(false);
                    setCollectionsApiToken('');
                    setCollectionsStoreDomain('');
                    setCollectionsPriceMultiplier(1);
                    setCollectionsPriceMultiplierInput('1');
                  }}
                  disabled={isUploadingCollections}
                  className="px-4 py-2 text-sm font-semibold text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {collectionsUploadStatus?.success ? 'Close' : 'Cancel'}
                </button>
                <button
                  onClick={async () => {
                    if (selectedCollections.length === 0) {
                      setCollectionsUploadStatus({ success: false, message: 'No collections selected' });
                      return;
                    }

                    if (!collectionsStoreDomain || !collectionsApiToken) {
                      setCollectionsUploadStatus({ success: false, message: 'Please enter both Store Domain and Admin API Token' });
                      return;
                    }

                    if (!storeUrl) {
                      setCollectionsUploadStatus({ success: false, message: 'Source store URL is required. Please set it in the header.' });
                      return;
                    }

                    setIsUploadingCollections(true);
                    setCollectionsUploadStatus(null);

                    try {
                      const response = await fetch('/api/upload-collections', {
                        method: 'POST',
                        headers: {
                          'Content-Type': 'application/json',
                        },
                        body: JSON.stringify({
                          collections: selectedCollections,
                          sourceStoreUrl: storeUrl,
                          shopifyStoreDomain: collectionsStoreDomain,
                          shopifyAdminApiToken: collectionsApiToken,
                          priceMultiplier: collectionsPriceMultiplier,
                        }),
                      });

                      const data = await response.json();

                      if (!response.ok) {
                        throw new Error(data.error || 'Failed to upload collections');
                      }

                      // Build status message
                      let statusMessage = '';
                      const parts = [];
                      
                      if (data.uploaded > 0) {
                        parts.push(`${data.uploaded} collection${data.uploaded !== 1 ? 's' : ''} uploaded`);
                      }
                      if (data.skippedCount > 0) {
                        parts.push(`${data.skippedCount} skipped (duplicates)`);
                      }
                      if (data.failed > 0) {
                        parts.push(`${data.failed} failed`);
                      }

                      // Count products uploaded/skipped
                      let totalProductsUploaded = 0;
                      let totalProductsSkipped = 0;
                      let totalProductsFailed = 0;
                      
                      if (data.productUploadResults) {
                        data.productUploadResults.forEach((result: any) => {
                          totalProductsUploaded += result.products.uploaded || 0;
                          totalProductsSkipped += result.products.skipped || 0;
                          totalProductsFailed += result.products.failed || 0;
                        });
                      }

                      if (totalProductsUploaded > 0 || totalProductsSkipped > 0 || totalProductsFailed > 0) {
                        const productParts = [];
                        if (totalProductsUploaded > 0) productParts.push(`${totalProductsUploaded} uploaded`);
                        if (totalProductsSkipped > 0) productParts.push(`${totalProductsSkipped} skipped`);
                        if (totalProductsFailed > 0) productParts.push(`${totalProductsFailed} failed`);
                        parts.push(`Products: ${productParts.join(', ')}`);
                      }
                      
                      statusMessage = parts.join('. ') + '.';
                      
                      // Show detailed error messages if available
                      if (data.errors && data.errors.length > 0) {
                        const errorDetails = data.errors.slice(0, 5).map((err: any) => 
                          `${err.collection}: ${err.error}`
                        ).join('; ');
                        const moreErrors = data.errors.length > 5 ? ` (and ${data.errors.length - 5} more...)` : '';
                        setCollectionsUploadStatus({
                          success: false,
                          message: `Upload completed with errors. ${statusMessage} Error details: ${errorDetails}${moreErrors}`,
                        });
                      } else if (data.skippedCount > 0 && data.uploaded === 0) {
                        setCollectionsUploadStatus({
                          success: false,
                          message: `All collections were skipped (duplicates found). ${statusMessage}`,
                        });
                      } else {
                        setCollectionsUploadStatus({
                          success: true,
                          message: `Upload completed! ${statusMessage}`,
                        });
                        // Clear selected collections after successful upload
                        if (data.uploaded > 0) {
                          setTimeout(() => {
                            clearSelectedCollections();
                            setShowCollectionsUploadModal(false);
                            setCollectionsUploadStatus(null);
                            setCollectionsApiToken('');
                            setCollectionsStoreDomain('');
                            setCollectionsPriceMultiplier(1);
                    setCollectionsPriceMultiplierInput('1');
                          }, 3000);
                        }
                      }
                    } catch (error: any) {
                      setCollectionsUploadStatus({
                        success: false,
                        message: error.message || 'Failed to upload collections. Please check your Shopify credentials.',
                      });
                    } finally {
                      setIsUploadingCollections(false);
                    }
                  }}
                  disabled={isUploadingCollections || selectedCollections.length === 0}
                  className="px-4 py-2 text-sm font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-all duration-200 disabled:bg-blue-400 disabled:cursor-not-allowed flex items-center gap-2"
                >
                  {isUploadingCollections ? (
                    <>
                      <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      <span>Uploading...</span>
                    </>
                  ) : (
                    'Upload'
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Products Upload Modal */}
      {showProductsUploadModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[200]">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-slate-900">Upload Products</h3>
                <button
                  onClick={() => {
                    setShowProductsUploadModal(false);
                    setProductsApiToken('');
                    setProductsStoreDomain('');
                    setUploadStatus(null);
                    setProductsPriceMultiplier(1);
                    setProductsPriceMultiplierInput('1');
                  }}
                  className="text-slate-400 hover:text-slate-600 transition-colors"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              <p className="text-sm text-slate-600 mb-4">
                Are you sure you want to upload <span className="font-semibold text-slate-900">{selectedProducts.length}</span> selected product{selectedProducts.length !== 1 ? 's' : ''}?
              </p>
              
              {/* Credentials Input */}
              <div className="mb-6 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Shopify Store Domain
                  </label>
                  <input
                    type="text"
                    value={productsStoreDomain}
                    onChange={(e) => setProductsStoreDomain(e.target.value)}
                    placeholder="your-store.myshopify.com"
                    disabled={isUploadingProducts}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-slate-100 disabled:cursor-not-allowed"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Admin API Token
                  </label>
                  <input
                    type="password"
                    value={productsApiToken}
                    onChange={(e) => setProductsApiToken(e.target.value)}
                    placeholder="shpat_..."
                    disabled={isUploadingProducts}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-slate-100 disabled:cursor-not-allowed"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Price Multiplier
                  </label>
                  <input
                    type="number"
                    value={productsPriceMultiplierInput}
                    onChange={(e) => {
                      const inputValue = e.target.value;
                      setProductsPriceMultiplierInput(inputValue);
                      if (inputValue === '' || inputValue === '.') {
                        return;
                      }
                      const value = parseFloat(inputValue);
                      if (!isNaN(value) && value > 0) {
                        setProductsPriceMultiplier(value);
                      }
                    }}
                    onBlur={(e) => {
                      const value = parseFloat(e.target.value);
                      if (isNaN(value) || value <= 0 || e.target.value === '' || e.target.value === '.') {
                        setProductsPriceMultiplier(1);
                    setProductsPriceMultiplierInput('1');
                        setProductsPriceMultiplierInput('1');
                      } else {
                        setProductsPriceMultiplierInput(value.toString());
                      }
                    }}
                    min="0.01"
                    step="0.01"
                    placeholder="1"
                    disabled={isUploadingProducts}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-slate-100 disabled:cursor-not-allowed"
                  />
                  <p className="mt-1 text-xs text-slate-500">
                    Multiply all product prices by this value (e.g., 2 = double prices, 0.5 = half prices). Default: 1
                  </p>
                </div>
              </div>
              {uploadStatus && (
                <div className={`mb-4 p-3 rounded-lg ${
                  uploadStatus.success 
                    ? 'bg-green-50 border border-green-200' 
                    : 'bg-red-50 border border-red-200'
                }`}>
                  <p className={`text-sm ${
                    uploadStatus.success ? 'text-green-800' : 'text-red-800'
                  }`}>
                    {uploadStatus.message}
                  </p>
                </div>
              )}
              <div className="flex items-center justify-end gap-3">
                <button
                  onClick={() => {
                    setShowProductsUploadModal(false);
                    setUploadStatus(null);
                    setIsUploadingProducts(false);
                    setProductsApiToken('');
                    setProductsStoreDomain('');
                    setProductsPriceMultiplier(1);
                    setProductsPriceMultiplierInput('1');
                  }}
                  disabled={isUploadingProducts}
                  className="px-4 py-2 text-sm font-semibold text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {uploadStatus?.success ? 'Close' : 'Cancel'}
                </button>
                <button
                  onClick={async () => {
                    if (selectedProducts.length === 0) {
                      setUploadStatus({ success: false, message: 'No products selected' });
                      return;
                    }

                    if (!productsStoreDomain || !productsApiToken) {
                      setUploadStatus({ success: false, message: 'Please enter both Store Domain and Admin API Token' });
                      return;
                    }

                    setIsUploadingProducts(true);
                    setUploadStatus(null);

                    try {
                      const response = await fetch('/api/upload-products', {
                        method: 'POST',
                        headers: {
                          'Content-Type': 'application/json',
                        },
                        body: JSON.stringify({
                          products: selectedProducts,
                          shopifyStoreDomain: productsStoreDomain,
                          shopifyAdminApiToken: productsApiToken,
                          priceMultiplier: productsPriceMultiplier,
                        }),
                      });

                      const data = await response.json();

                      if (!response.ok) {
                        throw new Error(data.error || 'Failed to upload products');
                      }

                      // Build status message
                      let statusMessage = '';
                      const parts = [];
                      
                      if (data.uploaded > 0) {
                        parts.push(`${data.uploaded} uploaded`);
                      }
                      if (data.skippedCount > 0) {
                        parts.push(`${data.skippedCount} skipped (duplicates)`);
                      }
                      if (data.failed > 0) {
                        parts.push(`${data.failed} failed`);
                      }
                      
                      statusMessage = parts.join(', ') + '.';
                      
                      if (data.errors && data.errors.length > 0) {
                        setUploadStatus({
                          success: false,
                          message: `Upload completed with errors. ${statusMessage}`,
                        });
                      } else if (data.skippedCount > 0 && data.uploaded === 0) {
                        setUploadStatus({
                          success: false,
                          message: `All products were skipped (duplicates found). ${statusMessage}`,
                        });
                      } else {
                        setUploadStatus({
                          success: true,
                          message: `Upload completed! ${statusMessage}`,
                        });
                        // Clear selected products after successful upload (only if some were uploaded)
                        if (data.uploaded > 0) {
                          setTimeout(() => {
                            clearSelectedProducts();
                            setShowProductsUploadModal(false);
                            setUploadStatus(null);
                            setProductsApiToken('');
                            setProductsStoreDomain('');
                            setProductsPriceMultiplier(1);
                    setProductsPriceMultiplierInput('1');
                          }, 2000);
                        }
                      }
                    } catch (error: any) {
                      setUploadStatus({
                        success: false,
                        message: error.message || 'Failed to upload products. Please check your Shopify credentials.',
                      });
                    } finally {
                      setIsUploadingProducts(false);
                    }
                  }}
                  disabled={isUploadingProducts || selectedProducts.length === 0}
                  className="px-4 py-2 text-sm font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-all duration-200 disabled:bg-blue-400 disabled:cursor-not-allowed flex items-center gap-2"
                >
                  {isUploadingProducts ? (
                    <>
                      <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      <span>Uploading...</span>
                    </>
                  ) : (
                    'Upload'
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
