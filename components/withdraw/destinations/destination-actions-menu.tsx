"use client";

import {
  MoreVertical,
  Pencil,
  Star,
  Trash2,
  XCircle,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";

type DestinationActionsMenuProps = {
  isDefault: boolean;
  onEdit?: () => void;
  onSetDefault?: () => void;
  onDeactivate?: () => void;
  onDelete?: () => void;
};

export default function DestinationActionsMenu({
  isDefault,
  onEdit,
  onSetDefault,
  onDeactivate,
  onDelete,
}: DestinationActionsMenuProps) {
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent): void {
      if (
        wrapperRef.current &&
        !wrapperRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    }

    document.addEventListener("mousedown", handleOutsideClick);

    return () => {
      document.removeEventListener(
        "mousedown",
        handleOutsideClick,
      );
    };
  }, []);

  return (
    <div ref={wrapperRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        aria-label="Open destination actions"
        aria-expanded={open}
        className="inline-flex size-10 items-center justify-center rounded-xl text-slate-500 transition hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
      >
        <MoreVertical className="size-5" aria-hidden="true" />
      </button>

      {open ? (
        <div className="absolute right-0 z-20 mt-2 w-52 overflow-hidden rounded-2xl border border-slate-200 bg-white p-1.5 shadow-xl">
          {onEdit ? (
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                onEdit();
              }}
              className="flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              <Pencil className="size-4" aria-hidden="true" />
              Edit
            </button>
          ) : null}

          {!isDefault && onSetDefault ? (
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                onSetDefault();
              }}
              className="flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              <Star className="size-4" aria-hidden="true" />
              Set as default
            </button>
          ) : null}

          {onDeactivate ? (
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                onDeactivate();
              }}
              className="flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-sm font-medium text-amber-700 hover:bg-amber-50"
            >
              <XCircle className="size-4" aria-hidden="true" />
              Deactivate
            </button>
          ) : null}

          {onDelete ? (
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                onDelete();
              }}
              className="flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-sm font-medium text-red-700 hover:bg-red-50"
            >
              <Trash2 className="size-4" aria-hidden="true" />
              Remove
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
