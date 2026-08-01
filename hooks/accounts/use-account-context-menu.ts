"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

type UseAccountContextMenuResult = {
  isOpen: boolean;
  open: () => void;
  close: () => void;
  toggle: () => void;
  menuRef: React.RefObject<HTMLDivElement | null>;
};

export function useAccountContextMenu():
UseAccountContextMenuResult {
  const [isOpen, setIsOpen] =
    useState(false);

  const menuRef =
    useRef<HTMLDivElement | null>(null);

  const open = useCallback(() => {
    setIsOpen(true);
  }, []);

  const close = useCallback(() => {
    setIsOpen(false);
  }, []);

  const toggle = useCallback(() => {
    setIsOpen((currentValue) => !currentValue);
  }, []);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const handlePointerDown = (
      event: PointerEvent,
    ) => {
      const target = event.target;

      if (
        !(target instanceof Node) ||
        menuRef.current?.contains(target)
      ) {
        return;
      }

      close();
    };

    const handleKeyDown = (
      event: KeyboardEvent,
    ) => {
      if (event.key === "Escape") {
        close();
      }
    };

    document.addEventListener(
      "pointerdown",
      handlePointerDown,
    );
    document.addEventListener(
      "keydown",
      handleKeyDown,
    );

    return () => {
      document.removeEventListener(
        "pointerdown",
        handlePointerDown,
      );
      document.removeEventListener(
        "keydown",
        handleKeyDown,
      );
    };
  }, [
    close,
    isOpen,
  ]);

  return {
    isOpen,
    open,
    close,
    toggle,
    menuRef,
  };
}

export default useAccountContextMenu;
