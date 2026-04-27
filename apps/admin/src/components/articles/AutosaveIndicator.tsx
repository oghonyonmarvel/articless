"use client";

import { motion, AnimatePresence } from "framer-motion";

type Status = "idle" | "saving" | "saved" | "error";

export function AutosaveIndicator({ status }: { status: Status }) {
  const label =
    status === "saving" ? "Saving…" :
    status === "saved" ? "Saved" :
    status === "error" ? "Save failed" :
    null;

  return (
    <AnimatePresence mode="wait">
      {label && (
        <motion.p
          key={status}
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 4 }}
          transition={{ duration: 0.2 }}
          className={`text-xs text-center ${
            status === "error" ? "text-danger" :
            status === "saving" ? "text-ink-muted" :
            "text-green-600"
          }`}
        >
          {label}
        </motion.p>
      )}
    </AnimatePresence>
  );
}
