export type ProjectCategory =
  | 'Full Stack & Web'
  | 'Android & Mobile'
  | 'Rust & Desktop'
  | 'QA & Automation';

export interface FlagshipProject {
  id: string;
  title: string;
  repoHint: string;
  activeFocus?: boolean;
  category: ProjectCategory;
  subtitleEn: string;
  subtitleEs: string;
  descriptionEn: string;
  descriptionEs: string;
  highlightsEn: string[];
  highlightsEs: string[];
  stack: string[];
  githubUrl: string;
  hasInteractiveVisualizer?: boolean;
}

export const FLAGSHIP_PROJECTS: FlagshipProject[] = [
  {
    id: 'aetherfiles',
    title: 'AetherFiles',
    repoHint: 'AetherFiles',
    activeFocus: true,
    category: 'Android & Mobile',
    subtitleEn: 'Encrypted Multi-Source Android File Manager',
    subtitleEs: 'Gestor de Archivos Android Cifrado y Multi-Origen',
    descriptionEn:
      'An offline-first, security-hardened Android file manager built with Jetpack Compose and Expressive Crystal aesthetics. Combines a hardware-backed AES-256-GCM biometric vault, incremental Room indexing, remote cloud/server sync, encrypted LAN P2P transfers, and a built-in DLNA media server.',
    descriptionEs:
      'Gestor de archivos Android offline-first enfocado en seguridad, diseñado con Jetpack Compose y estética Expressive Crystal. Integra una bóveda cifrada AES-256-GCM respaldada por hardware con biometría, indexación incremental en Room, sincronización remota, transferencias P2P cifradas en red local y servidor DLNA.',
    highlightsEn: [
      'Hardware-backed AES-256-GCM vault with Android Keystore & biometric unlock',
      'Incremental Room database indexing across 600+ local & remote files',
      'Remote endpoints via SFTP, WebDAV, Google Drive, and OneDrive with WorkManager sync',
      'Encrypted LAN E2EE peer-to-peer transfer using mDNS discovery & QR pairing',
      'Built-in DLNA/UPnP media server, audio/document reader, and Glance widgets',
    ],
    highlightsEs: [
      'Bóveda cifrada AES-256-GCM por hardware con Android Keystore y desbloqueo biométrico',
      'Indexación incremental en Room para búsqueda rápida de archivos locales y remotos',
      'Sincronización con SFTP, WebDAV, Google Drive y OneDrive mediante WorkManager',
      'Transferencia P2P cifrada de extremo a extremo en red local (mDNS) y emparejamiento QR',
      'Servidor multimedia DLNA/UPnP integrado, lector multimedia y widgets Glance',
    ],
    stack: [
      'Kotlin',
      'Jetpack Compose',
      'Material 3',
      'Room',
      'Android Keystore',
      'WorkManager',
      'Firebase',
      'Retrofit',
      'OkHttp',
    ],
    githubUrl: 'https://github.com/TrigerDottot/AetherFiles',
  },
  {
    id: 'visualizer-app',
    title: 'Visualizer App',
    repoHint: 'Visualizer',
    category: 'Rust & Desktop',
    subtitleEn: 'Desktop Music Visualization Studio',
    subtitleEs: 'Estudio de Visualización Musical de Escritorio',
    descriptionEn:
      'A cross-platform desktop studio powered by Tauri 2, Rust, and React for turning audio tracks into layered reactive visuals. Built out of my workflow producing R&B, trap, and house beats—supporting multi-aspect previews and clean MP4 rendering via FFmpeg.',
    descriptionEs:
      'Estudio de escritorio multiplataforma impulsado por Tauri 2, Rust y React para transformar pistas de audio en escenas visuales reactivas por capas. Nació de mi flujo produciendo beats de R&B, trap y house, con vistas previas multi-formato y exportación MP4 mediante FFmpeg.',
    highlightsEn: [
      'Layered audio-reactive scenes: spectrum bars, FFT/wave oscillators, kaleidoscope, backgrounds & text',
      'Native Rust backend via Tauri 2 driving FFmpeg H.264/AAC MP4 video export',
      'Instant aspect-ratio previews in 16:9, 4:3, and 1:1 directly on Canvas 2D',
      'Automated unit and component test suite built with Vitest and Testing Library',
    ],
    highlightsEs: [
      'Escenas reactivas por capas: espectro, osciladores FFT/onda, caleidoscopio, fondos y texto',
      'Backend nativo en Rust con Tauri 2 coordinando exportación MP4 (H.264/AAC) en FFmpeg',
      'Vistas previas instantáneas en 16:9, 4:3 y 1:1 renderizadas sobre Canvas 2D',
      'Cobertura de pruebas automatizadas con Vitest y Testing Library',
    ],
    stack: [
      'TypeScript',
      'React',
      'Tauri 2',
      'Rust',
      'Vite',
      'Canvas 2D',
      'FFmpeg',
      'Vitest',
      'Testing Library',
    ],
    githubUrl: 'https://github.com/TrigerDottot/visualizer-app',
    hasInteractiveVisualizer: true,
  },
  {
    id: 'duality',
    title: 'Duality',
    repoHint: 'Duality',
    category: 'Android & Mobile',
    subtitleEn: 'Offline-First Habit & AI Motivational Card App',
    subtitleEs: 'App Android Offline-First de Hábitos y Tarjetas con IA',
    descriptionEn:
      'An Android productivity companion pairing dual-mode habit tracking with AI-assisted motivational card rewriting. Engineered around an offline-first Room architecture that syncs cleanly with Cloud Firestore, protected by Firebase App Check and encrypted BYOK keys.',
    descriptionEs:
      'Aplicación Android de productividad que combina seguimiento dual de hábitos con reescritura de tarjetas motivacionales mediante IA. Diseñada bajo arquitectura offline-first en Room sincronizada directamente con Cloud Firestore, protegida con App Check y llaves BYOK cifradas.',
    highlightsEn: [
      'Offline-first dual-mode engine with live Cloud Firestore synchronization',
      'AI text rewriting powered by Firebase AI Logic plus AES-256-GCM encrypted BYOK key storage',
      'Shareable visual cards, Glance home-screen widgets, and WorkManager background sync',
      'Verified Firestore security rules test coverage preventing unauthorized writes',
    ],
    highlightsEs: [
      'Motor offline-first de modos duales con sincronización activa en Cloud Firestore',
      'Reescritura con Firebase AI Logic y almacenamiento BYOK cifrado con AES-256-GCM',
      'Tarjetas compartibles, widgets Glance y tareas en segundo plano con WorkManager',
      'Pruebas dedicadas sobre reglas de seguridad en Firestore',
    ],
    stack: [
      'Kotlin',
      'Jetpack Compose',
      'Room',
      'Cloud Firestore',
      'Firebase AI Logic',
      'App Check',
      'WorkManager',
      'AdMob',
    ],
    githubUrl: 'https://github.com/TrigerDottot/Duality',
  },
];

