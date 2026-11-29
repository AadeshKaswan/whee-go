import { useEffect, useState } from 'react';
import { ArrowUp } from 'lucide-react';

export function ScrollTopButton() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 420);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (!visible) return null;

  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      aria-label="Scroll back to top"
      title="Back to top"
      className="animate-scale-in fixed bottom-20 left-4 z-30 flex h-10 w-10 items-center justify-center rounded-full border border-[#30303A]/85 bg-[#16161B]/95 text-[#F7F4F5] shadow-floating backdrop-blur-md transition-transform hover:-translate-y-0.5 hover:border-[#F43F70]/60 hover:text-[#FF7996] md:bottom-6 md:left-6"
    >
      <ArrowUp className="h-4 w-4" />
    </button>
  );
}
