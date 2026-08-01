"use client";

import {
  ChevronDown,
  CircleHelp,
  FileCheck2,
  LoaderCircle,
  LockKeyhole,
  LogOut,
  Settings,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  useEffect,
  useId,
  useRef,
  useState,
} from "react";

import { cn } from "@/lib/utils";

/* =========================================================
 * TYPES
 * ======================================================= */

export type ProfileMenuUser = {
  firstName: string;
  lastName: string;
  email?: string | null;
  avatarUrl?: string | null;

  /**
   * Statut KYC facultatif affiché dans le menu.
   */
  kycStatus?:
    | "NOT_STARTED"
    | "IN_PROGRESS"
    | "PENDING"
    | "VERIFIED"
    | "REJECTED"
    | null;

  /**
   * Statut général du compte.
   */
  accountStatus?:
    | "PENDING_KYC"
    | "ACTIVE"
    | "SUSPENDED"
    | "RESTRICTED"
    | null;
};

export type ProfileMenuProps = {
  user: ProfileMenuUser;

  /**
   * Routes internes du menu.
   */
  profileHref?: string;
  settingsHref?: string;
  securityHref?: string;
  kycHref?: string;
  supportHref?: string;

  /**
   * Endpoint API de déconnexion.
   */
  logoutEndpoint?: string;

  /**
   * Route utilisée après la déconnexion.
   */
  loginHref?: string;

  /**
   * Callback personnalisé facultatif.
   *
   * Lorsqu’il est fourni, le composant l’exécute à la place
   * de l’appel automatique vers logoutEndpoint.
   */
  onLogout?: () => void | Promise<void>;

  /**
   * Affiche le prénom et le nom dans le bouton sur desktop.
   */
  showUserName?: boolean;

  /**
   * Affiche l’adresse email dans le menu déroulant.
   */
  showEmail?: boolean;

  /**
   * Affiche le statut KYC.
   */
  showKycStatus?: boolean;

  /**
   * Permet de désactiver certains liens.
   */
  showProfileLink?: boolean;
  showSettingsLink?: boolean;
  showSecurityLink?: boolean;
  showKycLink?: boolean;
  showSupportLink?: boolean;

  className?: string;
  buttonClassName?: string;
  menuClassName?: string;
};

/* =========================================================
 * HELPERS
 * ======================================================= */

function getInitials(
  firstName: string,
  lastName: string,
): string {
  const firstInitial =
    firstName.trim().charAt(0);

  const lastInitial =
    lastName.trim().charAt(0);

  const initials =
    `${firstInitial}${lastInitial}`.toUpperCase();

  return initials || "NB";
}

function getFullName(
  firstName: string,
  lastName: string,
): string {
  const fullName =
    `${firstName.trim()} ${lastName.trim()}`.trim();

  return fullName || "Novera Customer";
}

function isSafeInternalPath(
  value: string | null | undefined,
): value is string {
  if (!value) {
    return false;
  }

  return (
    value.startsWith("/") &&
    !value.startsWith("//") &&
    !value.includes("\\") &&
    !value.includes("\r") &&
    !value.includes("\n")
  );
}

function getKycStatusInformation(
  status: ProfileMenuUser["kycStatus"],
): {
  label: string;
  className: string;
  iconClassName: string;
} {
  switch (status) {
    case "VERIFIED":
      return {
        label: "Identity verified",
        className:
          "bg-emerald-100 text-emerald-700",
        iconClassName: "text-emerald-700",
      };

    case "PENDING":
      return {
        label: "Verification pending",
        className:
          "bg-amber-100 text-amber-700",
        iconClassName: "text-amber-700",
      };

    case "IN_PROGRESS":
      return {
        label: "Verification in progress",
        className:
          "bg-blue-100 text-blue-700",
        iconClassName: "text-blue-700",
      };

    case "REJECTED":
      return {
        label: "Verification required",
        className:
          "bg-red-100 text-red-700",
        iconClassName: "text-red-700",
      };

    case "NOT_STARTED":
    default:
      return {
        label: "Complete verification",
        className:
          "bg-violet-100 text-violet-700",
        iconClassName: "text-violet-700",
      };
  }
}

function getAccountStatusInformation(
  status: ProfileMenuUser["accountStatus"],
): {
  label: string;
  className: string;
} {
  switch (status) {
    case "ACTIVE":
      return {
        label: "Active account",
        className:
          "bg-emerald-100 text-emerald-700",
      };

    case "SUSPENDED":
      return {
        label: "Account suspended",
        className:
          "bg-red-100 text-red-700",
      };

    case "RESTRICTED":
      return {
        label: "Account restricted",
        className:
          "bg-orange-100 text-orange-700",
      };

    case "PENDING_KYC":
    default:
      return {
        label: "Verification required",
        className:
          "bg-amber-100 text-amber-700",
      };
  }
}

