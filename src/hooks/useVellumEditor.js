import { useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Highlight from '@tiptap/extension-highlight';
import LinkExtension from '@tiptap/extension-link';
import Placeholder from '@tiptap/extension-placeholder';
import CustomImage from '../extensions/CustomImage';
import { useRef, useEffect } from 'react';

/**
 * Custom Hook to initialize and manage the TipTap editor instance for Vellum
 * 
 * @param {Object} params
 * @param {function(string):void} params.onChange - Callback triggered on every content update.
 * @param {Object} params.placeholder - Configuration for the placeholder text.
 * @param {function(string):void} params.onImageRemoved - Triggered when an image with a fileId is deleted from the editor.
 */
export const useVellumEditor = ({ 
  value,
  onChange, 
  placeholder, 
  onImageRemoved, 
}) => {
  const prevFileIdsRef = useRef(new Set());

  const editor = useEditor({
    autofocus: 'end',
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: { levels: [3] },
      }),
      Placeholder.configure({
        placeholder: placeholder?.text || 'Write your article...',
      }),
      CustomImage,
      Highlight,
      LinkExtension.configure({
        openOnClick: false,
      })
    ],
    content: value || '',
    onUpdate: ({ editor }) => {
      const html = editor.getHTML();
      const cleanedHtml = html === '<p></p>' ? '' : html;
      
      // Deletion Detection Logic
      const currentFileIds = new Set();
      editor.state.doc.descendants(node => {
        if (node.type.name === 'image' && node.attrs.fileId) {
          currentFileIds.add(node.attrs.fileId);
        }
      });

      // Notify caller of removed IDs
      const removedIds = [...prevFileIdsRef.current].filter(id => !currentFileIds.has(id));
      if (removedIds.length > 0 && onImageRemoved) {
        removedIds.forEach(id => onImageRemoved(id));
      }

      prevFileIdsRef.current = currentFileIds;

      if (onChange) {
        onChange(cleanedHtml);
      }
    },
    editorProps: {
      attributes: {
        class: 'ProseMirror',
      },
    },
  });

  // Handle external content updates
  useEffect(() => {
    if (editor && value !== undefined && value !== editor.getHTML()) {
      editor.commands.setContent(value);
    }
  }, [value, editor]);

  return editor;
};
