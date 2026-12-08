// Dipakai components/ui/sidebar.tsx (shadcn): true bila lebar layar di bawah 768 px, sidebar admin jadi laci.
import * as React from "react";

const QUERY = "(max-width: 767px)";

/**
 * Berlangganan perubahan media query tanpa setState di dalam effect.
 * @returns true di layar ponsel; false saat render server
 */
export function useIsMobile() {
  return React.useSyncExternalStore(
    (onChange) => {
      const mql = window.matchMedia(QUERY);
      mql.addEventListener("change", onChange);
      return () => mql.removeEventListener("change", onChange);
    },
    () => window.matchMedia(QUERY).matches,
    () => false,
  );
}
