import { useState } from 'react';
import { Plus, CheckSquare, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card } from '@/components/ui/card';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { format } from 'date-fns';

interface CreateNoteProps {
  onCreateNote: (title: string, content: string, isChecklist: boolean, reminderDate?: number) => void;
}

export const CreateNote = ({ onCreateNote }: CreateNoteProps) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isChecklist, setIsChecklist] = useState(false);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [reminderDate, setReminderDate] = useState<Date | undefined>();
  const [reminderTime, setReminderTime] = useState('12:00');

  const handleCreate = () => {
    if (title.trim() || content.trim()) {
      let finalReminderDate: number | undefined;
      if (reminderDate) {
        const [hours, minutes] = reminderTime.split(':').map(Number);
        const dateWithTime = new Date(reminderDate);
        dateWithTime.setHours(hours, minutes, 0, 0);
        finalReminderDate = dateWithTime.getTime();
      }
      
      onCreateNote(title, content, isChecklist, finalReminderDate);
      setTitle('');
      setContent('');
      setIsExpanded(false);
      setIsChecklist(false);
      setReminderDate(undefined);
      setReminderTime('12:00');
    }
  };

  const handleClose = () => {
    setIsExpanded(false);
    setTitle('');
    setContent('');
    setIsChecklist(false);
    setReminderDate(undefined);
    setReminderTime('12:00');
  };

  if (!isExpanded) {
    return (
      <Card
        className="max-w-2xl mx-auto p-4 cursor-pointer hover:shadow-md transition-shadow"
        onClick={() => setIsExpanded(true)}
      >
        <div className="flex items-center justify-between">
          <p className="text-muted-foreground">Take a note...</p>
          <div className="flex gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={(e) => {
                e.stopPropagation();
                setIsChecklist(true);
                setIsExpanded(true);
              }}
            >
              <CheckSquare className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </Card>
    );
  }

  return (
    <Card className="max-w-2xl mx-auto p-4">
      <div className="space-y-3">
        <Input
          placeholder="Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="border-0 focus-visible:ring-0 text-lg font-medium"
        />
        <Textarea
          placeholder={isChecklist ? "List item" : "Take a note..."}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          className="border-0 focus-visible:ring-0 min-h-[100px] resize-none"
        />
        <div className="flex justify-between items-center">
          <div className="flex gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsChecklist(!isChecklist)}
            >
              <CheckSquare className="h-4 w-4 mr-2" />
              {isChecklist ? 'Note' : 'Checklist'}
            </Button>
            
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="ghost" size="sm">
                  <Clock className="h-4 w-4 mr-2" />
                  {reminderDate ? format(reminderDate, 'MMM d') : 'Reminder'}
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
                        Clear
                      </Button>
                    </div>
                  )}
                </div>
              </PopoverContent>
            </Popover>
          </div>
          <div className="flex gap-2">
            <Button variant="ghost" onClick={handleClose}>
              Cancel
            </Button>
            <Button onClick={handleCreate}>
              <Plus className="h-4 w-4 mr-2" />
              Create
            </Button>
          </div>
        </div>
      </div>
    </Card>
  );
};
