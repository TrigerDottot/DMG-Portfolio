export type Language = 'en' | 'es-MX';

export type SurfaceTheme =
  | 'expressive-crystal'
  | 'frosted-glass'
  | 'liquid-glass'
  | 'm3-expressive';

export interface Translations {
  nav: {
    home: string;
    about: string;
    projects: string;
    blog: string;
    contact: string;
    customize: string;
  };
  appearance: {
    title: string;
    subtitle: string;
    surfaceLabel: string;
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
  };
  projects: {
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    categories: {
      all: string;
      fullstack: string;
      android: string;
      rust: string;
      qa: string;
    };
    languageFilterAll: string;
    featuredHeading: string;
    githubHeading: string;
    githubLoading: string;
    githubEmpty: string;
    githubViewRepo: string;
    inspectDetails: string;
    activeFocusLabel: string;
    galleryLabel: string;
    interactiveVisualizerLabel: string;
    visualizerTogglePlay: string;
    visualizerTogglePause: string;
    visualizerModeLabel: string;
    architectureHighlights: string;
    stackLabel: string;
  };
  blog: {
    title: string;
    subtitle: string;
    allCategories: string;
    readArticle: string;
    backToList: string;
    minutesRead: string;
    emptyTitle: string;
    emptyDesc: string;
    publishedLabel: string;
  };
  contact: {
    title: string;
    subtitle: string;
    availabilityLabel: string;
    emailLabel: string;
    phoneLabel: string;
    revealContact: string;
    locationLabel: string;
    locationValue: string;
    githubLabel: string;
    formTitle: string;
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
    errorTitle: string;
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
      posts: string;
      projects: string;
      messages: string;
      settings: string;
    };
    newPost: string;
    editPost: string;
    savePost: string;
    deleteBtn: string;
    published: string;
    draft: string;
    seedPosts: string;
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
      blog: 'Blog',
      contact: 'Contact',
      customize: 'Studio',
    },
    appearance: {
      title: 'Visual Studio & Language',
      subtitle: 'Switch surface materials, light/dark mode, and locale live.',
      surfaceLabel: 'Surface Architecture',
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
    },
    projects: {
      title: 'Projects & Open-Source Work',
      subtitle: 'Flagship builds alongside public repositories synced from GitHub.',
      searchPlaceholder: 'Search projects, languages, or topics...',
      categories: {
        all: 'All Work',
        fullstack: 'Full Stack & Web',
        android: 'Android & Mobile',
        rust: 'Rust & Desktop',
        qa: 'QA & Automation',
      },
      languageFilterAll: 'All Languages',
      featuredHeading: 'Featured Case Studies',
      githubHeading: 'GitHub Repositories (TrigerDottot)',
      githubLoading: 'Syncing repositories from GitHub...',
      githubEmpty: 'No repositories match the current filter.',
      githubViewRepo: 'View on GitHub',
      inspectDetails: 'Inspect Architecture',
      activeFocusLabel: 'Active Focus',
      galleryLabel: 'Expressive Crystal Interface Previews',
      interactiveVisualizerLabel: 'Live Audio-Reactive Canvas Preview (Simulated Beat)',
      visualizerTogglePlay: 'Run Beat Preview',
      visualizerTogglePause: 'Pause Preview',
      visualizerModeLabel: 'Shader Mode',
      architectureHighlights: 'Architecture & Engineering Highlights',
      stackLabel: 'Technology Stack',
    },
    blog: {
      title: 'Engineering Notes & Blog',
      subtitle: 'Deep dives on Rust, offline-first Android vaults, Expressive Crystal UI, and automated testing.',
      allCategories: 'All Topics',
      readArticle: 'Read Article',
      backToList: 'Back to Articles',
      minutesRead: 'min read',
      emptyTitle: 'No published articles yet',
      emptyDesc: 'Published engineering articles will appear here.',
      publishedLabel: 'Published',
    },
    contact: {
      title: 'Let’s Build Something Together',
      subtitle: 'If your team needs an engineer who cares about clean architecture, thorough testing, and shipping reliable software, send a note.',
      availabilityLabel: 'Availability',
      emailLabel: 'Direct Email',
      phoneLabel: 'Phone (Protected)',
      revealContact: 'Reveal Contact Info',
      locationLabel: 'Location',
      locationValue: 'Hermosillo, Sonora, Mexico',
      githubLabel: 'GitHub',
      formTitle: 'Send a Message',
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
      successDesc: 'Thanks for reaching out! Your message has been securely saved and I will respond promptly.',
      sendAnother: 'Send Another Message',
      errorTitle: 'Could not send message',
    },
    admin: {
      title: 'Portfolio Content Studio',
      subtitle: 'Manage bilingual blog posts, project entries, visitor messages, and site settings.',
      signInPrompt: 'Sign in with your verified Google administrator account to manage portfolio content.',
      signInBtn: 'Sign in with Google',
      signOutBtn: 'Sign Out',
      unauthorizedTitle: 'Administrator Access Restricted',
      unauthorizedDesc: 'This signed-in account does not have CMS permissions for this portfolio.',
      tabs: {
        posts: 'Blog Posts',
        projects: 'Custom Projects',
        messages: 'Inbox Messages',
        settings: 'Site Settings',
      },
      newPost: 'New Article',
      editPost: 'Edit Article',
      savePost: 'Save Article',
      deleteBtn: 'Delete',
      published: 'Published',
      draft: 'Draft',
      seedPosts: 'Load Starter Articles',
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
      blog: 'Blog',
      contact: 'Contacto',
      customize: 'Estudio',
    },
    appearance: {
      title: 'Estudio Visual e Idioma',
      subtitle: 'Cambia entre materiales de superficie, modo claro/oscuro e idioma al instante.',
      surfaceLabel: 'Arquitectura de Superficie',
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
    },
    projects: {
      title: 'Proyectos y Código Abierto',
      subtitle: 'Proyectos principales junto con mis repositorios públicos sincronizados desde GitHub.',
      searchPlaceholder: 'Buscar proyectos, lenguajes o temas...',
      categories: {
        all: 'Todos',
        fullstack: 'Full Stack y Web',
        android: 'Android y Móvil',
        rust: 'Rust y Escritorio',
        qa: 'QA y Automatización',
      },
      languageFilterAll: 'Todos los Lenguajes',
      featuredHeading: 'Casos de Estudio Destacados',
      githubHeading: 'Repositorios en GitHub (TrigerDottot)',
      githubLoading: 'Sincronizando repositorios desde GitHub...',
      githubEmpty: 'Ningún repositorio coincide con el filtro actual.',
      githubViewRepo: 'Ver en GitHub',
      inspectDetails: 'Ver Arquitectura',
      activeFocusLabel: 'Enfoque Activo',
      galleryLabel: 'Vistas Previas en Expressive Crystal',
      interactiveVisualizerLabel: 'Vista Previa Interactiva Reactiva al Audio (Beat Simulado)',
      visualizerTogglePlay: 'Iniciar Vista Previa',
      visualizerTogglePause: 'Pausar Vista Previa',
      visualizerModeLabel: 'Modo Visual',
      architectureHighlights: 'Puntos Clave de Arquitectura',
      stackLabel: 'Stack Tecnológico',
    },
    blog: {
      title: 'Notas de Ingeniería y Blog',
      subtitle: 'Artículos sobre Rust, bóvedas cifradas en Android, diseño Expressive Crystal y pruebas automatizadas.',
      allCategories: 'Todos los Temas',
      readArticle: 'Leer Artículo',
      backToList: 'Volver a Artículos',
      minutesRead: 'min de lectura',
      emptyTitle: 'Aún no hay artículos publicados',
      emptyDesc: 'Los artículos publicados aparecerán aquí al instante.',
      publishedLabel: 'Publicado',
    },
    contact: {
      title: 'Construyamos Algo Juntos',
      subtitle: 'Si tu equipo busca a un ingeniero que cuida la arquitectura limpia, las pruebas y la entrega confiable, escríbeme.',
      availabilityLabel: 'Disponibilidad',
      emailLabel: 'Correo Directo',
      phoneLabel: 'Teléfono (Protegido)',
      revealContact: 'Mostrar Datos de Contacto',
      locationLabel: 'Ubicación',
      locationValue: 'Hermosillo, Sonora, México',
      githubLabel: 'GitHub',
      formTitle: 'Enviar un Mensaje',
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
      successDesc: '¡Gracias por escribir! Tu mensaje quedó guardado de forma segura y te responderé pronto.',
      sendAnother: 'Enviar Otro Mensaje',
      errorTitle: 'No se pudo enviar el mensaje',
    },
    admin: {
      title: 'Estudio de Contenido',
      subtitle: 'Gestiona artículos bilingües del blog, proyectos personalizados, mensajes y ajustes del sitio.',
      signInPrompt: 'Inicia sesión con tu cuenta verificada de Google para administrar el contenido del portafolio.',
      signInBtn: 'Iniciar sesión con Google',
      signOutBtn: 'Cerrar Sesión',
      unauthorizedTitle: 'Acceso Restringido',
      unauthorizedDesc: 'Esta cuenta no cuenta con permisos de administración para este portafolio.',
      tabs: {
        posts: 'Artículos del Blog',
        projects: 'Proyectos Propios',
        messages: 'Bandeja de Contacto',
        settings: 'Ajustes del Sitio',
      },
      newPost: 'Nuevo Artículo',
      editPost: 'Editar Artículo',
      savePost: 'Guardar Artículo',
      deleteBtn: 'Eliminar',
      published: 'Publicado',
      draft: 'Borrador',
      seedPosts: 'Cargar Artículos Iniciales',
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
