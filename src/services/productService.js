
// Product CRUD + stock helpers.
// Barcodes are stored and searched as strings.
// New catalog products use stable document IDs matching products.js.

import {
  collection,
  doc,
  addDoc,
  getDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  query,
  where,
  limit,
  setDoc,
  serverTimestamp,
} from 'firebase/firestore';

import { db, isFirebaseConfigured } from '../firebase';
import { NEW_CATALOG_PRODUCTS } from '../data/products';

// ---------------------------------------------
// FIRESTORE COLLECTION
// ---------------------------------------------

function getProductsCollection() {
  if (!isFirebaseConfigured || !db) {
    throw new Error('Firebase Firestore is not configured.');
  }

  return collection(db, 'products');
}

// ---------------------------------------------
// VALIDATION
// ---------------------------------------------

function validateProductNumbers(price, stock) {
  const numericPrice = Number(price);
  const numericStock = Number(stock);

  if (!Number.isFinite(numericPrice) || numericPrice < 0) {
    throw new Error('Price must be a valid non-negative number.');
  }

  if (!Number.isFinite(numericStock) || numericStock < 0) {
    throw new Error('Stock must be a valid non-negative number.');
  }

  return {
    price: numericPrice,
    stock: Math.floor(numericStock),
  };
}

// ---------------------------------------------
// ADD PRODUCT
// ---------------------------------------------

/**
 * Add a product.
 * Returns its Firestore document ID.
 *
 * This operation requires appropriate admin permissions
 * in Firestore security rules.
 */
export async function addProduct({
  barcode,
  name,
  price,
  stock,
  category,
  image,
  unit,
  description,
  brand,
}) {
  const productsRef = getProductsCollection();

  const code = String(barcode || '').trim();
  const productName = String(name || '').trim();

  if (!code || !productName) {
    throw new Error('Barcode and name are required.');
  }

  const numbers = validateProductNumbers(price, stock);

  const existing = await getProductByBarcode(code);

  if (existing) {
    throw new Error(
      `A product with barcode ${code} already exists.`
    );
  }

  const payload = {
    barcode: code,
    name: productName,
    price: numbers.price,
    stock: numbers.stock,
    createdAt: serverTimestamp(),
  };

  if (category) payload.category = String(category).trim();
  if (image) payload.image = String(image).trim();
  if (unit) payload.unit = String(unit).trim();
  if (description) payload.description = String(description).trim();
  if (brand) payload.brand = String(brand).trim();

  const productRef = await addDoc(productsRef, payload);

  return productRef.id;
}

// ---------------------------------------------
// GET ALL PRODUCTS
// ---------------------------------------------

export async function getProducts() {
  const productsRef = getProductsCollection();
  const snapshot = await getDocs(productsRef);

  return snapshot.docs.map((document) => ({
    id: document.id,
    ...document.data(),
  }));
}

// ---------------------------------------------
// GET PRODUCT BY ID
// ---------------------------------------------

export async function getProductById(productId) {
  getProductsCollection();

  const productRef = doc(db, 'products', productId);
  const snapshot = await getDoc(productRef);

  if (!snapshot.exists()) {
    return null;
  }

  return {
    id: snapshot.id,
    ...snapshot.data(),
  };
}

// ---------------------------------------------
// GET PRODUCT BY BARCODE
// ---------------------------------------------

export async function getProductByBarcode(barcode) {
  const productsRef = getProductsCollection();

  const code = String(barcode || '').trim();

  if (!code) return null;

  const productQuery = query(
    productsRef,
    where('barcode', '==', code),
    limit(1)
  );

  const snapshot = await getDocs(productQuery);

  if (snapshot.empty) {
    return null;
  }

  const document = snapshot.docs[0];

  return {
    id: document.id,
    ...document.data(),
  };
}

// ---------------------------------------------
// UPDATE PRODUCT
// ---------------------------------------------

