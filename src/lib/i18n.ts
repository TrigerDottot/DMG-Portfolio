export type Language = 'en' | 'es-MX';

export type SurfaceTheme =
  | 'expressive-crystal'
  | 'frosted-glass'
  | 'liquid-glass'
  | 'm3-expressive';

export type UIEngine = 'custom' | 'shadcn' | 'ui-sdk';

export interface Translations {
  nav: {
    home: string;
    about: string;
    projects: string;
    contact: string;
    customize: string;
  };
  appearance: {
    title: string;
    subtitle: string;
    surfaceLabel: string;
    uiEngineLabel: string;
    uiEngines: {
      custom: { name: string; desc: string };
      shadcn: { name: string; desc: string };
      'ui-sdk': { name: string; desc: string };
    };
    modeLabel: string;
    languageLabel: string;
    light: string;
    dark: string;
    themes: {
      'expressive-crystal': { name: string; desc: string };
      'frosted-glass': { name: string; desc: string };
      'liquid-glass': { name: string; desc: string };
      'm3-expressive': { name: string; desc: string };
    };
  };
  hero: {
    kicker: string;
    headline: string;
    lead: string;
    primaryCta: string;
    secondaryCta: string;
    githubCta: string;
    themePreviewLabel: string;
    metrics: {
      platformsLabel: string;
      platformsValue: string;
      focusLabel: string;
      focusValue: string;
      qaLabel: string;
      qaValue: string;
      locationLabel: string;
      locationValue: string;
    };
  };
  about: {
    title: string;
    subtitle: string;
    storyHeading: string;
    storyParagraphs: string[];
    valueHeading: string;
    values: { title: string; detail: string }[];
    experienceHeading: string;
    experienceNote: string;
    roles: {
      title: string;
      org: string;
      mode: string;
      bullets: string[];
    }[];
    educationHeading: string;
    education: { degree: string; school: string; focus: string }[];
    skillsHeading: string;
    skillsSubtitle: string;
    beyondHeading: string;
    beyondCopy: string;
    beyondItems: { title: string; detail: string }[];
    beatsPlayLabel: string;
    beatsHideLabel: string;
    beatsLoading: string;
    beatsEmpty: string;
    beatsError: string;
    beatsTrackCount: string;
  };
  projects: {
    title: string;
    subtitle: string;
    featuredHeading: string;
    githubHeading: string;
    githubLoading: string;
    githubEmpty: string;
    githubViewRepo: string;
    inspectDetails: string;
    activeFocusLabel: string;
    interactiveVisualizerLabel: string;
    visualizerTogglePlay: string;
    visualizerTogglePause: string;
    visualizerModeLabel: string;
    visualizerBarsLabel: string;
    visualizerOscillatorLabel: string;
    visualizerTrackLabel: string;
    visualizerNoBeatsHint: string;
    visualizerFftLabel: string;
    visualizerBpmSyncedLabel: string;
    visualizerAudioError: string;
    architectureHighlights: string;
    stackLabel: string;
  };
  contact: {
    title: string;
    subtitle: string;
    availabilityLabel: string;
    emailLabel: string;
    revealContact: string;
    hideContact: string;
    copyEmail: string;
    emailCopied: string;
    locationLabel: string;
    locationValue: string;
    timezoneNote: string;
    localTimeLabel: string;
    languagesLabel: string;
    languagesValue: string;
    githubLabel: string;
    reachOutTitle: string;
    reachOutSubtitle: string;
    tracksTabAria: string;
    coreStackLabel: string;
    draftSubjectLabel: string;
    draftOpeningLabel: string;
    draftHint: string;
    openDraft: string;
    copyDraft: string;
    draftCopied: string;
    exploreWorkCta: string;
    exploreAboutCta: string;
    viewResumeCta: string;
    modeTabAria: string;
    modeDraftLabel: string;
    modeMessageLabel: string;
    formTitle: string;
    formSubtitle: string;
    nameLabel: string;
    namePlaceholder: string;
    emailFieldLabel: string;
    emailPlaceholder: string;
    subjectLabel: string;
    subjectPlaceholder: string;
    messageLabel: string;
    messagePlaceholder: string;
    submit: string;
    submitting: string;
    successTitle: string;
    successDesc: string;
    sendAnother: string;
    tracks: {
      fullstack: {
        label: string;
        summary: string;
        stack: string;
        subject: string;
        opening: string;
      };
      android: {
        label: string;
        summary: string;
        stack: string;
        subject: string;
        opening: string;
      };
      rustqa: {
        label: string;
        summary: string;
        stack: string;
        subject: string;
        opening: string;
      };
    };
    highlights: {
      setupTitle: string;
      setupBody: string;
      focusTitle: string;
      focusBody: string;
      codeTitle: string;
      codeBody: string;
    };
  };
  admin: {
    title: string;
    subtitle: string;
    signInPrompt: string;
    signInBtn: string;
    signOutBtn: string;
    unauthorizedTitle: string;
    unauthorizedDesc: string;
    tabs: {
      projects: string;
      beats: string;
      messages: string;
      settings: string;
    };
    deleteBtn: string;
    newProject: string;
    saveProject: string;
    markRead: string;
    archive: string;
    saveSettings: string;
    devtoolsGuardLabel: string;
  };
  guard: {
    title: string;
    body: string;
    repoButton: string;
    continueButton: string;
    shortcutHint: string;
  };
  footer: {
    rights: string;
  };
}

