import type { HeroContent } from './types';
import { siteConfig } from './site';

export const heroContent: HeroContent = {
  eyebrow: 'SOFTWARE ENGINEER · CYBERSECURITY',
  headlineLines: [
    [{ text: 'I engineer software that' }],
    [
      { text: 'ships', highlight: true },
      { text: ' and ' },
      { text: 'secures', highlight: true },
      { text: ' by default.' },
    ],
  ],
  positioning:
    'Third-year Computer Science Engineering student at SNS institution, Coimbatore. I build full-stack and AI systems and harden them across code, architecture, and runtime.',
  primaryCta: {
    label: 'View projects',
    href: '#projects',
  },
  secondaryCta: {
    label: siteConfig.resumeLabel,
    href: siteConfig.resumeHref,
  },
  scrollPrompt: 'SCROLL TO EXPLORE',
  scanDemo: {
    windowTitle: 'sentricode-cli',
    badge: 'DEMO · ILLUSTRATIVE',
    command: 'sentricode scan ./service --depth taint',
    lines: [
      {
        id: 'semgrep',
        tag: 'SEMGREP',
        detail: 'Static pattern & AST rules',
        status: 'VERIFIED',
        tone: 'security',
      },
      {
        id: 'taint',
        tag: 'SCR-014',
        detail: 'Auth boundary taint trace',
        status: 'ISOLATED',
        tone: 'security',
      },
      {
        id: 'trivy',
        tag: 'TRIVY',
        detail: 'Container & dependency graph',
        status: 'AUDITED',
        tone: 'neutral',
      },
      {
        id: 'rag',
        tag: 'RAG+LLM',
        detail: 'Remediation context indexed',
        status: 'READY',
        tone: 'muted',
      },
    ],
    footnote: 'Illustrative demo output — not a live scan.',
  },
};