import type { SiteConfig } from './types';

export const siteConfig: SiteConfig = {
  name: 'Dharshan',
  brandMark: 'DHARSHAN',
  title: 'Dharshan — Software Engineer · Cybersecurity & AI Security',
  description:
    'Portfolio of Dharshan, a third-year Computer Science Engineering student at SNS institution, Coimbatore. Building full-stack and AI software engineered for security.',
  url: '[ADD: https://your-domain.vercel.app]',
  location: 'Coimbatore, India',
  // Drop your final PDF at public/resume/dharshan-resume.pdf and remove the [ADD:] wrapper
  resumeHref: '[ADD: /resume/dharshan-resume.pdf]',
  resumeLabel: 'Resume',
  navItems: [
    { id: 'about', label: 'About', href: '#about' },
    { id: 'journey', label: 'Journey', href: '#journey' },
    { id: 'projects', label: 'Projects', href: '#projects' },
    { id: 'arsenal', label: 'Arsenal', href: '#arsenal' },
    { id: 'writing', label: 'Writing', href: '#writing' },
    { id: 'contact', label: 'Contact', href: '#contact' },
  ],
  socials: [
    {
      id: 'github',
      label: 'GitHub profile',
      value: '[ADD: https://github.com/your-username]',
    },
    {
      id: 'linkedin',
      label: 'LinkedIn profile',
      value: '[ADD: https://linkedin.com/in/your-handle]',
    },
    {
      id: 'email',
      label: 'Send email',
      value: '[ADD: your.email@domain.com]',
      isEmail: true,
    },
  ],
};