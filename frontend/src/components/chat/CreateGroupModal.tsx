import { useState } from 'react';
import type { User } from '@/types';
import { useCreateConversation } from '@/hooks/useCreateConversation';
import { getErrorMessage } from '@/api/client';

interface CreateGroupModalProps {
  users: User[];
  onClose: () => void;
  onCreated: (conversationId: string) => void;
}

export function CreateGroupModal({ users, onClose, onCreated }: CreateGroupModalProps) {
  const [mode, setMode] = useState<'direct' | 'group'>('direct');
  const [name, setName] = useState('');
  const [selected, setSelected] = useState<string[]>([]);
  const [error, setError] = useState('');
  const createConversation = useCreateConversation();

  const toggleUser = (userId: string) => {
    if (mode === 'direct') {
      setSelected([userId]);
      return;
    }
    setSelected((prev) =>
      prev.includes(userId) ? prev.filter((id) => id !== userId) : [...prev, userId],
    );
  };

  const handleCreate = async () => {
    setError('');
    if (selected.length === 0) {
      setError('Select at least one user');
      return;
    }
    if (mode === 'group' && !name.trim()) {
      setError('Group name is required');
      return;
    }

    try {
      const { data } = await createConversation.mutateAsync({
        isGroup: mode === 'group',
        name: mode === 'group' ? name.trim() : undefined,
        participantIds: selected,
      });
      onCreated(data.conversation.id);
      onClose();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div className="w-full max-w-md rounded-2xl bg-surface-raised shadow-xl">
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <h2 className="text-lg font-semibold">New conversation</h2>
          <button type="button" onClick={onClose} className="text-text-muted hover:text-text">
            ✕
          </button>
        </div>

        <div className="border-b border-border px-5 py-3">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => { setMode('direct'); setSelected([]); }}
              className={`rounded-lg px-3 py-1.5 text-sm ${mode === 'direct' ? 'bg-accent text-white' : 'bg-surface-hover'}`}
            >
              Direct
            </button>
            <button
              type="button"
              onClick={() => { setMode('group'); setSelected([]); }}
              className={`rounded-lg px-3 py-1.5 text-sm ${mode === 'group' ? 'bg-accent text-white' : 'bg-surface-hover'}`}
            >
              Group
            </button>
          </div>
        </div>

        {mode === 'group' && (
          <div className="border-b border-border px-5 py-3">
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Group name"
              className="w-full rounded-lg border border-border bg-surface px-4 py-2 text-sm outline-none focus:border-accent"
            />
          </div>
        )}

        <div className="max-h-64 overflow-y-auto px-5 py-3">
          {users.map((user) => (
            <label
              key={user.id}
              className="flex cursor-pointer items-center gap-3 rounded-lg px-2 py-2 hover:bg-surface-hover"
            >
              <input
                type={mode === 'direct' ? 'radio' : 'checkbox'}
                name="user"
                checked={selected.includes(user.id)}
                onChange={() => toggleUser(user.id)}
                className="accent-accent"
              />
              <span className="text-sm">{user.name}</span>
              <span className="text-xs text-text-muted">{user.email}</span>
            </label>
          ))}
        </div>

        {error && <p className="px-5 pb-2 text-sm text-danger">{error}</p>}

        <div className="flex justify-end gap-2 border-t border-border px-5 py-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg px-4 py-2 text-sm text-text-muted hover:bg-surface-hover"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleCreate}
            disabled={createConversation.isPending}
            className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white hover:bg-accent-hover disabled:opacity-50"
          >
            {createConversation.isPending ? 'Creating...' : 'Create'}
          </button>
        </div>
      </div>
    </div>
  );
}
