import { useEffect } from "react";

const SITE = "MCC NUSC";

/** Sets the browser tab title for the current page. Pass nothing for the home page. */
export function usePageTitle(title?: string) {
  useEffect(() => {
    document.title = title ? `${title} · ${SITE}` : `${SITE} · Student Community`;
  }, [title]);
}
