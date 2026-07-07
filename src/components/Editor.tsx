import React, { useEffect, useRef } from 'react';
import { EditorView, basicSetup } from '@codemirror/view';
import { EditorState } from '@codemirror/state';
import { markdown } from '@codemirror/lang-markdown';
import { useStore } from '../store/useStore';
import { Note } from '../types';

interface EditorProps {
  note: Note | null;
}

export const Editor: React.FC<EditorProps> = ({ note }) => {
  const editorRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<EditorView | null>(null);
  const { updateNote } = useStore();
  const darkMode = useStore((state) => state.darkMode);

  useEffect(() => {
    if (!editorRef.current || !note) return;

    const theme = EditorView.theme(
      {
        '.cm-content': { fontSize: '14px' },
        '.cm-gutters': { backgroundColor: darkMode ? '#1f2937' : '#f9fafb' },
        '.cm-activeLineGutter': { backgroundColor: darkMode ? '#374151' : '#f3f4f6' },
        '.cm-linenumber': { color: darkMode ? '#6b7280' : '#d1d5db' },
        '.cm-cursor': { borderLeftColor: darkMode ? '#60a5fa' : '#3b82f6' },
      },
      { dark: darkMode }
    );

    const extensions = [
      basicSetup,
      markdown(),
      theme,
      EditorView.updateListener.of((update) => {
        if (update.docChanged) {
          const content = update.state.doc.toString();
          updateNote(note.id, content, note.title);
        }
      }),
    ];

    const state = EditorState.create({
      doc: note.content,
      extensions,
    });

    if (viewRef.current) {
      viewRef.current.destroy();
    }

    const view = new EditorView({
      state,
      parent: editorRef.current,
    });

    viewRef.current = view;

    return () => {
      view.destroy();
    };
  }, [note, darkMode, updateNote]);

  if (!note) {
    return (
      <div className="flex-1 flex items-center justify-center bg-white dark:bg-dark-900">
        <p className="text-gray-500 dark:text-gray-400 text-lg">Select a note to edit</p>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col bg-white dark:bg-dark-900">
      <div className="border-b border-gray-200 dark:border-gray-700 p-4">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{note.title || 'Untitled'}</h1>
      </div>
      <div ref={editorRef} className="flex-1 overflow-hidden" />
    </div>
  );
};
