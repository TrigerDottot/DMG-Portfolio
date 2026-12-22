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
  hasInteractiveDice?: boolean;
}

export const FLAGSHIP_PROJECTS: FlagshipProject[] = [
  {
    id: 'aetherfiles',
    title: 'AetherFiles',
    repoHint: 'AetherFiles',
    activeFocus: true,
    category: 'Android & Mobile',
    subtitleEn: 'Zero-Knowledge Encrypted Android File Manager',
    subtitleEs: 'Gestor de Archivos Android Cifrado y Zero-Knowledge',
    descriptionEn:
      'A Jetpack Compose file manager styled with Liquid Glass, Frosted Glass, and Material 3 Expressive physics (Haze backdrop blur, AGSL specular caustics, and Lumo UI). Combines a hardware-backed AES-256-GCM vault with decoy mode, ECDH LAN E2EE sharing, SFTP/WebDAV mounts, DLNA streaming, and APK inspection.',
    descriptionEs:
      'Gestor de archivos en Jetpack Compose con física Liquid Glass, Frosted Glass y Material 3 Expressive (desenfoque Haze, cáusticas AGSL y Lumo UI). Integra bóveda AES-256-GCM por hardware con modo señuelo, transferencia P2P cifrada por ECDH en LAN, SFTP/WebDAV, streaming DLNA e inspección de APKs.',
    highlightsEn: [
      'Hardware-backed AES-256-GCM vault with PIN-wrapped keys, decoy mode, and portable .aethervault / encrypted .zip sharing',
      'Plug-and-play ECDH P-256 LAN E2EE transfers with one-tap SAS Match Code and QR pairing',
      'SFTP and WebDAV remote mounts with optional client-side encryption, plus DLNA streaming',
      'Fast Room indexing, SAF storage access, APK metadata inspection, and Glance widgets across phones, foldables, and tablets',
    ],
    highlightsEs: [
      'Bóveda AES-256-GCM por hardware con llaves envueltas por PIN, modo señuelo y paquetes .aethervault / .zip cifrados',
      'Transferencias LAN cifradas de extremo a extremo con ECDH P-256, código SAS y emparejamiento QR',
      'Montajes remotos SFTP y WebDAV con cifrado opcional del lado del cliente y streaming DLNA',
      'Indexación rápida con Room, acceso SAF, inspección de APKs y widgets Glance para teléfonos, plegables y tablets',
    ],
    stack: [
      'Kotlin',
      'Jetpack Compose',
      'Material 3',
      'Lumo UI',
      'Haze',
      'Room',
      'AES-256-GCM',
      'ECDH P-256',
      'Glance',
    ],
    githubUrl: 'https://github.com/TrigerDottot/AetherFiles',
  },
  {
    id: 'visualizer-app-android',
    title: 'Visualizer App (Android)',
    repoHint: 'Visualizer-app-android',
    category: 'Android & Mobile',
    subtitleEn: 'Native Audio-Reactive Video Visualizer & MP4 Exporter',
    subtitleEs: 'Visualizador Musical Reactivo y Exportador MP4 Nativo',
    descriptionEn:
      'A native Kotlin and Jetpack Compose Android app for crafting audio-reactive music videos with layered spectrums, FFT/wave oscillators, kaleidoscope filters, backgrounds, and text layers. Supports portable .vproj ZIP projects and local H.264/AAC MP4 export.',
    descriptionEs:
      'Aplicación Android nativa en Kotlin y Jetpack Compose para crear videos musicales reactivos al audio con espectro, oscilador, caleidoscopio, fondos con filtros y capas de texto. Incluye proyectos portables .vproj en ZIP y exportación local a MP4 (H.264/AAC).',
    highlightsEn: [
      'Local audio decoding and FFT analysis using MediaExtractor and MediaCodec with range preview and fades',
      'Multi-layer scenes: solid/block/dot/line/area/radial spectrums, waveform oscillators, kaleidoscope, backgrounds, and beat-reactive text',
      'Portable .vproj ZIP projects bundling project.json, audio, and background imagery plus audio-free templates',
      'Off-UI deterministic MP4 rendering via MediaCodec (H.264/AAC) and MediaMuxer in 16:9, 4:3, and 1:1 at 24/30/60 FPS',
    ],
    highlightsEs: [
      'Decodificación de audio y análisis FFT local con MediaExtractor y MediaCodec, vista previa por rango y fundidos',
      'Escenas multicapa: espectro (barras, bloques, puntos, área, radial), osciladores, caleidoscopio, fondos y texto reactivo',
      'Proyectos portables .vproj en ZIP con project.json, audio e imagen de fondo además de plantillas',
      'Renderizado determinista a MP4 fuera del hilo de UI con MediaCodec (H.264/AAC) y MediaMuxer en 16:9, 4:3 y 1:1 a 24/30/60 FPS',
    ],
    stack: [
      'Kotlin',
      'Jetpack Compose',
      'MediaExtractor',
      'MediaCodec',
      'MediaMuxer',
      'FFT Audio',
      'H.264 / AAC',
    ],
    githubUrl: 'https://github.com/TrigerDottot/Visualizer-app-android',
    hasInteractiveVisualizer: true,
  },
  {
    id: 'rollcraft',
    title: 'RollCraft',
    repoHint: 'RollCraft',
    category: 'Android & Mobile',
    subtitleEn: 'Tactile Tabletop Polyhedral Dice Roller for Android',
    subtitleEs: 'Lanzador Táctil de Dados Poliédricos para Android',
    descriptionEn:
      'An Android polyhedral dice roller built with Kotlin, Jetpack Compose, and Room featuring velocity-driven 2D and pseudo-3D rigid-body physics, elastic multi-die cluster collisions, hold-and-shake accelerometer cooking effects, custom skins, and procedural PCM audio.',
    descriptionEs:
      'Aplicación Android de dados poliédricos con Kotlin, Jetpack Compose y Room con física de cuerpo rígido 2D y pseudo-3D impulsada por velocidad, colisiones elásticas en grupo, efecto de agitado por acelerómetro, aspectos personalizables y audio PCM procedural.',
    highlightsEn: [
      'Drag-velocity physics translating flick speed and angle into momentum, bounce arcs, spin, and scatter',
      'Single cast and Stack mode supporting up to 8 orbiting dice with mass-weighted elastic collisions and settle locking',
      'Hold-to-shake rattling audio and accelerometer-triggered cooking effects plus outer-corner cancel zone',
      'Customizable polyhedral skins, bundled typography, per-die weight profiles, and statistical luck narration',
    ],
    highlightsEs: [
      'Física basada en velocidad de arrastre que convierte el gesto en impulso, rebote, giro y dispersión realistas',
      'Modo Individual y Pila de hasta 8 dados simultáneos con colisiones elásticas y fijación exacta al detenerse',
      'Audio procedural de sonajero al sostener y efecto de agitado por acelerómetro con zona de cancelación en esquina',
      'Aspectos poliédricos personalizables, tipografías integradas, perfiles de peso por dado y narración estadística',
    ],
    stack: [
      'Kotlin',
      'Jetpack Compose',
      'Material 3',
      'Room',
      'Rigid-Body Physics',
      'Procedural PCM Audio',
    ],
    githubUrl: 'https://github.com/TrigerDottot/RollCraft',
    hasInteractiveDice: true,
  },
  {
    id: 'duality',
    title: 'Duality',
    repoHint: 'Duality',
    category: 'Android & Mobile',
    subtitleEn: 'Dual-Mode Quote & Habit-Campaign Android Engine',
    subtitleEs: 'App Android Dual de Citas y Hábitos con IA',
    descriptionEn:
      'A minimalist quote and habit-campaign Android app that switches between calm Hero clarity and sharp Villain execution. Pairs offline Room quote vaults with Firebase AI Logic voice rewriting, shareable cards, Glance widgets, Calendar & Health Connect triggers, and a Firestore community feed.',
    descriptionEs:
      'Aplicación Android minimalista de citas y hábitos que alterna entre modo Héroe y modo Villano. Combina bóvedas de citas offline en Room con reescritura mediante Firebase AI Logic, tarjetas compartibles, widgets Glance, integraciones con Calendario y Health Connect y feed en Firestore.',
    highlightsEn: [
      'Independent Hero and Villain personas with offline Room quote vaults and instant mode switching',
      'AI voice rewriting powered by Firebase AI Logic alongside encrypted BYOK API key support',
      'Shareable quote cards, interactive Glance home-screen widgets, and Calendar & Health Connect triggers',
      'Cloud Firestore community feed backed by Firebase Auth and AdMob integration',
    ],
    highlightsEs: [
      'Personas independientes de Héroe y Villano con bóvedas de citas offline en Room y cambio instantáneo',
      'Reescritura con Firebase AI Logic además de soporte cifrado BYOK para llaves propias',
      'Tarjetas compartibles, widgets interactivos Glance e integraciones con Calendario y Health Connect',
      'Feed comunitario en Cloud Firestore respaldado por Firebase Auth e integración con AdMob',
    ],
    stack: [
      'Kotlin',
      'Jetpack Compose',
      'Material 3',
      'Room',
      'Firebase Auth',
      'Cloud Firestore',
      'Firebase AI Logic',
      'Glance',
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
    labelEn: 'Cloud & Data',
    labelEs: 'Nube y Datos',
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
