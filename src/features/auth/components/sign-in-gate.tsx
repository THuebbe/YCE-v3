'use client';

import { useEffect, useRef, useState } from 'react';
import { SignIn, useAuth, useClerk } from '@clerk/nextjs';

/** When the last repair started, so a second one inside a minute signs out instead */
const REPAIR_KEY = 'yce:session-repair';
const REPAIR_WINDOW_MS = 60_000;

function readRepairTime(): number {
  try { return Number(sessionStorage.getItem(REPAIR_KEY) ?? 0); } catch { return 0; }
}
function writeRepairTime(value: number | null) {
  try {
    if (value === null) sessionStorage.removeItem(REPAIR_KEY);
    else sessionStorage.setItem(REPAIR_KEY, String(value));
  } catch { /* storage blocked: the repair still runs, just without the one-minute memory */ }
}

/**
 * The sign-in page, with a repair for a browser that is signed in on its own
 * side while the server sees no session (12-22-2026, iPhone Safari).
 *
 * Why: Clerk's <SignIn> sends an already-signed-in browser away without
 * asking the server. If the session cookie never reached the server, the
 * home page and /routing see a signed-out visitor and send it back here, and
 * the visitor loops between sign-in and the marketing page.
 *
 * The server still decides who gets in: this only asks Clerk for a fresh,
 * signed session token (which also rewrites the cookie) and goes to
 * /routing, where the server checks it as it checks every sign-in. If Clerk
 * refuses, or the same repair already ran in the last minute, the stale
 * session is signed out and the form shows. Worst case: the sign-in form.
 */
export function SignInGate() {
  const clerk = useClerk();
  const { isLoaded, isSignedIn } = useAuth();
  const repairStarted = useRef(false);
  const formShown = useRef(false);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    if (!isLoaded) return;
    if (!isSignedIn) {
      formShown.current = true;
      setShowForm(true);
      return;
    }
    // Signed in through the form just now: Clerk's own redirect takes it from here
    if (formShown.current || repairStarted.current) return;
    repairStarted.current = true;

    (async () => {
      const repeat = Date.now() - readRepairTime() < REPAIR_WINDOW_MS;
      if (!repeat) {
        writeRepairTime(Date.now());
        try {
          const token = await clerk.session?.getToken({ skipCache: true });
          if (token) {
            window.location.replace('/routing');
            return;
          }
        } catch (error) {
          console.error('sign-in: session refresh failed', error);
        }
      }
      // Clerk refused, or the server still didn't see the session: start clean
      writeRepairTime(null);
      await clerk.signOut(() => {}).catch(() => { /* nothing to undo */ });
      formShown.current = true;
      setShowForm(true);
    })();
  }, [isLoaded, isSignedIn, clerk]);

  if (!showForm) {
    return (
      <div role="status" className="py-10 text-center">
        <p className="font-display text-heading font-semibold">Signing you in…</p>
      </div>
    );
  }
  // /routing sends them to their agency, or to onboarding
  return <SignIn fallbackRedirectUrl="/routing" signUpUrl="/auth/sign-up" />;
}
