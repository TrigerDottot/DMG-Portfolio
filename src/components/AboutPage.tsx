import { useState } from 'react';
import { FileText } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useApp } from '../context/AppContext';
import { SKILL_GROUPS } from '../data/portfolioData';
import { getArchitectureMotion } from '../lib/themeMotion';
import { BeatProductionCard } from './BeatProductionCard';
import { ResumeDialog } from './ResumeDialog';
import { Button } from './ui/button';
import { GlassSegmentedTabs } from './ui/GlassSegmentedTabs';

export function AboutPage() {
  const { t, language, surfaceTheme } = useApp();
  const [activeSkillGroup, setActiveSkillGroup] = useState<string>(SKILL_GROUPS[0].id);
  const [resumeOpen, setResumeOpen] = useState(false);
  const archMotion = getArchitectureMotion(surfaceTheme);

  const selectedGroup =
    SKILL_GROUPS.find((g) => g.id === activeSkillGroup) || SKILL_GROUPS[0];

  return (
    <div className="space-y-14 pb-16 pt-8 sm:pt-12">
      {/* Header */}
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="max-w-3xl space-y-4">
          <p className="text-xs sm:text-sm font-medium text-accent-ink">
            Diego Martinez — Hermosillo, Sonora, Mexico
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-primary-ink">
            {t.about.title}
          </h1>
          <p className="text-base sm:text-lg text-secondary-ink leading-relaxed">
            {t.about.subtitle}
          </p>
        </div>
        <Button
          type="button"
          variant="crystal"
          onClick={() => setResumeOpen(true)}
          className="shrink-0 self-start md:self-auto"
        >
          <FileText className="h-4 w-4" />
          <span>{t.contact.viewResumeCta}</span>
        </Button>
      </section>

      {/* Story + Value Grid */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-6 surface-panel p-6 sm:p-8 space-y-5">
          <h2 className="font-display text-xl sm:text-2xl font-bold text-primary-ink">
            {t.about.storyHeading}
          </h2>
          <div className="space-y-4 text-sm sm:text-base text-secondary-ink leading-relaxed">
            {t.about.storyParagraphs.map((para, idx) => (
              <p key={idx}>{para}</p>
            ))}
          </div>
        </div>

        <div className="lg:col-span-6 space-y-4">
          <h2 className="font-display text-xl sm:text-2xl font-bold text-primary-ink px-1">
            {t.about.valueHeading}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {t.about.values.map((val, idx) => (
              <motion.div
                key={val.title}
                variants={archMotion.cardVariants}
                initial="initial"
                animate="animate"
                transition={archMotion.cardTransition(idx)}
                whileHover={{ y: -2 }}
                className="surface-panel p-5 space-y-2 transition-shadow duration-200"
              >
                <h3 className="font-display text-base font-bold text-primary-ink">
                  {val.title}
                </h3>
                <p className="text-sm text-secondary-ink leading-relaxed">{val.detail}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Experience & Capabilities (Explicitly Non-Timeline Role Cards) */}
      <section className="space-y-6">
        <div className="space-y-1">
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-primary-ink">
            {t.about.experienceHeading}
          </h2>
          <p className="text-sm text-secondary-ink">{t.about.experienceNote}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {t.about.roles.map((role, idx) => (
            <motion.article
              key={role.org}
              variants={archMotion.cardVariants}
              initial="initial"
              animate="animate"
              transition={archMotion.cardTransition(idx)}
              whileHover={{ y: -3 }}
              className="surface-panel p-6 flex flex-col gap-4 transition-shadow duration-200"
            >
              <div className="space-y-1">
                <div className="text-xs font-medium text-accent-ink">{role.mode}</div>
                <h3 className="font-display text-lg font-bold text-primary-ink">
                  {role.title}
                </h3>
                <div className="text-sm font-semibold text-secondary-ink">{role.org}</div>
              </div>
              <ul className="space-y-2.5 text-sm text-secondary-ink leading-relaxed border-t border-subtle-ink pt-4">
                {role.bullets.map((bullet, bIdx) => (
                  <li key={bIdx} className="flex items-start gap-2.5">
                    <span
                      aria-hidden="true"
                      className="mt-2 h-1.5 w-1.5 rounded-full shrink-0 bg-[var(--accent-primary)]"
                    />
                    <span>{bullet}</span>
                  </li>
                ))}
              </ul>
            </motion.article>
          ))}
        </div>
      </section>

      {/* Interactive Technical Stack with Contained Crossfade Transitions */}
      <section className="surface-panel p-6 sm:p-8 space-y-6 overflow-hidden">
        <div className="space-y-4">
          <div className="space-y-1">
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-primary-ink">
              {t.about.skillsHeading}
            </h2>
            <p className="text-sm text-secondary-ink">{t.about.skillsSubtitle}</p>
          </div>

          <GlassSegmentedTabs
            ariaLabel={t.about.skillsHeading}
            layoutId="about-skill-tab"
            value={selectedGroup.id}
            onChange={setActiveSkillGroup}
            items={SKILL_GROUPS.map((group) => ({
              id: group.id,
              label: language === 'es-MX' ? group.labelEs : group.labelEn,
            }))}
          />
        </div>

        <div className="relative overflow-hidden">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={selectedGroup.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
              className="space-y-5"
            >
              <p className="text-sm text-secondary-ink">
                {language === 'es-MX' ? selectedGroup.summaryEs : selectedGroup.summaryEn}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {selectedGroup.items.map((skill, idx) => (
                  <motion.div
                    key={skill.name}
                    initial={{ opacity: 0, y: 8, scale: 0.985 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{
                      duration: 0.2,
                      delay: Math.min(idx * 0.025, 0.14),
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    whileHover={{ y: -2 }}
                    className="rounded-2xl border border-subtle-ink bg-[var(--surface-elevated)] p-4 space-y-1 transition-colors duration-200 hover:border-[var(--accent-primary)]/40"
                  >
                    <div className="font-mono text-sm font-semibold text-primary-ink">
                      {skill.name}
                    </div>
                    <div className="text-xs text-secondary-ink leading-snug">
                      {language === 'es-MX' ? skill.roleEs : skill.roleEn}
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </section>

      {/* Education & Beyond the Code */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5 surface-panel p-6 sm:p-8 space-y-5">
          <h2 className="font-display text-xl sm:text-2xl font-bold text-primary-ink">
            {t.about.educationHeading}
          </h2>
          <div className="space-y-5 divide-y divide-[var(--surface-border-subtle)]">
            {t.about.education.map((edu, idx) => (
              <div key={edu.degree} className={idx > 0 ? 'pt-5 space-y-1' : 'space-y-1'}>
                <h3 className="font-display text-base font-bold text-primary-ink">
                  {edu.degree}
                </h3>
                <div className="text-sm font-medium text-accent-ink">{edu.school}</div>
                <p className="text-sm text-secondary-ink leading-relaxed">{edu.focus}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-7 surface-panel p-6 sm:p-8 space-y-5">
          <div className="space-y-1">
            <h2 className="font-display text-xl sm:text-2xl font-bold text-primary-ink">
              {t.about.beyondHeading}
            </h2>
            <p className="text-sm text-secondary-ink">{t.about.beyondCopy}</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-1">
            {t.about.beyondItems.map((item, idx) =>
              idx === 0 ? (
                <BeatProductionCard
                  key={item.title}
                  title={item.title}
                  detail={item.detail}
                />
              ) : (
                <motion.div
                  key={item.title}
                  whileHover={{ y: -2 }}
                  transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                  className="rounded-2xl border border-subtle-ink bg-[var(--surface-elevated)] p-4 space-y-2 transition-colors duration-200 hover:border-[var(--accent-primary)]/40"
                >
                  <h3 className="font-display text-sm font-bold text-primary-ink">
                    {item.title}
                  </h3>
                  <p className="text-xs text-secondary-ink leading-relaxed">{item.detail}</p>
                </motion.div>
              )
            )}
          </div>
        </div>
      </section>

      <ResumeDialog open={resumeOpen} onOpenChange={setResumeOpen} />
    </div>
  );
}
