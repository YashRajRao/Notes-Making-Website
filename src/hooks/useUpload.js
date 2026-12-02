// import { useState } from 'react';
// import axios from 'axios';
// import toast from 'react-hot-toast';
// import { CLOUDINARY_UPLOAD_URL, cloudinaryConfig, MAX_FILE_SIZE } from '../config/cloudinary';

// export const useUpload = () => {
//   const [uploading, setUploading] = useState(false);
//   const [progress, setProgress] = useState(0);

//   const uploadToCloudinary = async (file, resourceType = 'auto') => {
//     if (file.size > MAX_FILE_SIZE) {
//       toast.error('File size should be less than 10MB');
//       return null;
//     }

//     const formData = new FormData();
//     formData.append('file', file);
//     formData.append('upload_preset', cloudinaryConfig.uploadPreset);
//     formData.append('cloud_name', cloudinaryConfig.cloudName);
//     formData.append('folder', 'notes-app');

//     try {
//       setUploading(true);
//       const response = await axios.post(
//         CLOUDINARY_UPLOAD_URL.replace('/auto/', `/${resourceType}/`),
//         formData,
//         {
//           headers: { 'Content-Type': 'multipart/form-data' },
//           onUploadProgress: (progressEvent) => {
//             const percentCompleted = Math.round(
//               (progressEvent.loaded * 100) / progressEvent.total
//             );
//             setProgress(percentCompleted);
//           },
//         }
//       );

//       setUploading(false);
//       setProgress(0);
//       return {
//         url: response.data.secure_url,
//         publicId: response.data.public_id,
//         format: response.data.format,
//         resourceType: response.data.resource_type,
//         bytes: response.data.bytes,
//         originalFilename: response.data.original_filename,
//         createdAt: response.data.created_at,
//       };
//     } catch (error) {
//       setUploading(false);
//       setProgress(0);
//       console.error('Upload error:', error);
//       toast.error('Upload failed. Please try again.');
//       return null;
//     }
//   };

//   const uploadMultipleFiles = async (files) => {
//     const uploadPromises = files.map((file) => {
//       const resourceType = file.type.startsWith('image/') ? 'image' : 'raw';
//       return uploadToCloudinary(file, resourceType);
//     });

//     try {
//       const results = await Promise.all(uploadPromises);
//       return results.filter((result) => result !== null);
//     } catch (error) {
//       console.error('Multiple upload error:', error);
//       toast.error('Some files failed to upload');
//       return [];
//     }
//   };

//   const deleteFromCloudinary = async (publicId) => {
//     try {
//       // You'll need to implement server-side deletion for security
//       // Cloudinary deletion requires API secret which should not be exposed
//       console.log('Delete:', publicId);
//       return true;
//     } catch (error) {
//       console.error('Delete error:', error);
//       return false;
//     }
//   };

//   return {
//     uploadToCloudinary,
//     uploadMultipleFiles,
//     deleteFromCloudinary,
//     uploading,
//     progress,
//   };
// }; 
import { useState } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { CLOUDINARY_UPLOAD_URL, cloudinaryConfig, MAX_FILE_SIZE } from '../config/cloudinary';
import { managedCloudinaryEnabled, uploadManagedCloudinary } from '../utils/backendDeletion';

// Production logging
const logOperation = (operation, status, details = {}) => {
  const log = {
    operation,
    status,
    timestamp: new Date().toISOString(),
    ...details
  };
  console.log(`[useUpload] ${operation}:`, log);
  return log;
};

const logError = (operation, error, context = {}) => {
  const errorLog = {
    operation,
    error: error.message,
    timestamp: new Date().toISOString(),
    ...context
  };
  console.error(`[useUpload] ERROR in ${operation}:`, errorLog);
  // TODO: Send to error tracking service
  return errorLog;
};

