// Open Food Facts API v2 Lookup Service
// Used only as a secondary lookup when a scanned barcode is not in Firestore.
// IMPORTANT: Never invent selling price or stock quantity from Open Food Facts data.

const OPEN_FOOD_FACTS_ENDPOINT = 'https://world.openfoodfacts.org/api/v2/product';
const REQUEST_TIMEOUT_MS = 10000;

function extractPrimaryCategory(product) {
  if (typeof product?.categories === 'string' && product.categories.trim()) {
    const first = product.categories.split(',')[0].trim();
    if (first) return first;
  }
  if (Array.isArray(product?.categories_tags) && product.categories_tags.length > 0) {
    const tag = String(product.categories_tags[0])
      .replace(/^[a-z]{2}:/, '')
      .replace(/-/g, ' ')
      .trim();
    if (tag) {
      return tag.charAt(0).toUpperCase() + tag.slice(1);
    }
  }
  return '';
}

/**
 * Fetches product metadata from Open Food Facts by barcode.
 * Returns null if the product is not found (status === 0 or 404).
 * Throws an Error on network failures or invalid API responses.
 */
export async function fetchOpenFoodFactsProduct(barcode) {
  const cleaned = String(barcode || '').trim();
  if (!cleaned) return null;

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(
      `${OPEN_FOOD_FACTS_ENDPOINT}/${encodeURIComponent(cleaned)}.json`,
      {
        method: 'GET',
        headers: {
          Accept: 'application/json',
        },
        signal: controller.signal,
      }
    );

    if (response.status === 404) {
      return null;
    }

    if (!response.ok) {
      throw new Error(`Open Food Facts API returned status ${response.status}.`);
    }

    const data = await response.json();
    if (!data || data.status !== 1 || !data.product) {
      return null;
    }

    const p = data.product;
    const name =
      (p.product_name_en && String(p.product_name_en).trim()) ||
      (p.product_name && String(p.product_name).trim()) ||
      (p.generic_name && String(p.generic_name).trim()) ||
      '';

    if (!name) {
      return null;
    }

    const brand =
      typeof p.brands === 'string' && p.brands.trim()
        ? p.brands.split(',')[0].trim()
        : '';

    const image =
      p.image_front_url || p.image_url || p.image_front_small_url || p.image_small_url || '';

    const category = extractPrimaryCategory(p);
    const quantity = typeof p.quantity === 'string' ? p.quantity.trim() : '';

    return {
      barcode: String(data.code || cleaned),
      name,
      brand,
      category,
      image,
      unit: quantity,
      source: 'openfoodfacts',
    };
  } catch (error) {
    if (error?.name === 'AbortError') {
      throw new Error('Open Food Facts lookup timed out. Please try again.');
    }
    throw new Error(
      error?.message || 'Network error while reaching Open Food Facts API.'
    );
  } finally {
    clearTimeout(timeoutId);
  }
}
