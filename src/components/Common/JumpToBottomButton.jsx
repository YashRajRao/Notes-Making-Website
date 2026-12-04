import { FiChevronsDown } from 'react-icons/fi';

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
      aria-label={label}
      title={label}
      className="group inline-flex h-11 w-11 shrink-0 self-end cursor-pointer items-center justify-center rounded-xl border border-indigo-600 bg-indigo-600 text-white shadow-sm transition-colors hover:border-indigo-700 hover:bg-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
    >
      <FiChevronsDown size={21} aria-hidden="true" className="shrink-0 motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:translate-y-0.5" />
    </button>
  );
}
