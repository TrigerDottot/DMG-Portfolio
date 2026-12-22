import { useEffect, useState, type FormEvent } from 'react';
import {
  Check,
  CheckCircle2,
  Clock,
  Copy,
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
  Languages,
  Mail,
  MapPin,
  Send,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useApp } from '../context/AppContext';
import { isFirebaseConfigured } from '../lib/firebaseConfig';
import { getArchitectureMotion, getFrameLayoutTransition } from '../lib/themeMotion';
import { ResumeDialog } from './ResumeDialog';
import { Button } from './ui/button';
import { Input, Textarea } from './ui/controls';
import { CrystalIconTile } from './ui/CrystalIconTile';
import { GlassSegmentedTabs, type SegmentedTabItem } from './ui/GlassSegmentedTabs';

type ContactMode = 'message' | 'draft';
type TrackId = 'fullstack' | 'android' | 'rustqa';

// Char-code assembly prevents plain HTML scraping of contact details
const EMAIL_CODES = [
  101, 100, 105, 101, 103, 111, 49, 49, 56, 64, 103, 109, 97, 105, 108, 46, 99, 111, 109,
];

function decodeChars(codes: number[]): string {
  return String.fromCharCode(...codes);
}

function getHermosilloTime(language: 'en' | 'es-MX'): string {
  try {
    return new Intl.DateTimeFormat(language === 'es-MX' ? 'es-MX' : 'en-US', {
      timeZone: 'America/Hermosillo',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date());
  } catch {
    return 'UTC-7';
  }
}

async function copyText(value: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(value);
    return true;
  } catch {
    try {
      const helper = document.createElement('textarea');
      helper.value = value;
      helper.setAttribute('readonly', '');
      helper.style.position = 'fixed';
      helper.style.opacity = '0';
      document.body.appendChild(helper);
      helper.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(helper);
      return ok;
    } catch {
      return false;
    }
  }
}

const EMAIL_PATTERN = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

