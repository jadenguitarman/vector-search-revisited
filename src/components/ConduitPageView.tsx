"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { conduit } from "../lib/conduit.client";

const campaign = "vector-search-revisited";
let lastPageKey: string | null = null;
let inFlightPageKey: string | null = null;

export function ConduitPageView() {
  const pathname = usePathname();

  useEffect(() => {
    if (!conduit) return;

    const pageKey = pathname;
    if (pageKey === lastPageKey || pageKey === inFlightPageKey) return;

    inFlightPageKey = pageKey;
    void conduit
      .pageView({ path: pathname, utm: { campaign } })
      .then(() => {
        lastPageKey = pageKey;
      })
      .catch(() => undefined)
      .finally(() => {
        if (inFlightPageKey === pageKey) inFlightPageKey = null;
      });
  }, [pathname]);

  return null;
}
