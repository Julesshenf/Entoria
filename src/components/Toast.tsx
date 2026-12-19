interface ToastProps {
  message: string | null;
}

export function Toast({ message }: ToastProps) {
  if (!message) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-24 left-1/2 z-50 px-gutter-lg py-gutter-sm rounded-full bg-light-inverse-surface text-light-inverse-on-surface font-body text-body-sm shadow-lg whitespace-nowrap animate-toast-in pointer-events-none"
    >
      {message}
    </div>
  );
}