export async function updateProduct(productId, updates) {
  getProductsCollection();

  const allowed = {};

  if (updates.name !== undefined) {
    allowed.name = String(updates.name).trim();
  }

  if (updates.price !== undefined) {
    const price = Number(updates.price);

    if (!Number.isFinite(price) || price < 0) {
      throw new Error('Price cannot be negative or invalid.');
    }

    allowed.price = price;
  }

  if (updates.stock !== undefined) {
    const stock = Number(updates.stock);

    if (!Number.isFinite(stock) || stock < 0) {
      throw new Error('Stock cannot be negative or invalid.');
    }

    allowed.stock = Math.floor(stock);
  }

  if (Object.keys(allowed).length === 0) {
    throw new Error('Nothing to update.');
  }

  await updateDoc(
    doc(db, 'products', productId),
    allowed
  );
}

// ---------------------------------------------
// DELETE PRODUCT
// ---------------------------------------------

export async function deleteProduct(productId) {
  getProductsCollection();

  await deleteDoc(
    doc(db, 'products', productId)
  );
}

// ---------------------------------------------
// STOCK HELPERS
// ---------------------------------------------

export async function getStock(productId) {
  getProductsCollection();

  const snapshot = await getDoc(
    doc(db, 'products', productId)
  );

  return snapshot.exists()
    ? Number(snapshot.data().stock || 0)
    : 0;
}

export async function hasSufficientStock(productId, quantity) {
  const stock = await getStock(productId);

  return stock >= Number(quantity);
}

// ---------------------------------------------
// SEED EXPANDED CATALOG
// ---------------------------------------------

/**
 * Seeds the 26 new catalog products.
 *
 * IMPORTANT:
 * - Uses item.id as the Firestore document ID.
 * - Does not overwrite an existing document.
 * - Does not duplicate existing barcodes.
 * - Reports conflicts instead of changing existing records.
 *
 * Run only through a trusted, admin-authorized process.
 */
export async function seedExpandedCatalogProducts() {
  getProductsCollection();

  const existingProducts = await getProducts();

  const existingBarcodes = new Map(
    existingProducts
      .filter((item) => item.barcode)
      .map((item) => [
        String(item.barcode).trim(),
        item.id,
      ])
  );

  let addedCount = 0;
  let skippedCount = 0;

  const errors = [];
  const conflicts = [];

  for (const item of NEW_CATALOG_PRODUCTS) {
    try {
      const productId = String(item.id || '').trim();
      const barcode = String(item.barcode || '').trim();

      if (!productId || !barcode || !item.name) {
        throw new Error('Product ID, barcode and name are required.');
      }

      const existingBarcodeId = existingBarcodes.get(barcode);

      // Barcode already belongs to another Firestore document.
      if (existingBarcodeId && existingBarcodeId !== productId) {
        conflicts.push({
          name: item.name,
          barcode,
          existingDocumentId: existingBarcodeId,
          expectedDocumentId: productId,
        });

        skippedCount += 1;
        continue;
      }

      const productRef = doc(db, 'products', productId);
      const existingDocument = await getDoc(productRef);

      // Never overwrite an existing product.
      if (existingDocument.exists()) {
        skippedCount += 1;
        continue;
      }

      const numbers = validateProductNumbers(
        item.price,
        item.stock
      );

      const payload = {
        barcode,
        name: item.name,
        category: item.category || '',
        price: numbers.price,
        stock: numbers.stock,
        unit: item.unit || '',
        image: item.image || '',
        description: item.description || '',
        popular: Boolean(item.popular),
        badge: item.badge || '',
        createdAt: serverTimestamp(),
      };

      // Stable ID: matches item.id from products.js.
      await setDoc(productRef, payload);

      existingBarcodes.set(barcode, productId);
      addedCount += 1;

    } catch (error) {
      errors.push({
        name: item.name || 'Unknown product',
        barcode: item.barcode || '',
        message: error?.message || 'Product could not be added.',
      });
    }
  }

  return {
    addedCount,
    skippedCount,
    conflicts,
    errors,
  };
}
