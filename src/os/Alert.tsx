"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { create } from "zustand";
import { Btn } from "./ui";
import { t } from "@/lib/i18n";

interface Question {
  title: string;
  body: string;
  /** What the button says that goes ahead. */
  confirm: string;
  icon?: ReactNode;
  run: () => void;
}

const useAlert = create<{ question: Question | null }>(() => ({ question: null }));

/** Asks before something that can't be taken back. */
export const askFirst = (question: Question) => useAlert.setState({ question });

/** The alert in the middle of the screen. A real <dialog>, so the keyboard stays in it and Esc cancels. */
export function Alert() {
  const q = useAlert((s) => s.question);
  const dialog = useRef<HTMLDialogElement>(null);
  const close = () => useAlert.setState({ question: null });

  useEffect(() => {
    if (q) dialog.current?.showModal();
  }, [q]);

  if (!q) return null;
  return (
    <dialog
      ref={dialog}
      role="alertdialog"
      aria-labelledby="alert-title"
      aria-describedby="alert-body"
      onClose={close}
      // The desktop underneath has its own keys.
      onKeyDown={(e) => e.stopPropagation()}
      className="os-alert glass panel m-auto w-[280px] rounded-[26px]! p-4 text-fg outline-none"
    >
      {q.icon && <div className="mb-3 size-14">{q.icon}</div>}
      <h2 id="alert-title" className="text-[13px] leading-snug font-bold">
        {q.title}
      </h2>
      <p id="alert-body" className="mt-1.5 text-[12px] leading-snug text-fg/80">
        {q.body}
      </p>
      <div className="mt-4 grid grid-cols-2 gap-2">
        <Btn onClick={close}>{t("Cancel", "Batal")}</Btn>
        <Btn
          variant="primary"
          onClick={() => {
            close();
            q.run();
          }}
        >
          {q.confirm}
        </Btn>
      </div>
    </dialog>
  );
}
