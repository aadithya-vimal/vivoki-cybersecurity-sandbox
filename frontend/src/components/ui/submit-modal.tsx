"use client";
import { motion, AnimatePresence } from "motion/react";
import { AlertTriangle, CheckCircle2, X } from "lucide-react";

type Props = {
  open: boolean;
  unansweredTasks: { id: string; title: string }[];
  onReturn: () => void;
  onSubmit: () => void;
  onClose: () => void;
  busy?: boolean;
};

export function SubmitModal({ open, unansweredTasks, onReturn, onSubmit, onClose, busy }: Props) {
  const incomplete = unansweredTasks.length > 0;
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="modal-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
          <motion.div className="modal-box" initial={{ scale: 0.95, y: 12 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95, y: 12 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
              <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                {incomplete ? <AlertTriangle size={20} color="var(--amber)" /> : <CheckCircle2 size={20} color="var(--emerald)" />}
                <h2>{incomplete ? "Assessment incomplete" : "Submit assessment?"}</h2>
              </div>
              <button onClick={onClose} style={{ background: "transparent", border: 0, color: "var(--muted)", cursor: "pointer" }}><X size={16} /></button>
            </div>
            {incomplete ? (
              <>
                <p>The following tasks have not been answered. You may return to complete them or submit with your current answers.</p>
                <ul className="modal-task-list">
                  {unansweredTasks.map((t) => <li key={t.id}>{t.title}</li>)}
                </ul>
                <p style={{ fontSize: 11, color: "var(--muted)" }}>Unanswered tasks will receive zero points.</p>
              </>
            ) : (
              <p>All tasks have been answered. Once submitted, you cannot change your answers. Your assessment will be scored and a report will be generated.</p>
            )}
            <div className="modal-actions">
              <button className="button button-secondary" onClick={onReturn} disabled={busy}>Return to assessment</button>
              <button className="button button-primary" onClick={onSubmit} disabled={busy} style={{ background: incomplete ? "var(--coral)" : undefined }}>
                {busy ? "Submitting…" : incomplete ? "Submit incomplete" : "Submit assessment"}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
