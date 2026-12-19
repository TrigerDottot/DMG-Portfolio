import { lazy, Suspense, useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';

const DevToolsNoticeDialog = lazy(() =>
  import('./DevToolsNoticeDialog').then((m) => ({ default: m.DevToolsNoticeDialog }))
);

export function DevToolsGuard() {
  const { siteSettings, guardNoticeOpen, setGuardNoticeOpen, isAdmin } = useApp();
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

  if (!guardNoticeOpen) return null;

  return (
    <Suspense fallback={null}>
      <DevToolsNoticeDialog />
    </Suspense>
  );
}
