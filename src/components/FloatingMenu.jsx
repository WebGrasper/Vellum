import React, { useState } from 'react';
import { FloatingMenu as TiptapFloatingMenu } from '@tiptap/react/menus';
import styles from '../VellumEditor.module.css';

/**
 * Floating Menu component for inserting blocks.
 * Appears on an empty line to allow quick insertion of images or code.
 * 
 * @param {Object} props
 * @param {import('@tiptap/react').Editor} props.editor - The TipTap editor instance.
 * @param {Object} props.Icons - Resolved icon components.
 * @param {Function} props.onImageClick - Triggers the hidden file input.
 * @param {boolean} props.isUploading - Loading state to disable insertion during uploads.
 */
const FloatingMenu = ({ editor, Icons, onImageClick, isUploading }) => {
  const [isOpen, setIsOpen] = useState(false);

  if (!editor) return null;

  return (
    <TiptapFloatingMenu
      editor={editor}
      tippyOptions={{ duration: 100, placement: 'left' }}
    >
      <div className={styles.floatingMenu}>
        <button
          type="button"
          className={`${styles.plusButton} ${isOpen ? styles.isOpen : ''}`}
          onClick={() => setIsOpen(!isOpen)}
        >
          <Icons.Plus size={20} />
        </button>

        {isOpen && (
          <div className={styles.actions}>
            <button
              type="button"
              className={styles.actionButton}
              onClick={() => {
                onImageClick();
                setIsOpen(false);
              }}
              title="Add Image"
              disabled={isUploading}
            >
              <Icons.Image size={18} />
            </button>
            <button
              type="button"
              className={styles.actionButton}
              onClick={() => {
                editor.chain().focus().toggleCodeBlock().run();
                setIsOpen(false);
              }}
              title="Add Code Block"
            >
              <Icons.Code size={18} />
            </button>
          </div>
        )}
      </div>
    </TiptapFloatingMenu>
  );
};

export default React.memo(FloatingMenu);