export interface SkillGroup {
  id: string;
  labelEn: string;
  labelEs: string;
  summaryEn: string;
  summaryEs: string;
  items: { name: string; roleEn: string; roleEs: string }[];
}

export const SKILL_GROUPS: SkillGroup[] = [
  {
    id: 'languages',
    labelEn: 'Languages',
    labelEs: 'Lenguajes',
    summaryEn: 'Systems, web, mobile, and query languages used in production and personal builds.',
    summaryEs: 'Lenguajes de sistemas, web, móvil y consulta utilizados en proyectos reales.',
    items: [
      { name: 'TypeScript', roleEn: 'Primary web & frontend architecture', roleEs: 'Arquitectura web principal' },
      { name: 'Rust', roleEn: 'Tauri 2 desktop & systems tooling', roleEs: 'Escritorio con Tauri 2 y sistemas' },
      { name: 'Kotlin', roleEn: 'Modern Android & Jetpack Compose', roleEs: 'Android moderno y Compose' },
      { name: 'JavaScript', roleEn: 'Full-stack Node.js & browser APIs', roleEs: 'Node.js y APIs web' },
      { name: 'Python', roleEn: 'Automation scripts & Flask services', roleEs: 'Automatización y servicios Flask' },
      { name: 'SQL', roleEn: 'Relational modeling & reconciliation', roleEs: 'Modelado relacional y consultas' },
      { name: 'Java', roleEn: 'Enterprise backend & Android foundations', roleEs: 'Backend y base Android' },
      { name: 'C#', roleEn: 'Object-oriented desktop & .NET tooling', roleEs: 'Desarrollo orientado a objetos' },
    ],
  },
  {
    id: 'frameworks',
    labelEn: 'Frameworks & UI',
    labelEs: 'Frameworks y UI',
    summaryEn: 'Component systems, expressive native interfaces, and high-throughput web backends.',
    summaryEs: 'Sistemas de componentes, interfaces nativas expresivas y backends ágiles.',
    items: [
      { name: 'React', roleEn: 'SPA & PWA interfaces with Motion', roleEs: 'Interfaces SPA y PWA con Motion' },
      { name: 'Node.js (Express)', roleEn: 'REST APIs, proxies & validation', roleEs: 'APIs REST, proxies y validación' },
      { name: 'Tauri 2', roleEn: 'Lightweight Rust + Web desktop apps', roleEs: 'Apps de escritorio Rust + Web' },
      { name: 'Jetpack Compose', roleEn: 'Declarative Material 3 Android UI', roleEs: 'UI declarativa Material 3 en Android' },
      { name: 'Material 3', roleEn: 'Adaptive tonal & crystal design systems', roleEs: 'Sistemas tonales y expresivos' },
      { name: 'Vite', roleEn: 'Fast bundling & modern DX', roleEs: 'Empaquetado rápido y DX moderna' },
      { name: 'Flask', roleEn: 'Compact Python microservices', roleEs: 'Microservicios ágiles en Python' },
    ],
  },
  {
    id: 'cloud',
    labelEn: 'Cloud, BaaS & Data',
    labelEs: 'Nube, BaaS y Datos',
    summaryEn: 'Offline-first persistence, cloud synchronization, and enterprise relational databases.',
    summaryEs: 'Persistencia offline-first, sincronización en la nube y bases empresariales.',
    items: [
      { name: 'Firebase', roleEn: 'Auth, Firestore, AI Logic & App Check', roleEs: 'Auth, Firestore, AI Logic y App Check' },
      { name: 'Room', roleEn: 'Incremental Android SQLite indexing', roleEs: 'Indexación incremental SQLite en Android' },
      { name: 'SQL Server', roleEn: 'Enterprise transactional schemas', roleEs: 'Esquemas transaccionales empresariales' },
      { name: 'MySQL', roleEn: 'Web application relational storage', roleEs: 'Almacenamiento relacional web' },
      { name: 'MongoDB', roleEn: 'Flexible document persistence', roleEs: 'Persistencia documental flexible' },
      { name: 'SAP ABAP', roleEn: 'Enterprise ERP data workflows', roleEs: 'Flujos de datos ERP empresariales' },
    ],
  },
  {
    id: 'tools',
    labelEn: 'Tools & Networking',
    labelEs: 'Herramientas y Redes',
    summaryEn: 'Media processing, encrypted transfers, background scheduling, and team delivery.',
    summaryEs: 'Procesamiento multimedia, transferencias cifradas y colaboración ágil.',
    items: [
      { name: 'FFmpeg', roleEn: 'H.264/AAC video & audio rendering', roleEs: 'Renderizado MP4 H.264/AAC' },
      { name: 'WorkManager', roleEn: 'Reliable Android background sync', roleEs: 'Sincronización confiable en Android' },
      { name: 'Retrofit & OkHttp', roleEn: 'Typed HTTP clients & interceptors', roleEs: 'Clientes HTTP tipados e interceptores' },
      { name: 'Git & GitHub', roleEn: 'Branching, PR reviews & CI flows', roleEs: 'Control de versiones y flujos PR' },
      { name: 'Jira', roleEn: 'Agile sprint tracking & QA triage', roleEs: 'Seguimiento ágil y triage de QA' },
    ],
  },
  {
    id: 'qa',
    labelEn: 'Testing & QA',
    labelEs: 'Pruebas y QA',
    summaryEn: 'Automated test coverage, UI regression checks, and API contract validation.',
    summaryEs: 'Cobertura automatizada, regresión de UI y validación de contratos API.',
    items: [
      { name: 'Vitest', roleEn: 'Fast unit & integration test runner', roleEs: 'Pruebas unitarias y de integración' },
      { name: 'Testing Library', roleEn: 'Behavior-driven UI assertions', roleEs: 'Pruebas centradas en comportamiento UI' },
      { name: 'JUnit & Robolectric', roleEn: 'JVM Android unit & DB rule tests', roleEs: 'Pruebas unitarias Android en JVM' },
      { name: 'Espresso', roleEn: 'Instrumented Android UI flows', roleEs: 'Pruebas instrumentadas de UI Android' },
      { name: 'Selenium', roleEn: 'Automated browser regression', roleEs: 'Automatización E2E en navegador' },
      { name: 'Postman & Thunder Client', roleEn: 'API verification & contract suites', roleEs: 'Validación y suites de APIs' },
    ],
  },
];
