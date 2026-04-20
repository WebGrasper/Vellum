# Vellum

[![NPM Version](https://img.shields.io/npm/v/vellum-editor.svg)](https://www.npmjs.com/package/vellum-editor)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

**Vellum** is a professional, framework-agnostic rich text editor built on top of [TipTap](https://tiptap.dev/). It is designed to provide a Medium-like writing experience with robust media management, pluggable storage providers, and deep UI customization.

## Features

- Modular architecture with pluggable storage providers
- Deep UI customization through CSS variables and icon overrides
- Automatic image cleanup hooks when tracked media is removed
- Responsive editing experience for desktop and mobile
- Clean semantic HTML output

## Installation

```bash
npm install vellum-editor
```

Ensure `react` and `react-dom` version 18 or newer are already installed.

## Quick start

Here is a full example showing how to integrate Vellum with ImageKit storage and custom theming.

```jsx
import React from 'react';
import VellumEditor from 'vellum-editor';
import 'vellum-editor/style.css';

const MyArticleEditor = () => {
  return (
    <div style={{ maxWidth: '800px', margin: '2rem auto' }}>
      <VellumEditor
        onChange={(html) => console.log('Article Content:', html)}
        placeholder={{
          text: 'Tell your story...',
          color: '#94a3b8',
          fontSize: '1.2rem',
          opacity: 0.8
        }}
        editorSettings={{
          backgroundColor: 'transparent'
        }}
        bubbleMenuSettings={{
          backgroundColor: '#1e293b',
          iconSize: 18,
          border: '1px solid #334155',
          hoverBg: '#334155',
          hoverColor: '#60a5fa'
        }}
        storage={{
          provider: 'imagekit',
          config: {
            publicKey: process.env.NEXT_PUBLIC_IMAGEKIT_PUBLIC,
            authenticationEndpoint: 'https://your-api.com/auth',
            folder: 'blog_articles'
          }
        }}
      />
    </div>
  );
};

export default MyArticleEditor;
```

## Configuration props

| Prop | Type | Description |
| --- | --- | --- |
| `onChange` | `(html: string) => void` | Callback triggered on every content change. |
| `placeholder` | `object` | Customize text, color, and size. |
| `storage` | `object` | Configure the storage provider and credentials. |
| `bubbleMenuSettings` | `object` | UI settings for the selection formatting menu. |
| `editorSettings` | `object` | CSS overrides for the editor container. |
| `iconPack` | `object` | Override built-in Lucide icons with your own components. |

## Storage config details

Vellum uses a strategy-based storage layer, so you can switch providers easily.

```jsx
storage={{
  provider: 'imagekit',
  config: {
    publicKey: '...',
    privateKey: '...',
    authenticationEndpoint: '...',
    folder: 'my_uploads'
  }
}}
```

```jsx
storage={{ provider: 'base64' }}
```

## Folder and media management

By passing a `folder` value in the storage config, uploaded media can be grouped into a specific path in your cloud library.

When an image is deleted from the editor, Vellum triggers the configured provider cleanup flow to help keep storage usage lean.

## Design tokens

Vellum uses CSS variables for UI theming. You can override them via props or your own stylesheet.

```css
:root {
  --vellum-editor-bg: #ffffff;
  --vellum-placeholder-color: #94a3b8;
  --vellum-bubble-bg: #1e293b;
  --vellum-icon-size: 16px;
}
```

## License

MIT
