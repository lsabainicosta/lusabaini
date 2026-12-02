"use client";

import { Compass } from "lucide-react";
import { useInstagramBrowser } from "@/lib/inAppBrowser";

// iOS won't open other apps from Instagram's in-app browser, so offer to reopen the page in Safari.
export default function LinktreeOpenInSafari() {
  const instagramBrowser = useInstagramBrowser();
  if (instagramBrowser !== "ios") return null;

  const safariUrl = `x-safari-https://${window.location.host}${window.location.pathname}`;

  return (
    <div className="mb-6 flex w-full flex-col items-center gap-1.5 rounded-3xl border border-white/20 bg-white/80 px-5 py-4 text-center shadow-sm backdrop-blur-md">
      <a
        href={safariUrl}
        className="flex items-center gap-2 text-sm font-medium text-foreground/80 transition-colors hover:text-foreground"
      >
        <Compass className="h-4 w-4" />
        Open in Safari to use the apps
      </a>
      <p className="text-xs text-foreground/60">
        Not working? Tap ··· at the top and choose Open in external browser.
      </p>
    </div>
  );
}
