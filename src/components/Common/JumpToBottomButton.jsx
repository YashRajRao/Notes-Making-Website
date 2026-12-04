import { FiArrowDown } from 'react-icons/fi';

// Scroll only the owning modal, never the page behind it.
export default function JumpToBottomButton({ scrollRef, targetRef, label = 'Jump to bottom' }) {
  const jump = () => {
    const container = scrollRef.current;
    if (!container) return;
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    container.scrollTo({ top: container.scrollHeight, behavior: reducedMotion ? 'instant' : 'smooth' });
    targetRef.current?.focus({ preventScroll: true });
  };

  return (
    <button
      type="button"
      onClick={jump}
      className="group inline-flex min-h-9 max-w-full items-center justify-center gap-2 rounded-lg border border-indigo-200/80 bg-gradient-to-b from-white to-indigo-50 px-3 py-2 text-xs font-semibold text-indigo-700 shadow-xs transition-colors hover:border-indigo-300 hover:from-indigo-50 hover:to-indigo-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
    >
      <FiArrowDown size={14} aria-hidden="true" className="shrink-0 motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:translate-y-0.5" />
      <span className="min-w-0 [overflow-wrap:anywhere]">{label}</span>
    </button>
  );
}
