import { useRef } from 'react';
import { useApp, type PageId } from '../context/AppContext';
import { DmgLogo } from './DmgLogo';

export function Footer() {
  const { t, navigate } = useApp();
  const tapCountRef = useRef(0);
  const tapTimerRef = useRef<number | null>(null);

  const links: { id: PageId; label: string }[] = [
    { id: 'home', label: t.nav.home },
    { id: 'about', label: t.nav.about },
    { id: 'projects', label: t.nav.projects },
    { id: 'blog', label: t.nav.blog },
    { id: 'contact', label: t.nav.contact },
  ];

  // Discreet 5-tap entry on brand mark so no public admin button is exposed
  const handleMarkInteraction = () => {
    tapCountRef.current += 1;
    if (tapTimerRef.current) {
      window.clearTimeout(tapTimerRef.current);
    }
    if (tapCountRef.current >= 5) {
      tapCountRef.current = 0;
      navigate('admin');
      return;
    }
    tapTimerRef.current = window.setTimeout(() => {
      tapCountRef.current = 0;
    }, 1500);
  };

  return (
    <footer className="border-t border-subtle-ink mt-12">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div
          onClick={handleMarkInteraction}
          className="inline-flex items-center gap-3 select-none"
        >
          <DmgLogo className="h-5 text-primary-ink" />
          <span className="text-sm font-semibold text-primary-ink">{t.footer.rights}</span>
        </div>

        <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-x-6 gap-y-2">
          {links.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => navigate(item.id)}
              className="text-xs font-medium text-secondary-ink hover:text-primary-ink transition-colors whitespace-nowrap cursor-pointer"
            >
              {item.label}
            </button>
          ))}
        </nav>
      </div>
    </footer>
  );
}
