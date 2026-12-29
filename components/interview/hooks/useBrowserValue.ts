"use client";

import { useEffect, useState } from "react";

// Read a tick after mount: on client navigation the URL is not yet updated during render.
export function useBrowserValue<T>(read: () => T): T | null {
  const [value, setValue] = useState<T | null>(null);
  useEffect(() => {
    const id = setTimeout(() => setValue(read), 0);
    return () => clearTimeout(id);
  }, [read]);
  return value;
}
