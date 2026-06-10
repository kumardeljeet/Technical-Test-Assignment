interface OnlineIndicatorProps {
  isOnline: boolean;
  size?: 'sm' | 'md';
}

export function OnlineIndicator({ isOnline, size = 'sm' }: OnlineIndicatorProps) {
  const sizeClass = size === 'sm' ? 'h-2.5 w-2.5' : 'h-3 w-3';

  return (
    <span
      className={`inline-block rounded-full ring-2 ring-surface-raised ${sizeClass} ${
        isOnline ? 'bg-success' : 'bg-text-muted/40'
      }`}
      title={isOnline ? 'Online' : 'Offline'}
    />
  );
}
