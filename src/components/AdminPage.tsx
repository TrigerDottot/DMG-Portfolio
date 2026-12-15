import { useCallback, useEffect, useState, type FormEvent } from 'react';
import {
  Archive,
  BookPlus,
  Check,
  Edit3,
  LogIn,
  LogOut,
  Plus,
  ShieldAlert,
  Trash2,
} from 'lucide-react';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { useApp } from '../context/AppContext';
import { STARTER_BLOG_POSTS, type ProjectCategory } from '../data/portfolioData';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { formatDate, slugify } from '../lib/utils';
import { Button } from './ui/button';
import { Input, Switch, Textarea } from './ui/controls';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';

interface AdminPost {
  id: string;
  titleEn: string;
  titleEs: string;
  slug: string;
  excerptEn: string;
  excerptEs: string;
  contentEn: string;
  contentEs: string;
  category: 'Engineering' | 'Rust & Systems' | 'Android & Security' | 'QA & Architecture' | 'Music & Creative';
  tags: string[];
  readTimeMin: number;
  published: boolean;
  featured: boolean;
}

interface AdminProject {
  id: string;
  title: string;
  repoName: string;
  subtitleEn: string;
  subtitleEs: string;
  descriptionEn: string;
  descriptionEs: string;
  category: ProjectCategory;
  stack: string[];
  highlightsEn: string[];
  highlightsEs: string[];
  githubUrl: string;
  demoUrl: string;
  featured: boolean;
  displayOrder: number;
}

interface AdminMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  language: string;
  status: 'new' | 'read' | 'archived';
  createdAt: unknown;
}

const EMPTY_POST: Omit<AdminPost, 'id'> = {
  titleEn: '',
  titleEs: '',
  slug: '',
  excerptEn: '',
  excerptEs: '',
  contentEn: '',
  contentEs: '',
  category: 'Engineering',
  tags: ['Engineering'],
  readTimeMin: 4,
  published: true,
  featured: false,
};

const EMPTY_PROJECT: Omit<AdminProject, 'id'> = {
  title: '',
  repoName: '',
  subtitleEn: '',
  subtitleEs: '',
  descriptionEn: '',
  descriptionEs: '',
  category: 'Full Stack & Web',
  stack: ['TypeScript', 'React'],
  highlightsEn: ['Clean modular architecture'],
  highlightsEs: ['Arquitectura modular limpia'],
  githubUrl: 'https://github.com/TrigerDottot',
  demoUrl: '',
  featured: false,
  displayOrder: 10,
};

