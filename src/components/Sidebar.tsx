import { Lightbulb, Archive, Tag, X, Download, MessageSquare } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useState } from 'react';
import { cn } from '@/lib/utils';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  labels: string[];
  currentView: 'notes' | 'archive' | string;
  onViewChange: (view: string) => void;
  onAddLabel: (label: string) => void;
  onDeleteLabel: (label: string) => void;
  onExportNotes: () => void;
}

export const Sidebar = ({
  isOpen,
  onClose,
  labels,
  currentView,
  onViewChange,
  onAddLabel,
  onDeleteLabel,
  onExportNotes,
}: SidebarProps) => {
  const [newLabel, setNewLabel] = useState('');

  const handleAddLabel = () => {
    if (newLabel.trim()) {
      onAddLabel(newLabel.trim());
      setNewLabel('');
    }
  };

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 bg-background/80 backdrop-blur-sm z-40 lg:hidden"
          onClick={onClose}
        />
      )}
      
      <aside
        className={cn(
          "fixed top-16 left-0 h-[calc(100vh-4rem)] w-64 border-r bg-background z-40 transition-transform duration-200",
          "lg:sticky lg:translate-x-0",
          isOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <nav className="flex flex-col gap-2 p-4">
          <Button
            variant={currentView === 'notes' ? 'secondary' : 'ghost'}
            className="justify-start"
            onClick={() => {
              onViewChange('notes');
              onClose();
            }}
          >
            <Lightbulb className="h-4 w-4 mr-2" />
            Notes
          </Button>

          <Button
            variant={currentView === 'archive' ? 'secondary' : 'ghost'}
            className="justify-start"
            onClick={() => {
              onViewChange('archive');
              onClose();
            }}
          >
            <Archive className="h-4 w-4 mr-2" />
            Archive
          </Button>

          <Button
            variant={currentView === 'botzi' ? 'secondary' : 'ghost'}
            className="justify-start"
            onClick={() => {
              onViewChange('botzi');
              onClose();
            }}
          >
            <MessageSquare className="h-4 w-4 mr-2" />
            Botzi
          </Button>

          <div className="pt-4 border-t mt-4">
            <h3 className="text-sm font-medium mb-2 px-2">Labels</h3>
            
            <div className="flex gap-2 mb-2">
              <Input
                placeholder="New label"
                value={newLabel}
                onChange={(e) => setNewLabel(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleAddLabel()}
                className="h-8 text-sm"
              />
              <Button size="sm" onClick={handleAddLabel}>
                Add
              </Button>
            </div>

            <div className="space-y-1">
              {labels.map((label) => (
                <div
                  key={label}
                  className="group flex items-center justify-between px-2 py-1 rounded-md hover:bg-secondary cursor-pointer"
                  onClick={() => {
                    onViewChange(label);
                    onClose();
                  }}
                >
                  <div className="flex items-center gap-2">
                    <Tag className="h-3 w-3" />
                    <span className="text-sm">{label}</span>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-6 w-6 opacity-0 group-hover:opacity-100"
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteLabel(label);
                    }}
                  >
                    <X className="h-3 w-3" />
                  </Button>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-4 border-t mt-auto">
            <Button
              variant="ghost"
              className="justify-start w-full"
              onClick={onExportNotes}
            >
              <Download className="h-4 w-4 mr-2" />
              Export Notes
            </Button>
          </div>
        </nav>
      </aside>
    </>
  );
};
