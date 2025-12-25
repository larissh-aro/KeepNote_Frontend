import { useState, useEffect, useMemo } from 'react';
import { Header } from '@/components/Header';
import { Sidebar } from '@/components/Sidebar';
import { CreateNote } from '@/components/CreateNote';
import { NoteCard } from '@/components/NoteCard';
import { NoteEditor } from '@/components/NoteEditor';
import Chat from './Chat';
import { useNotes } from '@/hooks/useNotes';
import { Note, ChecklistItem } from '@/types/note';

const Index = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [currentView, setCurrentView] = useState('notes');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [editingNote, setEditingNote] = useState<Note | null>(null);

  const {
    notes,
    labels,
    addNote,
    updateNote,
    deleteNote,
    togglePin,
    toggleArchive,
    addLabel,
    deleteLabel,
    addLabelToNote,
    updateChecklistItem,
    addChecklistItem,
    deleteChecklistItem,
    refreshNotes,
  } = useNotes();

  useEffect(() => {
    const isDark = localStorage.getItem('darkMode') === 'true';
    setDarkMode(isDark);
    if (isDark) {
      document.documentElement.classList.add('dark');
    }
  }, []);

  const toggleDarkMode = () => {
    const newDarkMode = !darkMode;
    setDarkMode(newDarkMode);
    localStorage.setItem('darkMode', String(newDarkMode));
    if (newDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  const handleExportNotes = () => {
    let exportContent = '=== MY NOTES ===\n';
    exportContent += `Exported on: ${new Date().toLocaleString()}\n`;
    exportContent += `Total Notes: ${notes.length}\n`;
    exportContent += `Labels: ${labels.join(', ') || 'None'}\n\n`;
    exportContent += '═'.repeat(80) + '\n\n';

    notes.forEach((note, index) => {
      exportContent += `${index + 1}. ${note.title || 'Untitled Note'}\n`;
      exportContent += '─'.repeat(80) + '\n';

      if (note.isChecklist && note.checklistItems) {
        exportContent += 'Type: Checklist\n\n';
        note.checklistItems.forEach(item => {
          exportContent += `${item.checked ? '✓' : '○'} ${item.text}\n`;
        });
      } else {
        exportContent += 'Type: Note\n\n';
        exportContent += note.content || 'No content\n';
      }

      exportContent += '\n';
      if (note.labels.length > 0) {
        exportContent += `Labels: ${note.labels.join(', ')}\n`;
      }
      exportContent += `Created: ${new Date(note.createdAt).toLocaleString()}\n`;
      exportContent += `Updated: ${new Date(note.updatedAt).toLocaleString()}\n`;
      exportContent += `Status: ${note.isPinned ? 'Pinned' : 'Normal'}${note.isArchived ? ', Archived' : ''}\n`;
      exportContent += `Color: ${note.color}\n`;
      exportContent += '\n' + '═'.repeat(80) + '\n\n';
    });

    const dataBlob = new Blob([exportContent], { type: 'text/plain' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `my-notes-${new Date().toISOString().split('T')[0]}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleCreateNote = (title: string, content: string, isChecklist: boolean, reminderDate?: number) => {
    addNote({
      title,
      content,
      color: 'default',
      labels: [],
      isPinned: false,
      isArchived: false,
      isChecklist,
      reminderDate,
      checklistItems: isChecklist
        ? content.split('\n').filter(line => line.trim()).map((line, idx) => ({
          id: `${Date.now()}-${idx}`,
          text: line.trim(),
          checked: false,
        }))
        : undefined,
    });
  };

  const handleSaveNote = (noteId: string, updates: Partial<Note>) => {
    updateNote(noteId, updates);
  };

  const filteredNotes = useMemo(() => {
    let filtered = notes;

    // Filter by view
    if (currentView === 'archive') {
      filtered = filtered.filter((note) => note.isArchived);
    } else if (currentView === 'notes') {
      filtered = filtered.filter((note) => !note.isArchived);
    } else {
      // Label view
      filtered = filtered.filter(
        (note) => !note.isArchived && note.labels.includes(currentView)
      );
    }

    // Filter by search
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (note) =>
          note.title.toLowerCase().includes(query) ||
          note.content.toLowerCase().includes(query) ||
          note.labels.some((label) => label.toLowerCase().includes(query)) ||
          (note.checklistItems?.some((item) => item.text.toLowerCase().includes(query)))
      );
    }

    // Sort by pinned
    return filtered.sort((a, b) => {
      if (a.isPinned && !b.isPinned) return -1;
      if (!a.isPinned && b.isPinned) return 1;
      return b.updatedAt - a.updatedAt;
    });
  }, [notes, currentView, searchQuery]);

  const pinnedNotes = filteredNotes.filter((note) => note.isPinned);
  const unpinnedNotes = filteredNotes.filter((note) => !note.isPinned);

  return (
    <div className="min-h-screen bg-background">
      <Header
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onMenuClick={() => setSidebarOpen(true)}
        darkMode={darkMode}
        onToggleDarkMode={toggleDarkMode}
      />

      <div className="flex">
        <Sidebar
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
          labels={labels}
          currentView={currentView}
          onViewChange={setCurrentView}
          onAddLabel={addLabel}
          onDeleteLabel={deleteLabel}
          onExportNotes={handleExportNotes}
        />

        <main className="flex-1 p-4 md:p-8">
          <div className="max-w-7xl mx-auto space-y-8">
            {currentView === 'notes' && !searchQuery && (
              <CreateNote onCreateNote={handleCreateNote} />
            )}

            {pinnedNotes.length > 0 && (
              <div>
                <h2 className="text-xs font-medium text-muted-foreground mb-4 uppercase tracking-wider">
                  Pinned
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                  {pinnedNotes.map((note) => (
                    <NoteCard
                      key={note.id}
                      note={note}
                      onEdit={setEditingNote}
                      onDelete={deleteNote}
                      onTogglePin={togglePin}
                      onToggleArchive={toggleArchive}
                      onColorChange={(id, color) => updateNote(id, { color })}
                      onCheckItem={(noteId, itemId, checked) =>
                        updateChecklistItem(noteId, itemId, { checked })
                      }
                    />
                  ))}
                </div>
              </div>
            )}

            {unpinnedNotes.length > 0 && (
              <div>
                {pinnedNotes.length > 0 && (
                  <h2 className="text-xs font-medium text-muted-foreground mb-4 uppercase tracking-wider">
                    Others
                  </h2>
                )}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                  {unpinnedNotes.map((note) => (
                    <NoteCard
                      key={note.id}
                      note={note}
                      onEdit={setEditingNote}
                      onDelete={deleteNote}
                      onTogglePin={togglePin}
                      onToggleArchive={toggleArchive}
                      onColorChange={(id, color) => updateNote(id, { color })}
                      onCheckItem={(noteId, itemId, checked) =>
                        updateChecklistItem(noteId, itemId, { checked })
                      }
                    />
                  ))}
                </div>
              </div>
            )}

            {filteredNotes.length === 0 && currentView !== 'botzi' && (
              <div className="text-center py-16">
                <p className="text-muted-foreground text-lg">
                  {searchQuery ? 'No notes found' : 'No notes yet. Create your first note!'}
                </p>
              </div>
            )}

            {currentView === 'botzi' && (
              <div className="py-8">
                <Chat onRefresh={refreshNotes} />
              </div>
            )}
          </div>
        </main>
      </div>

      <NoteEditor
        note={editingNote}
        isOpen={!!editingNote}
        onClose={() => setEditingNote(null)}
        onSave={(updates) => {
          if (editingNote) {
            handleSaveNote(editingNote.id, updates);
          }
        }}
        onDelete={(id) => {
          deleteNote(id);
          setEditingNote(null);
        }}
        onTogglePin={(id) => {
          togglePin(id);
          if (editingNote) {
            setEditingNote({ ...editingNote, isPinned: !editingNote.isPinned });
          }
        }}
        onToggleArchive={(id) => {
          toggleArchive(id);
          if (editingNote) {
            setEditingNote({ ...editingNote, isArchived: !editingNote.isArchived });
          }
        }}
        allLabels={labels}
        onAddLabel={addLabel}
        onUpdateChecklistItem={(itemId, updates) => {
          if (editingNote) {
            updateChecklistItem(editingNote.id, itemId, updates);
          }
        }}
        onAddChecklistItem={(text) => {
          if (editingNote) {
            addChecklistItem(editingNote.id, text);
          }
        }}
        onDeleteChecklistItem={(itemId) => {
          if (editingNote) {
            deleteChecklistItem(editingNote.id, itemId);
          }
        }}
      />
    </div>
  );
};

export default Index;
