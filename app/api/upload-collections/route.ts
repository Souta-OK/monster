import { NextRequest, NextResponse } from 'next/server';

// Helper function to check if a product exists by SKU
async function checkProductBySku(
  storeDomain: string,
  apiToken: string,
  sku: string
): Promise<{ exists: boolean; productId?: number }> {
  if (!sku) return { exists: false };

  try {
    const searchUrl = `https://${storeDomain}/admin/api/2024-01/products.json?sku=${encodeURIComponent(sku)}&limit=1`;
    const response = await fetch(searchUrl, {
      headers: {
        'X-Shopify-Access-Token': apiToken,
      },
    });

    if (!response.ok) {
      return { exists: false };
    }

    const data = await response.json();
    if (data.products && data.products.length > 0) {
      return { exists: true, productId: data.products[0].id };
    }

    return { exists: false };
  } catch (error) {
    return { exists: false };
  }
}

// Helper function to check if a product exists by title
async function checkProductByTitle(
  storeDomain: string,
  apiToken: string,
  title: string
): Promise<{ exists: boolean; productId?: number }> {
  if (!title) return { exists: false };

  try {
    const graphqlUrl = `https://${storeDomain}/admin/api/2024-01/graphql.json`;
    const query = `
      query {
        products(first: 10, query: "title:'${title.replace(/'/g, "\\'")}'") {
          edges {
            node {
              id
              title
            }
          }
        }
      }
    `;

    const response = await fetch(graphqlUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Shopify-Access-Token': apiToken,
      },
      body: JSON.stringify({ query }),
    });

    if (!response.ok) {
      return { exists: false };
    }

    const data = await response.json();
    if (data.data?.products?.edges?.length > 0) {
      // Check for exact title match (case-insensitive)
      const exactMatch = data.data.products.edges.find((edge: any) => 
        edge.node.title.toLowerCase() === title.toLowerCase()
      );
      
      if (exactMatch) {
        const productId = exactMatch.node.id;
        const numericId = productId ? parseInt(productId.split('/').pop() || '0') : undefined;
        return { exists: true, productId: numericId };
      }
    }

    return { exists: false };
  } catch (error) {
    console.error('Error checking product by title:', error);
    return { exists: false };
  }
}

// Helper function to check if a product exists by ID (source ID stored in metafield)
async function checkProductById(
  storeDomain: string,
  apiToken: string,
  sourceId: string | number
): Promise<{ exists: boolean; productId?: number }> {
  if (!sourceId) return { exists: false };

  try {
    const graphqlUrl = `https://${storeDomain}/admin/api/2024-01/graphql.json`;
    const query = `
      query {
        products(first: 250, query: "metafield:custom.source_id:'${sourceId}'") {
          edges {
            node {
              id
              title
            }
          }
        }
      }
    `;

    const response = await fetch(graphqlUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Shopify-Access-Token': apiToken,
      },
      body: JSON.stringify({ query }),
    });

    if (!response.ok) {
      return { exists: false };
    }

    const data = await response.json();
    if (data.data?.products?.edges?.length > 0) {
      const productId = data.data.products.edges[0].node.id;
      const numericId = productId ? parseInt(productId.split('/').pop() || '0') : undefined;
      return { exists: true, productId: numericId };
    }

    return { exists: false };
  } catch (error) {
    console.error('Error checking product by ID:', error);
    return { exists: false };
  }
}

// Helper function to check if a collection exists by title
async function checkCollectionByTitle(
  storeDomain: string,
  apiToken: string,
  title: string
): Promise<{ exists: boolean; collectionId?: number }> {
  if (!title) return { exists: false };

  try {
    // Search collections by title using GraphQL
    const graphqlUrl = `https://${storeDomain}/admin/api/2024-01/graphql.json`;
    const query = `
      query {
        collections(first: 10, query: "title:'${title.replace(/'/g, "\\'")}'") {
          edges {
            node {
              id
              title
            }
          }
        }
      }
    `;

    const response = await fetch(graphqlUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Shopify-Access-Token': apiToken,
      },
      body: JSON.stringify({ query }),
    });

    if (!response.ok) {
      return { exists: false };
    }

    const data = await response.json();
    if (data.data?.collections?.edges?.length > 0) {
      // Check for exact title match (case-insensitive)
      const exactMatch = data.data.collections.edges.find((edge: any) => 
        edge.node.title.toLowerCase() === title.toLowerCase()
      );
      
      if (exactMatch) {
        const collectionId = exactMatch.node.id;
        const numericId = collectionId ? parseInt(collectionId.split('/').pop() || '0') : undefined;
        return { exists: true, collectionId: numericId };
      }
    }

    return { exists: false };
  } catch (error) {
    console.error('Error checking collection by title:', error);
    return { exists: false };
  }
}

