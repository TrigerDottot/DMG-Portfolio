import { useCallback, useEffect, useState, type FormEvent } from 'react';
import {
  Archive,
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
import { AnimatePresence, motion } from 'motion/react';
import { useApp } from '../context/AppContext';
import { type ProjectCategory } from '../data/portfolioData';
import { db, handleFirestoreError, isFirebaseConfigured, OperationType } from '../lib/firebase';
import { clearSiteSettingsMissingFlag } from '../lib/firebaseConfig';
import { formatDate } from '../lib/utils';
import { AdminBeatsTab } from './AdminBeatsTab';
import { Button } from './ui/button';
import { Input, Switch, Textarea } from './ui/controls';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';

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

  const [projects, setProjects] = useState<AdminProject[]>([]);
  const [messages, setMessages] = useState<AdminMessage[]>([]);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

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
    if (!authReady || !user || !isAdmin || !db) return;
    try {
      const [projSnap, msgSnap] = await Promise.all([
        getDocs(query(collection(db, 'portfolioProjects'), orderBy('displayOrder', 'asc'), limit(50))),
        getDocs(query(collection(db, 'contactMessages'), orderBy('createdAt', 'desc'), limit(50))),
      ]);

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

  const handleSaveProject = async (e: FormEvent) => {
    e.preventDefault();
    if (!user || !db) return;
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
    if (!db) return;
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
    if (!db) return;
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
    if (!db) return;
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
    if (!user || !db) return;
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
      clearSiteSettingsMissingFlag();
      await refreshSiteSettings();
      showToast(language === 'es-MX' ? 'Ajustes guardados.' : 'Settings saved.');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'siteSettings/profile');
    } finally {
      setBusy(false);
    }
  };

  if (!isFirebaseConfigured) {
    return (
      <div className="max-w-lg mx-auto pt-14 pb-20">
        <div className="surface-panel p-8 text-center space-y-4">
          <h1 className="font-display text-2xl font-bold text-primary-ink">{t.admin.title}</h1>
          <p className="text-sm text-secondary-ink leading-relaxed">
            {language === 'es-MX'
              ? 'El panel administrativo requiere variables de entorno Firebase configuradas en esta compilación.'
              : 'Content Studio requires Firebase environment variables to be configured for this build.'}
          </p>
        </div>
      </div>
    );
  }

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

      <AnimatePresence initial={false}>
        {statusNotice && (
          <motion.div
            key={statusNotice}
            initial={{ opacity: 0, y: -8, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.985 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            role="status"
            className="rounded-xl border border-[var(--accent-primary)]/40 bg-accent-soft px-4 py-3 text-sm font-medium text-primary-ink flex items-center gap-2"
          >
            <Check className="h-4 w-4 text-accent-ink shrink-0" />
            <span>{statusNotice}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <Tabs defaultValue="projects">
        <TabsList>
          <TabsTrigger value="projects">
            {t.admin.tabs.projects} ({projects.length})
          </TabsTrigger>
          <TabsTrigger value="beats">{t.admin.tabs.beats}</TabsTrigger>
          <TabsTrigger value="messages">
            {t.admin.tabs.messages} ({messages.length})
          </TabsTrigger>
          <TabsTrigger value="settings">{t.admin.tabs.settings}</TabsTrigger>
        </TabsList>

        <TabsContent value="beats">
          <AdminBeatsTab userId={user.uid} language={language} onNotice={showToast} />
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
