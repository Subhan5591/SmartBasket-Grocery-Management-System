
import { readFile } from 'node:fs/promises';
import { initializeApp, cert } from 'firebase-admin/app';
import { getFirestore, FieldValue } from 'firebase-admin/firestore';
import { NEW_CATALOG_PRODUCTS } from '../src/data/products.js';

const SERVICE_ACCOUNT_PATH =
  'C:/Users/subha/Documents/firebase-keys/smartbasket-admin.json';

async function main() {
  const serviceAccount = JSON.parse(
    await readFile(SERVICE_ACCOUNT_PATH, 'utf8')
  );

  initializeApp({
    credential: cert(serviceAccount),
  });

  const db = getFirestore();
  const batch = db.batch();

  let addedCount = 0;
  let skippedCount = 0;

  for (const product of NEW_CATALOG_PRODUCTS) {
    const productRef = db.collection('products').doc(product.id);
    const existing = await productRef.get();

    if (existing.exists) {
      console.log(`SKIPPED: ${product.name} already exists`);
      skippedCount++;
      continue;
    }

    const { id, ...productData } = product;

    batch.create(productRef, {
      ...productData,
      createdAt: FieldValue.serverTimestamp(),
    });

    addedCount++;
  }

  if (addedCount > 0) {
    await batch.commit();
  }

  console.log('\nCatalog sync completed!');
  console.log('Added:', addedCount);
  console.log('Skipped:', skippedCount);
  console.log('Total:', addedCount + skippedCount);

  await (await import('firebase-admin/app')).deleteApp(
    (await import('firebase-admin/app')).getApp()
  );
}

main().catch((error) => {
  console.error('Catalog sync failed:', error);
  process.exitCode = 1;
});
