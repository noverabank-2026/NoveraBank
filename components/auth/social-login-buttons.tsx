"use client";

import {
  AlertCircle,
  LoaderCircle,
} from "lucide-react";
import {
  useState,
  type MouseEvent,
  type ReactNode,
} from "react";

import { cn } from "@/lib/utils";

export type SocialAuthProviderId =
  | "google"
  | "apple"
  | "microsoft"
  | "facebook";

export type SocialAuthProvider = {
  id: SocialAuthProviderId;
  name: string;
  enabled?: boolean;
  href?: string;
  icon?: ReactNode;
};

type SocialLoginButtonsProps = {
  providers?: readonly SocialAuthProvider[];
  title?: string;
  showDivider?: boolean;
  disabled?: boolean;
  loadingProvider?: SocialAuthProviderId | null;
  onProviderClick?: (
    provider: SocialAuthProvider,
  ) => void | Promise<void>;
  className?: string;
  buttonsClassName?: string;
  buttonClassName?: string;
  error?: string | null;
};

const DEFAULT_PROVIDERS: readonly SocialAuthProvider[] = [
  {
    id: "google",
    name: "Google",
    enabled: false,
    href: "/api/auth/oauth/google",
  },
  {
    id: "apple",
    name: "Apple",
    enabled: false,
    href: "/api/auth/oauth/apple",
  },
  {
    id: "microsoft",
    name: "Microsoft",
    enabled: false,
    href: "/api/auth/oauth/microsoft",
  },
];

function GoogleIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="size-6 shrink-0"
    >
      <path
        fill="#4285F4"
        d="M21.6 12.23c0-.71-.06-1.24-.2-1.79H12v3.4h5.52a4.72 4.72 0 0 1-2.05 3.1l-.02.12 2.98 2.31.21.02c1.93-1.78 3.05-4.41 3.05-7.16Z"
      />

      <path
        fill="#34A853"
        d="M12 22c2.76 0 5.08-.91 6.77-2.48l-3.22-2.49c-.86.58-2.01.98-3.55.98a6.17 6.17 0 0 1-5.83-4.26l-.12.01-3.1 2.39-.04.11A10.22 10.22 0 0 0 12 22Z"
      />

      <path
        fill="#FBBC05"
        d="M6.17 13.75A6.26 6.26 0 0 1 5.84 12c0-.61.11-1.2.32-1.75v-.12L3.01 7.7l-.1.05A10.16 10.16 0 0 0 1.84 12c0 1.52.37 2.96 1.07 4.25l3.26-2.5Z"
      />

      <path
        fill="#EA4335"
        d="M12 5.99c1.93 0 3.23.83 3.97 1.51l2.87-2.8C17.08 3.06 14.76 2 12 2a10.22 10.22 0 0 0-9.09 5.75l3.25 2.5A6.19 6.19 0 0 1 12 5.99Z"
      />
    </svg>
  );
}

function AppleIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="size-6 shrink-0 fill-current"
    >
      <path d="M17.05 12.54c-.02-2.23 1.82-3.31 1.9-3.36a4.08 4.08 0 0 0-3.2-1.74c-1.35-.14-2.66.81-3.35.81-.7 0-1.76-.79-2.9-.77a4.27 4.27 0 0 0-3.59 2.19c-1.56 2.7-.4 6.67 1.1 8.85.75 1.07 1.62 2.26 2.76 2.21 1.11-.05 1.53-.71 2.87-.71 1.33 0 1.72.71 2.88.68 1.2-.02 1.96-1.07 2.68-2.15a8.8 8.8 0 0 0 1.23-2.51 3.85 3.85 0 0 1-2.38-3.5ZM14.87 6.01a3.93 3.93 0 0 0 .9-2.83 4.03 4.03 0 0 0-2.61 1.35 3.77 3.77 0 0 0-.93 2.72 3.32 3.32 0 0 0 2.64-1.24Z" />
    </svg>
  );
}

function MicrosoftIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="size-6 shrink-0"
    >
      <path
        fill="#F25022"
        d="M2 2h9.5v9.5H2V2Z"
      />

      <path
        fill="#7FBA00"
        d="M12.5 2H22v9.5h-9.5V2Z"
      />

      <path
        fill="#00A4EF"
        d="M2 12.5h9.5V22H2v-9.5Z"
      />

      <path
        fill="#FFB900"
        d="M12.5 12.5H22V22h-9.5v-9.5Z"
      />
    </svg>
  );
}

function FacebookIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="size-6 shrink-0"
    >
      <circle
        cx="12"
        cy="12"
        r="10"
        fill="#1877F2"
      />

      <path
        fill="#FFFFFF"
        d="M13.44 20v-7.3h2.45l.37-2.85h-2.82V8.03c0-.83.23-1.39 1.42-1.39h1.51V4.1c-.26-.04-1.16-.11-2.2-.11-2.18 0-3.67 1.33-3.67 3.77v2.1H8.04v2.85h2.46V20h2.94Z"
      />
    </svg>
  );
}

function ProviderIcon({
  provider,
}: {
  provider: SocialAuthProvider;
}) {
  if (provider.icon) {
    return <>{provider.icon}</>;
  }

  switch (provider.id) {
    case "google":
      return <GoogleIcon />;

    case "apple":
      return <AppleIcon />;

    case "microsoft":
      return <MicrosoftIcon />;

    case "facebook":
      return <FacebookIcon />;

    default:
      return null;
  }
}

