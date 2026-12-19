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

export function DevToolsNoticeDialog() {
  const { guardNoticeOpen, setGuardNoticeOpen, t } = useApp();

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
