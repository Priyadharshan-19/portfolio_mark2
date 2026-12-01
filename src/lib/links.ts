export interface ResolvedLink {
  readonly href: string;
  readonly isPlaceholder: boolean;
  readonly external: boolean;
}

export function isPlaceholderValue(value: string): boolean {
  return value.trim().startsWith('[ADD:');
}

export function resolveSafeLink(value: string, isEmail = false): ResolvedLink {
  if (isPlaceholderValue(value)) {
    return {
      href: '#contact',
      isPlaceholder: true,
      external: false,
    };
  }

  if (isEmail) {
    const href = value.startsWith('mailto:') ? value : `mailto:${value}`;
    return { href, isPlaceholder: false, external: false };
  }

  const external = value.startsWith('http://') || value.startsWith('https://');
  return { href: value, isPlaceholder: false, external };
}