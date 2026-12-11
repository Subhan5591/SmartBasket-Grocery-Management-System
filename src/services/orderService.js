
import {
  collection,
  doc,
  getDoc,
  getDocs,
  runTransaction,
  query,
  where,
  limit,
  serverTimestamp,
} from 'firebase/firestore';

import { db, isFirebaseConfigured } from '../firebase';

const VALID_PAYMENT_STATUS = ['pending', 'paid', 'failed'];

function ensureDbReady() {
  if (!isFirebaseConfigured || !db) {
    throw new Error('Firebase Firestore is not configured.');
  }
}

function validateCart(cartItems) {
  if (!Array.isArray(cartItems) || cartItems.length === 0) {
    throw new Error('Your cart is empty.');
  }

  const merged = new Map();

  for (const item of cartItems) {
    const productId = String(item.productId || '').trim();
    const barcode = String(item.barcode || '').trim();
    const name = String(item.name || '').trim();
    const quantity = Number(item.quantity);

    if (!productId) {
      throw new Error('A product in your cart has an invalid ID.');
    }

    if (!Number.isInteger(quantity) || quantity <= 0) {
      throw new Error('Product quantity must be a positive whole number.');
    }

    const previous = merged.get(productId);

    merged.set(productId, {
      quantity: (previous?.quantity || 0) + quantity,
      barcode: previous?.barcode || barcode,
      name: previous?.name || name,
    });
  }

  return merged;
}

/**
 * Resolve a cart product to its Firestore document.
 * First checks the cart ID, then falls back to its barcode.
 */
async function resolveProductReference(productId, item) {
  const productRef = doc(db, 'products', productId);
  const productSnapshot = await getDoc(productRef);

  if (productSnapshot.exists()) {
    return productRef;
  }

  if (!item.barcode) {
    return productRef;
  }

  const barcodeQuery = query(
    collection(db, 'products'),
    where('barcode', '==', item.barcode),
    limit(1)
  );

  const barcodeSnapshot = await getDocs(barcodeQuery);

  if (!barcodeSnapshot.empty) {
    return barcodeSnapshot.docs[0].ref;
  }

  return productRef;
}

/**
 * Place an order using a Firestore transaction.
 *
 * Stock deduction and order creation happen atomically.
 * Prices are read from Firestore, not trusted from the cart.
 */
export async function placeOrder(
  userId,
  cartItems,
  paymentStatus = 'pending',
  orderDetails = {}
) {
  ensureDbReady();

  if (!userId) {
    throw new Error('Please log in before placing an order.');
  }

  if (!VALID_PAYMENT_STATUS.includes(paymentStatus)) {
    throw new Error('Invalid payment status.');
  }

  const mergedItems = validateCart(cartItems);

  const paymentMethod = orderDetails.paymentMethod || 'demo-upi';
  const orderStatus =
    orderDetails.orderStatus || 'Placed (Demo Payment Pending)';

  // Resolve product document references before the transaction.
  const entries = await Promise.all(
    [...mergedItems.entries()].map(async ([productId, item]) => ({
      ref: await resolveProductReference(productId, item),
      item,
    }))
  );

  const orderRef = doc(collection(db, 'orders'));

  const result = await runTransaction(db, async (transaction) => {
    // All Firestore reads must happen before writes.
    const productSnapshots = await Promise.all(
      entries.map(async ({ ref, item }) => ({
        ref,
        item,
        snapshot: await transaction.get(ref),
      }))
    );

    const resolvedProducts = new Map();

    for (const { ref, item, snapshot } of productSnapshots) {
      if (!snapshot.exists()) {
        throw new Error(
          `"${item.name || 'A product'}" is not available in Firestore. ` +
          'The product catalog must be synced before checkout.'
        );
      }

      const product = snapshot.data();
      const stock = Number(product.stock);
      const price = Number(product.price);

      if (!Number.isInteger(stock) || stock < 0) {
        throw new Error(
          `Invalid stock information for "${product.name}".`
        );
      }

      if (!Number.isFinite(price) || price < 0) {
        throw new Error(
          `Invalid price information for "${product.name}".`
        );
      }

      const existing = resolvedProducts.get(snapshot.id);

      resolvedProducts.set(snapshot.id, {
        ref,
        product,
        quantity: (existing?.quantity || 0) + item.quantity,
      });
    }

    // Validate every product before making any changes.
    const orderItems = [];
    const productIds = [];
    let total = 0;

    for (const [productId, entry] of resolvedProducts) {
      const { product, quantity } = entry;

      if (product.stock < quantity) {
        throw new Error(
          `Not enough stock for "${product.name}". ` +
          `Available: ${product.stock}, requested: ${quantity}.`
        );
      }

      productIds.push(productId);

      orderItems.push({
        productId,
        barcode: String(product.barcode || ''),
        name: String(product.name || ''),
        price: Number(product.price),
        quantity,
      });

      total += Number(product.price) * quantity;
    }

    const verifiedTotal = Math.round(total * 100) / 100;

    if (verifiedTotal <= 0) {
      throw new Error('Order total must be greater than zero.');
    }

    // All reads are complete. Now perform the writes.
    for (const { ref, product, quantity } of resolvedProducts.values()) {
      transaction.update(ref, {
        stock: product.stock - quantity,
      });
    }

    transaction.set(orderRef, {
      userId,

      customerName: String(orderDetails.customerName || '').trim(),
      customerEmail: String(orderDetails.customerEmail || '').trim(),
      customerPhone: String(orderDetails.customerPhone || '').trim(),

      productIds,
      items: orderItems,
      total: verifiedTotal,

      paymentMethod,
      paymentStatus,
      orderStatus,

      pickupType: orderDetails.pickupType || 'express-exit',
      notes: String(orderDetails.notes || '').trim(),

      isDemoOrder: true,
      createdAt: serverTimestamp(),
    });

    return {
      total: verifiedTotal,
      items: orderItems,
      productIds,
    };
  });

  return {
    orderId: orderRef.id,
    total: result.total,
    items: result.items,
    productIds: result.productIds,

    paymentMethod,
    paymentStatus,
    orderStatus,

    customerName: String(orderDetails.customerName || '').trim(),
    customerEmail: String(orderDetails.customerEmail || '').trim(),
    customerPhone: String(orderDetails.customerPhone || '').trim(),
  };
}

