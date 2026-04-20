import { useState, useMemo } from 'react';
import ImageKitProvider from '../providers/ImageKitProvider';
import Base64Provider from '../providers/Base64Provider';

/**
 * Registry of available storage providers
 * This makes it trivial to add new providers (S3, Cloudinary, etc.)
 */
const PROVIDERS = {
  imagekit: ImageKitProvider,
  base64: Base64Provider
};

/**
 * Hook to manage VellumEditor storage orchestration.
 * This hook handles the logic of switching between different storage backends
 * (like ImageKit or Base64) without the UI component needing to know the details.
 * 
 * @param {Object} params
 * @param {Object} params.storage - The storage configuration object from props.
 */
export const useVellumStorage = ({ storage }) => {
  const [isUploading, setIsUploading] = useState(false);

  // Resolve the provider based on the storage config
  const provider = useMemo(() => {
    const p = PROVIDERS[storage.provider] || PROVIDERS.base64;
    return p;
  }, [storage.provider]);

  /**
   * Deletes a file from the current provider
   */
  const deleteFile = async (fileId) => {
    if (!fileId) return;
    try {
      await provider.delete(fileId, storage.config || {});
    } catch (err) {
      console.error(`Failed to delete file from ${storage.provider}:`, err);
    }
  };

  /**
   * Handles image upload using the current provider
   */
  const uploadImage = async (file) => {
    setIsUploading(true);
    try {
      const result = await provider.upload(file, storage.config || {});
      return result;
    } catch (err) {
      throw err;
    } finally {
      setIsUploading(false);
    }
  };

  return { uploadImage, deleteFile, isUploading };
};