export function SocialLoginButtons({
  providers = DEFAULT_PROVIDERS,
  title = "Or continue with",
  showDivider = true,
  disabled = false,
  loadingProvider: controlledLoadingProvider,
  onProviderClick,
  className,
  buttonsClassName,
  buttonClassName,
  error: externalError,
}: SocialLoginButtonsProps) {
  const [
    internalLoadingProvider,
    setInternalLoadingProvider,
  ] = useState<SocialAuthProviderId | null>(null);

  const [internalError, setInternalError] =
    useState<string | null>(null);

  const loadingProvider =
    controlledLoadingProvider ??
    internalLoadingProvider;

  const error = externalError ?? internalError;

  async function handleProviderClick(
    event: MouseEvent<HTMLButtonElement>,
    provider: SocialAuthProvider,
  ): Promise<void> {
    event.preventDefault();

    if (
      disabled ||
      loadingProvider ||
      provider.enabled === false
    ) {
      if (provider.enabled === false) {
        setInternalError(
          `${provider.name} sign-in is not available yet.`,
        );
      }

      return;
    }

    setInternalError(null);

    try {
      if (onProviderClick) {
        setInternalLoadingProvider(provider.id);

        await onProviderClick(provider);

        return;
      }

      if (!provider.href) {
        setInternalError(
          `${provider.name} sign-in is not configured.`,
        );

        return;
      }

      setInternalLoadingProvider(provider.id);

      window.location.assign(provider.href);
    } catch {
      setInternalError(
        `We could not continue with ${provider.name}. Please try again.`,
      );

      setInternalLoadingProvider(null);
    }
  }

  if (providers.length === 0) {
    return null;
  }

  return (
    <section
      aria-label="Social sign-in options"
      className={cn(
        "w-full",
        className,
      )}
    >
      {showDivider ? (
        <div className="my-6 flex items-center gap-3">
          <div
            aria-hidden="true"
            className="h-px flex-1 bg-slate-200"
          />

          <p className="shrink-0 text-[12px] font-medium text-slate-500">
            {title}
          </p>

          <div
            aria-hidden="true"
            className="h-px flex-1 bg-slate-200"
          />
        </div>
      ) : title ? (
        <p className="mb-3 text-center text-[12px] font-medium text-slate-500">
          {title}
        </p>
      ) : null}

      {error ? (
        <div
          role="alert"
          aria-live="assertive"
          className="mb-3 flex items-start gap-2.5 rounded-[14px] border border-red-200 bg-red-50 px-3.5 py-3 text-red-700"
        >
          <AlertCircle
            aria-hidden="true"
            className="mt-0.5 size-[18px] shrink-0"
            strokeWidth={2}
          />

          <p className="text-[12px] font-medium leading-5">
            {error}
          </p>
        </div>
      ) : null}

      <div
        className={cn(
          [
            "grid gap-2.5",
            providers.length === 1 &&
              "grid-cols-1",
            providers.length === 2 &&
              "grid-cols-2",
            providers.length >= 3 &&
              "grid-cols-3",
          ],
          buttonsClassName,
        )}
      >
        {providers.map((provider) => {
          const isLoading =
            loadingProvider === provider.id;

          const isUnavailable =
            provider.enabled === false;

          const isDisabled =
            disabled ||
            Boolean(loadingProvider) ||
            isUnavailable;

          return (
            <button
              key={provider.id}
              type="button"
              disabled={isDisabled}
              aria-label={
                isUnavailable
                  ? `${provider.name} sign-in is currently unavailable`
                  : `Continue with ${provider.name}`
              }
              aria-busy={isLoading}
              onClick={(event) => {
                void handleProviderClick(
                  event,
                  provider,
                );
              }}
              className={cn(
                [
                  "relative flex h-14 min-w-0",
                  "items-center justify-center gap-2",
                  "rounded-[13px]",
                  "border border-slate-200",
                  "bg-white px-2",
                  "text-[11px] font-semibold",
                  "text-slate-800",
                  "shadow-[0_3px_12px_rgba(15,23,42,0.04)]",
                  "transition duration-200",
                  "hover:border-violet-200",
                  "hover:bg-violet-50",
                  "focus-visible:outline-none",
                  "focus-visible:ring-2",
                  "focus-visible:ring-violet-500/30",
                  "disabled:cursor-not-allowed",
                  "disabled:bg-slate-50",
                  "disabled:text-slate-400",
                  "disabled:opacity-70",
                  "min-[380px]:text-[12px]",
                ],
                buttonClassName,
              )}
            >
              {isLoading ? (
                <LoaderCircle
                  aria-hidden="true"
                  className="size-5 animate-spin"
                  strokeWidth={2}
                />
              ) : (
                <ProviderIcon
                  provider={provider}
                />
              )}

              <span className="truncate">
                {isLoading
                  ? "Connecting…"
                  : provider.name}
              </span>

              {isUnavailable ? (
                <span className="sr-only">
                  Currently unavailable
                </span>
              ) : null}
            </button>
          );
        })}
      </div>
    </section>
  );
}

export default SocialLoginButtons;