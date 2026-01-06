'use client'
import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';

// Define the shape of the context data
interface AppContextType {
    storeUrl: string;
    setStoreUrl: (newValue: string) => void;
    productViewMode: 'card' | 'list';
    setProductViewMode: (mode: 'card' | 'list') => void;
    toggleProductViewMode: () => void;
    collectionViewMode: 'card' | 'list';
    setCollectionViewMode: (mode: 'card' | 'list') => void;
    toggleCollectionViewMode: () => void;
    duProductViewMode: 'card' | 'list';
    setDuProductViewMode: (mode: 'card' | 'list') => void;
    toggleDuProductViewMode: () => void;
    duCollectionViewMode: 'card' | 'list';
    setDuCollectionViewMode: (mode: 'card' | 'list') => void;
    toggleDuCollectionViewMode: () => void;
    selectedProducts: any[];
    toggleProductSelection: (product: any) => void;
    isProductSelected: (productId: string | number) => boolean;
    clearSelectedProducts: () => void;
    selectedCollections: any[];
    toggleCollectionSelection: (collection: any) => void;
    isCollectionSelected: (collectionId: string | number) => boolean;
    clearSelectedCollections: () => void;
}

// Create the context with a default value
const AppContext = createContext<AppContextType | undefined>(undefined);

