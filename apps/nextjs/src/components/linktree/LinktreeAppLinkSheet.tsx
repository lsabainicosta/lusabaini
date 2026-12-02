"use client";

import { useEffect, useState } from "react";
import { Compass } from "lucide-react";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from "@lusabaini/ui/components/drawer";
import { appNameFor, useInstagramBrowser } from "@/lib/inAppBrowser";

// iOS won't open other apps from Instagram's in-app browser. When a visitor taps a link to
// one of those apps, show a sheet that offers to open it in Safari instead.
export default function LinktreeAppLinkSheet() {
  const instagramBrowser = useInstagramBrowser();
  const [target, setTarget] = useState<{ url: string; app: string } | null>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (instagramBrowser !== "ios") return;

    const onClick = (event: MouseEvent) => {
      const link = (event.target as Element | null)?.closest("a");
      const app = link && appNameFor(link.href);
      if (!link || !app || "direct" in link.dataset) return;

      event.preventDefault();
      setTarget({ url: link.href, app });
      setOpen(true);
    };

    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [instagramBrowser]);

  if (!target) return null;

  const safariUrl = target.url.replace(/^https:\/\//, "x-safari-https://");

  return (
    <Drawer open={open} onOpenChange={setOpen}>
      <DrawerContent className="mx-auto max-w-lg rounded-t-3xl">
        <DrawerHeader className="pb-2">
          <DrawerTitle className="text-center text-lg">Open in {target.app}</DrawerTitle>
          <DrawerDescription className="text-center">
            Instagram can&apos;t open the {target.app} app from here. Open the link in Safari to
            continue in the app.
          </DrawerDescription>
        </DrawerHeader>

        <div className="flex flex-col gap-3 px-6 pb-8 pt-2">
          <a
            href={safariUrl}
            onClick={() => setOpen(false)}
            className="flex items-center justify-center gap-2 rounded-full bg-foreground px-6 py-3.5 text-base font-medium text-background transition-opacity hover:opacity-90"
          >
            <Compass className="h-5 w-5" />
            Open in Safari
          </a>
          <a
            href={target.url}
            data-direct
            className="flex items-center justify-center rounded-full bg-muted px-6 py-3.5 text-base font-medium text-foreground/80 transition-colors hover:text-foreground"
          >
            Continue in Instagram
          </a>
          <p className="pt-1 text-center text-xs text-foreground/60">
            Safari didn&apos;t open? Tap ··· at the top and choose Open in external browser.
          </p>
        </div>
      </DrawerContent>
    </Drawer>
  );
}
