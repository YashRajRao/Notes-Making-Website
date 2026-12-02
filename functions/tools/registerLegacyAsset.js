// Run only by a trusted project administrator AFTER independently verifying
// the real owner and backups. This is deliberately not an HTTP function.
import process from 'node:process';
import { initializeApp } from 'firebase-admin/app';
import { getFirestore, FieldValue } from 'firebase-admin/firestore';
import { createCloudinaryService } from '../cloudinaryService.js';
import { createLegacyMigration } from '../legacyMigration.js';

const [uid, conceptId, resourceType, publicId, confirmation] = process.argv.slice(2);
if (confirmation !== '--i-verified-ownership') {
  console.error('Usage: node functions/tools/registerLegacyAsset.js <uid> <concept-id> <image|raw> <public-id> --i-verified-ownership');
  process.exitCode = 1;
} else {
  try {
    initializeApp();
    const db = getFirestore();
    const timestamp = () => FieldValue.serverTimestamp();
    const provider = createCloudinaryService({ db, HttpsError: Error, serverTimestamp: timestamp, cloudName: process.env.CLOUDINARY_CLOUD_NAME, apiKey: process.env.CLOUDINARY_API_KEY, apiSecret: process.env.CLOUDINARY_API_SECRET });
    const migrate = createLegacyMigration({ db, lookupAsset: provider.lookup, serverTimestamp: timestamp, cloudName: process.env.CLOUDINARY_CLOUD_NAME });
    const result = await migrate({ uid, conceptId, publicId, resourceType, confirmed: true });
    console.log(`Legacy attachment registered for concept ${result.conceptId}; asset ID ${result.assetId}.`);
  } catch (error) {
    console.error(`Registration stopped: ${error.message}`);
    process.exitCode = 1;
  }
}
