import { create } from 'zustand';
import { Note, Folder, CollapsedState } from '../types';
import { initDB, getAllNotes, getAllFolders, saveNote, deleteNoteDB, saveFolderDB, deleteFolderDB, updateNoteDB, updateFolderDB } from '../db/indexeddb';

interface Store {
  notes: Note[];
  folders: Folder[];
  selectedNoteId: string | null;
  collapsedStates: CollapsedState;
  darkMode: boolean;
  initialized: boolean;
  searchQuery: string;

  initializeStore: () => Promise<void>;
  setSelectedNote: (id: string | null) => void;
  createNote: (title: string, folderId: string | null) => Promise<void>;
  updateNote: (id: string, content: string, title: string) => Promise<void>;
  renameNote: (id: string, newTitle: string) => Promise<void>;
  deleteNote: (id: string) => Promise<void>;
  createFolder: (name: string, parentId: string | null) => Promise<void>;
  renameFolder: (id: string, newName: string) => Promise<void>;
  deleteFolder: (id: string) => Promise<void>;
  toggleCollapsed: (id: string) => void;
  toggleDarkMode: () => void;
  setSearchQuery: (query: string) => void;
}

export const useStore = create<Store>((set, get) => ({
  notes: [],
  folders: [],
  selectedNoteId: null,
  collapsedStates: {},
  darkMode: localStorage.getItem('darkMode') === 'true',
  initialized: false,
  searchQuery: '',

  initializeStore: async () => {
    await initDB();
    const notes = await getAllNotes();
    const folders = await getAllFolders();
    set({ notes, folders, initialized: true });
  },

  setSelectedNote: (id: string | null) => set({ selectedNoteId: id }),

  createNote: async (title: string, folderId: string | null) => {
    const note: Note = {
      id: Date.now().toString(),
      title,
      content: '',
      folderId,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    await saveNote(note);
    const notes = await getAllNotes();
    set({ notes, selectedNoteId: note.id });
  },

  updateNote: async (id: string, content: string, title: string) => {
    const notes = get().notes;
    const noteIndex = notes.findIndex((n) => n.id === id);
    if (noteIndex !== -1) {
      const updatedNote = {
        ...notes[noteIndex],
        content,
        title,
        updatedAt: Date.now(),
      };
      await updateNoteDB(updatedNote);
      notes[noteIndex] = updatedNote;
      set({ notes: [...notes] });
    }
  },

  renameNote: async (id: string, newTitle: string) => {
    const notes = get().notes;
    const note = notes.find((n) => n.id === id);
    if (note) {
      const updatedNote = { ...note, title: newTitle, updatedAt: Date.now() };
      await updateNoteDB(updatedNote);
      const updatedNotes = notes.map((n) => (n.id === id ? updatedNote : n));
      set({ notes: updatedNotes });
    }
  },

  deleteNote: async (id: string) => {
    await deleteNoteDB(id);
    const notes = await getAllNotes();
    set({ notes, selectedNoteId: null });
  },

  createFolder: async (name: string, parentId: string | null) => {
    const folder: Folder = {
      id: Date.now().toString(),
      name,
      parentId,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    await saveFolderDB(folder);
    const folders = await getAllFolders();
    set({ folders });
  },

  renameFolder: async (id: string, newName: string) => {
    const folders = get().folders;
    const folder = folders.find((f) => f.id === id);
    if (folder) {
      const updatedFolder = { ...folder, name: newName, updatedAt: Date.now() };
      await updateFolderDB(updatedFolder);
      const updatedFolders = folders.map((f) => (f.id === id ? updatedFolder : f));
      set({ folders: updatedFolders });
    }
  },

  deleteFolder: async (id: string) => {
    await deleteFolderDB(id);
    const folders = await getAllFolders();
    const notes = await getAllNotes();
    set({ folders, notes });
  },

  toggleCollapsed: (id: string) => {
    const { collapsedStates } = get();
    set({ collapsedStates: { ...collapsedStates, [id]: !collapsedStates[id] } });
  },

  toggleDarkMode: () => {
    const newDarkMode = !get().darkMode;
    localStorage.setItem('darkMode', String(newDarkMode));
    set({ darkMode: newDarkMode });
  },

  setSearchQuery: (query: string) => set({ searchQuery: query }),
}));
