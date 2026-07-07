# Obsidian-Inspired Notes App

A lightweight, clean, and fast note-taking web application inspired by Obsidian.

## Features

### Core Functionality
- **Notes Management**: Create, edit, rename, and delete notes with auto-save
- **Markdown Editor**: Full Markdown support with CodeMirror 6
- **File Explorer**: Sidebar with folder and note management
- **Nested Folders**: Support for unlimited folder nesting
- **Global Search**: Fast search across note titles and content
- **Theme Support**: Light and dark mode
- **Local Storage**: All data saved to IndexedDB

## Tech Stack

- **React 18**: UI framework
- **TypeScript**: Type safety
- **Vite**: Build tool for fast development
- **Tailwind CSS**: Utility-first CSS framework
- **Zustand**: Lightweight state management
- **CodeMirror 6**: Advanced editor with Markdown support
- **IndexedDB**: Browser-based local storage
- **Lucide React**: Icon library

## Installation

```bash
npm install
```

## Development

```bash
npm run dev
```

The app will open at `http://localhost:3000`

## Build

```bash
npm run build
```

Production build will be in the `dist` folder.

## Usage

1. **Create Notes**: Click the `+` button in the sidebar to create a new note
2. **Create Folders**: Click the `+` button next to a folder to create nested folders
3. **Edit Notes**: Click on a note to select it and start typing in the editor
4. **Search**: Use the search bar at the top of the sidebar to find notes
5. **Theme**: Toggle between light and dark mode using the button in the header

## Project Structure

```
src/
├── components/        # React components
│   ├── Editor.tsx       # Markdown editor component
│   ├── FileExplorer.tsx # Sidebar file explorer
│   └── SearchBar.tsx    # Search functionality
├── db/
│   └── indexeddb.ts     # IndexedDB operations
├── store/
│   └── useStore.ts      # Zustand store
├── types/
│   └── index.ts         # TypeScript type definitions
├── App.tsx              # Main app component
├── main.tsx             # Entry point
└── index.css            # Global styles
```

## Features in Detail

### Auto-Save
Every change to a note is automatically saved to IndexedDB without requiring a manual save action.

### Markdown Editing
Full Markdown support with syntax highlighting and live editing in CodeMirror 6.

### Search
Instant search results across all notes as you type. Search includes both note titles and content.

### Responsive Design
Clean, minimal UI similar to Obsidian that works seamlessly on different screen sizes.

## Browser Support

- Chrome/Chromium (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## License

MIT