// File validation
const validateFile = (file, maxSize = MAX_FILE_SIZE) => {
  if (!file || !(file instanceof File)) {
    throw new Error('Invalid file object');
  }

  if (file.size > maxSize) {
    throw new Error(`File size must be less than ${Math.round(maxSize / 1024 / 1024)}MB`);
  }

  if (file.size === 0) {
    throw new Error('File is empty');
  }

  // Validate file name
  if (file.name.length > 255) {
    throw new Error('File name is too long');
  }

  return true;
};

// Sanitize filename
const sanitizeFilename = (filename) => {
  return filename
    .replace(/[^a-zA-Z0-9._-]/g, '_')
    .substring(0, 255);
};

export const useUpload = () => {
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState(null);

  const uploadToCloudinary = async (file, resourceType = 'auto') => {
    const operationId = `upload-${Date.now()}`;
    let managedUploadStarted = false;
    
    try {
      logOperation('UploadToCloudinary', 'started', { 
        operationId,
        fileName: file.name,
        fileSize: file.size,
        fileType: file.type,
        resourceType
      });

      // Validate file
      validateFile(file);

      // Validate resource type
      const validResourceTypes = ['auto', 'image', 'video', 'raw'];
      if (!validResourceTypes.includes(resourceType)) {
        throw new Error('Invalid resource type');
      }

      setUploading(true);
      setProgress(0);
      setError(null);
      let uploadResult;
      if (managedCloudinaryEnabled) {
        if (!['image', 'raw'].includes(resourceType)) throw new Error('Managed uploads require an image or file type.');
        const base64 = await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result).split(',').slice(1).join(','));
          reader.onerror = () => reject(new Error('Could not read the file.'));
          reader.readAsDataURL(file);
        });
        managedUploadStarted = true;
        const verified = await uploadManagedCloudinary({ resourceType, filename: file.name, mimeType: file.type || 'application/octet-stream', base64 });
        if (!verified?.managedAssetId || !verified.publicId || verified.resourceType !== resourceType || typeof verified.url !== 'string' || !verified.url.startsWith('https://res.cloudinary.com/')) throw new Error('The uploaded file could not be verified.');
        uploadResult = { ...verified, originalFilename: sanitizeFilename(file.name) };
      } else {
        if (!cloudinaryConfig.cloudName || !cloudinaryConfig.uploadPreset) throw new Error('Cloudinary configuration is missing');
        const formData = new FormData();
        formData.append('file', file);
        formData.append('upload_preset', cloudinaryConfig.uploadPreset);
        formData.append('cloud_name', cloudinaryConfig.cloudName);
        formData.append('folder', 'notes-app');
        formData.append('timestamp', Math.round(Date.now() / 1000));
        const uploadUrl = CLOUDINARY_UPLOAD_URL.replace('/auto/', `/${resourceType}/`);
        const response = await axios.post(uploadUrl, formData, {
          headers: { 'Content-Type': 'multipart/form-data', 'X-Requested-With': 'XMLHttpRequest' },
          timeout: 120000,
          onUploadProgress: (event) => { if (event.total) setProgress(Math.round(event.loaded * 100 / event.total)); },
        });
        if (!response.data || !response.data.secure_url) throw new Error('Invalid upload response from server');
        uploadResult = {
          url: response.data.secure_url, publicId: response.data.public_id, format: response.data.format,
          resourceType: response.data.resource_type, bytes: response.data.bytes,
          originalFilename: sanitizeFilename(response.data.original_filename || file.name), createdAt: response.data.created_at,
        };
      }

      logOperation('UploadToCloudinary', 'success', { 
        operationId,
        publicId: uploadResult.publicId,
        bytes: uploadResult.bytes 
      });

      setUploading(false);
      setProgress(0);
      setError(null);
      
      toast.success('File uploaded successfully!');
      return uploadResult;

    } catch (error) {
      setUploading(false);
      setProgress(0);

      let errorMessage = 'Upload failed. Please try again.';

      if (error.response) {
        // Server responded with error
        logError('UploadToCloudinary', error, { 
          operationId,
          status: error.response.status,
          data: error.response.data 
        });

        if (error.response.status === 413) {
          errorMessage = 'File is too large';
        } else if (error.response.status === 400) {
          errorMessage = 'Invalid file format';
        } else if (error.response.status === 401) {
          errorMessage = 'Upload authentication failed';
        }
      } else if (error.request) {
        // Request made but no response
        logError('UploadToCloudinary', error, { 
          operationId,
          type: 'No response from server' 
        });
        errorMessage = 'Network error. Please check your connection.';
      } else {
        // Error in setup
        logError('UploadToCloudinary', error, { operationId });
        errorMessage = error.message || errorMessage;
      }

      if (managedUploadStarted) {
        errorMessage = 'Upload or verification failed. The file may exist in cloud storage; contact support before retrying.';
      }
      setError(errorMessage);
      toast.error(errorMessage);
      return null;
    }
  };

  const uploadMultipleFiles = async (files) => {
    const operationId = `upload-multiple-${Date.now()}`;
    
    try {
      logOperation('UploadMultipleFiles', 'started', { 
        operationId,
        filesCount: files.length 
      });

      if (!Array.isArray(files) || files.length === 0) {
        throw new Error('No files provided');
      }

      if (files.length > 10) {
        throw new Error('Maximum 10 files can be uploaded at once');
      }

      const uploadPromises = files.map((file, index) => {
        const resourceType = file.type.startsWith('image/') 
          ? 'image' 
          : file.type.startsWith('video/') 
          ? 'video' 
          : 'raw';

        return uploadToCloudinary(file, resourceType)
          .then(result => {
            logOperation('UploadMultipleFiles', 'file_uploaded', { 
              operationId,
              fileIndex: index,
              fileName: file.name 
            });
            return result;
          })
          .catch(error => {
            logError('UploadMultipleFiles', error, { 
              operationId,
              fileIndex: index,
              fileName: file.name 
            });
            return null;
          });
      });

      const results = await Promise.all(uploadPromises);
      const successfulUploads = results.filter((result) => result !== null);

      logOperation('UploadMultipleFiles', 'completed', { 
        operationId,
        total: files.length,
        successful: successfulUploads.length,
        failed: files.length - successfulUploads.length
      });

      if (successfulUploads.length === 0) {
        toast.error('All uploads failed');
      } else if (successfulUploads.length < files.length) {
        toast(`${successfulUploads.length} of ${files.length} files uploaded`, { icon: '⚠️' });
      } else {
        toast.success('All files uploaded successfully!');
      }

      return successfulUploads;
    } catch (error) {
      logError('UploadMultipleFiles', error, { operationId });
      toast.error(error.message || 'Failed to upload files');
      return [];
    }
  };

  const deleteFromCloudinary = async (publicId) => {
    const operationId = `delete-${Date.now()}`;
    
    try {
      logOperation('DeleteFromCloudinary', 'started', { operationId, publicId });

      if (!publicId || typeof publicId !== 'string') {
        throw new Error('Invalid public ID');
      }

      // Note: Cloudinary deletion requires API secret which should not be exposed
      // This should be implemented on the backend
      console.warn('[useUpload] Delete should be implemented on backend for security');
      
      logOperation('DeleteFromCloudinary', 'warning', { 
        operationId,
        message: 'Backend implementation required' 
      });

      toast('Delete functionality requires backend implementation', { icon: 'ℹ️' });
      return false;
    } catch (error) {
      logError('DeleteFromCloudinary', error, { operationId, publicId });
      return false;
    }
  };

  // Reset upload state
  const resetUploadState = () => {
    setUploading(false);
    setProgress(0);
    setError(null);
    logOperation('ResetUploadState', 'success');
  };

  return {
    uploadToCloudinary,
    uploadMultipleFiles,
    deleteFromCloudinary,
    resetUploadState,
    uploading,
    progress,
    error,
  };
};