export type Locale = 'fr' | 'en';

export type PublicRouteKey = 'home' | 'downloads' | 'servers' | 'legal' | 'privacy' | 'terms';

export interface Dictionary {
  locale: Locale;
  htmlLang: string;
  nav: {
    features: string;
    servers: string;
    downloads: string;
    discord: string;
    creatorSpace: string;
    mySpace: string;
    openMenu: string;
    closeMenu: string;
    navAriaLabel: string;
    mobileNavAriaLabel: string;
    switchLocaleLabel: string;
    switchLocaleShort: string;
  };
  footer: {
    tagline: string;
    productTitle: string;
    legalTitle: string;
    communityTitle: string;
    home: string;
    servers: string;
    downloads: string;
    creatorSpace: string;
    legalNotice: string;
    privacy: string;
    terms: string;
    cookiePreferences: string;
    github: string;
    discord: string;
    copyright: string;
    euNotice: string;
  };
  privacyNotice: {
    badge: string;
    title: string;
    body: string;
    acceptClose: string;
    manage: string;
    modalTitle: string;
    modalIntro: string;
    essentialTitle: string;
    essentialDesc: string;
    essentialStatus: string;
    prefsTitle: string;
    prefsDesc: string;
    prefsToggleLabel: string;
    legacyTitle: string;
    legacyDesc: string;
    legacyClear: string;
    legacyNone: string;
    saveClose: string;
    privacyLink: string;
  };
  home: {
    heroTitle: string;
    heroSubtitle: string;
    heroPrimaryDownload: string;
    heroAllDownloads: string;
    heroServersCta: string;
    heroPlatformsLine: string;
    preview: {
      windowTitle: string;
      tabs: {
        main: string;
        servers: string;
        mods: string;
        settings: string;
      };
      accountSubtitle: string;
      changeSession: string;
      playLabel: string;
      syncingFile: string;
      serverStatusTitle: string;
      onlineLabel: string;
      mojangTitle: string;
      backToLauncher: string;
      serversTitle: string;
      currentBadge: string;
      selectedBadge: string;
      joinBadge: string;
      optionalTitle: string;
      optionalSubtitle: string;
      settingsTitle: string;
      skinClassic: string;
      skinSlim: string;
      ramLabel: string;
    };
    features: {
      heading: string;
      items: {
        title: string;
        desc: string;
      }[];
      stepsHeading: string;
      steps: {
        title: string;
        desc: string;
      }[];
    };
    faq: {
      heading: string;
    };
    closing: {
      heading: string;
      subheading: string;
      primaryCta: string;
      discordCta: string;
      dashboardCta: string;
    };
  };
  downloads: {
    backHome: string;
    title: string;
    subtitle: string;
    detectedBanner: string;
    latestVersion: string;
    unavailableVersion: string;
    downloadExt: string;
    notAvailable: string;
    fileSize: string;
    sizeUnit: string;
    sha256Label: string;
    copySha: string;
    copiedSha: string;
    shaCopiedAnnouncement: string;
    verifyCommandLabel: string;
    platforms: {
      windows: { name: string; desc: string; prereq: string };
      macos: { name: string; desc: string; prereq: string };
      linux: { name: string; desc: string; prereq: string };
    };
    notesHeading: string;
    publishedOn: string;
    noNotes: string;
    olderReleasesHeading: string;
    viewOnGithub: string;
    helpTitle: string;
    helpBody: string;
    helpLinkText: string;
  };
  servers: {
    title: string;
    subtitle: string;
    searchLabel: string;
    searchPlaceholder: string;
    allLoaders: string;
    countLabel: string;
    launchBtn: string;
    webLinkBtn: string;
    detailsBtn: string;
    crackBadge: string;
    publicBadge: string;
    emptyTitle: string;
    emptyBody: string;
    emptyCta: string;
    filteredEmptyTitle: string;
    filteredEmptyReset: string;
    unavailableTitle: string;
    unavailableBody: string;
    detail: {
      backToList: string;
      minecraftLabel: string;
      loaderLabel: string;
      accessLabel: string;
      publicAccessValue: string;
      hostnameLabel: string;
      creditsLabel: string;
      linksLabel: string;
      launchDirect: string;
      launchWeb: string;
      needLauncherTitle: string;
      needLauncherBody: string;
      downloadLauncher: string;
    };
  };
  legal: {
    tocLabel: string;
  };
  seo: {
    siteName: string;
    homeTitle: string;
    homeDescription: string;
    downloadsTitle: string;
    downloadsDescription: string;
    serversTitle: string;
    serversDescription: string;
    legalTitle: string;
    legalDescription: string;
    privacyTitle: string;
    privacyDescription: string;
    termsTitle: string;
    termsDescription: string;
  };
}
