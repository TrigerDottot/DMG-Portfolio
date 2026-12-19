import { useEffect, useState } from 'react';
import {
  Check,
  Clock,
  Copy,
  ExternalLink,
  Eye,
  EyeOff,
  Languages,
  Mail,
  MapPin,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useApp } from '../context/AppContext';
import { getArchitectureMotion, getFrameLayoutTransition } from '../lib/themeMotion';
import { Button } from './ui/button';
import { CrystalIconTile } from './ui/CrystalIconTile';
import { GlassSegmentedTabs, type SegmentedTabItem } from './ui/GlassSegmentedTabs';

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

export function ContactPage() {
  const { t, language, siteSettings, surfaceTheme, navigate } = useApp();
  const archMotion = getArchitectureMotion(surfaceTheme);
  const frameTransition = getFrameLayoutTransition(surfaceTheme);

  const [revealed, setRevealed] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [copiedDraft, setCopiedDraft] = useState(false);
  const [activeTrack, setActiveTrack] = useState<TrackId>('fullstack');
  const [localTime, setLocalTime] = useState(() => getHermosilloTime(language));

  useEffect(() => {
    setLocalTime(getHermosilloTime(language));
    const interval = window.setInterval(() => {
      setLocalTime(getHermosilloTime(language));
    }, 30_000);
    return () => window.clearInterval(interval);
  }, [language]);

  const directEmail = revealed ? decodeChars(EMAIL_CODES) : 'ed•••••@gmail.com';
  const track = t.contact.tracks[activeTrack];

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
                    {revealed ? (
                      <a
                        href={`mailto:${decodeChars(EMAIL_CODES)}`}
                        className="font-mono font-medium text-primary-ink hover:text-accent-ink break-all transition-colors"
                      >
                        {directEmail}
                      </a>
                    ) : (
                      <span className="font-mono text-secondary-ink">{directEmail}</span>
                    )}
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
                    {revealed && (
                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        onClick={() => void handleCopyEmail()}
                      >
                        {copiedEmail ? (
                          <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                        <span>{copiedEmail ? t.contact.emailCopied : t.contact.copyEmail}</span>
                      </Button>
                    )}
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
          </div>
        </motion.div>

        {/* Right: Interactive Collaboration Focus & Local Email Draft Launcher */}
        <motion.div
          layout
          transition={frameTransition}
          className="lg:col-span-7 surface-panel p-6 sm:p-8 flex flex-col justify-between gap-6"
        >
          <div className="space-y-5">
            <div className="space-y-1.5">
              <h2 className="font-display text-xl sm:text-2xl font-bold text-primary-ink">
                {t.contact.reachOutTitle}
              </h2>
              <p className="text-sm text-secondary-ink leading-relaxed max-w-[58ch]">
                {t.contact.reachOutSubtitle}
              </p>
            </div>

            <GlassSegmentedTabs
              items={trackTabs}
              value={activeTrack}
              onChange={setActiveTrack}
              layoutId="contact-track-pill"
              ariaLabel={t.contact.tracksTabAria}
            />

            <AnimatePresence mode="wait">
              <motion.div
                key={activeTrack}
                variants={archMotion.cardVariants}
                initial="initial"
                animate="animate"
                exit="exit"
                transition={archMotion.cardTransition(0)}
                className="space-y-5 pt-2"
              >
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
              </motion.div>
            </AnimatePresence>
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
                {copiedDraft ? (
                  <Check className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
                <span>{copiedDraft ? t.contact.draftCopied : t.contact.copyDraft}</span>
              </Button>
            </div>
            <p className="text-xs text-muted-ink leading-relaxed">{t.contact.draftHint}</p>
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
          </div>
        </div>
      </section>
    </div>
  );
}
