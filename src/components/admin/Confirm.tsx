import { useState, type ReactNode } from "react";

export function Confirm({
  children, message, onConfirm, danger = true,
}: { children: ReactNode; message: string; onConfirm: () => void | Promise<void>; danger?: boolean }) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  return (
    <>
      <span onClick={() => setOpen(true)}>{children}</span>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={() => !busy && setOpen(false)}>
          <div className="bg-card rounded-2xl shadow-xl max-w-sm w-full p-5" onClick={(e) => e.stopPropagation()}>
            <p className="text-sm font-medium mb-4">{message}</p>
            <div className="flex justify-end gap-2">
              <button onClick={() => setOpen(false)} disabled={busy} className="px-3 py-1.5 text-sm rounded-md border border-border">Annuler</button>
              <button
                onClick={async () => { setBusy(true); try { await onConfirm(); setOpen(false); } finally { setBusy(false); } }}
                disabled={busy}
                className={`px-3 py-1.5 text-sm rounded-md text-white ${danger ? "bg-destructive" : "bg-primary"}`}
              >{busy ? "..." : "Confirmer"}</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}