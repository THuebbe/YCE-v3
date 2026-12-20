'use client';

import { useEffect, useRef, useState } from 'react';
import { useAuth, useClerk } from '@clerk/nextjs';
import { SUPPORT_EMAIL } from '@/lib/site';

/**
 * Uses the one-time Clerk ticket from the start page (DEMO.md "Flow").
 *
 * Why not Clerk's <SignIn> with ?__clerk_ticket: in single-session mode it
 * refuses to render while any session exists and sends the browser to
 * /routing instead, without using the ticket. A browser still signed in to
 * an earlier, expired demo then lands on that old loaner and goes straight
 * to /demo/ended, while the new demo's 4 hours tick away unused
 * (12-17-2026, before the Victory demo). So: sign out whatever session is
 * here first, then use the ticket.
 */
export function EnterDemo() {
  const clerk = useClerk();
  const { isLoaded } = useAuth();
  const started = useRef(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!isLoaded || started.current) return;
    started.current = true;
    const ticket = new URLSearchParams(window.location.search).get('ticket');
    if (!ticket) { setFailed(true); return; }

    (async () => {
      try {
        // A callback in place of a redirect keeps us on this page
        if (clerk.session) await clerk.signOut(() => {});
        if (!clerk.client) throw new Error('demo ticket: Clerk has no client');
        const attempt = await clerk.client.signIn.create({ strategy: 'ticket', ticket });
        if (attempt.status !== 'complete' || !attempt.createdSessionId) throw new Error(`demo ticket: sign-in ${attempt.status}`);
        await clerk.setActive({ session: attempt.createdSessionId });
        window.location.replace('/routing');
      } catch (error) {
        console.error('demo: sign-in with ticket failed', error);
        setFailed(true);
      }
    })();
  }, [isLoaded, clerk]);

  if (failed) {
    return (
      <>
        <h1 className="mt-6 font-display text-title font-semibold">We couldn’t open your demo</h1>
        <p className="mt-2 text-copy text-fg-muted">
          Go back to your demo link and enter the code again: your demo is still running. If it happens again, email{' '}
          <a className="text-action-text underline" href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>.
        </p>
      </>
    );
  }
  return (
    <div role="status" className="mt-6">
      <p className="font-display text-heading font-semibold">Opening your demo…</p>
      <p className="mt-1 text-fine text-fg-muted">This only takes a moment.</p>
    </div>
  );
}

/** On /demo/ended: drop a borrowed sign-in that outlived its demo, so it can't get in the way of the next link */
export function SignOutEndedDemo() {
  const clerk = useClerk();
  const { isLoaded, isSignedIn } = useAuth();
  useEffect(() => {
    if (isLoaded && isSignedIn) clerk.signOut(() => {}).catch(() => { /* nothing to undo */ });
  }, [isLoaded, isSignedIn, clerk]);
  return null;
}
