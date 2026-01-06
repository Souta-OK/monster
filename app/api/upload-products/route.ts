import { NextRequest, NextResponse } from 'next/server';

// Helper function to check if a product exists by title
async function checkProductByTitle(
  storeDomain: string,
  apiToken: string,
  title: string
): Promise<{ exists: boolean; productId?: number }> {
  if (!title) return { exists: false };

  try {
    // Search products by title using GraphQL
    const graphqlUrl = `https://${storeDomain}/admin/api/2024-10/graphql.json`;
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
    const graphqlUrl = `https://${storeDomain}/admin/api/2024-10/graphql.json`;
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

export async function POST(request: NextRequest) {
  console.log("Upload products route - with duplicate checking");
  try {
    const { products, shopifyStoreDomain, shopifyAdminApiToken, priceMultiplier = 1 } = await request.json();
    
    if (!shopifyStoreDomain || !shopifyAdminApiToken) {
      return NextResponse.json(
        { error: 'Shopify Store Domain and Admin API Token are required.' },
        { status: 400 }
      );
    }
    
    if (!products || !Array.isArray(products) || products.length === 0) {
      return NextResponse.json(
        { error: 'Products array is required and must not be empty.' },
        { status: 400 }
      );
    }

    // Remove protocol if present and ensure proper format
    const storeDomain = shopifyStoreDomain.replace(/^https?:\/\//, '').replace(/\/$/, '');
    const apiUrl = `https://${storeDomain}/admin/api/2024-10/products.json`;

    const results = [];
    const errors = [];
    const skipped = [];

    // Upload products one by one with duplicate checking
    for (const product of products) {
      try {
        const productTitle = product.title || 'Untitled Product';
        const productId = product.id?.toString() || '';

        // Check for duplicates by title OR by ID
        let duplicateFound = false;
        let duplicateReason = '';
        let existingProductId: number | undefined;

        // First check by title
        const titleCheck = await checkProductByTitle(storeDomain, shopifyAdminApiToken, productTitle);
        if (titleCheck.exists) {
          duplicateFound = true;
          duplicateReason = `Duplicate found by title: "${productTitle}"`;
          existingProductId = titleCheck.productId;
        }

        // If not found by title, check by ID
        if (!duplicateFound && productId) {
          const idCheck = await checkProductById(storeDomain, shopifyAdminApiToken, productId);
          if (idCheck.exists) {
            duplicateFound = true;
            duplicateReason = `Duplicate found by ID: ${productId}`;
            existingProductId = idCheck.productId;
          }
        }

        if (duplicateFound) {
          skipped.push({
            product: productTitle,
            reason: duplicateReason,
            existingProductId: existingProductId,
          });
          continue;
        }

        // Transform product data to Shopify format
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
                      variantIndex: null, // Will be set after creation
                    });
                  }
                });
              }
              
              // Add variant featured images and track which variant they belong to
              if (product.variants && product.variants.length > 0) {
                product.variants.forEach((variant: any, variantIndex: number) => {
                  if (variant.featured_image && variant.featured_image.src) {
                    const variantImageSrc = variant.featured_image.src;
                    if (!imageMap.has(variantImageSrc)) {
                      imageMap.set(variantImageSrc, {
                        src: variantImageSrc,
                        alt: variant.featured_image.alt || variant.title || productTitle,
                        variantIndex: variantIndex, // Track which variant this image belongs to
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
            // Store product ID in metafield for future duplicate checking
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

        const response = await fetch(apiUrl, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-Shopify-Access-Token': shopifyAdminApiToken,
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
            // Build a map of variant images to variant indices
            const variantImageMap = new Map<number, string>();
            product.variants.forEach((variant: any, index: number) => {
              if (variant.featured_image && variant.featured_image.src) {
                variantImageMap.set(index, variant.featured_image.src);
              }
            });
            
            if (variantImageMap.size > 0) {
              // Get the created product with images
              const productResponse = await fetch(`${apiUrl.replace('/products.json', '')}/products/${createdProductId}.json`, {
                headers: {
                  'X-Shopify-Access-Token': shopifyAdminApiToken,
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
                    fetch(`${apiUrl.replace('/products.json', '')}/products/${createdProductId}/images/${imageToUpdate.id}.json`, {
                      method: 'PUT',
                      headers: {
                        'Content-Type': 'application/json',
                        'X-Shopify-Access-Token': shopifyAdminApiToken,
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
        
        results.push({
          product: productTitle,
          success: true,
          shopifyProductId: createdProductId,
        });
      } catch (error: any) {
        errors.push({
          product: product.title || 'Untitled Product',
          error: error.message || 'Unknown error',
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
    });
  } catch (error: any) {
    console.error('Upload error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to upload products' },
      { status: 500 }
    );
  }
}

