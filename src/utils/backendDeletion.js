// Opt in only after the backend AND matching Firestore rules are deployed.
export const backendDeletionEnabled = import.meta.env.VITE_ENABLE_SAFE_DELETION === 'true';

async function call(name, data) {
  const [{ getFunctions, httpsCallable }, { default: app }] = await Promise.all([
    import('firebase/functions'), import('../config/firebase'),
  ]);
  const region = import.meta.env.VITE_FIREBASE_FUNCTIONS_REGION || 'us-central1';
  const response = await httpsCallable(getFunctions(app, region), name, { timeout: 550000 })(data);
  return response.data;
}
export const deleteWithBackend = (kind, id) => call('deleteWorkspaceItem', { kind, id });
export const cancelBackendDeletion = () => call('cancelWorkspaceDeletion', {});
export const managedCloudinaryEnabled = backendDeletionEnabled && import.meta.env.VITE_ENABLE_MANAGED_CLOUDINARY === 'true';
export const uploadManagedCloudinary = (payload) => call('uploadManagedCloudinary', payload);

// The default Spark-compatible flow removes Firestore records only. Do not
// imply that externally hosted media is deleted or that URLs stop working.
export const deletionConfirmationWarning = backendDeletionEnabled
  ? 'Verified uploaded files require configured secure cleanup; unverified files block deletion. External links cannot be deleted by this app.'
  : 'Uploaded files and images are NOT deleted from Cloudinary or other storage. Their links may still work, and file references in these notes will be lost.';
