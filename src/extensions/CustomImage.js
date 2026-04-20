import ImageExtension from '@tiptap/extension-image';

/**
 * Custom Image Extension for TipTap.
 * 
 * Extends the default Image extension to support a 'fileId' attribute.
 * This ID is used to track and perform server-side cleanup when an 
 * image is removed from the editor content.
 */
const CustomImage = ImageExtension.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      fileId: {
        default: null,
        parseHTML: element => element.getAttribute('data-file-id'),
        renderHTML: attributes => {
          if (!attributes.fileId) return {};
          return { 'data-file-id': attributes.fileId };
        },
      },
    };
  },
});

export default CustomImage;
