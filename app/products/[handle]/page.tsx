'use client';

import { useEffect, useState } from "react";
import { useAppContext } from "@/app/provider/context";

const urlRegex = /^(https?|ftp):\/\/[^\s/$.?#].[^\s]*$/i;

export default function ProductPage({ params }: { params: { handle: string } }) {
    const { storeUrl } = useAppContext();
    const [product, setProduct] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (urlRegex.test(storeUrl) && params.handle) {
            const fetchProduct = async () => {
                try {
                    setLoading(true);
                    const url = `${storeUrl}/products/${params.handle}.json`;
                    const response = await fetch(url);
                    const data = await response.json();
                    setProduct(data.product || null);
                } catch (error) {
                    console.error('Error fetching product:', error);
                    setProduct(null);
                } finally {
                    setLoading(false);
                }
            };

            fetchProduct();
        } else {
            setLoading(false);
        }
    }, [storeUrl, params.handle]);

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <svg className="animate-spin h-8 w-8 text-slate-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
            </div>
        );
    }

    if (!product) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="text-center">
                    <p className="text-xl font-semibold text-slate-700 mb-2">Product not found</p>
                    <p className="text-slate-500">The product you're looking for doesn't exist.</p>
                </div>
            </div>
        );
    }

    return (
        <div className="p-6 max-w-6xl mx-auto">
            <div className="bg-white rounded-lg shadow-lg overflow-hidden">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-6">
                    {/* Product Images */}
                    <div>
                        {product.images && product.images[0] ? (
                            <img 
                                src={product.images[0].src} 
                                alt={product.title || 'Product image'} 
                                className="w-full h-auto rounded-lg"
                            />
                        ) : (
                            <div className="w-full h-96 bg-slate-100 rounded-lg flex items-center justify-center">
                                <span className="text-6xl">📦</span>
                            </div>
                        )}
                    </div>

                    {/* Product Details */}
                    <div>
                        <h1 className="text-3xl font-bold text-slate-900 mb-4">
                            {product.title || 'Untitled Product'}
                        </h1>
                        
                        {product.vendor && (
                            <p className="text-lg text-slate-600 mb-4">
                                Vendor: {product.vendor}
                            </p>
                        )}

                        {product.variants && product.variants[0] && (
                            <p className="text-2xl font-bold text-slate-900 mb-4">
                                ${product.variants[0].price || '0.00'}
                            </p>
                        )}

                        {product.body_html && (
                            <div 
                                className="text-slate-700 mb-4"
                                dangerouslySetInnerHTML={{ __html: product.body_html }}
                            />
                        )}

                        {product.variants && product.variants.length > 0 && (
                            <div className="mt-4">
                                <h3 className="text-lg font-semibold text-slate-900 mb-2">Variants</h3>
                                <div className="space-y-2">
                                    {product.variants.map((variant: any, index: number) => (
                                        <div key={index} className="p-3 bg-slate-50 rounded-lg">
                                            <p className="font-medium text-slate-900">
                                                {variant.title || `Variant ${index + 1}`}
                                            </p>
                                            <p className="text-sm text-slate-600">
                                                Price: ${variant.price || '0.00'}
                                            </p>
                                            {variant.sku && (
                                                <p className="text-sm text-slate-600">
                                                    SKU: {variant.sku}
                                                </p>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

