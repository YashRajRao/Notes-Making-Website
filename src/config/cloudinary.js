
const cloudinaryConfig = {
  cloudName: import.meta.env.VITE_CLOUDINARY_CLOUD_NAME,
  uploadPreset: import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET,
  apiKey: import.meta.env.VITE_CLOUDINARY_API_KEY,
};

// Validate configuration on load
const validateConfig = () => {
  const missing = [];
  
  if (!cloudinaryConfig.cloudName) missing.push('VITE_CLOUDINARY_CLOUD_NAME');
  if (!cloudinaryConfig.uploadPreset) missing.push('VITE_CLOUDINARY_UPLOAD_PRESET');
  
  if (missing.length > 0) {
    console.error('❌ Missing Cloudinary config:', missing);
    throw new Error(`Cloudinary configuration incomplete. Missing: ${missing.join(', ')}`);
  }
  
  console.log('✅ Cloudinary configured successfully');
  return true;
};

// Run validation
validateConfig();

// Export configuration
export { cloudinaryConfig };

// Upload URL
export const CLOUDINARY_UPLOAD_URL = `https://api.cloudinary.com/v1_1/${cloudinaryConfig.cloudName}/auto/upload`;

// File size limits (10MB)
export const MAX_FILE_SIZE = 10 * 1024 * 1024;

// Allowed types
export const ALLOWED_IMAGE_TYPES = [
  'image/jpeg',
  'image/jpg', 
  'image/png',
  'image/gif',
  'image/webp',
  'image/svg+xml'
];

export const ALLOWED_FILE_TYPES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'text/plain',
  'text/csv'
];

export default cloudinaryConfig;