// Helper function to check if a collection exists by ID (source ID stored in metafield)
async function checkCollectionById(
  storeDomain: string,
  apiToken: string,
  sourceId: string | number
): Promise<{ exists: boolean; collectionId?: number }> {
  if (!sourceId) return { exists: false };

  try {
    const graphqlUrl = `https://${storeDomain}/admin/api/2024-01/graphql.json`;
    const query = `
      query {
        collections(first: 250, query: "metafield:custom.source_id:'${sourceId}'") {
          edges {
            node {
              id
              title
            }
          }
        }
      }
    `;

    const response = await fetch(graphqlUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Shopify-Access-Token': apiToken,
      },
      body: JSON.stringify({ query }),
    });

    if (!response.ok) {
      return { exists: false };
    }

    const data = await response.json();
    if (data.data?.collections?.edges?.length > 0) {
      const collectionId = data.data.collections.edges[0].node.id;
      const numericId = collectionId ? parseInt(collectionId.split('/').pop() || '0') : undefined;
      return { exists: true, collectionId: numericId };
    }

    return { exists: false };
  } catch (error) {
    console.error('Error checking collection by ID:', error);
    return { exists: false };
  }
}

// Helper function to upload a single product with duplicate checking
async function uploadProductWithDuplicateCheck(
  storeDomain: string,
  apiToken: string,
  product: any,
  priceMultiplier: number = 1
): Promise<{ success: boolean; productId?: number; skipped?: boolean; reason?: string }> {
  const productTitle = product.title || 'Untitled Product';
  const productId = product.id?.toString() || '';

  // Check for duplicates by title OR by ID
  let duplicateFound = false;
  let duplicateReason = '';
  let existingProductId: number | undefined;

  // First check by title
  const titleCheck = await checkProductByTitle(storeDomain, apiToken, productTitle);
  if (titleCheck.exists) {
    duplicateFound = true;
    duplicateReason = `Duplicate found by title: "${productTitle}"`;
    existingProductId = titleCheck.productId;
  }

  // If not found by title, check by ID
  if (!duplicateFound && productId) {
    const idCheck = await checkProductById(storeDomain, apiToken, productId);
    if (idCheck.exists) {
      duplicateFound = true;
      duplicateReason = `Duplicate found by ID: ${productId}`;
      existingProductId = idCheck.productId;
    }
  }

  if (duplicateFound) {
    return { success: false, skipped: true, reason: duplicateReason, productId: existingProductId };
  }

  // Upload product
  try {
    // Build options array from product.options if available
    const options = product.options && Array.isArray(product.options) && product.options.length > 0
      ? product.options.map((opt: any) => ({
          name: opt.name || 'Option',
          values: opt.values && Array.isArray(opt.values) ? opt.values : [],
        }))
      : [];

    const shopifyProduct = {
      product: {
        title: productTitle,
        body_html: product.body_html || product.description || '',
        vendor: product.vendor || '',
        product_type: product.product_type || product.type || '',
        tags: product.tags ? (Array.isArray(product.tags) ? product.tags.join(', ') : product.tags) : '',
        options: options.length > 0 ? options : undefined,
        variants: product.variants && product.variants.length > 0
          ? product.variants.map((variant: any) => {
              const originalPrice = parseFloat(variant.price || '0.00');
              const multipliedPrice = (originalPrice * priceMultiplier).toFixed(2);
              return {
                price: multipliedPrice,
                sku: variant.sku || '',
                inventory_quantity: variant.inventory_quantity || 0,
                weight: variant.weight || 0,
                weight_unit: variant.weight_unit || 'kg',
                requires_shipping: variant.requires_shipping !== undefined ? variant.requires_shipping : true,
                taxable: variant.taxable !== undefined ? variant.taxable : true,
                option1: variant.option1 || null,
                option2: variant.option2 || null,
                option3: variant.option3 || null,
              };
            })
          : [{
              price: (0 * priceMultiplier).toFixed(2),
              sku: '',
              inventory_quantity: 0,
            }],
        images: (() => {
          const imageMap = new Map<string, any>();
          
          // Add product-level images
          if (product.images && product.images.length > 0) {
            product.images.forEach((img: any) => {
              const imageSrc = typeof img === 'string' ? img : (img.src || img);
              if (imageSrc && !imageMap.has(imageSrc)) {
                imageMap.set(imageSrc, {
                  src: imageSrc,
                  alt: (typeof img === 'object' && img.alt) ? img.alt : productTitle,
                });
              }
            });
          }
          
          // Add variant featured images
          if (product.variants && product.variants.length > 0) {
            product.variants.forEach((variant: any) => {
              if (variant.featured_image && variant.featured_image.src) {
                const variantImageSrc = variant.featured_image.src;
                if (!imageMap.has(variantImageSrc)) {
                  imageMap.set(variantImageSrc, {
                    src: variantImageSrc,
                    alt: variant.featured_image.alt || variant.title || productTitle,
                  });
                }
              }
            });
          }
          
          return Array.from(imageMap.values()).map(img => ({
            src: img.src,
            alt: img.alt,
          }));
        })(),
            metafields: productId ? [
              {
                namespace: 'custom',
                key: 'source_id',
                value: productId,
                type: 'single_line_text_field',
              }
            ] : [],
      }
    };

    const response = await fetch(`https://${storeDomain}/admin/api/2024-01/products.json`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Shopify-Access-Token': apiToken,
      },
      body: JSON.stringify(shopifyProduct),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.errors || `HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    const createdProduct = data.product;
    const createdProductId = createdProduct?.id;
    
    // Associate variant images with their variants after product creation
    if (createdProductId && product.variants && product.variants.length > 0 && createdProduct.variants) {
      try {
        const apiBaseUrl = `https://${storeDomain}/admin/api/2024-01`;
        
        // Build a map of variant images to variant indices
        const variantImageMap = new Map<number, string>();
        product.variants.forEach((variant: any, index: number) => {
          if (variant.featured_image && variant.featured_image.src) {
            variantImageMap.set(index, variant.featured_image.src);
          }
        });
        
        if (variantImageMap.size > 0) {
          // Get the created product with images
          const productResponse = await fetch(`${apiBaseUrl}/products/${createdProductId}.json`, {
            headers: {
              'X-Shopify-Access-Token': apiToken,
            },
          });
          
          if (productResponse.ok) {
            const productData = await productResponse.json();
            const createdImages = productData.product?.images || [];
            
            // Match and update variant images
            variantImageMap.forEach((imageSrc, variantIndex) => {
              const createdVariant = createdProduct.variants[variantIndex];
              if (!createdVariant?.id) return;
              
              // Find matching image (by URL)
              const imageToUpdate = createdImages.find((img: any) => {
                const imgSrc = img.src || '';
                return imgSrc === imageSrc || imgSrc.includes(imageSrc.split('/').pop()?.split('?')[0] || '');
              });
              
              if (imageToUpdate?.id) {
                // Update image to associate with variant
                fetch(`${apiBaseUrl}/products/${createdProductId}/images/${imageToUpdate.id}.json`, {
                  method: 'PUT',
                  headers: {
                    'Content-Type': 'application/json',
                    'X-Shopify-Access-Token': apiToken,
                  },
                  body: JSON.stringify({
                    image: {
                      variant_ids: [createdVariant.id],
                    },
                  }),
                }).catch(() => {}); // Don't fail if image update fails
              }
            });
          }
        }
      } catch (error) {
        console.error(`Error associating variant images for ${productTitle}:`, error);
        // Don't fail the upload if image association fails
      }
    }
    
    return { success: true, productId: createdProductId };
  } catch (error: any) {
    return { success: false, skipped: false, reason: error.message };
  }
}

