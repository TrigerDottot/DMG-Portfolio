import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, BookOpen } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { collection, getDocs, limit, orderBy, query, where } from 'firebase/firestore';
import { useApp } from '../context/AppContext';
import { STARTER_BLOG_POSTS } from '../data/portfolioData';
import { db } from '../lib/firebase';
import { getArchitectureMotion, getFrameLayoutTransition } from '../lib/themeMotion';
import { formatDate } from '../lib/utils';
import { Button } from './ui/button';
import { GlassSegmentedTabs } from './ui/GlassSegmentedTabs';

export interface BlogArticleView {
  id: string;
  slug: string;
  titleEn: string;
  titleEs: string;
  excerptEn: string;
  excerptEs: string;
  contentEn: string;
  contentEs: string;
  category: string;
  tags: string[];
  readTimeMin: number;
  featured: boolean;
  createdAt: unknown;
}

const CATEGORIES = [
  'all',
  'Engineering',
  'Rust & Systems',
  'Android & Security',
  'QA & Architecture',
  'Music & Creative',
];

export function BlogPage() {
  const { t, language, surfaceTheme } = useApp();
  const archMotion = getArchitectureMotion(surfaceTheme);
  const frameTransition = getFrameLayoutTransition(surfaceTheme);

  const [posts, setPosts] = useState<BlogArticleView[]>(() =>
    STARTER_BLOG_POSTS.map((p) => ({
      ...p,
      id: p.slug,
      createdAt: '2026-05-01T12:00:00Z',
    }))
  );
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [activePost, setActivePost] = useState<BlogArticleView | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function loadPosts() {
      try {
        const q = query(
          collection(db, 'blogPosts'),
          where('published', '==', true),
          orderBy('createdAt', 'desc'),
          limit(30)
        );
        const snap = await getDocs(q);
        if (!cancelled && !snap.empty) {
          setPosts(
            snap.docs.map((d) => {
              const data = d.data();
              return {
                id: d.id,
                slug: String(data.slug || d.id),
                titleEn: String(data.titleEn || ''),
                titleEs: String(data.titleEs || ''),
                excerptEn: String(data.excerptEn || ''),
                excerptEs: String(data.excerptEs || ''),
                contentEn: String(data.contentEn || ''),
                contentEs: String(data.contentEs || ''),
                category: String(data.category || 'Engineering'),
                tags: Array.isArray(data.tags) ? data.tags.map(String) : [],
                readTimeMin: Number(data.readTimeMin || 4),
                featured: Boolean(data.featured),
                createdAt: data.createdAt,
              };
            })
          );
        }
      } catch {
        // Keep starter articles if Firestore has no published articles yet
      }
    }
    void loadPosts();
    return () => {
      cancelled = true;
    };
  }, []);

  const filteredPosts = useMemo(() => {
    if (selectedCategory === 'all') return posts;
    return posts.filter((p) => p.category === selectedCategory);
  }, [posts, selectedCategory]);

  return (
    <AnimatePresence mode="wait">
      {activePost ? (
        <motion.article
          key={`article-${activePost.id}`}
          variants={archMotion.pageVariants}
          initial="initial"
          animate="animate"
          exit="exit"
          transition={archMotion.pageTransition}
          className="max-w-3xl mx-auto pt-8 sm:pt-12 pb-16 space-y-8"
        >
          <Button type="button" variant="ghost" onClick={() => setActivePost(null)}>
            <ArrowLeft className="h-4 w-4" />
            <span>{t.blog.backToList}</span>
          </Button>

          <motion.div
            layout
            transition={frameTransition}
            className="surface-panel p-6 sm:p-10 space-y-6"
          >
            <div className="flex flex-wrap items-center gap-4 text-xs text-muted-ink tabular-nums">
              <span className="font-semibold text-accent-ink">{activePost.category}</span>
              <span>
                {activePost.readTimeMin} {t.blog.minutesRead}
              </span>
              {formatDate(activePost.createdAt, language) && (
                <span>{formatDate(activePost.createdAt, language)}</span>
              )}
            </div>

            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-primary-ink">
              {language === 'es-MX' ? activePost.titleEs : activePost.titleEn}
            </h1>

            {activePost.tags.length > 0 && (
              <div className="text-xs font-mono text-secondary-ink">
                {activePost.tags.join(', ')}
              </div>
            )}

            <div className="pt-4 border-t border-subtle-ink space-y-5 text-base text-secondary-ink leading-relaxed max-w-[68ch]">
              {(language === 'es-MX' ? activePost.contentEs : activePost.contentEn)
                .split(/\n\n+/)
                .filter(Boolean)
                .map((para, idx) => (
                  <p key={idx}>{para}</p>
                ))}
            </div>
          </motion.div>
        </motion.article>
      ) : (
        <motion.div
          key="blog-list"
          variants={archMotion.pageVariants}
          initial="initial"
          animate="animate"
          exit="exit"
          transition={archMotion.pageTransition}
          className="space-y-10 pb-16 pt-8 sm:pt-12"
        >
          <section className="max-w-2xl space-y-3">
            <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-primary-ink">
              {t.blog.title}
            </h1>
            <p className="text-base text-secondary-ink leading-relaxed">{t.blog.subtitle}</p>
          </section>

          {/* Category Filter Capsule */}
          <GlassSegmentedTabs
            ariaLabel={t.blog.title}
            layoutId="blog-category-tab"
            value={selectedCategory}
            onChange={setSelectedCategory}
            items={CATEGORIES.map((cat) => ({
              id: cat,
              label: cat === 'all' ? t.blog.allCategories : cat,
            }))}
          />

          {filteredPosts.length === 0 ? (
            <motion.div
              layout
              transition={frameTransition}
              className="surface-panel p-10 text-center space-y-2"
            >
              <BookOpen className="h-8 w-8 mx-auto text-muted-ink" />
              <h2 className="font-display text-lg font-bold text-primary-ink">
                {t.blog.emptyTitle}
              </h2>
              <p className="text-sm text-secondary-ink">{t.blog.emptyDesc}</p>
            </motion.div>
          ) : (
            <motion.div
              layout
              transition={frameTransition}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            >
              <AnimatePresence mode="popLayout">
                {filteredPosts.map((post, idx) => (
                  <motion.article
                    key={post.id}
                    layout
                    variants={archMotion.cardVariants}
                    initial="initial"
                    animate="animate"
                    exit="exit"
                    transition={archMotion.cardTransition(idx)}
                    whileHover={{ y: -3 }}
                    whileTap={{ scale: 0.985 }}
                    onClick={() => setActivePost(post)}
                    className="surface-panel p-6 flex flex-col justify-between gap-5 cursor-pointer"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2 text-xs text-muted-ink tabular-nums">
                        <span className="font-semibold text-accent-ink">{post.category}</span>
                        <span>
                          {post.readTimeMin} {t.blog.minutesRead}
                        </span>
                      </div>
                      <h2 className="font-display text-xl font-bold text-primary-ink leading-snug">
                        {language === 'es-MX' ? post.titleEs : post.titleEn}
                      </h2>
                      <p className="text-sm text-secondary-ink leading-relaxed">
                        {language === 'es-MX' ? post.excerptEs : post.excerptEn}
                      </p>
                    </div>

                    <div className="pt-4 border-t border-subtle-ink flex items-center justify-between gap-2 text-xs">
                      <span className="font-mono text-muted-ink truncate">
                        {post.tags.slice(0, 3).join(', ')}
                      </span>
                      <span className="font-semibold text-accent-ink inline-flex items-center gap-1 shrink-0">
                        {t.blog.readArticle}
                        <ArrowRight className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </motion.article>
                ))}
              </AnimatePresence>
            </motion.div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
