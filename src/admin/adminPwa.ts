import { useEffect, useState } from 'react';
import { ADMIN_BASE_PATH } from './adminRoute';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

let pwaInitialized = false;
let deferredInstallPrompt: BeforeInstallPromptEvent | null = null;
const installListeners = new Set<(canInstall: boolean) => void>();

function isStandaloneMode(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia?.('(display-mode: standalone)')?.matches ||
    (window.navigator as { standalone?: boolean }).standalone === true
  );
}

function notifyInstallListeners() {
  const canInstall = Boolean(deferredInstallPrompt) && !isStandaloneMode();
  for (const listener of installListeners) {
    listener(canInstall);
  }
}

function upsertHeadElement<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  selector: string,
  attrs: Record<string, string>
) {
  let el = document.head.querySelector<HTMLElementTagNameMap[K]>(selector);
  if (!el) {
    el = document.createElement(tag);
    el.setAttribute('data-gvk-admin-pwa', '1');
    document.head.appendChild(el);
  }
  for (const [k, v] of Object.entries(attrs)) {
    el.setAttribute(k, v);
  }
}

export function initAdminPwa(): void {
  if (typeof window === 'undefined' || pwaInitialized) return;
  pwaInitialized = true;

  document.title = 'GVK Resorts Admin';

  upsertHeadElement('meta', 'meta[name="theme-color"]', {
    name: 'theme-color',
    content: '#253775',
  });
  upsertHeadElement('meta', 'meta[name="application-name"]', {
    name: 'application-name',
    content: 'GVK Resorts Admin',
  });
  upsertHeadElement('meta', 'meta[name="mobile-web-app-capable"]', {
    name: 'mobile-web-app-capable',
    content: 'yes',
  });
  upsertHeadElement('meta', 'meta[name="apple-mobile-web-app-capable"]', {
    name: 'apple-mobile-web-app-capable',
    content: 'yes',
  });
  upsertHeadElement('meta', 'meta[name="apple-mobile-web-app-status-bar-style"]', {
    name: 'apple-mobile-web-app-status-bar-style',
    content: 'default',
  });
  upsertHeadElement('meta', 'meta[name="apple-mobile-web-app-title"]', {
    name: 'apple-mobile-web-app-title',
    content: 'GVK Resorts Admin',
  });
  upsertHeadElement('link', 'link[rel="manifest"]', {
    rel: 'manifest',
    href: `${ADMIN_BASE_PATH}-manifest.webmanifest`,
  });
  upsertHeadElement('link', 'link[rel="apple-touch-icon"]', {
    rel: 'apple-touch-icon',
    sizes: '180x180',
    href: '/admin-pwa/apple-touch-icon.png',
  });
  upsertHeadElement('link', 'link[rel="icon"][data-gvk-admin-pwa="1"]', {
    rel: 'icon',
    type: 'image/png',
    sizes: '192x192',
    href: '/admin-pwa/icon-192.png',
  });

  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    deferredInstallPrompt = event as BeforeInstallPromptEvent;
    notifyInstallListeners();
  });

  window.addEventListener('appinstalled', () => {
    deferredInstallPrompt = null;
    notifyInstallListeners();
  });

  if ('serviceWorker' in navigator) {
    const hadController = Boolean(navigator.serviceWorker.controller);
    let reloading = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (hadController && !reloading) {
        reloading = true;
        window.location.reload();
      }
    });

    void navigator.serviceWorker
      .register(`${ADMIN_BASE_PATH}-sw.js`, { scope: ADMIN_BASE_PATH, updateViaCache: 'none' })
      .then((reg) => {
        void reg.update().catch(() => {});
        document.addEventListener('visibilitychange', () => {
          if (document.visibilityState === 'visible') {
            void reg.update().catch(() => {});
          }
        });
      })
      .catch(() => {});
  }
}

export function useAdminPwaInstall() {
  const [canInstall, setCanInstall] = useState(
    () => Boolean(deferredInstallPrompt) && !isStandaloneMode()
  );

  useEffect(() => {
    installListeners.add(setCanInstall);
    setCanInstall(Boolean(deferredInstallPrompt) && !isStandaloneMode());
    return () => {
      installListeners.delete(setCanInstall);
    };
  }, []);

  const promptInstall = async () => {
    if (!deferredInstallPrompt) return false;
    const promptEvent = deferredInstallPrompt;
    deferredInstallPrompt = null;
    notifyInstallListeners();
    try {
      await promptEvent.prompt();
      const choice = await promptEvent.userChoice;
      return choice?.outcome === 'accepted';
    } catch {
      return false;
    }
  };

  return { canInstall, promptInstall };
}