export async function POST(request: NextRequest) {
  console.log("Upload collections route - with duplicate checking and auto product upload");
  try {
    const { collections, sourceStoreUrl, shopifyStoreDomain, shopifyAdminApiToken, priceMultiplier = 1 } = await request.json();
    
    if (!shopifyStoreDomain || !shopifyAdminApiToken) {
      return NextResponse.json(
        { error: 'Shopify Store Domain and Admin API Token are required.' },
        { status: 400 }
      );
    }
    
    if (!collections || !Array.isArray(collections) || collections.length === 0) {
      return NextResponse.json(
        { error: 'Collections array is required and must not be empty.' },
        { status: 400 }
      );
    }

    const storeDomain = shopifyStoreDomain.replace(/^https?:\/\//, '').replace(/\/$/, '');
    // Use custom_collections endpoint for creating custom collections
    const apiUrl = `https://${storeDomain}/admin/api/2024-01/custom_collections.json`;

    const results = [];
    const errors = [];
    const skipped = [];
    const productUploadResults: any[] = [];

    // Process collections one by one
    for (const collection of collections) {
      try {
        const collectionTitle = collection.title || 'Untitled Collection';
        const collectionId = collection.id?.toString() || '';
        const collectionHandle = collection.handle || '';

        // Check for duplicates by title OR by ID
        let duplicateFound = false;
        let duplicateReason = '';
        let existingCollectionId: number | undefined;

        // First check by title
        const titleCheck = await checkCollectionByTitle(storeDomain, shopifyAdminApiToken, collectionTitle);
        if (titleCheck.exists) {
          duplicateFound = true;
          duplicateReason = `Duplicate found by title: "${collectionTitle}"`;
          existingCollectionId = titleCheck.collectionId;
        }

        // If not found by title, check by ID
        if (!duplicateFound && collectionId) {
          const idCheck = await checkCollectionById(storeDomain, shopifyAdminApiToken, collectionId);
          if (idCheck.exists) {
            duplicateFound = true;
            duplicateReason = `Duplicate found by ID: ${collectionId}`;
            existingCollectionId = idCheck.collectionId;
          }
        }

        if (duplicateFound) {
          skipped.push({
            collection: collectionTitle,
            reason: duplicateReason,
            existingCollectionId: existingCollectionId,
          });
          continue;
        }

        // Upload custom collection
        // Custom collections use a different format than smart collections
        const shopifyCollection: any = {
          custom_collection: {
            title: collectionTitle,
            handle: collectionHandle || collectionTitle.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, ''),
            body_html: collection.body_html || collection.description || '',
            published: true,
          }
        };

        // Add image if available
        if (collection.images) {
          const imageSrc = typeof collection.images === 'string' 
            ? collection.images 
            : (collection.images.src || collection.images);
          if (imageSrc) {
            shopifyCollection.custom_collection.image = { src: imageSrc };
          }
        }

        console.log(`Uploading collection: ${collectionTitle}`, JSON.stringify(shopifyCollection, null, 2));

        const collectionResponse = await fetch(apiUrl, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-Shopify-Access-Token': shopifyAdminApiToken,
          },
          body: JSON.stringify(shopifyCollection),
        });

        if (!collectionResponse.ok) {
          const errorText = await collectionResponse.text();
          let errorData;
          try {
            errorData = JSON.parse(errorText);
          } catch {
            errorData = { message: errorText };
          }
          
          const errorMessage = errorData.errors 
            ? (typeof errorData.errors === 'string' 
                ? errorData.errors 
                : (Array.isArray(errorData.errors) 
                    ? errorData.errors.join(', ')
                    : JSON.stringify(errorData.errors)))
            : (errorData.message || `HTTP error! status: ${collectionResponse.status}`);
          
          console.error(`Error uploading collection ${collectionTitle}:`, errorMessage, errorData);
          throw new Error(errorMessage);
        }

        const collectionData = await collectionResponse.json();
        const newCollectionId = collectionData.custom_collection?.id;

        // Add metafield for collection ID after collection is created
        if (newCollectionId && collectionId) {
          try {
            await fetch(`https://${storeDomain}/admin/api/2024-01/metafields.json`, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'X-Shopify-Access-Token': shopifyAdminApiToken,
              },
              body: JSON.stringify({
                metafield: {
                  namespace: 'custom',
                  key: 'source_id',
                  value: collectionId,
                  type: 'single_line_text_field',
                  owner_resource: 'collection',
                  owner_id: newCollectionId,
                },
              }),
            });
          } catch (error) {
            console.error('Error adding metafield to collection:', error);
            // Don't fail the whole upload if metafield fails
          }
        }

        // Fetch products from the collection from source store
        let productsToUpload: any[] = [];
        
        // If collection has products array, use it
        if (collection.products && Array.isArray(collection.products)) {
          productsToUpload = collection.products;
        } else if (sourceStoreUrl && collectionHandle) {
          // Fetch products from the source store collection
          try {
            const sourceStoreDomain = sourceStoreUrl.replace(/^https?:\/\//, '').replace(/\/$/, '');
            const productsUrl = `https://${sourceStoreDomain}/collections/${collectionHandle}/products.json`;
            
            let page = 1;
            let hasMore = true;
            
            while (hasMore) {
              const response = await fetch(`${productsUrl}?page=${page}&limit=250`);
              if (response.ok) {
                const data = await response.json();
                if (data.products && data.products.length > 0) {
                  productsToUpload.push(...data.products);
                  // Check if there are more pages
                  const linkHeader = response.headers.get('link');
                  hasMore = linkHeader?.includes('rel="next"') || data.products.length === 250;
                  page++;
                } else {
                  hasMore = false;
                }
              } else {
                hasMore = false;
              }
            }
          } catch (error) {
            console.error(`Error fetching products for collection ${collectionTitle}:`, error);
          }
        }

        // Upload products from the collection
        const collectionProductResults = {
          collection: collectionTitle,
          collectionId: newCollectionId,
          products: {
            uploaded: 0,
            skipped: 0,
            failed: 0,
            details: [] as any[],
          },
        };

        for (const product of productsToUpload) {
          const productResult = await uploadProductWithDuplicateCheck(storeDomain, shopifyAdminApiToken, product, priceMultiplier);
          
          if (productResult.success && productResult.productId) {
            collectionProductResults.products.uploaded++;
            collectionProductResults.products.details.push({
              product: product.title || 'Untitled Product',
              success: true,
              productId: productResult.productId,
            });

            // Add product to collection using Collects API
            if (newCollectionId) {
              try {
                await fetch(`https://${storeDomain}/admin/api/2024-01/collects.json`, {
                  method: 'POST',
                  headers: {
                    'Content-Type': 'application/json',
                    'X-Shopify-Access-Token': shopifyAdminApiToken,
                  },
                  body: JSON.stringify({
                    collect: {
                      collection_id: newCollectionId,
                      product_id: productResult.productId,
                    },
                  }),
                });
              } catch (error) {
                console.error('Error adding product to collection:', error);
              }
            }
          } else if (productResult.skipped) {
            collectionProductResults.products.skipped++;
            collectionProductResults.products.details.push({
              product: product.title || 'Untitled Product',
              skipped: true,
              reason: productResult.reason,
              productId: productResult.productId,
            });

            // If product exists, still try to add it to collection
            if (productResult.productId && newCollectionId) {
              try {
                await fetch(`https://${storeDomain}/admin/api/2024-01/collects.json`, {
                  method: 'POST',
                  headers: {
                    'Content-Type': 'application/json',
                    'X-Shopify-Access-Token': shopifyAdminApiToken,
                  },
                  body: JSON.stringify({
                    collect: {
                      collection_id: newCollectionId,
                      product_id: productResult.productId,
                    },
                  }),
                });
              } catch (error) {
                console.error('Error adding existing product to collection:', error);
              }
            }
          } else {
            collectionProductResults.products.failed++;
            collectionProductResults.products.details.push({
              product: product.title || 'Untitled Product',
              error: productResult.reason || 'Unknown error',
            });
          }
        }

        productUploadResults.push(collectionProductResults);

        results.push({
          collection: collectionTitle,
          success: true,
          collectionId: newCollectionId,
          productsUploaded: collectionProductResults.products.uploaded,
          productsSkipped: collectionProductResults.products.skipped,
          productsFailed: collectionProductResults.products.failed,
        });
      } catch (error: any) {
        console.error(`Error uploading collection ${collection.title || 'Untitled Collection'}:`, error);
        errors.push({
          collection: collection.title || 'Untitled Collection',
          error: error.message || error.toString() || 'Unknown error',
          details: error.stack || undefined,
        });
      }
    }

    return NextResponse.json({
      success: true,
      uploaded: results.length,
      skippedCount: skipped.length,
      failed: errors.length,
      results,
      skipped,
      errors,
      productUploadResults,
    });
  } catch (error: any) {
    console.error('Upload error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to upload collections' },
      { status: 500 }
    );
  }
}


