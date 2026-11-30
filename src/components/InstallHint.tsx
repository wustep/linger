import { useEffect, useState } from 'react';
import { usePersistent } from '../lib/store';
import { Close, ShareIOS } from './Icons';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
}

const standalone = () =>
  window.matchMedia?.('(display-mode: standalone)').matches ||
  (navigator as Navigator & { standalone?: boolean }).standalone === true;

const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) && !/crios|fxios/i.test(navigator.userAgent);

/**
 * A small, one-time nudge to put linger on the home screen. Shows only on
 * phones, only after a first game, and never again once dismissed.
 */
export function InstallHint() {
  const [dismissed, setDismissed] = usePersistent('install-hint', false);
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null);

  useEffect(() => {
    const on = (e: Event) => {
      e.preventDefault();
      setDeferred(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', on);
    return () => window.removeEventListener('beforeinstallprompt', on);
  }, []);

  const touch = window.matchMedia?.('(pointer: coarse)').matches;
  if (dismissed || standalone() || !touch || (!deferred && !isIOS())) return null;

  return (
    <div className="install-hint" role="note">
      {deferred ? (
        <p>
          <button
            className="link-btn"
            onClick={async () => {
              await deferred.prompt();
              setDismissed(true);
            }}
          >
            Add linger to your home screen
          </button>{' '}
          for full-screen play.
        </p>
      ) : (
        <p>
          For full-screen play, tap <ShareIOS aria-label="Share" /> then <b>Add to Home Screen</b>.
        </p>
      )}
      <button className="icon-btn press" onClick={() => setDismissed(true)} aria-label="Dismiss">
        <Close width={18} height={18} />
      </button>
    </div>
  );
}
