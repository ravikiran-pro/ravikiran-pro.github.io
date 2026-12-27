title: docs-collab
description: Run the Tiptap document editor prototype and see what is built so far.

docs-collab is an early version of a shared document editor, built on Tiptap and Next.js.

## What works today

- A rich text editor with headings, lists, code blocks, links, colours, text size and alignment
- Undo and redo, with toolbar buttons that follow the current selection
- User records stored in MongoDB

## What is planned

The data models for shared documents, revisions and live sessions are in `src/models`, and the Yjs and Socket.IO packages are installed. They are not connected to the editor yet, so two people cannot edit the same document live.

## Before you start

You need Node.js and a MongoDB database.

## Install and run

```bash
git clone https://github.com/ravikiran-pro/docs-collab.git
cd docs-collab
npm install
```

Create a `.env` file:

```bash
MONGODB_URI=mongodb://localhost:27017
MONGODB_DB_NAME=docs
```

```bash
npm run dev
```

The app opens at `http://localhost:3000`.

## Where things are

| Path | What it holds |
|---|---|
| `src/hoooks/useTipTapEditor.jsx` | Editor setup and extensions |
| `src/components/toolbar` | Toolbar buttons and pickers |
| `src/store` | Editor and user state |
| `src/models` | Documents, revisions, sessions and users |
