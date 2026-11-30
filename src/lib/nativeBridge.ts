import { Capacitor } from '@capacitor/core';
import { Browser } from '@capacitor/browser';
import { Share } from '@capacitor/share';
import { SplashScreen } from '@capacitor/splash-screen';
import { StatusBar, Style } from '@capacitor/status-bar';

export const OFFICIAL_SHARE_URL = 'https://whc.unesco.org/en/arabstates/';

export function isNativeAndroid(): boolean {
  return Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'android';
}

export function buildApiUrl(apiPath: string): string | null {
  const normalizedPath = apiPath.startsWith('/') ? apiPath : `/${apiPath}`;

  // On standard web deployments served by Express, use relative /api/* routes.
  if (!Capacitor.isNativePlatform()) {
    return normalizedPath;
  }

  // On native APK, require an explicit HTTPS backend URL (never localhost).
  const rawBase = (import.meta.env.VITE_API_BASE_URL ?? '').trim();
  if (!rawBase) {
    return null;
  }

  try {
    const parsed = new URL(rawBase);
    const hostname = parsed.hostname.toLowerCase();
    if (
      parsed.protocol !== 'https:' ||
      hostname === 'localhost' ||
      hostname === '127.0.0.1' ||
      hostname === '::1'
    ) {
      return null;
    }
    return `${parsed.origin}${normalizedPath}`;
  } catch {
    return null;
  }
}

export function validateSafeHttpsUrl(rawUrl: string): string | null {
  try {
    const parsed = new URL(rawUrl.trim());
    const hostname = parsed.hostname.toLowerCase();
    if (
      parsed.protocol !== 'https:' ||
      hostname === 'localhost' ||
      hostname === '127.0.0.1' ||
      hostname === '::1'
    ) {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

export async function openSafeExternalUrl(rawUrl: string): Promise<boolean> {
  const safeUrl = validateSafeHttpsUrl(rawUrl);
  if (!safeUrl) {
    return false;
  }

  if (Capacitor.isNativePlatform()) {
    await Browser.open({ url: safeUrl });
    return true;
  }

  const anchor = document.createElement('a');
  anchor.href = safeUrl;
  anchor.target = '_blank';
  anchor.rel = 'noopener noreferrer';
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  return true;
}

export async function shareArabicContent(params: {
  title: string;
  text: string;
  url?: string;
  dialogTitle?: string;
}): Promise<'shared' | 'copied' | 'failed'> {
  const safeUrl = params.url ? validateSafeHttpsUrl(params.url) ?? undefined : undefined;

  if (Capacitor.isNativePlatform()) {
    try {
      await Share.share({
        title: params.title,
        text: params.text,
        url: safeUrl,
        dialogTitle: params.dialogTitle ?? params.title,
      });
      return 'shared';
    } catch {
      // Fall through to clipboard fallback if user cancelled or plugin failed
    }
  }

  if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    try {
      await navigator.share({
        title: params.title,
        text: params.text,
        url: safeUrl,
      });
      return 'shared';
    } catch {
      // User may cancel Web Share or browser may disallow in iframe; try clipboard next
    }
  }

  const fullText = safeUrl ? `${params.text}\n${safeUrl}` : params.text;
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(fullText);
      return 'copied';
    }
  } catch {
    // Fallback below
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = fullText;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok ? 'copied' : 'failed';
  } catch {
    return 'failed';
  }
}

export async function initNativeShell(): Promise<void> {
  if (!Capacitor.isNativePlatform()) {
    return;
  }

  try {
    await StatusBar.setOverlaysWebView({ overlay: false });
    await StatusBar.setBackgroundColor({ color: '#1E3A5F' });
    await StatusBar.setStyle({ style: Style.Dark });
  } catch {
    // Ignore on platforms where StatusBar API is unavailable
  }

  try {
    await SplashScreen.hide();
  } catch {
    // Ignore if splash already hidden
  }
}
