/**
 * Base64 Provider for VellumEditor (Zero-config fallback)
 * 
 * Implements the standard Vellum Storage Provider interface:
 * - upload(file, config): Promise<{ url: string, fileId: string }>
 * - delete(fileId, config): Promise<void>
 */
const Base64Provider = {
  upload: async (file) => {
    const reader = new FileReader();
    const base64Url = await new Promise((resolve, reject) => {
      reader.onload = (e) => resolve(e.target.result);
      reader.onerror = (e) => reject(new Error('Failed to read file as Base64'));
      reader.readAsDataURL(file);
    });
    return { url: base64Url, fileId: null };
  },

  delete: async () => {
    // Base64 images are embedded in the HTML, no server-side deletion needed
    return Promise.resolve();
  }
};

export default Base64Provider;