/**
 * Confirm a simulated UPI payment.
 * This is a demo action, not proof of a real payment.
 */
export async function markDemoPaymentSuccessful(userId, orderId) {
  ensureDbReady();

  if (!userId) {
    throw new Error('Please log in to confirm demo payment.');
  }

  if (!orderId) {
    throw new Error('Order ID is required.');
  }

  const orderRef = doc(db, 'orders', orderId);

  return runTransaction(db, async (transaction) => {
    const snapshot = await transaction.get(orderRef);

    if (!snapshot.exists()) {
      throw new Error('Order not found.');
    }

    const order = snapshot.data();

    if (order.userId !== userId) {
      throw new Error('You are not allowed to update this order.');
    }

    if (
      order.isDemoOrder !== true ||
      order.paymentMethod !== 'demo-upi'
    ) {
      throw new Error('This is not a UPI demo order.');
    }

    if (order.paymentStatus === 'paid') {
      return {
        paymentStatus: 'paid',
        orderStatus: order.orderStatus,
      };
    }

    if (order.paymentStatus !== 'pending') {
      throw new Error(
        `Cannot confirm payment from status "${order.paymentStatus}".`
      );
    }

    const orderStatus = 'Paid (Demo)';

    transaction.update(orderRef, {
      paymentStatus: 'paid',
      orderStatus,
      demoPaymentConfirmedAt: serverTimestamp(),
    });

    return {
      paymentStatus: 'paid',
      orderStatus,
    };
  });
}

/**
 * Get orders belonging to one customer.
 */
export async function getOrdersByUser(userId) {
  ensureDbReady();

  if (!userId) return [];

  const ordersQuery = query(
    collection(db, 'orders'),
    where('userId', '==', userId)
  );

  const snapshot = await getDocs(ordersQuery);

  return snapshot.docs
    .map((document) => ({
      id: document.id,
      ...document.data(),
    }))
    .sort(
      (a, b) =>
        (b.createdAt?.seconds || 0) -
        (a.createdAt?.seconds || 0)
    );
}

/**
 * Get all orders.
 * Requires separate admin-only Firestore permissions.
 */
export async function getAllOrders() {
  ensureDbReady();

  const snapshot = await getDocs(collection(db, 'orders'));

  return snapshot.docs
    .map((document) => ({
      id: document.id,
      ...document.data(),
    }))
    .sort(
      (a, b) =>
        (b.createdAt?.seconds || 0) -
        (a.createdAt?.seconds || 0)
    );
}

/**
 * Get one order by ID.
 */
export async function getOrderById(orderId) {
  ensureDbReady();

  if (!orderId) return null;

  try {
    const snapshot = await getDoc(
      doc(db, 'orders', orderId)
    );

    return snapshot.exists()
      ? { id: snapshot.id, ...snapshot.data() }
      : null;
  } catch (error) {
    if (error.code === 'permission-denied') {
      return null;
    }

    throw error;
  }
}
