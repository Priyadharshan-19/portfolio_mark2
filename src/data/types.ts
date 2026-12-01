export interface NavItem {
  readonly id: string;
  readonly label: string;
  readonly href: `#${string}`;
}

export interface SocialLinkItem {
  readonly id: 'github' | 'linkedin' | 'email';
  readonly label: string;
  readonly value: string;
  readonly isEmail?: boolean;
}

export interface SiteConfig {
  readonly name: string;
  readonly brandMark: string;
  readonly title: string;
  readonly description: string;
  readonly url: string;
  readonly location: string;
  readonly resumeHref: string;
  readonly resumeLabel: string;
  readonly navItems: readonly NavItem[];
  readonly socials: readonly SocialLinkItem[];
}

export interface HeadlineSegment {
  readonly text: string;
  readonly highlight?: boolean;
}

export interface ScanOutputLine {
  readonly id: string;
  readonly tag: string;
  readonly detail: string;
  readonly status: string;
  readonly tone: 'security' | 'neutral' | 'muted';
}

export interface HeroContent {
  readonly eyebrow: string;
  readonly headlineLines: readonly (readonly HeadlineSegment[])[];
  readonly positioning: string;
  readonly primaryCta: {
    readonly label: string;
    readonly href: `#${string}`;
  };
  readonly secondaryCta: {
    readonly label: string;
    readonly href: string;
  };
  readonly scrollPrompt: string;
  readonly scanDemo: {
    readonly windowTitle: string;
    readonly badge: string;
    readonly command: string;
    readonly lines: readonly ScanOutputLine[];
    readonly footnote: string;
  };
}

export interface AboutPillar {
  readonly index: string;
  readonly title: string;
  readonly summary: string;
}

export interface AboutPhotoItem {
  readonly id: string;
  readonly src: string;
  readonly alt: string;
  readonly tag: string;
  readonly title: string;
  readonly caption: string;
  readonly context: string;
  readonly objectPosition: string;
  readonly stack?: readonly string[];
}

export interface AboutContent {
  readonly eyebrow: string;
  readonly title: string | readonly HeadlineSegment[];
  readonly paragraphs: readonly string[];
  readonly pillars: readonly AboutPillar[];
  readonly galleryLabel: string;
  readonly photos: readonly AboutPhotoItem[];
}

export type JourneyCategory =
  | 'hackathons'
  | 'leadership'
  | 'internships'
  | 'credentials';

export type JourneyFilterId = 'all' | JourneyCategory;

export interface JourneyFilterOption {
  readonly id: JourneyFilterId;
  readonly label: string;
}

export interface JourneyMilestone {
  readonly id: string;
  readonly date: string;
  readonly category: JourneyCategory;
  readonly badge: string;
  readonly title: string;
  readonly organization: string;
  readonly summary: string;
  readonly highlights?: readonly string[];
  readonly tags?: readonly string[];
  readonly current?: boolean;
}

export interface JourneyContent {
  readonly eyebrow: string;
  readonly title: string | readonly HeadlineSegment[];
  readonly description: string;
  readonly filters: readonly JourneyFilterOption[];
  readonly milestones: readonly JourneyMilestone[];
}