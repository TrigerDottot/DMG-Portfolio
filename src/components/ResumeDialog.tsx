import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Printer } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { FLAGSHIP_PROJECTS, SKILL_GROUPS } from '../data/portfolioData';
import { Button } from './ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from './ui/dialog';

// Char-code assembly avoids exposing plain contact email in static markup before opening
const EMAIL_CODES = [
  101, 100, 105, 101, 103, 111, 49, 49, 56, 64, 103, 109, 97, 105, 108, 46, 99, 111, 109,
];

function decodeEmail(): string {
  return String.fromCharCode(...EMAIL_CODES);
}

interface ResumeSheetProps {
  es: boolean;
  contactEmail: string;
  summaryText: string;
  roles: {
    title: string;
    org: string;
    mode: string;
    bullets: string[];
  }[];
  education: {
    degree: string;
    school: string;
    focus: string;
  }[];
  forPrint?: boolean;
}

function ResumeSheet({
  es,
  contactEmail,
  summaryText,
  roles,
  education,
  forPrint = false,
}: ResumeSheetProps) {
  return (
    <article
      className={
        forPrint
          ? 'bg-white text-slate-900 space-y-5 font-sans'
          : 'mt-5 rounded-xl border border-subtle-ink bg-white text-slate-900 p-6 sm:p-9 space-y-6 shadow-xs'
      }
    >
      {/* Header */}
      <header className="resume-rule border-b border-slate-300 pb-3.5 flex flex-col sm:flex-row sm:items-end justify-between gap-2.5">
        <div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 leading-tight">
            Diego Martinez
          </h2>
          <p className="mt-0.5 text-sm font-medium text-slate-700">
            {es
              ? 'Ingeniero en Sistemas Computacionales — Full Stack, Android y QA'
              : 'Computer Systems Engineer — Full Stack, Android & QA'}
          </p>
        </div>
        <div className="text-xs text-slate-600 resume-muted space-y-0.5 sm:text-right">
          <div>{es ? 'Hermosillo, Sonora, México' : 'Hermosillo, Sonora, Mexico'}</div>
          {contactEmail && (
            <div>
              <a href={`mailto:${contactEmail}`} className="font-mono text-slate-800 hover:underline">
                {contactEmail}
              </a>
            </div>
          )}
          <div>
            <a
              href="https://github.com/TrigerDottot"
              target="_blank"
              rel="noopener noreferrer"
              className="font-mono text-slate-800 hover:underline"
            >
              github.com/TrigerDottot
            </a>
          </div>
          <div>{es ? 'Español Nativo, Inglés B2' : 'Spanish Native, English B2'}</div>
        </div>
      </header>

      {/* Summary */}
      <section className="space-y-1">
        <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-500 resume-muted">
          {es ? 'Perfil Profesional' : 'Summary'}
        </h3>
        <p className="text-xs sm:text-[13px] text-slate-800 leading-relaxed">{summaryText}</p>
      </section>

      {/* Experience */}
      <section className="space-y-2.5">
        <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-500 resume-muted">
          {es ? 'Experiencia' : 'Experience'}
        </h3>
        <div className="space-y-3">
          {roles.map((role) => (
            <div key={role.org} className="space-y-1">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div className="text-[13px] font-bold text-slate-900">
                  {role.title}{' '}
                  <span className="font-normal text-slate-600 resume-muted">— {role.org}</span>
                </div>
                <span className="text-[11px] text-slate-600 resume-muted">{role.mode}</span>
              </div>
              <ul className="list-disc pl-4 space-y-0.5 text-xs text-slate-800 leading-snug">
                {role.bullets.map((bullet, idx) => (
                  <li key={idx}>{bullet}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* Selected Open-Source Projects */}
      <section className="space-y-2.5">
        <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-500 resume-muted">
          {es ? 'Proyectos Públicos Destacados' : 'Selected Public Projects'}
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2.5">
          {FLAGSHIP_PROJECTS.map((proj) => (
            <div key={proj.id} className="space-y-0.5">
              <div className="flex flex-wrap items-baseline justify-between gap-1">
                <span className="text-[13px] font-bold text-slate-900">{proj.title}</span>
                <a
                  href={proj.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[10.5px] font-mono text-slate-600 resume-muted hover:underline"
                >
                  github.com/TrigerDottot/{proj.repoHint}
                </a>
              </div>
              <p className="text-xs text-slate-700 leading-snug">
                {es ? proj.subtitleEs : proj.subtitleEn}
              </p>
              <p className="text-[10.5px] font-mono text-slate-600 resume-muted">
                {proj.stack.slice(0, 6).join(', ')}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Technical Skills */}
      <section className="space-y-1.5">
        <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-500 resume-muted">
          {es ? 'Habilidades Técnicas' : 'Technical Skills'}
        </h3>
        <div className="space-y-0.5 text-xs text-slate-800 leading-snug">
          {SKILL_GROUPS.map((group) => (
            <div key={group.id}>
              <strong className="text-slate-900">
                {es ? group.labelEs : group.labelEn}:
              </strong>{' '}
              {group.items.map((item) => item.name).join(', ')}
            </div>
          ))}
        </div>
      </section>

      {/* Education */}
      <section className="space-y-1.5">
        <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-500 resume-muted">
          {es ? 'Educación' : 'Education'}
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {education.map((edu) => (
            <div key={edu.degree} className="space-y-0.5">
              <div className="text-xs font-bold text-slate-900">{edu.degree}</div>
              <div className="text-xs text-slate-700">{edu.school}</div>
              <div className="text-[11px] text-slate-600 resume-muted">{edu.focus}</div>
            </div>
          ))}
        </div>
      </section>
    </article>
  );
}

interface ResumeDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ResumeDialog({ open, onOpenChange }: ResumeDialogProps) {
  const { language, t, siteSettings } = useApp();
  const es = language === 'es-MX';

  useEffect(() => {
    if (!open) {
      document.body.classList.remove('printing-resume');
      return;
    }

    const handleBeforePrint = () => {
      document.body.classList.add('printing-resume');
    };
    const handleAfterPrint = () => {
      document.body.classList.remove('printing-resume');
    };

    window.addEventListener('beforeprint', handleBeforePrint);
    window.addEventListener('afterprint', handleAfterPrint);

    return () => {
      window.removeEventListener('beforeprint', handleBeforePrint);
      window.removeEventListener('afterprint', handleAfterPrint);
      document.body.classList.remove('printing-resume');
    };
  }, [open]);

  const handlePrint = () => {
    document.body.classList.add('printing-resume');
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        window.print();
      });
    });
  };

  const contactEmail = open ? decodeEmail() : '';
  const summaryText = es ? siteSettings.bioEs : siteSettings.bioEn;

  const sheetProps = {
    es,
    contactEmail,
    summaryText,
    roles: t.about.roles,
    education: t.about.education,
  };

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-4xl">
          <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-subtle-ink">
            <DialogHeader className="pr-0">
              <DialogTitle>{es ? 'Currículum Vitae' : 'Print-Ready Resume'}</DialogTitle>
              <DialogDescription>
                {es
                  ? 'Formato limpio y legible para ATS. Usa "Imprimir / Guardar PDF" para exportar.'
                  : 'Clean ATS-friendly layout. Use "Print / Save PDF" to export directly from your browser.'}
              </DialogDescription>
            </DialogHeader>
            <Button
              type="button"
              variant="crystal"
              size="sm"
              onClick={handlePrint}
              className="mr-10 shrink-0"
            >
              <Printer className="h-4 w-4" />
              <span>{es ? 'Imprimir / Guardar PDF' : 'Print / Save PDF'}</span>
            </Button>
          </div>

          <ResumeSheet {...sheetProps} />
        </DialogContent>
      </Dialog>

      {/* Dedicated flat portal mounted directly on document.body so printing works
          reliably across all browsers and all 3 UI engines without dialog clipping. */}
      {open &&
        typeof document !== 'undefined' &&
        createPortal(
          <div id="resume-print-portal" aria-hidden="true">
            <ResumeSheet {...sheetProps} forPrint />
          </div>,
          document.body
        )}
    </>
  );
}
