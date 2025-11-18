import { useState, useEffect } from 'react';
import { Note, ChecklistItem, NoteColor } from '@/types/note';
import { X, Pin, Archive, MoreVertical, Tag, Plus, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { format } from 'date-fns';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';

interface NoteEditorProps {
  note: Note | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: (note: Partial<Note>) => void;
  onDelete: (id: string) => void;
  onTogglePin: (id: string) => void;
  onToggleArchive: (id: string) => void;
  allLabels: string[];
  onAddLabel: (label: string) => void;
  onUpdateChecklistItem: (itemId: string, updates: Partial<ChecklistItem>) => void;
  onAddChecklistItem: (text: string) => void;
  onDeleteChecklistItem: (itemId: string) => void;
}

const colorClasses: Record<NoteColor, string> = {
  default: 'bg-note-default',
  red: 'bg-note-red',
  orange: 'bg-note-orange',
  yellow: 'bg-note-yellow',
  green: 'bg-note-green',
  teal: 'bg-note-teal',
  blue: 'bg-note-blue',
  purple: 'bg-note-purple',
  pink: 'bg-note-pink',
};

export const NoteEditor = ({
  note,
  isOpen,
  onClose,
  onSave,
  onDelete,
  onTogglePin,
  onToggleArchive,
  allLabels,
  onAddLabel,
  onUpdateChecklistItem,
  onAddChecklistItem,
  onDeleteChecklistItem,
}: NoteEditorProps) => {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [color, setColor] = useState<NoteColor>('default');
  const [labels, setLabels] = useState<string[]>([]);
  const [checklistItems, setChecklistItems] = useState<ChecklistItem[]>([]);
  const [newItemText, setNewItemText] = useState('');
  const [showLabelInput, setShowLabelInput] = useState(false);
  const [newLabelText, setNewLabelText] = useState('');
  const [reminderDate, setReminderDate] = useState<Date | undefined>();
  const [reminderTime, setReminderTime] = useState('12:00');
  const [autoSaveEnabled] = useState(true);

  const colors: NoteColor[] = ['default', 'red', 'orange', 'yellow', 'green', 'teal', 'blue', 'purple', 'pink'];

  useEffect(() => {
    if (note) {
      setTitle(note.title);
      setContent(note.content);
      setColor(note.color);
      setLabels(note.labels);
      setChecklistItems(note.checklistItems || []);
      if (note.reminderDate) {
        const date = new Date(note.reminderDate);
        setReminderDate(date);
        setReminderTime(format(date, 'HH:mm'));
      } else {
        setReminderDate(undefined);
        setReminderTime('12:00');
      }
    }
  }, [note]);

  useEffect(() => {
    if (!note || !autoSaveEnabled) return;
    
    const timer = setTimeout(() => {
      let finalReminderDate: number | undefined;
      if (reminderDate) {
        const [hours, minutes] = reminderTime.split(':').map(Number);
        const dateWithTime = new Date(reminderDate);
        dateWithTime.setHours(hours, minutes, 0, 0);
        finalReminderDate = dateWithTime.getTime();
      }
      
      onSave({
        title,
        content,
        color,
        labels,
        checklistItems: note.isChecklist ? checklistItems : undefined,
        reminderDate: finalReminderDate,
      });
    }, 1000);

    return () => clearTimeout(timer);
  }, [title, content, color, labels, checklistItems, reminderDate, reminderTime]);

  const handleSave = () => {
    if (!note) return;
    
    let finalReminderDate: number | undefined;
    if (reminderDate) {
      const [hours, minutes] = reminderTime.split(':').map(Number);
      const dateWithTime = new Date(reminderDate);
      dateWithTime.setHours(hours, minutes, 0, 0);
      finalReminderDate = dateWithTime.getTime();
    }
    
    onSave({
      title,
      content,
      color,
      labels,
      checklistItems: note.isChecklist ? checklistItems : undefined,
      reminderDate: finalReminderDate,
    });
    onClose();
  };

  const handleAddChecklistItem = () => {
    if (newItemText.trim() && note) {
      onAddChecklistItem(newItemText.trim());
      const newItem: ChecklistItem = {
        id: Date.now().toString(),
        text: newItemText.trim(),
        checked: false,
      };
      setChecklistItems([...checklistItems, newItem]);
      setNewItemText('');
    }
  };

  const handleToggleLabel = (label: string) => {
    if (labels.includes(label)) {
      setLabels(labels.filter((l) => l !== label));
    } else {
      setLabels([...labels, label]);
    }
  };

  const handleAddNewLabel = () => {
    if (newLabelText.trim()) {
      onAddLabel(newLabelText.trim());
      setLabels([...labels, newLabelText.trim()]);
      setNewLabelText('');
      setShowLabelInput(false);
    }
  };

  if (!note) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className={cn('max-w-2xl', colorClasses[color])}>
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between">
            <span>Edit Note</span>
            <div className="flex gap-1">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => note && onTogglePin(note.id)}
              >
                <Pin className={cn('h-4 w-4', note.isPinned && 'fill-current')} />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => note && onToggleArchive(note.id)}
              >
                <Archive className="h-4 w-4" />
              </Button>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon">
                    <MoreVertical className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem
                    onClick={() => {
                      if (note) {
                        onDelete(note.id);
                        onClose();
                      }
                    }}
                    className="text-destructive"
                  >
                    Delete note
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <Input
            placeholder="Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="text-lg font-medium border-0 focus-visible:ring-0"
          />

          {note.isChecklist ? (
            <div className="space-y-2">
              {checklistItems.map((item) => (
                <div key={item.id} className="flex items-center gap-2">
                  <Checkbox
                    checked={item.checked}
                    onCheckedChange={(checked) => {
                      onUpdateChecklistItem(item.id, { checked: checked as boolean });
                      setChecklistItems(
                        checklistItems.map((i) =>
                          i.id === item.id ? { ...i, checked: checked as boolean } : i
                        )
                      );
                    }}
                  />
                  <Input
                    value={item.text}
                    onChange={(e) => {
                      onUpdateChecklistItem(item.id, { text: e.target.value });
                      setChecklistItems(
                        checklistItems.map((i) =>
                          i.id === item.id ? { ...i, text: e.target.value } : i
                        )
                      );
                    }}
                    className={cn(
                      'border-0 focus-visible:ring-0',
                      item.checked && 'line-through text-muted-foreground'
                    )}
                  />
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => {
                      onDeleteChecklistItem(item.id);
                      setChecklistItems(checklistItems.filter((i) => i.id !== item.id));
                    }}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ))}
              <div className="flex gap-2">
                <Input
                  placeholder="Add item"
                  value={newItemText}
                  onChange={(e) => setNewItemText(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleAddChecklistItem()}
                />
                <Button onClick={handleAddChecklistItem}>
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ) : (
            <Textarea
              placeholder="Take a note..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="min-h-[200px] border-0 focus-visible:ring-0 resize-none"
            />
          )}

          <div className="flex flex-wrap gap-2">
            {labels.map((label) => (
              <span
                key={label}
                className="inline-flex items-center gap-1 text-xs px-2 py-1 rounded-full bg-background/50"
              >
                <Tag className="h-3 w-3" />
                {label}
                <button
                  onClick={() => handleToggleLabel(label)}
                  className="ml-1 hover:text-destructive"
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            ))}
          </div>

          <div className="flex gap-3 flex-wrap">
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" size="sm">
                  <Clock className="h-4 w-4 mr-2" />
                  {reminderDate ? format(reminderDate, 'MMM d, yyyy') : 'Add Reminder'}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <div className="p-3 space-y-3">
                  <Calendar
                    mode="single"
                    selected={reminderDate}
                    onSelect={setReminderDate}
                    initialFocus
                    className="pointer-events-auto"
                  />
                  {reminderDate && (
                    <div className="space-y-2 border-t pt-3">
                      <label className="text-sm font-medium">Time</label>
                      <Input
                        type="time"
                        value={reminderTime}
                        onChange={(e) => setReminderTime(e.target.value)}
                        className="w-full"
                      />
                      <Button
                        variant="ghost"
                        size="sm"
                        className="w-full"
                        onClick={() => {
                          setReminderDate(undefined);
                          setReminderTime('12:00');
                        }}
                      >
                        Clear Reminder
                      </Button>
                    </div>
                  )}
                </div>
              </PopoverContent>
            </Popover>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm">
                  <Tag className="h-4 w-4 mr-2" />
                  Add Label
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                {allLabels.map((label) => (
                  <DropdownMenuItem
                    key={label}
                    onClick={() => handleToggleLabel(label)}
                  >
                    <Checkbox checked={labels.includes(label)} className="mr-2" />
                    {label}
                  </DropdownMenuItem>
                ))}
                {showLabelInput ? (
                  <div className="flex gap-2 p-2">
                    <Input
                      placeholder="New label"
                      value={newLabelText}
                      onChange={(e) => setNewLabelText(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && handleAddNewLabel()}
                      className="h-8"
                    />
                    <Button size="sm" onClick={handleAddNewLabel}>
                      Add
                    </Button>
                  </div>
                ) : (
                  <DropdownMenuItem onClick={() => setShowLabelInput(true)}>
                    <Plus className="h-4 w-4 mr-2" />
                    Create new label
                  </DropdownMenuItem>
                )}
              </DropdownMenuContent>
            </DropdownMenu>

            <div className="flex gap-1">
              {colors.map((c) => (
                <button
                  key={c}
                  className={cn(
                    'h-8 w-8 rounded-full border-2 transition-transform hover:scale-110',
                    colorClasses[c],
                    color === c && 'border-foreground'
                  )}
                  onClick={() => setColor(c)}
                />
              ))}
            </div>
          </div>

          <div className="flex justify-end">
            <Button onClick={handleSave}>Save</Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
