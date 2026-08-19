import { useEffect, useState } from "react";
import { collection, onSnapshot, query, type QueryConstraint } from "firebase/firestore";
import { getDb } from "@/integrations/firebase/client";

export function useFirestoreCollection<T>(
  path: string,
  constraints: QueryConstraint[] = [],
): { rows: (T & { id: string })[]; loading: boolean; error: string | null } {
  const [rows, setRows] = useState<(T & { id: string })[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    setLoading(true);
    setError(null);
    let unsub = () => {};
    try {
      const q = constraints.length ? query(collection(getDb(), path), ...constraints) : collection(getDb(), path);
      unsub = onSnapshot(
        q,
        (snap) => {
          const list = snap.docs.map((d) => ({ id: d.id, ...(d.data() as T) }));
          setRows(list);
          setLoading(false);
        },
        (err) => { setError(err.message); setLoading(false); },
      );
    } catch (e) {
      setError((e as Error).message);
      setLoading(false);
    }
    return () => unsub();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [path]);
  return { rows, loading, error };
}