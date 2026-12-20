import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Logo } from '@/shared/components/brand/Logo';
import { isDemoMode } from '@/features/demo/config';
import { EnterDemo } from '@/features/demo/components/enter-demo';

export const metadata: Metadata = { title: 'Opening your demo - YardCard Elite', robots: { index: false, follow: false } };

/** Between the start page and the dashboard: signs the prospect in with their one-time ticket (DEMO.md "Flow") */
export default function EnterDemoPage() {
  if (!isDemoMode()) notFound();
  return (
    <main className="flex min-h-screen items-center justify-center bg-canvas px-4 py-10 text-fg">
      <div className="w-full max-w-md rounded-card border border-line bg-surface p-6 shadow-raised">
        <Logo className="h-9 w-auto" />
        <EnterDemo />
      </div>
    </main>
  );
}