export function AdminPage() {
  const {
    t,
    language,
    user,
    authReady,
    isAdmin,
    signInAdmin,
    signOutAdmin,
    siteSettings,
    refreshSiteSettings,
  } = useApp();

  const [posts, setPosts] = useState<AdminPost[]>([]);
  const [projects, setProjects] = useState<AdminProject[]>([]);
  const [messages, setMessages] = useState<AdminMessage[]>([]);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // Post editor state
  const [editingPostId, setEditingPostId] = useState<string | null>(null);
  const [postForm, setPostForm] = useState<Omit<AdminPost, 'id'>>(EMPTY_POST);
  const [tagsText, setTagsText] = useState('Engineering');

  // Project editor state
  const [editingProjectId, setEditingProjectId] = useState<string | null>(null);
  const [projectForm, setProjectForm] = useState<Omit<AdminProject, 'id'>>(EMPTY_PROJECT);
  const [stackText, setStackText] = useState('TypeScript, React');

  // Settings state
  const [settingsForm, setSettingsForm] = useState(siteSettings);

  useEffect(() => {
    setSettingsForm(siteSettings);
  }, [siteSettings]);

  const loadAdminData = useCallback(async () => {
    if (!authReady || !user || !isAdmin) return;
    try {
      const [postsSnap, projSnap, msgSnap] = await Promise.all([
        getDocs(query(collection(db, 'blogPosts'), orderBy('createdAt', 'desc'), limit(50))),
        getDocs(query(collection(db, 'portfolioProjects'), orderBy('displayOrder', 'asc'), limit(50))),
        getDocs(query(collection(db, 'contactMessages'), orderBy('createdAt', 'desc'), limit(50))),
      ]);

      setPosts(
        postsSnap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            titleEn: String(data.titleEn || ''),
            titleEs: String(data.titleEs || ''),
            slug: String(data.slug || ''),
            excerptEn: String(data.excerptEn || ''),
            excerptEs: String(data.excerptEs || ''),
            contentEn: String(data.contentEn || ''),
            contentEs: String(data.contentEs || ''),
            category: (data.category as AdminPost['category']) || 'Engineering',
            tags: Array.isArray(data.tags) ? data.tags.map(String) : [],
            readTimeMin: Number(data.readTimeMin || 4),
            published: Boolean(data.published),
            featured: Boolean(data.featured),
          };
        })
      );

      setProjects(
        projSnap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            title: String(data.title || ''),
            repoName: String(data.repoName || ''),
            subtitleEn: String(data.subtitleEn || ''),
            subtitleEs: String(data.subtitleEs || ''),
            descriptionEn: String(data.descriptionEn || ''),
            descriptionEs: String(data.descriptionEs || ''),
            category: (data.category as ProjectCategory) || 'Full Stack & Web',
            stack: Array.isArray(data.stack) ? data.stack.map(String) : [],
            highlightsEn: Array.isArray(data.highlightsEn) ? data.highlightsEn.map(String) : [],
            highlightsEs: Array.isArray(data.highlightsEs) ? data.highlightsEs.map(String) : [],
            githubUrl: String(data.githubUrl || ''),
            demoUrl: String(data.demoUrl || ''),
            featured: Boolean(data.featured),
            displayOrder: Number(data.displayOrder || 10),
          };
        })
      );

      setMessages(
        msgSnap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            name: String(data.name || ''),
            email: String(data.email || ''),
            subject: String(data.subject || ''),
            message: String(data.message || ''),
            language: String(data.language || 'en'),
            status: (data.status as AdminMessage['status']) || 'new',
            createdAt: data.createdAt,
          };
        })
      );
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'admin-dashboard');
    }
  }, [authReady, user, isAdmin]);

  useEffect(() => {
    void loadAdminData();
  }, [loadAdminData]);

  const showToast = (msg: string) => {
    setStatusNotice(msg);
    setTimeout(() => setStatusNotice(null), 4000);
  };

  const handleSeedPosts = async () => {
    if (!user) return;
    setBusy(true);
    try {
      for (const article of STARTER_BLOG_POSTS) {
        const ref = doc(db, 'blogPosts', article.slug);
        await setDoc(ref, {
          ...article,
          published: true,
          authorId: user.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      await loadAdminData();
      showToast(language === 'es-MX' ? 'Artículos iniciales cargados.' : 'Starter articles loaded.');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'blogPosts');
    } finally {
      setBusy(false);
    }
  };

  const handleSavePost = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setBusy(true);
    const parsedTags = tagsText
      .split(',')
      .map((s) => s.trim().slice(0, 40))
      .filter(Boolean)
      .slice(0, 6);
    const cleanSlug = slugify(postForm.slug || postForm.titleEn) || `post-${Date.now()}`;

    const payload = {
      titleEn: postForm.titleEn.trim().slice(0, 140),
      titleEs: postForm.titleEs.trim().slice(0, 140),
      slug: cleanSlug,
      excerptEn: postForm.excerptEn.trim().slice(0, 320),
      excerptEs: postForm.excerptEs.trim().slice(0, 320),
      contentEn: postForm.contentEn.trim().slice(0, 20000),
      contentEs: postForm.contentEs.trim().slice(0, 20000),
      category: postForm.category,
      tags: parsedTags.length > 0 ? parsedTags : ['Engineering'],
      readTimeMin: Math.max(1, Math.min(60, Number(postForm.readTimeMin) || 4)),
      published: Boolean(postForm.published),
      featured: Boolean(postForm.featured),
    };

    try {
      if (editingPostId) {
        await updateDoc(doc(db, 'blogPosts', editingPostId), {
          ...payload,
          updatedAt: serverTimestamp(),
        });
      } else {
        await addDoc(collection(db, 'blogPosts'), {
          ...payload,
          authorId: user.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      setEditingPostId(null);
      setPostForm(EMPTY_POST);
      setTagsText('Engineering');
      await loadAdminData();
      showToast(language === 'es-MX' ? 'Artículo guardado.' : 'Article saved.');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'blogPosts');
    } finally {
      setBusy(false);
    }
  };

  const handleDeletePost = async (id: string) => {
    setBusy(true);
    try {
      await deleteDoc(doc(db, 'blogPosts', id));
      await loadAdminData();
      showToast(language === 'es-MX' ? 'Artículo eliminado.' : 'Article deleted.');
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `blogPosts/${id}`);
    } finally {
      setBusy(false);
    }
  };

  const handleSaveProject = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setBusy(true);
    const parsedStack = stackText
      .split(',')
      .map((s) => s.trim().slice(0, 40))
      .filter(Boolean)
      .slice(0, 12);

    const payload = {
      title: projectForm.title.trim().slice(0, 100),
      repoName: projectForm.repoName.trim().slice(0, 100),
      subtitleEn: projectForm.subtitleEn.trim().slice(0, 160),
      subtitleEs: projectForm.subtitleEs.trim().slice(0, 160),
      descriptionEn: projectForm.descriptionEn.trim().slice(0, 3000),
      descriptionEs: projectForm.descriptionEs.trim().slice(0, 3000),
      category: projectForm.category,
      stack: parsedStack.length > 0 ? parsedStack : ['TypeScript'],
      highlightsEn: projectForm.highlightsEn.slice(0, 8),
      highlightsEs: projectForm.highlightsEs.slice(0, 8),
      githubUrl: projectForm.githubUrl.trim().slice(0, 300),
      demoUrl: projectForm.demoUrl.trim().slice(0, 300),
      featured: Boolean(projectForm.featured),
      displayOrder: Math.max(0, Math.min(999, Number(projectForm.displayOrder) || 10)),
    };

    try {
      if (editingProjectId) {
        await updateDoc(doc(db, 'portfolioProjects', editingProjectId), {
          ...payload,
          updatedAt: serverTimestamp(),
        });
      } else {
        await addDoc(collection(db, 'portfolioProjects'), {
          ...payload,
          ownerId: user.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      setEditingProjectId(null);
      setProjectForm(EMPTY_PROJECT);
      setStackText('TypeScript, React');
      await loadAdminData();
      showToast(language === 'es-MX' ? 'Proyecto guardado.' : 'Project saved.');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'portfolioProjects');
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteProject = async (id: string) => {
    setBusy(true);
    try {
      await deleteDoc(doc(db, 'portfolioProjects', id));
      await loadAdminData();
      showToast(language === 'es-MX' ? 'Proyecto eliminado.' : 'Project deleted.');
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `portfolioProjects/${id}`);
    } finally {
      setBusy(false);
    }
  };

  const handleMessageStatus = async (id: string, status: AdminMessage['status']) => {
    setBusy(true);
    try {
      await updateDoc(doc(db, 'contactMessages', id), { status });
      await loadAdminData();
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `contactMessages/${id}`);
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteMessage = async (id: string) => {
    setBusy(true);
    try {
      await deleteDoc(doc(db, 'contactMessages', id));
      await loadAdminData();
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `contactMessages/${id}`);
    } finally {
      setBusy(false);
    }
  };

  const handleSaveSettings = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setBusy(true);
    try {
      await setDoc(doc(db, 'siteSettings', 'profile'), {
        availabilityEn: settingsForm.availabilityEn.trim().slice(0, 140),
        availabilityEs: settingsForm.availabilityEs.trim().slice(0, 140),
        headlineEn: settingsForm.headlineEn.trim().slice(0, 200),
        headlineEs: settingsForm.headlineEs.trim().slice(0, 200),
        bioEn: settingsForm.bioEn.trim().slice(0, 2000),
        bioEs: settingsForm.bioEs.trim().slice(0, 2000),
        devtoolsGuardEnabled: Boolean(settingsForm.devtoolsGuardEnabled),
        updatedBy: user.uid,
        updatedAt: serverTimestamp(),
      });
      await refreshSiteSettings();
      showToast(language === 'es-MX' ? 'Ajustes guardados.' : 'Settings saved.');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'siteSettings/profile');
    } finally {
      setBusy(false);
    }
  };

  if (!authReady) {
    return (
      <div className="pt-12 pb-16">
        <div className="surface-panel p-8 text-sm text-secondary-ink">Loading session...</div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-lg mx-auto pt-14 pb-20">
        <div className="surface-panel p-8 text-center space-y-5">
          <h1 className="font-display text-2xl font-bold text-primary-ink">{t.admin.title}</h1>
          <p className="text-sm text-secondary-ink leading-relaxed">{t.admin.signInPrompt}</p>
          <Button type="button" variant="crystal" size="lg" onClick={signInAdmin}>
            <LogIn className="h-4 w-4" />
            <span>{t.admin.signInBtn}</span>
          </Button>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="max-w-lg mx-auto pt-14 pb-20">
        <div className="surface-panel p-8 text-center space-y-5">
          <ShieldAlert className="h-10 w-10 mx-auto text-amber-500" />
          <h1 className="font-display text-2xl font-bold text-primary-ink">
            {t.admin.unauthorizedTitle}
          </h1>
          <p className="text-sm text-secondary-ink leading-relaxed">
            {t.admin.unauthorizedDesc} ({user.email})
          </p>
          <Button type="button" variant="secondary" onClick={signOutAdmin}>
            <LogOut className="h-4 w-4" />
            <span>{t.admin.signOutBtn}</span>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-16 pt-8 sm:pt-12">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-primary-ink">{t.admin.title}</h1>
          <p className="text-sm text-secondary-ink">{t.admin.subtitle}</p>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs font-mono text-muted-ink">{user.email}</span>
          <Button type="button" variant="outline" size="sm" onClick={signOutAdmin}>
            <LogOut className="h-3.5 w-3.5" />
            <span>{t.admin.signOutBtn}</span>
          </Button>
        </div>
      </div>

      {statusNotice && (
        <div className="rounded-xl border border-[var(--accent-primary)]/40 bg-accent-soft px-4 py-3 text-sm font-medium text-primary-ink flex items-center gap-2">
          <Check className="h-4 w-4 text-accent-ink" />
          <span>{statusNotice}</span>
        </div>
      )}

      <Tabs defaultValue="posts">
        <TabsList>
          <TabsTrigger value="posts">
            {t.admin.tabs.posts} ({posts.length})
          </TabsTrigger>
          <TabsTrigger value="projects">
            {t.admin.tabs.projects} ({projects.length})
          </TabsTrigger>
          <TabsTrigger value="messages">
            {t.admin.tabs.messages} ({messages.length})
          </TabsTrigger>
          <TabsTrigger value="settings">{t.admin.tabs.settings}</TabsTrigger>
        </TabsList>

        {/* BLOG POSTS TAB */}
        <TabsContent value="posts" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <form
              onSubmit={handleSavePost}
              className="lg:col-span-6 surface-panel p-6 space-y-4"
            >
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-lg font-bold text-primary-ink">
                  {editingPostId ? t.admin.editPost : t.admin.newPost}
                </h2>
                {editingPostId && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setEditingPostId(null);
                      setPostForm(EMPTY_POST);
                    }}
                  >
                    Cancel
                  </Button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Input
                  value={postForm.titleEn}
                  onChange={(e) => setPostForm({ ...postForm, titleEn: e.target.value })}
                  placeholder="Title (English)"
                  minLength={2}
                  maxLength={140}
                  required
                />
                <Input
                  value={postForm.titleEs}
                  onChange={(e) => setPostForm({ ...postForm, titleEs: e.target.value })}
                  placeholder="Título (Español MX)"
                  minLength={2}
                  maxLength={140}
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <Input
                  value={postForm.slug}
                  onChange={(e) => setPostForm({ ...postForm, slug: e.target.value })}
                  placeholder="url-slug"
                  maxLength={100}
                />
                <select
                  value={postForm.category}
                  onChange={(e) =>
                    setPostForm({
                      ...postForm,
                      category: e.target.value as AdminPost['category'],
                    })
                  }
                  className="h-11 rounded-xl border border-subtle-ink bg-[var(--surface-elevated)] px-3 text-xs font-semibold text-primary-ink"
                >
                  <option value="Engineering">Engineering</option>
                  <option value="Rust & Systems">Rust & Systems</option>
                  <option value="Android & Security">Android & Security</option>
                  <option value="QA & Architecture">QA & Architecture</option>
                  <option value="Music & Creative">Music & Creative</option>
                </select>
                <Input
                  type="number"
                  min={1}
                  max={60}
                  value={postForm.readTimeMin}
                  onChange={(e) =>
                    setPostForm({ ...postForm, readTimeMin: Number(e.target.value) })
                  }
                  placeholder="Minutes"
                />
              </div>

              <Input
                value={tagsText}
                onChange={(e) => setTagsText(e.target.value)}
                placeholder="Tags (comma-separated, e.g. Rust, Tauri 2)"
              />

              <Textarea
                value={postForm.excerptEn}
                onChange={(e) => setPostForm({ ...postForm, excerptEn: e.target.value })}
                placeholder="Excerpt (English, min 10 chars)"
                className="min-h-[72px]"
                minLength={10}
                maxLength={320}
                required
              />
              <Textarea
                value={postForm.excerptEs}
                onChange={(e) => setPostForm({ ...postForm, excerptEs: e.target.value })}
                placeholder="Resumen (Español MX, min 10 chars)"
                className="min-h-[72px]"
                minLength={10}
                maxLength={320}
                required
              />

              <Textarea
                value={postForm.contentEn}
                onChange={(e) => setPostForm({ ...postForm, contentEn: e.target.value })}
                placeholder="Full Content (English, separate paragraphs with blank lines)"
                minLength={10}
                maxLength={20000}
                required
              />
              <Textarea
                value={postForm.contentEs}
                onChange={(e) => setPostForm({ ...postForm, contentEs: e.target.value })}
                placeholder="Contenido completo (Español MX, separa párrafos con línea en blanco)"
                minLength={10}
                maxLength={20000}
                required
              />

              <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-primary-ink">
                  <Switch
                    checked={postForm.published}
                    onCheckedChange={(checked) =>
                      setPostForm({ ...postForm, published: checked })
                    }
                  />
                  <span>{postForm.published ? t.admin.published : t.admin.draft}</span>
                </label>

                <Button type="submit" variant="crystal" disabled={busy}>
                  <Plus className="h-4 w-4" />
                  <span>{t.admin.savePost}</span>
                </Button>
              </div>
            </form>

            <div className="lg:col-span-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-base font-bold text-primary-ink">
                  {t.admin.tabs.posts}
                </h3>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={handleSeedPosts}
                  disabled={busy}
                >
                  <BookPlus className="h-3.5 w-3.5" />
                  <span>{t.admin.seedPosts}</span>
                </Button>
              </div>

              {posts.map((post) => (
                <div
                  key={post.id}
                  className="surface-panel p-4 flex items-start justify-between gap-4"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="text-xs text-muted-ink">
                      {post.category} · {post.published ? t.admin.published : t.admin.draft}
                    </div>
                    <div className="font-display font-bold text-primary-ink truncate">
                      {language === 'es-MX' ? post.titleEs : post.titleEn}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => {
                        setEditingPostId(post.id);
                        setPostForm({ ...post });
                        setTagsText(post.tags.join(', '));
                      }}
                      aria-label="Edit post"
                    >
                      <Edit3 className="h-4 w-4" />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDeletePost(post.id)}
                      aria-label="Delete post"
                    >
                      <Trash2 className="h-4 w-4 text-rose-500" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </TabsContent>

        {/* CUSTOM PROJECTS TAB */}
        <TabsContent value="projects" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <form
              onSubmit={handleSaveProject}
              className="lg:col-span-6 surface-panel p-6 space-y-4"
            >
              <h2 className="font-display text-lg font-bold text-primary-ink">
                {t.admin.newProject}
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Input
                  value={projectForm.title}
                  onChange={(e) => setProjectForm({ ...projectForm, title: e.target.value })}
                  placeholder="Project Title"
                  minLength={2}
                  maxLength={100}
                  required
                />
                <select
                  value={projectForm.category}
                  onChange={(e) =>
                    setProjectForm({
                      ...projectForm,
                      category: e.target.value as ProjectCategory,
                    })
                  }
                  className="h-11 rounded-xl border border-subtle-ink bg-[var(--surface-elevated)] px-3 text-xs font-semibold text-primary-ink"
                >
                  <option value="Full Stack & Web">Full Stack & Web</option>
                  <option value="Android & Mobile">Android & Mobile</option>
                  <option value="Rust & Desktop">Rust & Desktop</option>
                  <option value="QA & Automation">QA & Automation</option>
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Input
                  value={projectForm.subtitleEn}
                  onChange={(e) =>
                    setProjectForm({ ...projectForm, subtitleEn: e.target.value })
                  }
                  placeholder="Subtitle (English)"
                  minLength={2}
                  maxLength={160}
                  required
                />
                <Input
                  value={projectForm.subtitleEs}
                  onChange={(e) =>
                    setProjectForm({ ...projectForm, subtitleEs: e.target.value })
                  }
                  placeholder="Subtítulo (Español MX)"
                  minLength={2}
                  maxLength={160}
                  required
                />
              </div>

              <Input
                value={stackText}
                onChange={(e) => setStackText(e.target.value)}
                placeholder="Tech stack (comma-separated)"
              />

              <Input
                value={projectForm.githubUrl}
                onChange={(e) => setProjectForm({ ...projectForm, githubUrl: e.target.value })}
                placeholder="GitHub URL"
                maxLength={300}
              />

              <Textarea
                value={projectForm.descriptionEn}
                onChange={(e) =>
                  setProjectForm({ ...projectForm, descriptionEn: e.target.value })
                }
                placeholder="Description (English, min 10 chars)"
                minLength={10}
                maxLength={3000}
                required
              />
              <Textarea
                value={projectForm.descriptionEs}
                onChange={(e) =>
                  setProjectForm({ ...projectForm, descriptionEs: e.target.value })
                }
                placeholder="Descripción (Español MX, min 10 chars)"
                minLength={10}
                maxLength={3000}
                required
              />

              <Button type="submit" variant="crystal" disabled={busy}>
                <Plus className="h-4 w-4" />
                <span>{t.admin.saveProject}</span>
              </Button>
            </form>

            <div className="lg:col-span-6 space-y-3">
              {projects.map((proj) => (
                <div
                  key={proj.id}
                  className="surface-panel p-4 flex items-center justify-between gap-4"
                >
                  <div className="min-w-0">
                    <div className="text-xs text-muted-ink">{proj.category}</div>
                    <div className="font-display font-bold text-primary-ink truncate">
                      {proj.title}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => {
                        setEditingProjectId(proj.id);
                        setProjectForm({ ...proj });
                        setStackText(proj.stack.join(', '));
                      }}
                      aria-label="Edit project"
                    >
                      <Edit3 className="h-4 w-4" />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDeleteProject(proj.id)}
                      aria-label="Delete project"
                    >
                      <Trash2 className="h-4 w-4 text-rose-500" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </TabsContent>

        {/* INBOX MESSAGES TAB */}
        <TabsContent value="messages" className="space-y-4">
          {messages.length === 0 ? (
            <div className="surface-panel p-8 text-center text-sm text-secondary-ink">
              No contact inquiries yet.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {messages.map((msg) => (
                <div key={msg.id} className="surface-panel p-5 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-xs text-muted-ink tabular-nums">
                        {msg.status.toUpperCase()} · {formatDate(msg.createdAt, language)}
                      </div>
                      <h3 className="font-display text-base font-bold text-primary-ink">
                        {msg.subject}
                      </h3>
                      <div className="text-xs text-accent-ink">
                        {msg.name} ({msg.email})
                      </div>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDeleteMessage(msg.id)}
                      aria-label="Delete message"
                    >
                      <Trash2 className="h-4 w-4 text-rose-500" />
                    </Button>
                  </div>
                  <p className="text-sm text-secondary-ink leading-relaxed">{msg.message}</p>
                  <div className="flex items-center gap-2 pt-2">
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      onClick={() => handleMessageStatus(msg.id, 'read')}
                    >
                      <Check className="h-3.5 w-3.5" />
                      <span>{t.admin.markRead}</span>
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => handleMessageStatus(msg.id, 'archived')}
                    >
                      <Archive className="h-3.5 w-3.5" />
                      <span>{t.admin.archive}</span>
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </TabsContent>

        {/* SITE SETTINGS TAB */}
        <TabsContent value="settings">
          <form
            onSubmit={handleSaveSettings}
            className="surface-panel p-6 sm:p-8 max-w-3xl space-y-5"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-secondary-ink">
                  Availability (English)
                </label>
                <Input
                  value={settingsForm.availabilityEn}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, availabilityEn: e.target.value })
                  }
                  maxLength={140}
                  required
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-secondary-ink">
                  Disponibilidad (Español MX)
                </label>
                <Input
                  value={settingsForm.availabilityEs}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, availabilityEs: e.target.value })
                  }
                  maxLength={140}
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-secondary-ink">
                  Hero Headline (English)
                </label>
                <Input
                  value={settingsForm.headlineEn}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, headlineEn: e.target.value })
                  }
                  maxLength={200}
                  required
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-secondary-ink">
                  Titular Principal (Español MX)
                </label>
                <Input
                  value={settingsForm.headlineEs}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, headlineEs: e.target.value })
                  }
                  maxLength={200}
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-secondary-ink">
                  Hero Bio (English)
                </label>
                <Textarea
                  value={settingsForm.bioEn}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, bioEn: e.target.value })
                  }
                  maxLength={2000}
                  required
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-secondary-ink">
                  Biografía Hero (Español MX)
                </label>
                <Textarea
                  value={settingsForm.bioEs}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, bioEs: e.target.value })
                  }
                  maxLength={2000}
                  required
                />
              </div>
            </div>

            <label className="flex items-center justify-between gap-4 p-4 rounded-2xl border border-subtle-ink bg-[var(--surface-elevated)]">
              <span className="text-sm font-semibold text-primary-ink">
                {t.admin.devtoolsGuardLabel}
              </span>
              <Switch
                checked={settingsForm.devtoolsGuardEnabled}
                onCheckedChange={(checked) =>
                  setSettingsForm({ ...settingsForm, devtoolsGuardEnabled: checked })
                }
              />
            </label>

            <Button type="submit" variant="crystal" disabled={busy}>
              <Check className="h-4 w-4" />
              <span>{t.admin.saveSettings}</span>
            </Button>
          </form>
        </TabsContent>
      </Tabs>
    </div>
  );
}
