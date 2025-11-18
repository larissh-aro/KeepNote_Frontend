export type NoteColor = 'default' | 'red' | 'orange' | 'yellow' | 'green' | 'teal' | 'blue' | 'purple' | 'pink';

export interface ChecklistItem {
  id: string;
  text: string;
  checked: boolean;
}

export interface Note {
  id: string;
  title: string;
  content: string;
  color: NoteColor;
  labels: string[];
  isPinned: boolean;
  isArchived: boolean;
  isChecklist: boolean;
  checklistItems?: ChecklistItem[];
  reminderDate?: number;
  createdAt: number;
  updatedAt: number;
}
