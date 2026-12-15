import { useEffect, useRef } from 'react';
import { Code2, ExternalLink } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Button } from './ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from './ui/dialog';

export function DevToolsGuard() {
  const { siteSettings, guardNoticeOpen, setGuardNoticeOpen, isAdmin, t } = useApp();
  const consoleBannerLogged = useRef(false);
  const dimensionTriggered = useRef(false);

  useEffect(() => {
    if (!consoleBannerLogged.current) {
      consoleBannerLogged.current = true;
      console.info(
        '%cDiego Martinez — Software Engineer',
        'font-size:15px;font-weight:700;color:#245764;'
      );
      console.info(
        'Curious about the architecture, Rust/Tauri tools, or Expressive Crystal components? Check out the repositories at https://github.com/TrigerDottot'
      );
    }
  }, []);

  useEffect(() => {
    if (!siteSettings.devtoolsGuardEnabled || isAdmin) return;

    const handleContextMenu = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) {
        return;
      }
      e.preventDefault();
      setGuardNoticeOpen(true);
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      const key = e.key.toUpperCase();
      const isInspectCombo =
        key === 'F12' ||
        ((e.ctrlKey || e.metaKey) && e.shiftKey && ['I', 'J', 'C'].includes(key)) ||
        ((e.ctrlKey || e.metaKey) && key === 'U');

      if (isInspectCombo) {
        e.preventDefault();
        e.stopPropagation();
        setGuardNoticeOpen(true);
      }
    };

    const handleDragStart = (e: DragEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && target.tagName === 'IMG') {
        e.preventDefault();
      }
    };

    const handleResize = () => {
      if (dimensionTriggered.current) return;
      const widthGap = window.outerWidth - window.innerWidth;
      const heightGap = window.outerHeight - window.innerHeight;
      if ((widthGap > 220 || heightGap > 240) && window.innerWidth > 480) {
        dimensionTriggered.current = true;
        setGuardNoticeOpen(true);
      }
    };

    window.addEventListener('contextmenu', handleContextMenu);
    window.addEventListener('keydown', handleKeyDown, true);
    window.addEventListener('dragstart', handleDragStart);
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('contextmenu', handleContextMenu);
      window.removeEventListener('keydown', handleKeyDown, true);
      window.removeEventListener('dragstart', handleDragStart);
      window.removeEventListener('resize', handleResize);
    };
  }, [siteSettings.devtoolsGuardEnabled, isAdmin, setGuardNoticeOpen]);

  return (
    <Dialog open={guardNoticeOpen} onOpenChange={setGuardNoticeOpen}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <div className="mb-2 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-accent-soft text-accent-ink">
            <Code2 className="h-5 w-5" />
          </div>
          <DialogTitle>{t.guard.title}</DialogTitle>
          <DialogDescription className="pt-1">{t.guard.body}</DialogDescription>
        </DialogHeader>

        <div className="mt-5 space-y-4">
          <p className="text-xs text-muted-ink leading-relaxed">{t.guard.shortcutHint}</p>
          <div className="flex flex-wrap items-center gap-3">
            <Button asChild variant="crystal">
              <a
                href="https://github.com/TrigerDottot"
                target="_blank"
                rel="noopener noreferrer"
              >
                <span>{t.guard.repoButton}</span>
                <ExternalLink className="h-4 w-4" />
              </a>
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={() => setGuardNoticeOpen(false)}
            >
              {t.guard.continueButton}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
