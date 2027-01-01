import React, { type AnchorHTMLAttributes, type ImgHTMLAttributes, type ReactNode } from 'react';
import { afterEach, vi } from 'vitest';
import { cleanup } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';

// Vitest transpiles TSX under the classic JSX runtime in this workspace.
// Expose the runtime so test-rendered JSX and components share it.
(globalThis as typeof globalThis & { React: typeof React }).React = React;

vi.mock('next/link', () => ({
  __esModule: true,
  default: ({
    children,
    href,
    ...props
  }: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string; children?: ReactNode }) =>
    React.createElement('a', { href, ...props }, children),
}));

vi.mock('next/image', () => ({
  __esModule: true,
  default: (props: ImgHTMLAttributes<HTMLImageElement> & { priority?: boolean }) => {
    const imageProps = { ...props };
    delete (imageProps as { priority?: boolean }).priority;
    return React.createElement('img', imageProps);
  },
}));

vi.mock('next/navigation', () => ({
  __esModule: true,
  useRouter: vi.fn(() => ({ push: vi.fn() })),
  useSearchParams: vi.fn(() => new URLSearchParams()),
  usePathname: vi.fn(() => '/'),
}));

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});
