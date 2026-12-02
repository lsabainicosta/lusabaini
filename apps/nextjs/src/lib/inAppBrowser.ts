"use client";

import { useSyncExternalStore } from "react";

export type InstagramBrowser = "ios" | "android" | null;

function detect(): InstagramBrowser {
  const ua = navigator.userAgent;
  if (!/Instagram/i.test(ua)) return null;
  if (/Android/i.test(ua)) return "android";
  if (/iPhone|iPad|iPod/i.test(ua)) return "ios";
  return null;
}

// Instagram's in-app browser. Always null on the server, so links render as plain https first.
export function useInstagramBrowser(): InstagramBrowser {
  return useSyncExternalStore(
    () => () => {},
    detect,
    () => null,
  );
}

// Links that have an app worth opening instead of Instagram's in-app browser.
// ponytail: TikTok and YouTube only, add hosts here when more links need it.
const apps: Record<string, { name: string; androidPackage: string }> = {
  "tiktok.com": { name: "TikTok", androidPackage: "com.zhiliaoapp.musically" },
  "youtube.com": { name: "YouTube", androidPackage: "com.google.android.youtube" },
  "youtu.be": { name: "YouTube", androidPackage: "com.google.android.youtube" },
};

function parseAppUrl(url: string) {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return null;
  }
  if (parsed.protocol !== "https:") return null;
  const app = apps[parsed.hostname.replace(/^(www|m|vm)\./, "")];
  return app ? { parsed, app } : null;
}

// App name for a link, if it points to one of the apps above.
export function appNameFor(url: string): string | null {
  return parseAppUrl(url)?.app.name ?? null;
}

// Turns an https link into an Android intent link that opens the app, with the web URL as fallback.
export function toAndroidAppLink(url: string): string | null {
  const match = parseAppUrl(url);
  if (!match) return null;

  const { parsed, app } = match;
  const path = `${parsed.host}${parsed.pathname}${parsed.search}`;
  return `intent://${path}#Intent;scheme=https;package=${app.androidPackage};S.browser_fallback_url=${encodeURIComponent(url)};end`;
}

// Link props for an external URL, swapped to an app link when inside Instagram on Android.
export function externalLinkProps(url: string, browser: InstagramBrowser) {
  const appLink = browser === "android" ? toAndroidAppLink(url) : null;
  if (appLink) return { href: appLink };
  return { href: url, target: "_blank", rel: "noopener noreferrer" };
}
