"use client";

import {
  Download,
  Share2,
  X,
} from "lucide-react";
import {
  useEffect,
  useState,
} from "react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;

  userChoice: Promise<{
    outcome: "accepted" | "dismissed";
    platform: string;
  }>;
}

type NavigatorWithStandalone = Navigator & {
  standalone?: boolean;
};

const DISMISS_STORAGE_KEY =
  "novera-install-banner-dismissed";

function detectInstalledMode(): boolean {
  const navigatorWithStandalone =
    window.navigator as NavigatorWithStandalone;

  return (
    window.matchMedia(
      "(display-mode: standalone)",
    ).matches ||
    window.matchMedia(
      "(display-mode: fullscreen)",
    ).matches ||
    navigatorWithStandalone.standalone === true
  );
}

function detectIosDevice(): boolean {
  const userAgent =
    window.navigator.userAgent;

  const platform =
    window.navigator.platform;

  const maxTouchPoints =
    window.navigator.maxTouchPoints ?? 0;

  return (
    /iPhone|iPad|iPod/i.test(userAgent) ||
    (
      platform === "MacIntel" &&
      maxTouchPoints > 1
    )
  );
}

export default function InstallAppBanner() {
  const [hasMounted, setHasMounted] =
    useState(false);

  const [
    installPrompt,
    setInstallPrompt,
  ] =
    useState<BeforeInstallPromptEvent | null>(
      null,
    );

  const [isIos, setIsIos] =
    useState(false);

  const [isInstalled, setIsInstalled] =
    useState(true);

  const [isDismissed, setIsDismissed] =
    useState(true);

  const [isInstalling, setIsInstalling] =
    useState(false);

  useEffect(() => {
    const installed =
      detectInstalledMode();

    const ios =
      detectIosDevice();

    const dismissed =
      window.localStorage.getItem(
        DISMISS_STORAGE_KEY,
      ) === "true";

    setIsInstalled(installed);
    setIsIos(ios);
    setIsDismissed(dismissed);
    setHasMounted(true);

    function handleBeforeInstallPrompt(
      event: Event,
    ): void {
      event.preventDefault();

      if (detectInstalledMode()) {
        setIsInstalled(true);
        setInstallPrompt(null);
        return;
      }

      setInstallPrompt(
        event as BeforeInstallPromptEvent,
      );

      setIsInstalled(false);
    }

    function handleAppInstalled(): void {
      setIsInstalled(true);
      setInstallPrompt(null);
      setIsInstalling(false);

      window.localStorage.removeItem(
        DISMISS_STORAGE_KEY,
      );
    }

    function handleDisplayModeChange(): void {
      const installedNow =
        detectInstalledMode();

      setIsInstalled(installedNow);

      if (installedNow) {
        setInstallPrompt(null);
      }
    }

    const displayModeQuery =
      window.matchMedia(
        "(display-mode: standalone)",
      );

    window.addEventListener(
      "beforeinstallprompt",
      handleBeforeInstallPrompt,
    );

    window.addEventListener(
      "appinstalled",
      handleAppInstalled,
    );

    displayModeQuery.addEventListener(
      "change",
      handleDisplayModeChange,
    );

    return () => {
      window.removeEventListener(
        "beforeinstallprompt",
        handleBeforeInstallPrompt,
      );

      window.removeEventListener(
        "appinstalled",
        handleAppInstalled,
      );

      displayModeQuery.removeEventListener(
        "change",
        handleDisplayModeChange,
      );
    };
  }, []);

  function dismissBanner(): void {
    window.localStorage.setItem(
      DISMISS_STORAGE_KEY,
      "true",
    );

    setIsDismissed(true);
  }

  async function installApplication(): Promise<void> {
    if (
      !installPrompt ||
      isInstalling
    ) {
      return;
    }

    setIsInstalling(true);

    try {
      await installPrompt.prompt();

      const choice =
        await installPrompt.userChoice;

      if (
        choice.outcome === "accepted"
      ) {
        setIsInstalled(true);

        window.localStorage.removeItem(
          DISMISS_STORAGE_KEY,
        );
      }

      setInstallPrompt(null);
    } catch (error) {
      console.error(
        "[NOVERA_PWA_INSTALL_ERROR]",
        error,
      );
    } finally {
      setIsInstalling(false);
    }
  }

  /*
   * Le serveur et le premier rendu client retournent
   * tous les deux exactement null.
   */
  if (!hasMounted) {
    return null;
  }

  /*
   * Ne jamais afficher la bannière dans l’application
   * déjà installée.
   */
  if (
    isInstalled ||
    isDismissed
  ) {
    return null;
  }

  /*
   * Sur Android et ordinateur, afficher uniquement
   * lorsque le navigateur fournit le prompt.
   *
   * Sur iPhone, afficher les instructions manuelles.
   */
  if (
    !isIos &&
    !installPrompt
  ) {
    return null;
  }

  return (
    <aside
      role="dialog"
      aria-label="Install Novera Bank"
      className={[
        "fixed left-1/2 z-[100]",
        "-translate-x-1/2",
        "bottom-[calc(84px+env(safe-area-inset-bottom))]",
        "w-[calc(100%-24px)]",
        "max-w-md",
        "rounded-[24px]",
        "border border-slate-200",
        "bg-white p-4",
        "shadow-[0_20px_60px_rgba(15,23,42,0.22)]",
        "sm:bottom-6",
      ].join(" ")}
    >
      <button
        type="button"
        aria-label="Close installation invitation"
        onClick={dismissBanner}
        className={[
          "absolute right-3 top-3",
          "flex size-8",
          "items-center justify-center",
          "rounded-full",
          "bg-slate-100",
          "text-slate-500",
          "transition",
          "hover:bg-slate-200",
          "hover:text-slate-900",
          "focus-visible:outline-none",
          "focus-visible:ring-2",
          "focus-visible:ring-violet-500/35",
        ].join(" ")}
      >
        <X
          aria-hidden="true"
          className="size-4"
        />
      </button>

      <div className="pr-10">
        <h2 className="text-base font-bold text-slate-950">
          Install Novera Bank
        </h2>

        <p className="mt-1 text-sm leading-5 text-slate-500">
          Get faster and secure access directly
          from your home screen.
        </p>
      </div>

      {isIos ? (
        <div className="mt-4 flex items-start gap-3 rounded-2xl bg-slate-50 p-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-violet-100 text-violet-700">
            <Share2
              aria-hidden="true"
              className="size-5"
            />
          </span>

          <p className="text-xs leading-5 text-slate-600">
            Tap the browser Share button, then
            select{" "}
            <strong className="font-semibold text-slate-900">
              Add to Home Screen
            </strong>
            .
          </p>
        </div>
      ) : (
        <button
          type="button"
          disabled={
            !installPrompt ||
            isInstalling
          }
          onClick={() =>
            void installApplication()
          }
          className={[
            "mt-4 inline-flex",
            "min-h-11 items-center",
            "justify-center gap-2",
            "rounded-2xl",
            "bg-violet-600 px-5",
            "text-sm font-semibold",
            "text-white",
            "shadow-sm transition",
            "hover:bg-violet-700",
            "focus-visible:outline-none",
            "focus-visible:ring-2",
            "focus-visible:ring-violet-500",
            "focus-visible:ring-offset-2",
            "disabled:cursor-not-allowed",
            "disabled:opacity-60",
          ].join(" ")}
        >
          <Download
            aria-hidden="true"
            className="size-4"
          />

          {isInstalling
            ? "Installing…"
            : "Install App"}
        </button>
      )}
    </aside>
  );
}