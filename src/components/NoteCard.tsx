import { Note, NoteColor } from '@/types/note';
import { Pin, Archive, Trash2, MoreVertical, Tag, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { format } from 'date-fns';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';

interface NoteCardProps {
  note: Note;
  onEdit: (note: Note) => void;
  onDelete: (id: string) => void;
  onTogglePin: (id: string) => void;
  onToggleArchive: (id: string) => void;
  onColorChange: (id: string, color: NoteColor) => void;
  onCheckItem: (noteId: string, itemId: string, checked: boolean) => void;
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

export const NoteCard = ({
  note,
  onEdit,
  onDelete,
  onTogglePin,
  onToggleArchive,
  onColorChange,
  onCheckItem,
}: NoteCardProps) => {
  const colors: NoteColor[] = ['default', 'red', 'orange', 'yellow', 'green', 'teal', 'blue', 'purple', 'pink'];

  return (
    <div
      className={cn(
        'group relative rounded-lg border p-4 cursor-pointer transition-all hover:shadow-lg',
        colorClasses[note.color]
      )}
      onClick={() => onEdit(note)}
    >
      <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity flex gap-1">
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8"
          onClick={(e) => {
            e.stopPropagation();
            onTogglePin(note.id);
          }}
        >
          <Pin className={cn('h-4 w-4', note.isPinned && 'fill-current')} />
        </Button>

        <DropdownMenu>
          <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
            <Button variant="ghost" size="icon" className="h-8 w-8">
              <MoreVertical className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => onToggleArchive(note.id)}>
              <Archive className="h-4 w-4 mr-2" />
              {note.isArchived ? 'Unarchive' : 'Archive'}
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onDelete(note.id)} className="text-destructive">
              <Trash2 className="h-4 w-4 mr-2" />
              Delete
            </DropdownMenuItem>
            <div className="px-2 py-2 border-t mt-1">
              <div className="text-xs font-medium mb-2">Color</div>
              <div className="grid grid-cols-3 gap-2">
                {colors.map((color) => (
                  <button
                    key={color}
                    className={cn(
                      'h-6 w-6 rounded-full border-2 transition-transform hover:scale-110',
                      colorClasses[color],
                      note.color === color && 'border-foreground'
                    )}
                    onClick={(e) => {
                      e.stopPropagation();
                      onColorChange(note.id, color);
                    }}
                  />
                ))}
              </div>
            </div>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {note.reminderDate && (
        <div className="flex items-center gap-1 text-xs text-muted-foreground mb-2">
          <Clock className="h-3 w-3" />
          <span>{format(new Date(note.reminderDate), 'MMM d, yyyy h:mm a')}</span>
        </div>
      )}

      {note.title && (
        <h3 className="font-medium mb-2 pr-16">{note.title}</h3>
      )}

      {note.isChecklist && note.checklistItems ? (
        <div className="space-y-2">
          {note.checklistItems.slice(0, 5).map((item) => (
            <div key={item.id} className="flex items-center gap-2">
              <Checkbox
                checked={item.checked}
                onCheckedChange={(checked) => {
                  onCheckItem(note.id, item.id, checked as boolean);
                }}
                onClick={(e) => e.stopPropagation()}
              />
              <span className={cn('text-sm', item.checked && 'line-through text-muted-foreground')}>
                {item.text}
              </span>
            </div>
          ))}
          {note.checklistItems.length > 5 && (
            <p className="text-xs text-muted-foreground">
              +{note.checklistItems.length - 5} more items
            </p>
          )}
        </div>
      ) : (
        note.content && (
          <p className="text-sm whitespace-pre-wrap line-clamp-6">{note.content}</p>
        )
      )}

      {note.labels.length > 0 && (
        <div className="flex flex-wrap gap-1 mt-3">
          {note.labels.map((label) => (
            <span
              key={label}
              className="inline-flex items-center gap-1 text-xs px-2 py-1 rounded-full bg-background/50"
            >
              <Tag className="h-3 w-3" />
              {label}
            </span>
          ))}
        </div>
      )}
    </div>
  );
};