// Context Provider Component
export const AppProvider = ({ children }: { children: ReactNode }) => {
    const [storeUrl, setStoreUrl] = useState<string>('');
    const [productViewMode, setProductViewMode] = useState<'card' | 'list'>('card');
    const [collectionViewMode, setCollectionViewMode] = useState<'card' | 'list'>('card');
    const [duProductViewMode, setDuProductViewMode] = useState<'card' | 'list'>('card');
    const [duCollectionViewMode, setDuCollectionViewMode] = useState<'card' | 'list'>('card');
    const [selectedProducts, setSelectedProducts] = useState<any[]>([]);
    const [selectedCollections, setSelectedCollections] = useState<any[]>([]);

    useEffect(() => {
        if(localStorage.getItem('storeUrl')){
            const url = localStorage.getItem('storeUrl') || "";
            setStoreUrl(url);
        }
        // Load view modes from localStorage
        const savedProductViewMode = localStorage.getItem('productViewMode') as 'card' | 'list' | null;
        if (savedProductViewMode) {
            setProductViewMode(savedProductViewMode);
        }
        const savedCollectionViewMode = localStorage.getItem('collectionViewMode') as 'card' | 'list' | null;
        if (savedCollectionViewMode) {
            setCollectionViewMode(savedCollectionViewMode);
        }
        // Load D&U view modes from localStorage
        const savedDuProductViewMode = localStorage.getItem('duProductViewMode') as 'card' | 'list' | null;
        if (savedDuProductViewMode) {
            setDuProductViewMode(savedDuProductViewMode);
        }
        const savedDuCollectionViewMode = localStorage.getItem('duCollectionViewMode') as 'card' | 'list' | null;
        if (savedDuCollectionViewMode) {
            setDuCollectionViewMode(savedDuCollectionViewMode);
        }
        // Load selected products from localStorage
        const savedSelectedProducts = localStorage.getItem('selectedProducts');
        if (savedSelectedProducts) {
            try {
                setSelectedProducts(JSON.parse(savedSelectedProducts));
            } catch (e) {
                console.error('Error parsing selected products:', e);
            }
        }
        // Load selected collections from localStorage
        const savedSelectedCollections = localStorage.getItem('selectedCollections');
        if (savedSelectedCollections) {
            try {
                setSelectedCollections(JSON.parse(savedSelectedCollections));
            } catch (e) {
                console.error('Error parsing selected collections:', e);
            }
        }
    }, []);

    // Save selected products to localStorage whenever it changes
    useEffect(() => {
        localStorage.setItem('selectedProducts', JSON.stringify(selectedProducts));
    }, [selectedProducts]);

    // Save selected collections to localStorage whenever it changes
    useEffect(() => {
        localStorage.setItem('selectedCollections', JSON.stringify(selectedCollections));
    }, [selectedCollections]);

    const toggleProductViewMode = () => {
        const newMode = productViewMode === 'card' ? 'list' : 'card';
        setProductViewMode(newMode);
        localStorage.setItem('productViewMode', newMode);
    };

    const handleSetProductViewMode = (mode: 'card' | 'list') => {
        setProductViewMode(mode);
        localStorage.setItem('productViewMode', mode);
    };

    const toggleCollectionViewMode = () => {
        const newMode = collectionViewMode === 'card' ? 'list' : 'card';
        setCollectionViewMode(newMode);
        localStorage.setItem('collectionViewMode', newMode);
    };

    const handleSetCollectionViewMode = (mode: 'card' | 'list') => {
        setCollectionViewMode(mode);
        localStorage.setItem('collectionViewMode', mode);
    };

    const toggleDuProductViewMode = () => {
        const newMode = duProductViewMode === 'card' ? 'list' : 'card';
        setDuProductViewMode(newMode);
        localStorage.setItem('duProductViewMode', newMode);
    };

    const handleSetDuProductViewMode = (mode: 'card' | 'list') => {
        setDuProductViewMode(mode);
        localStorage.setItem('duProductViewMode', mode);
    };

    const toggleDuCollectionViewMode = () => {
        const newMode = duCollectionViewMode === 'card' ? 'list' : 'card';
        setDuCollectionViewMode(newMode);
        localStorage.setItem('duCollectionViewMode', newMode);
    };

    const handleSetDuCollectionViewMode = (mode: 'card' | 'list') => {
        setDuCollectionViewMode(mode);
        localStorage.setItem('duCollectionViewMode', mode);
    };

    const getProductId = (product: any): string => {
        return product.id?.toString() || product.handle || `${product.title}-${product.variants?.[0]?.id || ''}`;
    };

    const isProductSelected = (productId: string | number): boolean => {
        return selectedProducts.some(product => {
            const id = getProductId(product);
            return id === productId.toString();
        });
    };

    const toggleProductSelection = (product: any) => {
        const productId = getProductId(product);
        
        setSelectedProducts(prev => {
            const isSelected = prev.some(selected => {
                const selectedId = getProductId(selected);
                return selectedId === productId;
            });

            if (isSelected) {
                return prev.filter(selected => {
                    const selectedId = getProductId(selected);
                    return selectedId !== productId;
                });
            } else {
                return [...prev, product];
            }
        });
    };

    const clearSelectedProducts = () => {
        setSelectedProducts([]);
    };

    const getCollectionId = (collection: any): string => {
        return collection.id?.toString() || collection.handle || `${collection.title || ''}`;
    };

    const isCollectionSelected = (collectionId: string | number): boolean => {
        return selectedCollections.some(collection => {
            const id = getCollectionId(collection);
            return id === collectionId.toString();
        });
    };

    const toggleCollectionSelection = (collection: any) => {
        const collectionId = getCollectionId(collection);
        
        setSelectedCollections(prev => {
            const isSelected = prev.some(selected => {
                const selectedId = getCollectionId(selected);
                return selectedId === collectionId;
            });

            if (isSelected) {
                return prev.filter(selected => {
                    const selectedId = getCollectionId(selected);
                    return selectedId !== collectionId;
                });
            } else {
                return [...prev, collection];
            }
        });
    };

    const clearSelectedCollections = () => {
        setSelectedCollections([]);
    };

    return (
        <AppContext.Provider value={{ 
            storeUrl, 
            setStoreUrl, 
            productViewMode, 
            setProductViewMode: handleSetProductViewMode,
            toggleProductViewMode,
            collectionViewMode,
            setCollectionViewMode: handleSetCollectionViewMode,
            toggleCollectionViewMode,
            duProductViewMode,
            setDuProductViewMode: handleSetDuProductViewMode,
            toggleDuProductViewMode,
            duCollectionViewMode,
            setDuCollectionViewMode: handleSetDuCollectionViewMode,
            toggleDuCollectionViewMode,
            selectedProducts,
            toggleProductSelection,
            isProductSelected,
            clearSelectedProducts,
            selectedCollections,
            toggleCollectionSelection,
            isCollectionSelected,
            clearSelectedCollections
        }}>
            {children}
        </AppContext.Provider>
    );
};

// Custom hook to use the context
export const useAppContext = () => {
    const context = useContext(AppContext);
    if (!context) {
        throw new Error('useAppContext must be used within an AppProvider');
    }
    return context;
};