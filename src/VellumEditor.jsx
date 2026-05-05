import React, { useRef, useCallback, useEffect, useState, useMemo } from 'react';
import { EditorContent } from '@tiptap/react';
import {
  Bold, Italic, Highlighter, Quote,
  Image as ImageIcon, Code, Plus, Link as LinkIcon
} from 'lucide-react';
import { useVellumEditor } from './hooks/useVellumEditor';
import { useVellumStorage } from './hooks/useVellumStorage';
import BubbleMenu from './components/BubbleMenu';
import FloatingMenu from './components/FloatingMenu';
import Spinner from './components/Spinner';
import styles from './VellumEditor.module.css';

/**
 * @typedef {Object} VellumPlaceholder
 * @property {string} [text] - The placeholder text to display.
 * @property {string} [color] - CSS color for the placeholder.
 * @property {string|number} [fontSize] - Font size (e.g., '1.2rem', 18).
 * @property {number} [opacity] - Opacity (0 to 1).
 * 
 * @typedef {Object} VellumIconPack
 * @property {React.ComponentType} [Bold] - Lucide-like icon for Bold.
 * @property {React.ComponentType} [Italic] - Lucide-like icon for Italic.
 * @property {React.ComponentType} [Plus] - Lucide-like icon for insertion.
 * 
 * @typedef {Object} VellumStorage
 * @property {'imagekit'|'base64'} provider - The storage platform.
 * @property {Object} config - Provider credentials and settings.
 * @property {string} [config.publicKey] - ImageKit Public Key.
 * @property {string} [config.privateKey] - ImageKit Private Key (for browser-side upload signing).
 * @property {string} [config.deleteEndpoint] - Backend URL for secure file deletion.
 */

/**
 * Vellum - A Modular, Framework-Agnostic Rich Text Editor
 * 
 * @param {Object} props
 * @param {string} [props.value] - Initial or reactive content (HTML string).
 * @param {function(string):void} props.onChange - Triggered whenever content changes. Returns HTML string.
 * @param {VellumPlaceholder} [props.placeholder] - Customize the editor placeholder look.
 * @param {VellumIconPack} [props.iconPack] - Override any of the Lucide icons.
 * @param {Object} [props.bubbleMenuSettings] - CSS Variable overrides for the selection menu.
 * @param {Object} [props.editorSettings] - CSS Variable overrides for the editor container.
 * @param {VellumStorage} [props.storage] - Storage provider configuration.
 */
export default function VellumEditor({
  value,
  onChange,
  placeholder = {},
  iconPack = {},
  bubbleMenuSettings = {},
  editorSettings = {},
  storage = { provider: 'base64' }
}) {
  const fileInputRef = useRef(null);
  const [mounted, setMounted] = useState(false);

  // Initialize Storage Hook
  const { uploadImage, deleteFile, isUploading } = useVellumStorage({
    storage
  });

  // Initialize Editor Hook
  const editor = useVellumEditor({
    value,
    onChange,
    placeholder,
    onImageRemoved: (fileId) => {
      deleteFile(fileId);
    }
  });

  useEffect(() => {
    setMounted(true);
  }, []);

  // Icon Resolution
  const Icons = useMemo(() => ({
    Bold: iconPack.Bold || Bold,
    Italic: iconPack.Italic || Italic,
    Highlighter: iconPack.Highlighter || Highlighter,
    Quote: iconPack.Quote || Quote,
    Image: iconPack.Image || ImageIcon,
    Code: iconPack.Code || Code,
    Plus: iconPack.Plus || Plus,
    Link: iconPack.Link || LinkIcon,
  }), [iconPack]);

  // Image Upload Orchestrator
  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
      return;
    }

    try {
      const { url, fileId } = await uploadImage(file);
      if (url) {
        editor.chain().focus().setImage({ src: url, fileId }).run();
      }
    } catch (err) {
      console.error(err);
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleLink = useCallback(() => {
    const url = window.prompt('URL');
    if (url === null) return;
    if (url === '') {
      editor.chain().focus().extendMarkRange('link').unsetLink().run();
      return;
    }
    editor.chain().focus().extendMarkRange('link').setLink({ href: url }).run();
  }, [editor]);

  // CSS Variables for theming
  const cssVariables = useMemo(() => ({
    '--vellum-placeholder-color': placeholder.color,
    '--vellum-placeholder-size': placeholder.fontSize,
    '--vellum-placeholder-opacity': placeholder.opacity,
    '--vellum-editor-bg': editorSettings.backgroundColor,
    '--vellum-bubble-bg': bubbleMenuSettings.backgroundColor,
    '--vellum-bubble-border': bubbleMenuSettings.border,
    '--vellum-bubble-hover-bg': bubbleMenuSettings.hoverBg,
    '--vellum-bubble-hover-color': bubbleMenuSettings.hoverColor,
    '--vellum-icon-size': bubbleMenuSettings.iconSize ? `${bubbleMenuSettings.iconSize}px` : '16px',
  }), [placeholder, editorSettings, bubbleMenuSettings]);

  if (!editor || !mounted) return null;

  return (
    <div className={styles.editorWrapper} style={cssVariables}>
      <input
        type="file"
        accept="image/*"
        style={{ display: 'none' }}
        ref={fileInputRef}
        onChange={handleImageUpload}
      />

      <BubbleMenu
        editor={editor}
        Icons={Icons}
        settings={bubbleMenuSettings}
        onLink={handleLink}
      />

      <FloatingMenu
        editor={editor}
        Icons={Icons}
        onImageClick={() => fileInputRef.current?.click()}
        isUploading={isUploading}
      />

      <div
        className={styles.editorContainer}
        onContextMenu={(e) => {
          if (window.innerWidth <= 1024) e.preventDefault();
        }}
      >
        {isUploading && (
          <div className={styles.uploadOverlay}>
            <div className={styles.uploadSpinner}>
              <Spinner />
            </div>
          </div>
        )}
        <EditorContent editor={editor} />
      </div>
    </div>
  );
}
