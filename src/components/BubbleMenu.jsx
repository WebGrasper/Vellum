import React from 'react';
import { BubbleMenu as TiptapBubbleMenu } from '@tiptap/react/menus';
import styles from '../VellumEditor.module.css';

/**
 * Bubble Menu component for text selection formatting.
 * Appears when the user selects a block of text.
 * 
 * @param {Object} props
 * @param {import('@tiptap/react').Editor} props.editor - The TipTap editor instance.
 * @param {Object} props.Icons - Resolved icon components.
 * @param {Object} props.settings - Styling settings for icons and menu.
 * @param {Function} props.onLink - Callback to trigger the link prompt.
 */
const BubbleMenu = ({ editor, Icons, settings, onLink }) => {
  if (!editor) return null;

  const isImageSelected = editor.isActive('image');

  return (
    <TiptapBubbleMenu
      editor={editor}
      tippyOptions={{
        duration: 100,
        placement: 'top',
        zIndex: 9999,
        offset: [0, 15]
      }}
      className={styles.bubbleMenu}
    >
      <button
        type="button"
        onMouseDown={(e) => { e.preventDefault(); editor.chain().focus().toggleBold().run(); }}
        className={editor.isActive('bold') ? styles.isActive : ''}
        title="Bold"
      >
        <Icons.Bold size={settings.iconSize || 16} />
      </button>
      <button
        type="button"
        onMouseDown={(e) => { e.preventDefault(); editor.chain().focus().toggleItalic().run(); }}
        className={editor.isActive('italic') ? styles.isActive : ''}
        title="Italic"
      >
        <Icons.Italic size={settings.iconSize || 16} />
      </button>
      <button
        type="button"
        onMouseDown={(e) => { e.preventDefault(); onLink(); }}
        className={editor.isActive('link') ? styles.isActive : ''}
        title="Link"
      >
        <Icons.Link size={settings.iconSize || 16} />
      </button>
      <button
        type="button"
        onMouseDown={(e) => { e.preventDefault(); editor.chain().focus().toggleHighlight().run(); }}
        className={editor.isActive('highlight') ? styles.isActive : ''}
        title="Highlight"
      >
        <Icons.Highlighter size={settings.iconSize || 16} />
      </button>
      <button
        type="button"
        onMouseDown={(e) => { e.preventDefault(); editor.chain().focus().toggleBlockquote().run(); }}
        className={editor.isActive('blockquote') ? styles.isActive : ''}
        title="Quote"
      >
        <Icons.Quote size={settings.iconSize || 16} />
      </button>

      <div className={styles.separator} />

      <button
        type="button"
        onMouseDown={(e) => { e.preventDefault(); editor.chain().focus().toggleHeading({ level: 3 }).run(); }}
        className={editor.isActive('heading', { level: 3 }) ? styles.isActive : ''}
      >
        H3
      </button>

      {isImageSelected && (
        <>
          <div className={styles.separator} />
          <button
            type="button"
            onMouseDown={(e) => { e.preventDefault(); editor.chain().focus().deleteSelection().run(); }}
            className={styles.deleteButton}
            title="Delete Image"
          >
            {/* Using a generic trash icon or similar if available, otherwise simplified text */}
            <Icons.Code size={settings.iconSize || 16} style={{ color: '#ef4444' }} />
          </button>
        </>
      )}
    </TiptapBubbleMenu>
  );
};

export default React.memo(BubbleMenu);
