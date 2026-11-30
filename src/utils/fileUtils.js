import { ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';
import { storage } from '../config/firebase';
import toast from 'react-hot-toast';

// Production logging
const logOperation = (operation, status, details = {}) => {
  const log = {
    operation,
    status,
    timestamp: new Date().toISOString(),
    ...details
  };
  console.log(`[fileUtils] ${operation}:`, log);
  return log;
};

const logError = (operation, error, context = {}) => {
  const errorLog = {
    operation,
    error: error.message,
    code: error.code,
    timestamp: new Date().toISOString(),
    ...context
  };
  console.error(`[fileUtils] ERROR in ${operation}:`, errorLog);
  // TODO: Send to error tracking service
  return errorLog;
};

// File validation
const validateFile = (file, maxSize = 10 * 1024 * 1024) => {
  if (!file || !(file instanceof File)) {
    throw new Error('Invalid file object');
  }

  if (file.size > maxSize) {
    throw new Error(`File size must be less than ${Math.round(maxSize / 1024 / 1024)}MB`);
  }

  if (file.size === 0) {
    throw new Error('File is empty');
  }

  if (file.name.length > 255) {
    throw new Error('File name is too long');
  }

  return true;
};

// Sanitize filename
const sanitizeFilename = (filename) => {
  return filename
    .replace(/[^a-zA-Z0-9._-]/g, '_')
    .replace(/_{2,}/g, '_')
    .substring(0, 255);
};

export const uploadToFirebaseStorage = async (file, userId, folder = 'files') => {
  const operationId = `upload-${Date.now()}`;
  
  try {
    logOperation('UploadToFirebaseStorage', 'started', { 
      operationId,
      fileName: file.name,
      fileSize: file.size,
      folder,
      userId 
    });

    // Validate inputs
    validateFile(file);

    if (!userId || typeof userId !== 'string') {
      throw new Error('Invalid user ID');
    }

    if (!folder || typeof folder !== 'string') {
      throw new Error('Invalid folder name');
    }

    // Sanitize folder name
    const sanitizedFolder = folder.replace(/[^a-zA-Z0-9_-]/g, '_');

    // Create unique filename
    const timestamp = Date.now();
    const sanitizedName = sanitizeFilename(file.name);
    const fileName = `${timestamp}_${sanitizedName}`;
    
    const storagePath = `users/${userId}/${sanitizedFolder}/${fileName}`;
    const storageRef = ref(storage, storagePath);
    
    logOperation('UploadToFirebaseStorage', 'uploading', { operationId, storagePath });

    const snapshot = await uploadBytes(storageRef, file, {
      contentType: file.type,
      customMetadata: {
        uploadedAt: new Date().toISOString(),
        originalName: file.name,
        operationId
      }
    });
    
    const downloadURL = await getDownloadURL(snapshot.ref);
    
    const result = {
      url: downloadURL,
      path: snapshot.ref.fullPath,
      name: file.name,
      size: file.size,
      type: file.type,
      uploadedAt: new Date().toISOString(),
    };

    logOperation('UploadToFirebaseStorage', 'success', { 
      operationId,
      path: result.path,
      size: result.size 
    });

    toast.success('File uploaded successfully!');
    return result;
  } catch (error) {
    logError('UploadToFirebaseStorage', error, { operationId, fileName: file?.name });
    
    let errorMessage = 'Failed to upload to Firebase';
    
    if (error.code === 'storage/unauthorized') {
      errorMessage = 'Upload permission denied';
    } else if (error.code === 'storage/canceled') {
      errorMessage = 'Upload was canceled';
    } else if (error.code === 'storage/quota-exceeded') {
      errorMessage = 'Storage quota exceeded';
    } else if (error.message) {
      errorMessage = error.message;
    }

    toast.error(errorMessage);
    throw error;
  }
};

export const deleteFromFirebaseStorage = async (path) => {
  const operationId = `delete-${Date.now()}`;
  
  try {
    logOperation('DeleteFromFirebaseStorage', 'started', { operationId, path });

    if (!path || typeof path !== 'string') {
      throw new Error('Invalid storage path');
    }

    const storageRef = ref(storage, path);
    await deleteObject(storageRef);

    logOperation('DeleteFromFirebaseStorage', 'success', { operationId, path });
    toast.success('File deleted successfully!');
    return true;
  } catch (error) {
    logError('DeleteFromFirebaseStorage', error, { operationId, path });

    if (error.code === 'storage/object-not-found') {
      console.warn('[fileUtils] File not found, may already be deleted');
      return true; // Consider it success if file doesn't exist
    }

    toast.error('Failed to delete file');
    return false;
  }
};

export const compressImage = (file, maxWidth = 1920, quality = 0.8) => {
  return new Promise((resolve, reject) => {
    const operationId = `compress-${Date.now()}`;
    
    try {
      logOperation('CompressImage', 'started', { 
        operationId,
        fileName: file.name,
        originalSize: file.size,
        maxWidth,
        quality 
      });

      // Validate file
      if (!file || !file.type.startsWith('image/')) {
        throw new Error('Invalid image file');
      }

      if (file.size > 50 * 1024 * 1024) {
        throw new Error('Image is too large to compress');
      }

      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      const img = new Image();
      
      img.onload = () => {
        try {
          const ratio = Math.min(maxWidth / img.width, maxWidth / img.height);
          canvas.width = img.width * ratio;
          canvas.height = img.height * ratio;
          
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          
          canvas.toBlob((blob) => {
            if (!blob) {
              throw new Error('Failed to compress image');
            }

            logOperation('CompressImage', 'success', { 
              operationId,
              originalSize: file.size,
              compressedSize: blob.size,
              reduction: Math.round((1 - blob.size / file.size) * 100) + '%'
            });

            resolve(blob);
          }, 'image/jpeg', quality);
        } catch (error) {
          logError('CompressImage', error, { operationId });
          reject(error);
        }
      };
      
      img.onerror = () => {
        const error = new Error('Failed to load image');
        logError('CompressImage', error, { operationId });
        reject(error);
      };
      
      img.src = URL.createObjectURL(file);
    } catch (error) {
      logError('CompressImage', error, { operationId });
      reject(error);
    }
  });
};

export const validateFileType = (file, allowedTypes) => {
  try {
    if (!file || !(file instanceof File)) {
      return false;
    }

    if (!Array.isArray(allowedTypes) || allowedTypes.length === 0) {
      logError('validateFileType', new Error('Invalid allowedTypes'), { allowedTypes });
      return false;
    }

    const isAllowed = allowedTypes.some(type => {
      if (type.includes('*')) {
        const baseType = type.split('/')[0];
        return file.type.startsWith(baseType + '/');
      }
      return file.type === type;
    });

    if (!isAllowed) {
      logOperation('validateFileType', 'rejected', { 
        fileName: file.name,
        fileType: file.type,
        allowedTypes 
      });
    }

    return isAllowed;
  } catch (error) {
    logError('validateFileType', error);
    return false;
  }
};

export const formatFileSize = (bytes) => {
  try {
    if (typeof bytes !== 'number' || bytes < 0) {
      return '0 Bytes';
    }

    if (bytes === 0) return '0 Bytes';
    
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    
    if (i >= sizes.length) {
      return 'File too large';
    }

    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  } catch (error) {
    logError('formatFileSize', error, { bytes });
    return 'Unknown size';
  }
};

// Additional utility: Get file extension
export const getFileExtension = (filename) => {
  try {
    if (!filename || typeof filename !== 'string') {
      return '';
    }

    const parts = filename.split('.');
    return parts.length > 1 ? parts.pop().toLowerCase() : '';
  } catch (error) {
    logError('getFileExtension', error, { filename });
    return '';
  }
};

// Additional utility: Check if file is image
export const isImageFile = (file) => {
  try {
    if (!file) return false;
    
    if (file instanceof File) {
      return file.type.startsWith('image/');
    }
    
    if (typeof file === 'string') {
      const imageExtensions = ['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg', 'bmp'];
      const ext = getFileExtension(file);
      return imageExtensions.includes(ext);
    }

    return false;
  } catch (error) {
    logError('isImageFile', error);
    return false;
  }
};