async function safelyReadJson(
  response: Response,
): Promise<unknown | null> {
  const contentType =
    response.headers.get("content-type") ?? "";

  if (!contentType.includes("application/json")) {
    return null;
  }

  try {
    return await response.json();
  } catch {
    return null;
  }
}

/* =========================================================
 * AVATAR
 * ======================================================= */

type ProfileAvatarProps = {
  user: ProfileMenuUser;
  size?: "small" | "default" | "large";
};

export function ProfileAvatar({
  user,
  size = "default",
}: ProfileAvatarProps) {
  const fullName = getFullName(
    user.firstName,
    user.lastName,
  );

  const initials = getInitials(
    user.firstName,
    user.lastName,
  );

  const sizeClassName =
    size === "small"
      ? "size-8 text-[10px]"
      : size === "large"
        ? "size-12 text-[14px]"
        : "size-9 text-[11px]";

  if (user.avatarUrl) {
    return (
      <span
        className={cn(
          [
            "relative shrink-0 overflow-hidden",
            "rounded-full bg-slate-100",
            "ring-2 ring-white",
            "shadow-sm",
          ],
          sizeClassName,
        )}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={user.avatarUrl}
          alt={fullName}
          className="size-full object-cover"
        />
      </span>
    );
  }

  return (
    <span
      aria-label={fullName}
      className={cn(
        [
          "flex shrink-0 items-center justify-center",
          "rounded-full",
          "bg-gradient-to-br",
          "from-violet-700",
          "via-indigo-600",
          "to-blue-500",
          "font-extrabold text-white",
          "ring-2 ring-white",
          "shadow-sm",
        ],
        sizeClassName,
      )}
    >
      {initials}
    </span>
  );
}

/* =========================================================
 * MENU LINK
 * ======================================================= */

type ProfileMenuLinkProps = {
  href: string;
  label: string;
  description: string;
  icon: typeof UserRound;
  onClick: () => void;
};

function ProfileMenuLink({
  href,
  label,
  description,
  icon: Icon,
  onClick,
}: ProfileMenuLinkProps) {
  return (
    <Link
      href={href}
      role="menuitem"
      onClick={onClick}
      className={[
        "group flex items-center gap-3",
        "rounded-[14px] px-3 py-2.5",
        "transition duration-200",
        "hover:bg-slate-50",
        "focus-visible:outline-none",
        "focus-visible:ring-2",
        "focus-visible:ring-violet-500/30",
      ].join(" ")}
    >
      <span
        className={[
          "flex size-9 shrink-0",
          "items-center justify-center",
          "rounded-[11px]",
          "bg-slate-100 text-slate-600",
          "transition duration-200",
          "group-hover:bg-violet-100",
          "group-hover:text-violet-700",
        ].join(" ")}
      >
        <Icon
          aria-hidden="true"
          className="size-4"
          strokeWidth={1.9}
        />
      </span>

      <span className="min-w-0 flex-1">
        <span className="block truncate text-[11px] font-bold text-slate-900">
          {label}
        </span>

        <span className="mt-0.5 block truncate text-[9px] text-slate-500">
          {description}
        </span>
      </span>
    </Link>
  );
}

/* =========================================================
 * MAIN COMPONENT
 * ======================================================= */

