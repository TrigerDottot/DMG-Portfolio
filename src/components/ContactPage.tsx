import { useState, type FormEvent } from 'react';
import { CheckCircle2, ExternalLink, Eye, Mail, MapPin, Phone, Send } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { useApp } from '../context/AppContext';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { getArchitectureMotion, getFrameLayoutTransition } from '../lib/themeMotion';
import { Button } from './ui/button';
import { CrystalIconTile } from './ui/CrystalIconTile';
import { Input, Textarea } from './ui/controls';

// Char-code assembly prevents plain HTML scraping of contact details
const EMAIL_CODES = [101, 100, 105, 101, 103, 111, 49, 49, 56, 64, 103, 109, 97, 105, 108, 46, 99, 111, 109];
const PHONE_CODES = [43, 53, 50, 32, 54, 54, 50, 32, 49, 54, 56, 32, 54, 56, 55, 54];

function decodeChars(codes: number[]): string {
  return String.fromCharCode(...codes);
}

export function ContactPage() {
  const { t, language, siteSettings, surfaceTheme } = useApp();
  const archMotion = getArchitectureMotion(surfaceTheme);
  const frameTransition = getFrameLayoutTransition(surfaceTheme);
  const [revealed, setRevealed] = useState(false);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const directEmail = revealed ? decodeChars(EMAIL_CODES) : 'ed•••••@gmail.com';
  const directPhone = revealed ? decodeChars(PHONE_CODES) : '+52 662 ••• ••76';

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const trimmedName = name.trim().slice(0, 100);
    const trimmedEmail = email.trim().slice(0, 160);
    const trimmedSubject = subject.trim().slice(0, 160);
    const trimmedMessage = message.trim().slice(0, 4000);

    if (trimmedName.length < 2) {
      setErrorMsg(
        language === 'es-MX'
          ? 'Por favor ingresa tu nombre (mínimo 2 caracteres).'
          : 'Please enter your name (at least 2 characters).'
      );
      return;
    }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(trimmedEmail)) {
      setErrorMsg(
        language === 'es-MX'
          ? 'Por favor ingresa un correo electrónico válido.'
          : 'Please enter a valid email address.'
      );
      return;
    }
    if (trimmedSubject.length < 2) {
      setErrorMsg(
        language === 'es-MX'
          ? 'Por favor escribe un asunto breve.'
          : 'Please include a brief subject.'
      );
      return;
    }
    if (trimmedMessage.length < 10) {
      setErrorMsg(
        language === 'es-MX'
          ? 'Tu mensaje debe tener al menos 10 caracteres.'
          : 'Your message must be at least 10 characters.'
      );
      return;
    }

    setSubmitting(true);
    try {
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
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.CREATE, 'contactMessages');
      } catch {
        setErrorMsg(
          language === 'es-MX'
            ? 'No pudimos guardar tu mensaje en este momento. Intenta de nuevo.'
            : 'Unable to send your message right now. Please try again.'
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-12 pb-16 pt-8 sm:pt-12">
      <section className="max-w-2xl space-y-3">
        <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-primary-ink">
          {t.contact.title}
        </h1>
        <p className="text-base text-secondary-ink leading-relaxed">{t.contact.subtitle}</p>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Direct Info & Protected Contact Card */}
        <motion.div
          layout
          transition={frameTransition}
          className="lg:col-span-5 surface-panel p-6 sm:p-8 space-y-6"
        >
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

          <div className="space-y-4 pt-4 border-t border-subtle-ink text-sm">
            <div className="flex items-center gap-3">
              <CrystalIconTile size="sm">
                <Mail className="h-4 w-4" />
              </CrystalIconTile>
              <div className="min-w-0">
                <div className="text-xs text-muted-ink">{t.contact.emailLabel}</div>
                {revealed ? (
                  <a
                    href={`mailto:${decodeChars(EMAIL_CODES)}`}
                    className="font-mono font-medium text-primary-ink hover:text-accent-ink break-all"
                  >
                    {directEmail}
                  </a>
                ) : (
                  <span className="font-mono text-secondary-ink">{directEmail}</span>
                )}
              </div>
            </div>

            <div className="flex items-center gap-3">
              <CrystalIconTile size="sm" tone="coral">
                <Phone className="h-4 w-4" />
              </CrystalIconTile>
              <div>
                <div className="text-xs text-muted-ink">{t.contact.phoneLabel}</div>
                <span className="font-mono text-secondary-ink tabular-nums">
                  {directPhone}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <CrystalIconTile size="sm">
                <MapPin className="h-4 w-4" />
              </CrystalIconTile>
              <div>
                <div className="text-xs text-muted-ink">{t.contact.locationLabel}</div>
                <div className="text-primary-ink font-medium">{t.contact.locationValue}</div>
              </div>
            </div>
          </div>

          {!revealed && (
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => setRevealed(true)}
            >
              <Eye className="h-4 w-4" />
              <span>{t.contact.revealContact}</span>
            </Button>
          )}

          <div className="pt-4 border-t border-subtle-ink">
            <a
              href="https://github.com/TrigerDottot"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-sm font-semibold text-accent-ink hover:underline"
            >
              <span>github.com/TrigerDottot</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </motion.div>

        {/* Right: Contact Form with smooth <= 0.3s ease-out frame resizing */}
        <motion.div
          layout
          transition={frameTransition}
          className="lg:col-span-7 surface-panel p-6 sm:p-8"
        >
          <AnimatePresence mode="wait">
            {submitted ? (
              <motion.div
                key="contact-success"
                variants={archMotion.cardVariants}
                initial="initial"
                animate="animate"
                exit="exit"
                transition={archMotion.cardTransition(0)}
                className="py-10 text-center space-y-4"
              >
                <CheckCircle2 className="h-12 w-12 mx-auto text-emerald-600 dark:text-emerald-400" />
                <h2 className="font-display text-2xl font-bold text-primary-ink">
                  {t.contact.successTitle}
                </h2>
                <p className="text-sm text-secondary-ink max-w-md mx-auto leading-relaxed">
                  {t.contact.successDesc}
                </p>
                <Button type="button" variant="crystal" onClick={() => setSubmitted(false)}>
                  {t.contact.sendAnother}
                </Button>
              </motion.div>
            ) : (
              <motion.form
                key="contact-form"
                variants={archMotion.cardVariants}
                initial="initial"
                animate="animate"
                exit="exit"
                transition={archMotion.cardTransition(0)}
                onSubmit={handleSubmit}
                className="space-y-5"
              >
              <h2 className="font-display text-xl sm:text-2xl font-bold text-primary-ink">
                {t.contact.formTitle}
              </h2>

              {errorMsg && (
                <div
                  role="alert"
                  className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-700 dark:text-rose-300"
                >
                  {errorMsg}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label
                    htmlFor="contact-name"
                    className="block text-xs font-semibold text-secondary-ink"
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
                  />
                </div>
                <div className="space-y-1.5">
                  <label
                    htmlFor="contact-email"
                    className="block text-xs font-semibold text-secondary-ink"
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
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="contact-subject"
                  className="block text-xs font-semibold text-secondary-ink"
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
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="contact-message"
                  className="block text-xs font-semibold text-secondary-ink"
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
                />
              </div>

              <Button type="submit" variant="crystal" size="lg" disabled={submitting}>
                <Send className="h-4 w-4" />
                <span>{submitting ? t.contact.submitting : t.contact.submit}</span>
              </Button>
            </motion.form>
          )}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  );
}