export const TRANSLATIONS: Record<Language, Translations> = {
  en: {
    nav: {
      home: 'Home',
      about: 'About',
      projects: 'Projects',
      contact: 'Contact',
      customize: 'Studio',
    },
    appearance: {
      title: 'Visual Studio & Language',
      subtitle: 'Switch surface materials, UI component engine, light/dark mode, and locale live.',
      surfaceLabel: 'Surface Architecture',
      uiEngineLabel: 'UI Component Engine',
      uiEngines: {
        custom: {
          name: 'Original Crystal',
          desc: 'Bespoke Radix & Motion controls',
        },
        shadcn: {
          name: 'shadcn/ui',
          desc: 'New York hairline tokens',
        },
        'ui-sdk': {
          name: 'Vercel ui-sdk',
          desc: '@ui-sdk/react primitives',
        },
      },
      modeLabel: 'Appearance Mode',
      languageLabel: 'Language',
      light: 'Light',
      dark: 'Dark',
      themes: {
        'expressive-crystal': {
          name: 'Expressive Crystal',
          desc: 'AetherFiles glacial wave ribbons, luminous cards, and beveled teal CTAs',
        },
        'frosted-glass': {
          name: 'Frosted Glass',
          desc: 'Sheer acrylic translucency with micro-grain texture and color bleed',
        },
        'liquid-glass': {
          name: 'Liquid Glass',
          desc: 'Clear optical lens capsules with edge refraction and reactive rims',
        },
        'm3-expressive': {
          name: 'Material 3 Expressive',
          desc: 'Vibrant tonal containers, shape-morphing tabs, and snappy spring motion',
        },
      },
    },
    hero: {
      kicker: 'Hermosillo, Sonora, Mexico — Open to Remote, Hybrid & Relocation',
      headline: 'Engineering resilient software across web, Android, and Rust.',
      lead: 'Computer Systems Engineer combining full-stack development, offline-first mobile security, and automated QA engineering—from web platforms to Tauri 2 + Rust desktop tools and hardware-backed Android vaults.',
      primaryCta: 'Explore Projects',
      secondaryCta: 'Get in Touch',
      githubCta: 'GitHub Profile',
      themePreviewLabel: 'Live Surface Preview',
      metrics: {
        platformsLabel: 'Target Runtimes',
        platformsValue: 'Web, Android & Desktop',
        focusLabel: 'Active Focus',
        focusValue: 'AetherFiles & Rust',
        qaLabel: 'Testing Discipline',
        qaValue: 'Vitest, JUnit & Selenium',
        locationLabel: 'Languages',
        locationValue: 'Spanish Native / English B2',
      },
    },
    about: {
      title: 'Engineering with curiosity, rigor, and ownership.',
      subtitle: 'Computer Systems Engineer who learns fast by building ambitious cross-platform systems from scratch.',
      storyHeading: 'Background & Engineering Mindset',
      storyParagraphs: [
        'I am a Computer Systems Engineer from Hermosillo, Sonora, focused on building reliable software across the entire stack—from offline-first Android applications and Rust-powered desktop tools to progressive web apps and automated test suites.',
        'My experience brings together full-stack software development, quality assurance, and hands-on IT infrastructure support. I enjoy taking on demanding technical builds—implementing AES-256-GCM hardware-backed vaults, mDNS peer-to-peer LAN transfers, FFmpeg video pipelines, and strict API integrity tests.',
        'Right now, most of my focus goes into AetherFiles while I deepen my systems skills in Rust—eager to bring that same precision and ownership to a collaborative engineering team.',
      ],
      valueHeading: 'What I Bring to a Team',
      values: [
        {
          title: 'Flexible Across Roles',
          detail: 'Ready to contribute in Full Stack, Android, QA/Automation, or general Software Engineering roles—remote, hybrid, or relocating.',
        },
        {
          title: 'Cross-Platform Range',
          detail: 'Comfortable moving between Kotlin & Jetpack Compose on Android, TypeScript & Node.js on the web, and Rust & Tauri 2 on desktop.',
        },
        {
          title: 'Security & Offline-First Design',
          detail: 'Hands-on experience with Android Keystore biometrics, encrypted local vaults, Room incremental indexing, and Firestore rules testing.',
        },
        {
          title: 'Quality Built In',
          detail: 'Strong discipline in functional testing, API validation (Postman, Thunder Client), and automated suites (Vitest, Testing Library, JUnit, Espresso, Robolectric, Selenium).',
        },
      ],
      experienceHeading: 'Professional Experience & Capabilities',
      experienceNote: 'Focused on practical outcomes, clean architecture, and direct collaboration with end users.',
      roles: [
        {
          title: 'Systems Intern, Full Stack Developer',
          org: 'SC Arbo',
          mode: 'Full Stack Web & QA',
          bullets: [
            'Built a Progressive Web App (PWA) for bank reconciliation and automated travel-expense approval workflows.',
            'Executed functional tests, API contract validation, and data integrity verification across shared-services environments.',
            'Delivered end-to-end technical support and rapid incident resolution for operational teams.',
          ],
        },
        {
          title: 'Systems Assistant',
          org: 'All Solutions Cocina Central',
          mode: 'Infrastructure & Support',
          bullets: [
            'Provided user technical support alongside preventive and corrective maintenance for workstations and peripherals.',
            'Administered local area networks, maintained IT asset inventories, and managed reliable data backup routines.',
          ],
        },
        {
          title: 'Operations & Retail Foundation',
          org: 'Home Depot & Oxxo',
          mode: 'Operations & Customer Service',
          bullets: [
            'Managed merchandising, inventory accuracy, administrative controls, and high-volume customer assistance.',
          ],
        },
      ],
      educationHeading: 'Education & Credentials',
      education: [
        {
          degree: 'B.S. in Computer Systems Engineering',
          school: 'Instituto Tecnológico de Hermosillo (ITH)',
          focus: 'Software engineering, algorithms, databases, and distributed systems.',
        },
        {
          degree: 'Programming Technician',
          school: 'CBTIS No. 11',
          focus: 'Foundational programming logic, structured data, and application development.',
        },
      ],
      skillsHeading: 'Interactive Technical Stack',
      skillsSubtitle: 'Select a domain to inspect tools, runtimes, and testing frameworks.',
      beyondHeading: 'Beyond the Code',
      beyondCopy: 'Outside of engineering, music production and creative atmosphere keep my perspective sharp.',
      beyondItems: [
        {
          title: 'Beat Production (R&B, Trap & House)',
          detail: 'Producing instrumentals directly inspired the audio-reactive architecture behind Visualizer App.',
        },
        {
          title: 'Rainy Walks & Team Cold',
          detail: 'Nothing beats walking in the rain with headphones on—always preferring cool weather over desert heat.',
        },
        {
          title: 'Anime, Family & Friends',
          detail: 'Unwinding with great storytelling and spending quality offline time with the people closest to me.',
        },
      ],
      beatsPlayLabel: 'Play',
      beatsHideLabel: 'Hide',
      beatsLoading: 'Loading tracks...',
      beatsEmpty: 'No published tracks yet.',
      beatsError: 'Audio unavailable for this track.',
      beatsTrackCount: 'tracks',
    },
    projects: {
      title: 'Projects & Open-Source Work',
      subtitle: 'Flagship builds alongside public repositories synced from GitHub.',
      featuredHeading: 'Featured Case Studies',
      githubHeading: 'GitHub Repositories (TrigerDottot)',
      githubLoading: 'Syncing repositories from GitHub...',
      githubEmpty: 'No public repositories available right now.',
      githubViewRepo: 'View on GitHub',
      inspectDetails: 'Inspect Architecture',
      activeFocusLabel: 'Active Focus',
      interactiveVisualizerLabel: 'Audio-Reactive Spectrum & Waveform',
      visualizerTogglePlay: 'Play',
      visualizerTogglePause: 'Pause',
      visualizerModeLabel: 'Preset',
      visualizerBarsLabel: 'Bars',
      visualizerOscillatorLabel: 'Oscillator',
      visualizerTrackLabel: 'Track',
      visualizerNoBeatsHint: 'Add published beats in Admin Studio to drive live audio FFT.',
      visualizerFftLabel: 'Live FFT',
      visualizerBpmSyncedLabel: 'Audio playback',
      visualizerAudioError: 'Unable to load audio stream.',
      architectureHighlights: 'Architecture & Engineering Highlights',
      stackLabel: 'Technology Stack',
    },
    contact: {
      title: 'Let’s Build Something Together',
      subtitle: 'If your team needs an engineer who cares about clean architecture, thorough testing, and shipping reliable software, reach out directly by email or explore my public code.',
      availabilityLabel: 'Availability',
      emailLabel: 'Direct Email',
      revealContact: 'Reveal Email',
      hideContact: 'Hide',
      copyEmail: 'Copy Email',
      emailCopied: 'Copied',
      locationLabel: 'Location',
      locationValue: 'Hermosillo, Sonora, Mexico',
      timezoneNote: 'America/Hermosillo · UTC-7 (no DST)',
      localTimeLabel: 'Local Time',
      languagesLabel: 'Languages',
      languagesValue: 'Spanish (Native) · English (B2)',
      githubLabel: 'GitHub',
      reachOutTitle: 'Collaboration Focus',
      reachOutSubtitle: 'Pick a track to view the matching stack and launch a pre-filled email in your mail app.',
      tracksTabAria: 'Select collaboration track',
      coreStackLabel: 'Core Stack',
      draftSubjectLabel: 'Subject',
      draftOpeningLabel: 'Starter Note',
      draftHint: 'Opens directly in your default email app. No cloud form required.',
      openDraft: 'Open in Mail App',
      copyDraft: 'Copy Draft',
      draftCopied: 'Draft Copied',
      exploreWorkCta: 'View Case Studies',
      exploreAboutCta: 'Read About & Stack',
      viewResumeCta: 'Print-Ready Resume',
      modeTabAria: 'Choose how to get in touch',
      modeDraftLabel: 'Email Draft',
      modeMessageLabel: 'Send a Message',
      formTitle: 'Send a Message Directly',
      formSubtitle: 'Leave your details and note here and it will be delivered directly to my private inbox.',
      nameLabel: 'Your Name',
      namePlaceholder: 'Alex Rivera',
      emailFieldLabel: 'Email Address',
      emailPlaceholder: 'alex@company.com',
      subjectLabel: 'Subject',
      subjectPlaceholder: 'Full Stack / Android / QA Opportunity',
      messageLabel: 'Message',
      messagePlaceholder: 'Share details about your team, role, or project...',
      submit: 'Send Message',
      submitting: 'Sending...',
      successTitle: 'Message Received',
      successDesc: 'Thanks for reaching out. Your note has been saved to my inbox and I will follow up directly.',
      sendAnother: 'Send Another Message',
      tracks: {
        fullstack: {
          label: 'Full Stack',
          summary: 'Modern TypeScript and React interfaces paired with REST APIs, relational data modeling, and responsive multi-theme design systems.',
          stack: 'TypeScript · React · Node.js · Express · SQL · Vite',
          subject: 'Full Stack Engineering Opportunity',
          opening: 'Hi Diego, I came across your portfolio and wanted to discuss a full-stack role or project involving TypeScript and React.',
        },
        android: {
          label: 'Android & Mobile',
          summary: 'Offline-first Kotlin and Jetpack Compose apps with Room persistence, hardware-backed encryption, background sync, and Material 3 craft.',
          stack: 'Kotlin · Jetpack Compose · Room · Keystore · WorkManager · Material 3',
          subject: 'Android Engineering Opportunity',
          opening: 'Hi Diego, I reviewed AetherFiles and Duality and would like to talk about an Android engineering role on our team.',
        },
        rustqa: {
          label: 'Rust & QA',
          summary: 'Lightweight Tauri 2 + Rust desktop tooling alongside disciplined automated testing across unit, component, and security-rule layers.',
          stack: 'Rust · Tauri 2 · Vitest · Testing Library · Selenium · FFmpeg',
          subject: 'Systems / QA Engineering Collaboration',
          opening: 'Hi Diego, I wanted to connect regarding a systems tooling or automated QA opportunity.',
        },
      },
      highlights: {
        setupTitle: 'Work Setup',
        setupBody: 'Open to remote, hybrid, or relocation opportunities. Based in Hermosillo on UTC-7 year-round without daylight saving shifts.',
        focusTitle: 'End-to-End Delivery',
        focusBody: 'Comfortable moving from architecture and UI craft through native integrations, database rules, and automated test coverage.',
        codeTitle: 'Open Source & Repositories',
        codeBody: 'Browse flagship builds, technical write-ups, and active commits directly on GitHub before we connect.',
      },
    },
    admin: {
      title: 'Portfolio Content Studio',
      subtitle: 'Manage custom project entries, visitor messages, and site settings.',
      signInPrompt: 'Sign in with your verified Google administrator account to manage portfolio content.',
      signInBtn: 'Sign in with Google',
      signOutBtn: 'Sign Out',
      unauthorizedTitle: 'Administrator Access Restricted',
      unauthorizedDesc: 'This signed-in account does not have CMS permissions for this portfolio.',
      tabs: {
        projects: 'Custom Projects',
        beats: 'Beats',
        messages: 'Inbox Messages',
        settings: 'Site Settings',
      },
      deleteBtn: 'Delete',
      newProject: 'Add Project',
      saveProject: 'Save Project',
      markRead: 'Mark Read',
      archive: 'Archive',
      saveSettings: 'Save Settings',
      devtoolsGuardLabel: 'Enable DevTools & Anti-Scraping Guard',
    },
    guard: {
      title: 'Curious about how this portfolio works?',
      body: 'Source inspection and automated scraping are restricted here to protect proprietary media and prevent bot harvesting. If you would like to explore my TypeScript, Rust, and Kotlin code, check out my GitHub repository directly.',
      repoButton: 'Check GitHub Repository',
      continueButton: 'Continue Browsing',
      shortcutHint: 'All featured project architectures and public repository links are available on the Projects page.',
    },
    footer: {
      rights: 'Diego Martinez — Hermosillo, Sonora, Mexico',
    },
  },
  'es-MX': {
    nav: {
      home: 'Inicio',
      about: 'Sobre mí',
      projects: 'Proyectos',
      contact: 'Contacto',
      customize: 'Estudio',
    },
    appearance: {
      title: 'Estudio Visual e Idioma',
      subtitle: 'Cambia materiales, motor de componentes UI, modo claro/oscuro e idioma al instante.',
      surfaceLabel: 'Arquitectura de Superficie',
      uiEngineLabel: 'Motor de Componentes UI',
      uiEngines: {
        custom: {
          name: 'Original Crystal',
          desc: 'Controles Radix y Motion propios',
        },
        shadcn: {
          name: 'shadcn/ui',
          desc: 'Tokens New York de borde fino',
        },
        'ui-sdk': {
          name: 'Vercel ui-sdk',
          desc: 'Primitivas @ui-sdk/react',
        },
      },
      modeLabel: 'Apariencia',
      languageLabel: 'Idioma',
      light: 'Claro',
      dark: 'Oscuro',
      themes: {
        'expressive-crystal': {
          name: 'Expressive Crystal',
          desc: 'Ondas glaciares estilo AetherFiles, tarjetas luminosas y botones biselados',
        },
        'frosted-glass': {
          name: 'Frosted Glass',
          desc: 'Acrílico esmerilado translúcido con grano sutil y paso de color',
        },
        'liquid-glass': {
          name: 'Liquid Glass',
          desc: 'Cápsulas ópticas claras con refracción de borde y reflejos reactivos',
        },
        'm3-expressive': {
          name: 'Material 3 Expressive',
          desc: 'Contenedores tonales vibrantes, pestañas adaptativas y física de resorte',
        },
      },
    },
    hero: {
      kicker: 'Hermosillo, Sonora, México — Disponible Remoto, Híbrido o Reubicación',
      headline: 'Construyendo software sólido en web, Android y Rust.',
      lead: 'Ingeniero en Sistemas Computacionales que combina desarrollo Full Stack, seguridad móvil offline-first y aseguramiento de calidad (QA)—desde plataformas web hasta herramientas de escritorio en Tauri 2 + Rust y bóvedas cifradas en Android.',
      primaryCta: 'Explorar Proyectos',
      secondaryCta: 'Platiquemos',
      githubCta: 'Perfil de GitHub',
      themePreviewLabel: 'Vista Previa de Superficie',
      metrics: {
        platformsLabel: 'Entornos',
        platformsValue: 'Web, Android y Escritorio',
        focusLabel: 'Enfoque Actual',
        focusValue: 'AetherFiles y Rust',
        qaLabel: 'Cultura de Pruebas',
        qaValue: 'Vitest, JUnit y Selenium',
        locationLabel: 'Idiomas',
        locationValue: 'Español Nativo / Inglés B2',
      },
    },
    about: {
      title: 'Ingeniería con curiosidad, rigor y compromiso.',
      subtitle: 'Ingeniero en Sistemas Computacionales acostumbrado a salir de la zona de confort y aprender lanzando proyectos ambiciosos.',
      storyHeading: 'Perfil y Mentalidad de Ingeniería',
      storyParagraphs: [
        'Soy Ingeniero en Sistemas Computacionales de Hermosillo, Sonora. Me apasiona desarrollar software completo de punta a punta: desde aplicaciones Android offline-first y herramientas creativas de escritorio hasta aplicaciones web progresivas y suites de pruebas automatizadas.',
        'Mi trayectoria une el desarrollo Full Stack con el aseguramiento de calidad (QA) y el soporte a infraestructura de TI. Disfruto construir soluciones exigentes: bóvedas cifradas con AES-256-GCM por hardware, transferencias P2P en red local vía mDNS, exportación de video con FFmpeg y validación estricta de APIs.',
        'Actualmente dedico gran parte de mi tiempo a AetherFiles mientras profundizo en Rust—listo para aportar esa misma disciplina y empuje a un equipo de ingeniería.',
      ],
      valueHeading: 'Lo que Aporto al Equipo',
      values: [
        {
          title: 'Versatilidad Profesional',
          detail: 'Abierto a roles de Full Stack, Android, QA / Automatización o Ingeniería de Software—en modalidad remota, híbrida o con reubicación.',
        },
        {
          title: 'Alcance Multiplataforma',
          detail: 'Experiencia fluida pasando de Kotlin y Jetpack Compose en Android a TypeScript y Node.js en web, y Rust con Tauri 2 en escritorio.',
        },
        {
          title: 'Seguridad y Arquitectura Offline-First',
          detail: 'Implementación práctica de biometría con Android Keystore, bóvedas locales cifradas, indexación incremental en Room y pruebas de reglas en Firestore.',
        },
        {
          title: 'Calidad Desde el Diseño',
          detail: 'Sólida base en pruebas funcionales, validación de APIs (Postman, Thunder Client) y pruebas automatizadas (Vitest, Testing Library, JUnit, Espresso, Robolectric, Selenium).',
        },
      ],
      experienceHeading: 'Experiencia Profesional y Capacidades',
      experienceNote: 'Enfocado en resultados medibles, arquitectura limpia y atención directa a usuarios.',
      roles: [
        {
          title: 'Becario de Sistemas, Full Stack Developer',
          org: 'SC Arbo',
          mode: 'Web Full Stack y QA',
          bullets: [
            'Desarrollo de una Progressive Web App (PWA) para conciliación bancaria y automatización de flujos de viáticos.',
            'Ejecución de pruebas funcionales, validación de contratos de API e integridad de datos en entornos de servicios compartidos.',
            'Soporte técnico integral y resolución ágil de incidencias en producción.',
          ],
        },
        {
          title: 'Auxiliar de Sistemas',
          org: 'All Solutions Cocina Central',
          mode: 'Infraestructura y Soporte',
          bullets: [
            'Soporte técnico a usuarios y mantenimiento preventivo y correctivo de equipos de cómputo y periféricos.',
            'Administración de red local, control de inventario de TI y rutinas confiables de respaldo de información.',
          ],
        },
        {
          title: 'Experiencia Operativa Adicional',
          org: 'Home Depot y Oxxo',
          mode: 'Control Administrativo y Atención',
          bullets: [
            'Enfoque en control administrativo, precisión de inventarios y atención directa al cliente.',
          ],
        },
      ],
      educationHeading: 'Formación Académica',
      education: [
        {
          degree: 'Ingeniería en Sistemas Computacionales',
          school: 'Instituto Tecnológico de Hermosillo (ITH)',
          focus: 'Ingeniería de software, estructuras de datos, bases de datos y arquitectura de sistemas.',
        },
        {
          degree: 'Técnico en Programación',
          school: 'CBTIS No. 11',
          focus: 'Fundamentos de programación, lógica algorítmica y desarrollo de aplicaciones.',
        },
      ],
      skillsHeading: 'Stack Técnico Interactivo',
      skillsSubtitle: 'Selecciona una categoría para explorar lenguajes, frameworks, nube y herramientas de prueba.',
      beyondHeading: 'Más Allá del Código',
      beyondCopy: 'Fuera de la computadora, la producción musical y el buen ambiente mantienen mi creatividad activa.',
      beyondItems: [
        {
          title: 'Producción de Beats (R&B, Trap y House)',
          detail: 'Crear instrumentales inspiró directamente el motor visual reactivo al audio de Visualizer App.',
        },
        {
          title: 'Caminatas bajo la Lluvia y Team Frío',
          detail: 'Nada supera salir a caminar cuando llueve escuchando música—siempre del lado del clima frío.',
        },
        {
          title: 'Anime, Familia y Amigos',
          detail: 'Disfrutar buenas historias y compartir tiempo de calidad con familia y amistades.',
        },
      ],
      beatsPlayLabel: 'Reproducir',
      beatsHideLabel: 'Ocultar',
      beatsLoading: 'Cargando pistas...',
      beatsEmpty: 'Aún no hay pistas publicadas.',
      beatsError: 'Audio no disponible para esta pista.',
      beatsTrackCount: 'pistas',
    },
    projects: {
      title: 'Proyectos y Código Abierto',
      subtitle: 'Proyectos principales junto con mis repositorios públicos sincronizados desde GitHub.',
      featuredHeading: 'Casos de Estudio Destacados',
      githubHeading: 'Repositorios en GitHub (TrigerDottot)',
      githubLoading: 'Sincronizando repositorios desde GitHub...',
      githubEmpty: 'No hay repositorios públicos disponibles por el momento.',
      githubViewRepo: 'Ver en GitHub',
      inspectDetails: 'Ver Arquitectura',
      activeFocusLabel: 'Enfoque Activo',
      interactiveVisualizerLabel: 'Espectro y Forma de Onda Reactiva',
      visualizerTogglePlay: 'Reproducir',
      visualizerTogglePause: 'Pausar',
      visualizerModeLabel: 'Preset',
      visualizerBarsLabel: 'Barras',
      visualizerOscillatorLabel: 'Oscilador',
      visualizerTrackLabel: 'Pista',
      visualizerNoBeatsHint: 'Publica beats en Estudio Admin para activar el espectro FFT con audio.',
      visualizerFftLabel: 'FFT activo',
      visualizerBpmSyncedLabel: 'Audio directo',
      visualizerAudioError: 'No se pudo cargar el audio.',
      architectureHighlights: 'Puntos Clave de Arquitectura',
      stackLabel: 'Stack Tecnológico',
    },
    contact: {
      title: 'Construyamos Algo Juntos',
      subtitle: 'Si tu equipo busca a un ingeniero que cuida la arquitectura limpia, las pruebas y la entrega confiable, escríbeme directo por correo o explora mi código público.',
      availabilityLabel: 'Disponibilidad',
      emailLabel: 'Correo Directo',
      revealContact: 'Mostrar Correo',
      hideContact: 'Ocultar',
      copyEmail: 'Copiar Correo',
      emailCopied: 'Copiado',
      locationLabel: 'Ubicación',
      locationValue: 'Hermosillo, Sonora, México',
      timezoneNote: 'America/Hermosillo · UTC-7 (sin horario de verano)',
      localTimeLabel: 'Hora Local',
      languagesLabel: 'Idiomas',
      languagesValue: 'Español (Nativo) · Inglés (B2)',
      githubLabel: 'GitHub',
      reachOutTitle: 'Enfoque de Colaboración',
      reachOutSubtitle: 'Elige un área para consultar el stack relevante y abrir un borrador listo en tu cliente de correo.',
      tracksTabAria: 'Seleccionar área de colaboración',
      coreStackLabel: 'Stack Principal',
      draftSubjectLabel: 'Asunto',
      draftOpeningLabel: 'Mensaje Inicial',
      draftHint: 'Se abre directamente en tu aplicación de correo. No requiere formulario en la nube.',
      openDraft: 'Abrir en Correo',
      copyDraft: 'Copiar Borrador',
      draftCopied: 'Borrador Copiado',
      exploreWorkCta: 'Ver Proyectos',
      exploreAboutCta: 'Sobre Mí y Stack',
      viewResumeCta: 'CV Listo para Imprimir',
      modeTabAria: 'Elige cómo ponerte en contacto',
      modeDraftLabel: 'Borrador de Correo',
      modeMessageLabel: 'Enviar Mensaje',
      formTitle: 'Enviar un Mensaje Directo',
      formSubtitle: 'Deja tus datos y un breve mensaje para enviarlo directamente a mi bandeja privada.',
      nameLabel: 'Tu Nombre',
      namePlaceholder: 'Sofía Mendoza',
      emailFieldLabel: 'Correo Electrónico',
      emailPlaceholder: 'sofia@empresa.com',
      subjectLabel: 'Asunto',
      subjectPlaceholder: 'Oportunidad Full Stack / Android / QA',
      messageLabel: 'Mensaje',
      messagePlaceholder: 'Cuéntame sobre el equipo, la vacante o el proyecto...',
      submit: 'Enviar Mensaje',
      submitting: 'Enviando...',
      successTitle: 'Mensaje Recibido',
      successDesc: 'Gracias por escribir. Tu mensaje se guardó en mi bandeja privada y te responderé pronto.',
      sendAnother: 'Enviar Otro Mensaje',
      tracks: {
        fullstack: {
          label: 'Full Stack',
          summary: 'Interfaces modernas con TypeScript y React combinadas con APIs REST, modelado relacional y sistemas de diseño adaptables.',
          stack: 'TypeScript · React · Node.js · Express · SQL · Vite',
          subject: 'Oportunidad de Ingeniería Full Stack',
          opening: 'Hola Diego, vi tu portafolio y me gustaría conversar sobre una vacante o proyecto Full Stack con TypeScript y React.',
        },
        android: {
          label: 'Android y Móvil',
          summary: 'Aplicaciones offline-first en Kotlin y Jetpack Compose con persistencia en Room, cifrado respaldado por hardware y Material 3.',
          stack: 'Kotlin · Jetpack Compose · Room · Keystore · WorkManager · Material 3',
          subject: 'Oportunidad de Ingeniería Android',
          opening: 'Hola Diego, revisé AetherFiles y Duality y me gustaría platicar sobre una oportunidad de desarrollo Android en nuestro equipo.',
        },
        rustqa: {
          label: 'Rust y QA',
          summary: 'Herramientas de escritorio ligeras con Tauri 2 + Rust y pruebas automatizadas en capas unitarias, de componentes y reglas de seguridad.',
          stack: 'Rust · Tauri 2 · Vitest · Testing Library · Selenium · FFmpeg',
          subject: 'Colaboración en Sistemas / QA',
          opening: 'Hola Diego, me gustaría conectar respecto a una oportunidad en herramientas de sistemas o automatización QA.',
        },
      },
      highlights: {
        setupTitle: 'Modalidad de Trabajo',
        setupBody: 'Disponible para remoto, híbrido o reubicación. Basado en Hermosillo en horario UTC-7 todo el año, sin cambios de horario.',
        focusTitle: 'Entrega de Principio a Fin',
        focusBody: 'Experiencia pasando de la arquitectura e interfaz hasta integraciones nativas, reglas de base de datos y cobertura de pruebas.',
        codeTitle: 'Código Abierto y Repositorios',
        codeBody: 'Explora proyectos insignia, detalles de arquitectura y commits activos directamente en GitHub antes de conversar.',
      },
    },
    admin: {
      title: 'Estudio de Contenido',
      subtitle: 'Gestiona proyectos personalizados, mensajes de contacto y ajustes del sitio.',
      signInPrompt: 'Inicia sesión con tu cuenta verificada de Google para administrar el contenido del portafolio.',
      signInBtn: 'Iniciar sesión con Google',
      signOutBtn: 'Cerrar Sesión',
      unauthorizedTitle: 'Acceso Restringido',
      unauthorizedDesc: 'Esta cuenta no cuenta con permisos de administración para este portafolio.',
      tabs: {
        projects: 'Proyectos Propios',
        beats: 'Beats',
        messages: 'Bandeja de Contacto',
        settings: 'Ajustes del Sitio',
      },
      deleteBtn: 'Eliminar',
      newProject: 'Agregar Proyecto',
      saveProject: 'Guardar Proyecto',
      markRead: 'Marcar Leído',
      archive: 'Archivar',
      saveSettings: 'Guardar Ajustes',
      devtoolsGuardLabel: 'Activar Protección DevTools y Anti-Scraping',
    },
    guard: {
      title: '¿Curiosidad por cómo funciona?',
      body: 'La inspección directa y el scraping automatizado están restringidos para proteger recursos propios y evitar extracción masiva. Si quieres revisar mi código en TypeScript, Rust y Kotlin, visita directamente mi repositorio en GitHub.',
      repoButton: 'Ver Repositorio en GitHub',
      continueButton: 'Seguir Navegando',
      shortcutHint: 'Todas las arquitecturas destacadas y enlaces a repositorios están disponibles en la sección de Proyectos.',
    },
    footer: {
      rights: 'Diego Martinez — Hermosillo, Sonora, México',
    },
  },
};
