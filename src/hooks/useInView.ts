/**
 * useInView — IntersectionObserver hook pour lazy-mount de sections lourdes.
 * Léger, sans dépendance, libère mémoire si élément hors écran.
 */
import { useEffect, useRef, useState } from "react";

export function useInView<T extends Element>(options: IntersectionObserverInit = { rootMargin: "200px" }) {
  const ref = useRef<T | null>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || inView) return;
    const obs = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setInView(true);
        obs.disconnect();
      }
    }, options);
    obs.observe(el);
    return () => obs.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { ref, inView };
}
