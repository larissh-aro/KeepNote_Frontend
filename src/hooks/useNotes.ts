import { useState, useEffect } from 'react';
import { Note, ChecklistItem } from '@/types/note';
import logger from '@/logger';

const LABELS_KEY = 'google-keep-labels';
const API_BASE = (import.meta as any).env.VITE_API_BASE_URL || 'http://localhost:5000';

export const useNotes = () => {
  const [notes, setNotes] = useState<Note[]>([]);
  const [labels, setLabels] = useState<string[]>([]);

  useEffect(() => {
    // load labels from localStorage
    const storedLabels = localStorage.getItem(LABELS_KEY);
    if (storedLabels) setLabels(JSON.parse(storedLabels));

    // fetch notes from backend
    (async () => {
      await fetchNotes();
    })();
  }, []);

  const fetchNotes = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/notes`);
      if (res.ok) {
        const data: Note[] = await res.json();
        setNotes(data);
        return data;
      } else {
        logger.error({ message: 'Failed to fetch notes', body: await res.text() });
        return null;
      }
    } catch (err) {
      logger.error({ message: 'Error fetching notes', err });
      return null;
    }
  };

  useEffect(() => {
    localStorage.setItem(LABELS_KEY, JSON.stringify(labels));
  }, [labels]);

  const addNote = async (note: Omit<Note, 'id' | 'createdAt' | 'updatedAt'>) => {
    try {
      const res = await fetch(`${API_BASE}/api/notes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(note),
      });

      if (!res.ok) {
        logger.error({ message: 'Failed to create note', body: await res.text() });
        return null;
      }

      const created: Note = await res.json();
      setNotes((prev) => [created, ...prev]);
      return created;
    } catch (err) {
      logger.error({ message: 'Error creating note', err });
      return null;
    }
  };

  const updateNote = async (id: string, updates: Partial<Note>) => {
    try {
      const res = await fetch(`${API_BASE}/api/notes/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      });

      if (!res.ok) {
        logger.error({ message: 'Failed to update note', body: await res.text() });
        return null;
      }

      const updated: Note = await res.json();
      setNotes((prev) => prev.map((n) => (n.id === id ? updated : n)));
      return updated;
    } catch (err) {
      logger.error({ message: 'Error updating note', err });
      return null;
    }
  };

  const deleteNote = async (id: string) => {
    try {
      const res = await fetch(`${API_BASE}/api/notes/${id}`, { method: 'DELETE' });
      if (!res.ok) {
        logger.error({ message: 'Failed to delete note', body: await res.text() });
        return false;
      }
      setNotes((prev) => prev.filter((note) => note.id !== id));
      return true;
    } catch (err) {
      logger.error({ message: 'Error deleting note', err });
      return false;
    }
  };

  const togglePin = (id: string) => {
    const note = notes.find((n) => n.id === id);
    if (note) updateNote(id, { isPinned: !note.isPinned });
  };

  const toggleArchive = (id: string) => {
    const note = notes.find((n) => n.id === id);
    if (note) updateNote(id, { isArchived: !note.isArchived });
  };

  const addLabel = (label: string) => {
    if (!labels.includes(label)) {
      setLabels((prev) => [...prev, label]);
    }
  };

  const deleteLabel = (label: string) => {
    setLabels((prev) => prev.filter((l) => l !== label));
    setNotes((prev) =>
      prev.map((note) => ({ ...note, labels: note.labels.filter((l) => l !== label) }))
    );
  };

  const addLabelToNote = (noteId: string, label: string) => {
    const note = notes.find((n) => n.id === noteId);
    if (note && !note.labels.includes(label)) {
      updateNote(noteId, { labels: [...note.labels, label] });
    }
  };

  const removeLabelFromNote = (noteId: string, label: string) => {
    const note = notes.find((n) => n.id === noteId);
    if (note) {
      updateNote(noteId, { labels: note.labels.filter((l) => l !== label) });
    }
  };

  const updateChecklistItem = (noteId: string, itemId: string, updates: Partial<ChecklistItem>) => {
    const note = notes.find((n) => n.id === noteId);
    if (note && note.checklistItems) {
      const updatedItems = note.checklistItems.map((item) => (item.id === itemId ? { ...item, ...updates } : item));
      updateNote(noteId, { checklistItems: updatedItems });
    }
  };

  const addChecklistItem = (noteId: string, text: string) => {
    const note = notes.find((n) => n.id === noteId);
    if (note) {
      const newItem: ChecklistItem = { id: Date.now().toString(), text, checked: false };
      updateNote(noteId, { checklistItems: [...(note.checklistItems || []), newItem] });
    }
  };

  const deleteChecklistItem = (noteId: string, itemId: string) => {
    const note = notes.find((n) => n.id === noteId);
    if (note && note.checklistItems) {
      updateNote(noteId, { checklistItems: note.checklistItems.filter((item) => item.id !== itemId) });
    }
  };

  return {
    notes,
    labels,
    refreshNotes: fetchNotes,
    addNote,
    updateNote,
    deleteNote,
    togglePin,
    toggleArchive,
    addLabel,
    deleteLabel,
    addLabelToNote,
    removeLabelFromNote,
    updateChecklistItem,
    addChecklistItem,
    deleteChecklistItem,
  };
};