export function ProfileMenu({
  user,
  profileHref = "/settings/profile",
  settingsHref = "/settings",
  securityHref = "/settings/security",
  kycHref = "/kyc",
  supportHref = "/settings/help",
  logoutEndpoint = "/api/auth/logout",
  loginHref = "/login",
  onLogout,
  showUserName = true,
  showEmail = true,
  showKycStatus = true,
  showProfileLink = true,
  showSettingsLink = true,
  showSecurityLink = true,
  showKycLink = true,
  showSupportLink = true,
  className,
  buttonClassName,
  menuClassName,
}: ProfileMenuProps) {
  const router = useRouter();
  const menuId = useId();

  const buttonRef =
    useRef<HTMLButtonElement>(null);

  const menuRef =
    useRef<HTMLDivElement>(null);

  const [open, setOpen] =
    useState(false);

  const [isLoggingOut, setIsLoggingOut] =
    useState(false);

  const [logoutError, setLogoutError] =
    useState<string | null>(null);

  const fullName = getFullName(
    user.firstName,
    user.lastName,
  );

  const kycInformation =
    getKycStatusInformation(user.kycStatus);

  const accountInformation =
    getAccountStatusInformation(
      user.accountStatus,
    );

  useEffect(() => {
    if (!open) {
      return;
    }

    function handleOutsideClick(
      event: MouseEvent,
    ): void {
      const target = event.target as Node;

      if (
        !menuRef.current?.contains(target) &&
        !buttonRef.current?.contains(target)
      ) {
        setOpen(false);
      }
    }

    function handleEscape(
      event: KeyboardEvent,
    ): void {
      if (event.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    }

    document.addEventListener(
      "mousedown",
      handleOutsideClick,
    );

    document.addEventListener(
      "keydown",
      handleEscape,
    );

    return () => {
      document.removeEventListener(
        "mousedown",
        handleOutsideClick,
      );

      document.removeEventListener(
        "keydown",
        handleEscape,
      );
    };
  }, [open]);

  useEffect(() => {
    if (!open) {
      setLogoutError(null);
    }
  }, [open]);

  async function handleLogout(): Promise<void> {
    if (isLoggingOut) {
      return;
    }

    setLogoutError(null);
    setIsLoggingOut(true);

    try {
      if (onLogout) {
        await onLogout();

        router.replace(loginHref);
        router.refresh();

        return;
      }

      const response = await fetch(
        logoutEndpoint,
        {
          method: "POST",
          credentials: "same-origin",
          cache: "no-store",
          headers: {
            Accept: "application/json",
          },
        },
      );

      const responseData =
        await safelyReadJson(response);

      if (!response.ok) {
        throw new Error(
          "Unable to log out.",
        );
      }

      let redirectTo = loginHref;

      if (
        responseData &&
        typeof responseData === "object" &&
        "redirectTo" in responseData
      ) {
        const candidateRedirect =
          (
            responseData as {
              redirectTo?: unknown;
            }
          ).redirectTo;

        if (
          typeof candidateRedirect ===
            "string" &&
          isSafeInternalPath(
            candidateRedirect,
          )
        ) {
          redirectTo = candidateRedirect;
        }
      }

      setOpen(false);
      router.replace(redirectTo);
      router.refresh();
    } catch {
      setLogoutError(
        "Unable to end your session. Please try again.",
      );

      setIsLoggingOut(false);
    }
  }

  return (
    <div
      className={cn(
        "relative",
        className,
      )}
    >
      <button
        ref={buttonRef}
        type="button"
        aria-label="Open account menu"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => {
          setLogoutError(null);

          setOpen(
            (currentOpen) => !currentOpen,
          );
        }}
        className={cn(
          [
            "flex min-h-10 items-center gap-2",
            "rounded-full",
            "border border-slate-200",
            "bg-white py-1 pl-1 pr-1.5",
            "shadow-sm",
            "transition duration-200",
            "hover:border-violet-200",
            "hover:bg-violet-50/60",
            "focus-visible:outline-none",
            "focus-visible:ring-2",
            "focus-visible:ring-violet-500/35",
            "sm:pr-3",
          ],
          open &&
            "border-violet-200 bg-violet-50/60",
          buttonClassName,
        )}
      >
        <ProfileAvatar user={user} />

        {showUserName ? (
          <span className="hidden min-w-0 text-left sm:block">
            <span className="block max-w-[140px] truncate text-[11px] font-bold text-slate-900">
              {fullName}
            </span>

            <span
              className={cn(
                [
                  "mt-0.5 block",
                  "text-[8px] font-bold",
                  "uppercase tracking-[0.09em]",
                ],
                user.accountStatus ===
                  "ACTIVE"
                  ? "text-emerald-600"
                  : "text-amber-600",
              )}
            >
              {user.accountStatus === "ACTIVE"
                ? "Secure account"
                : "Verification required"}
            </span>
          </span>
        ) : null}

        <ChevronDown
          aria-hidden="true"
          className={cn(
            [
              "hidden size-3.5",
              "text-slate-400",
              "transition-transform duration-200",
              "sm:block",
            ],
            open && "rotate-180",
          )}
          strokeWidth={2}
        />
      </button>

      {open ? (
        <div
          ref={menuRef}
          id={menuId}
          role="menu"
          aria-label="Account menu"
          className={cn(
            [
              "absolute right-0",
              "top-[calc(100%+12px)]",
              "z-[80]",
              "w-[min(320px,calc(100vw-24px))]",
              "overflow-hidden",
              "rounded-[20px]",
              "border border-slate-200",
              "bg-white",
              "shadow-[0_24px_70px_rgba(15,23,42,0.16)]",
            ],
            menuClassName,
          )}
        >
          <div className="border-b border-slate-100 bg-slate-50/70 px-4 py-4">
            <div className="flex items-center gap-3">
              <ProfileAvatar
                user={user}
                size="large"
              />

              <div className="min-w-0 flex-1">
                <p className="truncate text-[14px] font-extrabold tracking-[-0.02em] text-slate-950">
                  {fullName}
                </p>

                {showEmail && user.email ? (
                  <p className="mt-0.5 truncate text-[10px] text-slate-500">
                    {user.email}
                  </p>
                ) : null}

                <div className="mt-2 flex flex-wrap gap-1.5">
                  <span
                    className={cn(
                      [
                        "inline-flex items-center gap-1",
                        "rounded-full px-2 py-1",
                        "text-[8px] font-bold",
                        "uppercase tracking-[0.06em]",
                      ],
                      accountInformation.className,
                    )}
                  >
                    <ShieldCheck
                      aria-hidden="true"
                      className="size-3"
                      strokeWidth={2}
                    />

                    {accountInformation.label}
                  </span>

                  {showKycStatus ? (
                    <span
                      className={cn(
                        [
                          "inline-flex items-center gap-1",
                          "rounded-full px-2 py-1",
                          "text-[8px] font-bold",
                          "uppercase tracking-[0.06em]",
                        ],
                        kycInformation.className,
                      )}
                    >
                      <FileCheck2
                        aria-hidden="true"
                        className={cn(
                          "size-3",
                          kycInformation.iconClassName,
                        )}
                        strokeWidth={2}
                      />

                      {kycInformation.label}
                    </span>
                  ) : null}
                </div>
              </div>
            </div>
          </div>

          <div className="p-2">
            {showProfileLink ? (
              <ProfileMenuLink
                href={profileHref}
                label="My Profile"
                description="Personal information"
                icon={UserRound}
                onClick={() =>
                  setOpen(false)
                }
              />
            ) : null}

            {showSettingsLink ? (
              <ProfileMenuLink
                href={settingsHref}
                label="Settings"
                description="Preferences and account"
                icon={Settings}
                onClick={() =>
                  setOpen(false)
                }
              />
            ) : null}

            {showSecurityLink ? (
              <ProfileMenuLink
                href={securityHref}
                label="Security"
                description="Password and trusted devices"
                icon={LockKeyhole}
                onClick={() =>
                  setOpen(false)
                }
              />
            ) : null}

            {showKycLink ? (
              <ProfileMenuLink
                href={kycHref}
                label="Identity Verification"
                description="Verification status and documents"
                icon={FileCheck2}
                onClick={() =>
                  setOpen(false)
                }
              />
            ) : null}

            {showSupportLink ? (
              <ProfileMenuLink
                href={supportHref}
                label="Help & Support"
                description="Contact Novera assistance"
                icon={CircleHelp}
                onClick={() =>
                  setOpen(false)
                }
              />
            ) : null}
          </div>

          {logoutError ? (
            <div
              role="alert"
              className={[
                "border-t border-red-100",
                "bg-red-50 px-4 py-2.5",
                "text-[10px] font-medium",
                "leading-4 text-red-700",
              ].join(" ")}
            >
              {logoutError}
            </div>
          ) : null}

          <div className="border-t border-slate-100 p-2">
            <button
              type="button"
              role="menuitem"
              disabled={isLoggingOut}
              onClick={() =>
                void handleLogout()
              }
              className={[
                "flex min-h-12 w-full",
                "items-center gap-3",
                "rounded-[14px] px-3",
                "text-left text-red-600",
                "transition duration-200",
                "hover:bg-red-50",
                "focus-visible:outline-none",
                "focus-visible:ring-2",
                "focus-visible:ring-red-500/25",
                "disabled:cursor-not-allowed",
                "disabled:opacity-60",
              ].join(" ")}
            >
              <span
                className={[
                  "flex size-9 shrink-0",
                  "items-center justify-center",
                  "rounded-[11px]",
                  "bg-red-50",
                ].join(" ")}
              >
                {isLoggingOut ? (
                  <LoaderCircle
                    aria-hidden="true"
                    className="size-4 animate-spin"
                    strokeWidth={2}
                  />
                ) : (
                  <LogOut
                    aria-hidden="true"
                    className="size-4"
                    strokeWidth={1.9}
                  />
                )}
              </span>

              <span className="min-w-0">
                <span className="block text-[11px] font-bold">
                  {isLoggingOut
                    ? "Logging out…"
                    : "Log Out"}
                </span>

                <span className="mt-0.5 block text-[9px] text-red-500/75">
                  End this secure session
                </span>
              </span>
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export default ProfileMenu;