export function ContactPage() {
  const { t, language, siteSettings, surfaceTheme, navigate } = useApp();
  const archMotion = getArchitectureMotion(surfaceTheme);
  const frameTransition = getFrameLayoutTransition(surfaceTheme);
  const es = language === 'es-MX';

  const [revealed, setRevealed] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [copiedDraft, setCopiedDraft] = useState(false);
  const [contactMode, setContactMode] = useState<ContactMode>('message');
  const [activeTrack, setActiveTrack] = useState<TrackId>('fullstack');
  const [resumeOpen, setResumeOpen] = useState(false);
  const [localTime, setLocalTime] = useState(() => getHermosilloTime(language));

  // Direct Firestore inbox form state
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    setLocalTime(getHermosilloTime(language));
    const interval = window.setInterval(() => {
      setLocalTime(getHermosilloTime(language));
    }, 30_000);
    return () => window.clearInterval(interval);
  }, [language]);

  const directEmail = revealed ? decodeChars(EMAIL_CODES) : 'ed•••••@gmail.com';
  const track = t.contact.tracks[activeTrack];

  const modeTabs: SegmentedTabItem<ContactMode>[] = [
    { id: 'message', label: t.contact.modeMessageLabel },
    { id: 'draft', label: t.contact.modeDraftLabel },
  ];

  const trackTabs: SegmentedTabItem<TrackId>[] = [
    { id: 'fullstack', label: t.contact.tracks.fullstack.label },
    { id: 'android', label: t.contact.tracks.android.label },
    { id: 'rustqa', label: t.contact.tracks.rustqa.label },
  ];

  const handleCopyEmail = async () => {
    const ok = await copyText(decodeChars(EMAIL_CODES));
    if (ok) {
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2000);
    }
  };

  const handleCopyDraft = async () => {
    const payload = `${track.subject}\n\n${track.opening}`;
    const ok = await copyText(payload);
    if (ok) {
      setCopiedDraft(true);
      window.setTimeout(() => setCopiedDraft(false), 2000);
    }
  };

  const handleOpenMailDraft = () => {
    const recipient = decodeChars(EMAIL_CODES);
    const params = new URLSearchParams({
      subject: track.subject,
      body: track.opening,
    });
    window.location.href = `mailto:${recipient}?${params.toString().replace(/\+/g, '%20')}`;
  };

  const handleMessageSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedSubject = subject.trim();
    const trimmedMessage = message.trim();

    if (trimmedName.length < 2 || trimmedName.length > 100) {
      setFormError(
        es
          ? 'Ingresa un nombre válido (2 a 100 caracteres).'
          : 'Please enter a valid name (2 to 100 characters).'
      );
      return;
    }

    if (
      trimmedEmail.length < 5 ||
      trimmedEmail.length > 160 ||
      !EMAIL_PATTERN.test(trimmedEmail)
    ) {
      setFormError(
        es ? 'Ingresa un correo electrónico válido.' : 'Please enter a valid email address.'
      );
      return;
    }

    if (trimmedSubject.length < 2 || trimmedSubject.length > 160) {
      setFormError(
        es
          ? 'Ingresa un asunto de entre 2 y 160 caracteres.'
          : 'Please enter a subject between 2 and 160 characters.'
      );
      return;
    }

    if (trimmedMessage.length < 10 || trimmedMessage.length > 4000) {
      setFormError(
        es
          ? 'Tu mensaje debe tener al menos 10 caracteres.'
          : 'Your message must be at least 10 characters long.'
      );
      return;
    }

    if (!isFirebaseConfigured) {
      setFormError(
        es
          ? 'La bandeja en la nube no está configurada en esta compilación. Cambia a "Borrador de Correo" para escribirme directo.'
          : 'The cloud inbox is not configured in this build. Switch to "Email Draft" to write directly.'
      );
      return;
    }

    setSubmitting(true);
    try {
      const [{ db }, { addDoc, collection, serverTimestamp }] = await Promise.all([
        import('../lib/firebase'),
        import('firebase/firestore'),
      ]);

      if (!db) {
        setFormError(
          es
            ? 'No fue posible conectar con la bandeja. Usa la pestaña "Borrador de Correo".'
            : 'Could not connect to the inbox right now. Please use the "Email Draft" tab.'
        );
        return;
      }

      await addDoc(collection(db, 'contactMessages'), {
        name: trimmedName,
        email: trimmedEmail,
        subject: trimmedSubject,
        message: trimmedMessage,
        language,
        status: 'new',
        createdAt: serverTimestamp(),
      });

      setSubmitted(true);
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
    } catch {
      setFormError(
        es
          ? 'Ocurrió un error al guardar tu mensaje. Puedes intentar de nuevo o cambiar a "Borrador de Correo".'
          : 'Something went wrong while sending your message. Please try again or switch to "Email Draft".'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-12 pb-16 pt-8 sm:pt-12">
      <section className="max-w-2xl space-y-3">
        <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-primary-ink text-balance">
          {t.contact.title}
        </h1>
        <p className="text-base text-secondary-ink leading-relaxed">{t.contact.subtitle}</p>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        {/* Left: Direct Info & Protected Contact Card */}
        <motion.div
          layout
          transition={frameTransition}
          className="lg:col-span-5 surface-panel p-6 sm:p-8 flex flex-col justify-between gap-6"
        >
          <div className="space-y-6">
            <div className="space-y-1.5">
              <div className="text-xs font-semibold text-accent-ink">
                {t.contact.availabilityLabel}
              </div>
              <p className="text-sm font-medium text-primary-ink leading-relaxed">
                {language === 'es-MX'
                  ? siteSettings.availabilityEs
                  : siteSettings.availabilityEn}
              </p>
            </div>

            <div className="space-y-4 pt-5 border-t border-subtle-ink text-sm">
              <div className="flex items-start gap-3">
                <CrystalIconTile size="sm">
                  <Mail className="h-4 w-4" />
                </CrystalIconTile>
                <div className="min-w-0 flex-1 space-y-2">
                  <div>
                    <div className="text-xs text-muted-ink">{t.contact.emailLabel}</div>
                    <AnimatePresence mode="wait" initial={false}>
                      {revealed ? (
                        <motion.a
                          key="revealed-email"
                          initial={{ opacity: 0, y: 4 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -4 }}
                          transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                          href={`mailto:${decodeChars(EMAIL_CODES)}`}
                          className="block font-mono font-medium text-primary-ink hover:text-accent-ink break-all transition-colors"
                        >
                          {directEmail}
                        </motion.a>
                      ) : (
                        <motion.span
                          key="masked-email"
                          initial={{ opacity: 0, y: 4 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -4 }}
                          transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                          className="block font-mono text-secondary-ink"
                        >
                          {directEmail}
                        </motion.span>
                      )}
                    </AnimatePresence>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      onClick={() => setRevealed((prev) => !prev)}
                    >
                      {revealed ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                      <span>{revealed ? t.contact.hideContact : t.contact.revealContact}</span>
                    </Button>
                    <AnimatePresence initial={false}>
                      {revealed && (
                        <motion.span
                          key="copy-email-btn"
                          initial={{ opacity: 0, scale: 0.92 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.92 }}
                          transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                          className="inline-flex"
                        >
                          <Button
                            type="button"
                            variant="secondary"
                            size="sm"
                            onClick={() => void handleCopyEmail()}
                          >
                            <AnimatePresence mode="wait" initial={false}>
                              <motion.span
                                key={copiedEmail ? 'copied' : 'copy'}
                                initial={{ opacity: 0, scale: 0.75 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.75 }}
                                transition={{ duration: 0.14 }}
                                className="inline-flex items-center"
                              >
                                {copiedEmail ? (
                                  <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                                ) : (
                                  <Copy className="h-3.5 w-3.5" />
                                )}
                              </motion.span>
                            </AnimatePresence>
                            <span>{copiedEmail ? t.contact.emailCopied : t.contact.copyEmail}</span>
                          </Button>
                        </motion.span>
                      )}
                    </AnimatePresence>
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <CrystalIconTile size="sm">
                  <MapPin className="h-4 w-4" />
                </CrystalIconTile>
                <div className="space-y-0.5">
                  <div className="text-xs text-muted-ink">{t.contact.locationLabel}</div>
                  <div className="text-primary-ink font-medium">{t.contact.locationValue}</div>
                  <div className="text-xs text-secondary-ink">{t.contact.timezoneNote}</div>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <CrystalIconTile size="sm">
                  <Clock className="h-4 w-4" />
                </CrystalIconTile>
                <div>
                  <div className="text-xs text-muted-ink">{t.contact.localTimeLabel}</div>
                  <div className="text-primary-ink font-medium font-mono tabular-nums">
                    {localTime}
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <CrystalIconTile size="sm">
                  <Languages className="h-4 w-4" />
                </CrystalIconTile>
                <div>
                  <div className="text-xs text-muted-ink">{t.contact.languagesLabel}</div>
                  <div className="text-primary-ink font-medium">{t.contact.languagesValue}</div>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-subtle-ink flex flex-wrap items-center justify-between gap-3">
            <a
              href="https://github.com/TrigerDottot"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-sm font-semibold text-accent-ink hover:underline whitespace-nowrap"
            >
              <span>github.com/TrigerDottot</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
            <button
              type="button"
              onClick={() => setResumeOpen(true)}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-secondary-ink hover:text-primary-ink hover:underline cursor-pointer whitespace-nowrap"
            >
              <FileText className="h-3.5 w-3.5" />
              <span>{t.contact.viewResumeCta}</span>
            </button>
          </div>
        </motion.div>

        {/* Right: Dual-mode toggle between Firestore Inbox Form and Local Email Draft */}
        <motion.div
          layout
          transition={frameTransition}
          className="lg:col-span-7 surface-panel p-6 sm:p-8 flex flex-col justify-between gap-6"
        >
          <div className="space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="space-y-1.5">
                <h2 className="font-display text-xl sm:text-2xl font-bold text-primary-ink">
                  {contactMode === 'message' ? t.contact.formTitle : t.contact.reachOutTitle}
                </h2>
                <p className="text-sm text-secondary-ink leading-relaxed max-w-[56ch]">
                  {contactMode === 'message'
                    ? t.contact.formSubtitle
                    : t.contact.reachOutSubtitle}
                </p>
              </div>
              <GlassSegmentedTabs
                items={modeTabs}
                value={contactMode}
                onChange={(next) => {
                  setContactMode(next);
                  setFormError(null);
                }}
                layoutId="contact-mode-pill"
                ariaLabel={t.contact.modeTabAria}
              />
            </div>

            <AnimatePresence mode="wait">
              {contactMode === 'message' ? (
                <motion.div
                  key="mode-message"
                  variants={archMotion.cardVariants}
                  initial="initial"
                  animate="animate"
                  exit="exit"
                  transition={archMotion.cardTransition(0)}
                  className="pt-1"
                >
                  {submitted ? (
                    <div className="rounded-2xl border border-subtle-ink bg-[var(--surface-elevated)] p-6 space-y-4">
                      <div className="flex items-start gap-3">
                        <CheckCircle2 className="h-6 w-6 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                        <div className="space-y-1">
                          <h3 className="font-display text-lg font-bold text-primary-ink">
                            {t.contact.successTitle}
                          </h3>
                          <p className="text-sm text-secondary-ink leading-relaxed">
                            {t.contact.successDesc}
                          </p>
                        </div>
                      </div>
                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        onClick={() => setSubmitted(false)}
                      >
                        {t.contact.sendAnother}
                      </Button>
                    </div>
                  ) : (
                    <form onSubmit={(e) => void handleMessageSubmit(e)} className="space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <label
                            htmlFor="contact-name"
                            className="text-xs font-semibold text-secondary-ink block"
                          >
                            {t.contact.nameLabel}
                          </label>
                          <Input
                            id="contact-name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder={t.contact.namePlaceholder}
                            maxLength={100}
                            required
                            disabled={submitting}
                          />
                        </div>
                        <div className="space-y-1.5">
                          <label
                            htmlFor="contact-email"
                            className="text-xs font-semibold text-secondary-ink block"
                          >
                            {t.contact.emailFieldLabel}
                          </label>
                          <Input
                            id="contact-email"
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder={t.contact.emailPlaceholder}
                            maxLength={160}
                            required
                            disabled={submitting}
                          />
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <label
                          htmlFor="contact-subject"
                          className="text-xs font-semibold text-secondary-ink block"
                        >
                          {t.contact.subjectLabel}
                        </label>
                        <Input
                          id="contact-subject"
                          value={subject}
                          onChange={(e) => setSubject(e.target.value)}
                          placeholder={t.contact.subjectPlaceholder}
                          maxLength={160}
                          required
                          disabled={submitting}
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label
                          htmlFor="contact-message"
                          className="text-xs font-semibold text-secondary-ink block"
                        >
                          {t.contact.messageLabel}
                        </label>
                        <Textarea
                          id="contact-message"
                          value={message}
                          onChange={(e) => setMessage(e.target.value)}
                          placeholder={t.contact.messagePlaceholder}
                          maxLength={4000}
                          required
                          disabled={submitting}
                        />
                      </div>

                      <AnimatePresence initial={false}>
                        {formError && (
                          <motion.div
                            key="contact-form-error"
                            initial={{ opacity: 0, y: -6, scale: 0.98 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: -4, scale: 0.98 }}
                            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                            role="alert"
                            className="rounded-xl border border-rose-500/35 bg-rose-500/10 px-3.5 py-2.5 text-xs font-medium text-rose-700 dark:text-rose-300"
                          >
                            {formError}
                          </motion.div>
                        )}
                      </AnimatePresence>

                      <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                        <Button type="submit" variant="crystal" size="lg" disabled={submitting}>
                          <Send className="h-4 w-4" />
                          <span>{submitting ? t.contact.submitting : t.contact.submit}</span>
                        </Button>
                        <button
                          type="button"
                          onClick={() => setContactMode('draft')}
                          className="text-xs font-medium text-secondary-ink hover:text-primary-ink hover:underline cursor-pointer"
                        >
                          {es
                            ? '¿Prefieres usar tu app de correo?'
                            : 'Prefer using your email app?'}
                        </button>
                      </div>
                    </form>
                  )}
                </motion.div>
              ) : (
                <motion.div
                  key="mode-draft"
                  variants={archMotion.cardVariants}
                  initial="initial"
                  animate="animate"
                  exit="exit"
                  transition={archMotion.cardTransition(0)}
                  className="space-y-5 pt-1"
                >
                  <GlassSegmentedTabs
                    items={trackTabs}
                    value={activeTrack}
                    onChange={setActiveTrack}
                    layoutId="contact-track-pill"
                    ariaLabel={t.contact.tracksTabAria}
                  />

                  <div className="space-y-2.5">
                    <p className="text-sm sm:text-base text-primary-ink leading-relaxed">
                      {track.summary}
                    </p>
                    <p className="text-xs font-medium text-secondary-ink leading-relaxed">
                      <span className="text-muted-ink mr-2">{t.contact.coreStackLabel}:</span>
                      {track.stack}
                    </p>
                  </div>

                  <div className="pt-5 border-t border-subtle-ink space-y-3">
                    <div className="space-y-1">
                      <div className="text-xs font-semibold text-muted-ink">
                        {t.contact.draftSubjectLabel}
                      </div>
                      <div className="text-sm font-semibold text-primary-ink">{track.subject}</div>
                    </div>
                    <div className="space-y-1">
                      <div className="text-xs font-semibold text-muted-ink">
                        {t.contact.draftOpeningLabel}
                      </div>
                      <p className="text-sm text-secondary-ink leading-relaxed">
                        {track.opening}
                      </p>
                    </div>
                  </div>

                  <div className="pt-5 border-t border-subtle-ink space-y-3">
                    <div className="flex flex-wrap items-center gap-3">
                      <Button
                        type="button"
                        variant="crystal"
                        size="lg"
                        onClick={handleOpenMailDraft}
                      >
                        <Mail className="h-4 w-4" />
                        <span>{t.contact.openDraft}</span>
                      </Button>
                      <Button
                        type="button"
                        variant="secondary"
                        size="lg"
                        onClick={() => void handleCopyDraft()}
                      >
                        <AnimatePresence mode="wait" initial={false}>
                          <motion.span
                            key={copiedDraft ? 'draft-copied' : 'draft-copy'}
                            initial={{ opacity: 0, scale: 0.75 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.75 }}
                            transition={{ duration: 0.14 }}
                            className="inline-flex items-center"
                          >
                            {copiedDraft ? (
                              <Check className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                            ) : (
                              <Copy className="h-4 w-4" />
                            )}
                          </motion.span>
                        </AnimatePresence>
                        <span>{copiedDraft ? t.contact.draftCopied : t.contact.copyDraft}</span>
                      </Button>
                    </div>
                    <p className="text-xs text-muted-ink leading-relaxed">{t.contact.draftHint}</p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </div>

      {/* Bottom editorial summary strip directly on canvas (no nested cards) */}
      <section className="pt-8 border-t border-subtle-ink grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="space-y-2">
          <h3 className="font-display text-base font-bold text-primary-ink">
            {t.contact.highlights.setupTitle}
          </h3>
          <p className="text-sm text-secondary-ink leading-relaxed">
            {t.contact.highlights.setupBody}
          </p>
        </div>
        <div className="space-y-2">
          <h3 className="font-display text-base font-bold text-primary-ink">
            {t.contact.highlights.focusTitle}
          </h3>
          <p className="text-sm text-secondary-ink leading-relaxed">
            {t.contact.highlights.focusBody}
          </p>
        </div>
        <div className="space-y-3">
          <div className="space-y-2">
            <h3 className="font-display text-base font-bold text-primary-ink">
              {t.contact.highlights.codeTitle}
            </h3>
            <p className="text-sm text-secondary-ink leading-relaxed">
              {t.contact.highlights.codeBody}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-sm font-semibold">
            <button
              type="button"
              onClick={() => navigate('projects')}
              className="text-accent-ink hover:underline cursor-pointer whitespace-nowrap"
            >
              {t.contact.exploreWorkCta}
            </button>
            <button
              type="button"
              onClick={() => navigate('about')}
              className="text-secondary-ink hover:text-primary-ink hover:underline cursor-pointer whitespace-nowrap"
            >
              {t.contact.exploreAboutCta}
            </button>
            <button
              type="button"
              onClick={() => setResumeOpen(true)}
              className="text-secondary-ink hover:text-primary-ink hover:underline cursor-pointer whitespace-nowrap"
            >
              {t.contact.viewResumeCta}
            </button>
          </div>
        </div>
      </section>

      <ResumeDialog open={resumeOpen} onOpenChange={setResumeOpen} />
    </div>
  );
}
