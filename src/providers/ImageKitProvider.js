/**
 * ImageKit Provider for VellumEditor
 * 
 * Implements the standard Vellum Storage Provider interface:
 * - upload(file, config): Promise<{ url: string, fileId: string }>
 * - delete(fileId, config): Promise<void>
 */

const generateSignature = async (privateKey, token, expire) => {
  const enc = new TextEncoder();
  const key = await window.crypto.subtle.importKey(
    "raw",
    enc.encode(privateKey),
    { name: "HMAC", hash: "SHA-1" },
    false,
    ["sign"]
  );
  const signatureBuffer = await window.crypto.subtle.sign(
    "HMAC",
    key,
    enc.encode(token + expire)
  );
  return Array.from(new Uint8Array(signatureBuffer))
    .map(b => b.toString(16).padStart(2, '0'))
    .join('');
};

const ImageKitProvider = {
  upload: async (file, config) => {
    const { publicKey, authenticationEndpoint, privateKey, folder } = config;
    const formData = new FormData();
    formData.append('file', file);
    formData.append('fileName', file.name || 'image.png');
    formData.append('publicKey', publicKey);
    
    if (folder) formData.append('folder', folder);

    let authData = {};
    if (privateKey) {
      const token = Math.random().toString(36).substring(7);
      const expire = Math.floor(Date.now() / 1000) + 1800;
      const signature = await generateSignature(privateKey, token, expire);
      authData = { signature, token, expire };
    } else if (authenticationEndpoint) {
      const authResponse = await fetch(authenticationEndpoint);
      authData = await authResponse.json();
    }

    formData.append('signature', authData.signature);
    formData.append('expire', authData.expire);
    formData.append('token', authData.token);

    const uploadResponse = await fetch(`https://upload.imagekit.io/api/v1/files/upload`, {
      method: 'POST',
      body: formData,
    });
    const uploadData = await uploadResponse.json();
    
    if (uploadData.url) {
      return { url: uploadData.url, fileId: uploadData.fileId };
    } else {
      throw new Error(uploadData.message || 'ImageKit upload failed');
    }
  },

  delete: async (fileId, config) => {
    const { privateKey } = config;
    if (!privateKey) {
      console.warn('Vellum: privateKey not provided. Server-side cleanup skipped.');
      return;
    }

    // Official ImageKit delete endpoint (Note: May fail in browsers due to CORS)
    const authString = btoa(`${privateKey}:`);
    return fetch(`https://api.imagekit.io/v1/files/${fileId}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Basic ${authString}`,
      },
    });
  }
};

export default ImageKitProvider;
