"use client";

import {
  Bell,
  ChevronDown,
  CircleHelp,
  CreditCard,
  FileCheck2,
  LayoutDashboard,
  LockKeyhole,
  LogOut,
  Menu,
  Settings,
  ShieldCheck,
  UserRound,
  WalletCards,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";

import { cn } from "@/lib/utils";

/* =========================================================
 * TYPES
 * ======================================================= */

export type BankingHeaderUser = {
  firstName: string;
  lastName: string;
  email?: string | null;
  avatarUrl?: string | null;
};

export type BankingHeaderNotification = {
  id: string;
  title: string;
  description?: string | null;
  href?: string | null;
  read?: boolean;
  createdAtLabel?: string | null;
};

export type BankingHeaderProps = {
  /**
   * Informations du client connecté.
   */
  user: BankingHeaderUser;

  /**
   * Notifications récentes affichées dans le menu.
   */
  notifications?: readonly BankingHeaderNotification[];

  /**
   * Nombre total de notifications non lues.
   *
   * Si cette valeur n’est pas fournie, le composant calcule
   * automatiquement le nombre à partir de notifications.
   */
  unreadNotificationCount?: number;

  /**
   * Titre facultatif de la page.
   *
   * Lorsqu’il est absent, le titre est déterminé automatiquement
   * à partir de l’URL actuelle.
   */
  pageTitle?: string;

  /**
   * Sous-titre facultatif.
   */
  pageDescription?: string;

  /**
   * Affiche ou masque le titre de page dans le header desktop.
   */
  showPageTitle?: boolean;

  /**
   * Affiche ou masque le bouton du menu mobile.
   */
  showMobileMenuButton?: boolean;

  /**
   * Callback du bouton menu mobile.
   *
   * S’il n’est pas fourni, le composant affiche son propre menu.
   */
  onMobileMenuClick?: () => void;

  /**
   * Route vers la page complète des notifications.
   */
  notificationsHref?: string;

  /**
   * Route vers la page Settings.
   */
  settingsHref?: string;

  /**
   * Route vers le profil.
   */
  profileHref?: string;

  /**
   * Route vers la vérification d’identité.
   */
  kycHref?: string;

  /**
   * Route vers le support.
   */
  supportHref?: string;

  /**
   * Route API de déconnexion.
   */
  logoutEndpoint?: string;

  /**
   * Route après déconnexion.
   */
  loginHref?: string;

  /**
   * Contenu personnalisé affiché avant les actions.
   */
  actions?: ReactNode;

  className?: string;
  innerClassName?: string;
};

/* =========================================================
 * NAVIGATION
 * ======================================================= */

const MOBILE_MENU_ITEMS = [
  {
    id: "dashboard",
    label: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    id: "accounts",
    label: "Accounts",
    href: "/accounts",
    icon: WalletCards,
  },
  {
    id: "cards",
    label: "Cards",
    href: "/cards",
    icon: CreditCard,
  },
  {
    id: "identity",
    label: "Identity Verification",
    href: "/kyc",
    icon: FileCheck2,
  },
  {
    id: "settings",
    label: "Settings",
    href: "/settings",
    icon: Settings,
  },
] as const;

const ROUTE_TITLES: readonly {
  path: string;
  title: string;
  description?: string;
}[] = [
  {
    path: "/dashboard",
    title: "Dashboard",
    description: "Overview of your Novera Bank account.",
  },
  {
    path: "/accounts",
    title: "Accounts",
    description: "Manage your balances and bank accounts.",
  },
  {
    path: "/transfers",
    title: "Transfers",
    description: "Send money securely.",
  },
  {
    path: "/cards",
    title: "Cards",
    description: "Manage your physical and virtual cards.",
  },
  {
    path: "/kyc",
    title: "Identity Verification",
    description: "Complete your secure identity verification.",
  },
  {
    path: "/settings",
    title: "Settings",
    description: "Manage your profile, security and preferences.",
  },
];

/* =========================================================
 * HELPERS
 * ======================================================= */

function normalizePathname(pathname: string): string {
  if (!pathname || pathname === "/") {
    return "/";
  }

  return pathname.replace(/\/+$/, "");
}

function routeMatches(
  pathname: string,
  route: string,
): boolean {
  const normalizedPathname =
    normalizePathname(pathname);

  const normalizedRoute =
    normalizePathname(route);

  return (
    normalizedPathname === normalizedRoute ||
    normalizedPathname.startsWith(
      `${normalizedRoute}/`,
    )
  );
}

function getRouteInformation(pathname: string): {
  title: string;
  description?: string;
} {
  const matchingRoute = ROUTE_TITLES.find(
    (route) =>
      routeMatches(pathname, route.path),
  );

  return (
    matchingRoute ?? {
      title: "Novera Bank",
      description:
        "Secure digital banking.",
    }
  );
}

function getInitials(
  firstName: string,
  lastName: string,
): string {
  const firstInitial =
    firstName.trim().charAt(0);

  const lastInitial =
    lastName.trim().charAt(0);

  return `${firstInitial}${lastInitial}`.toUpperCase();
}

function formatNotificationCount(
  count: number,
): string {
  if (count > 99) {
    return "99+";
  }

  return String(Math.max(0, count));
}

function isSafeInternalPath(
  value: string | null | undefined,
): value is string {
  return Boolean(
    value &&
      value.startsWith("/") &&
      !value.startsWith("//") &&
      !value.includes("\\") &&
      !value.includes("\r") &&
      !value.includes("\n"),
  );
}

/* =========================================================
 * LOGO
 * ======================================================= */

function NoveraLogo() {
  return (
    <Link
      href="/dashboard"
      aria-label="Go to Novera Bank dashboard"
      className={[
        "inline-flex shrink-0 items-center gap-2.5",
        "rounded-xl",
        "focus-visible:outline-none",
        "focus-visible:ring-2",
        "focus-visible:ring-violet-500/35",
      ].join(" ")}
    >
      <span className="relative flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-[13px] bg-gradient-to-br from-violet-700 via-indigo-600 to-blue-500 text-white shadow-[0_8px_22px_rgba(79,70,229,0.25)]">
        <ShieldCheck
          aria-hidden="true"
          className="size-5"
          strokeWidth={2.2}
        />

        <span
          aria-hidden="true"
          className="absolute inset-x-1 bottom-1 h-px bg-white/25"
        />
      </span>

      <span className="hidden leading-none min-[360px]:block">
        <span className="block text-[17px] font-extrabold tracking-[-0.035em] text-slate-950">
          NOVERA
        </span>

        <span className="mt-1 block text-[7px] font-bold uppercase tracking-[0.2em] text-slate-400">
          Digital Bank
        </span>
      </span>
    </Link>
  );
}

/* =========================================================
 * PAGE TITLE
 * ======================================================= */

function HeaderPageTitle({
  title,
  description,
}: {
  title: string;
  description?: string;
}) {
  return (
    <div className="hidden min-w-0 border-l border-slate-200 pl-5 lg:block">
      <h1 className="truncate text-[18px] font-bold tracking-[-0.025em] text-slate-950">
        {title}
      </h1>

      {description ? (
        <p className="mt-0.5 truncate text-[11px] text-slate-500">
          {description}
        </p>
      ) : null}
    </div>
  );
}

/* =========================================================
 * NOTIFICATIONS
 * ======================================================= */

function NotificationMenu({
  notifications,
  unreadCount,
  notificationsHref,
}: {
  notifications: readonly BankingHeaderNotification[];
  unreadCount: number;
  notificationsHref: string;
}) {
  const menuId = useId();
  const buttonRef =
    useRef<HTMLButtonElement>(null);
  const menuRef =
    useRef<HTMLDivElement>(null);

  const [open, setOpen] =
    useState(false);

  useEffect(() => {
    if (!open) {
      return;
    }

    function handlePointerDown(
      event: MouseEvent,
    ): void {
      const target =
        event.target as Node;

      if (
        !menuRef.current?.contains(target) &&
        !buttonRef.current?.contains(target)
      ) {
        setOpen(false);
      }
    }

    function handleEscape(
      event: globalThis.KeyboardEvent,
    ): void {
      if (event.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    }

    document.addEventListener(
      "mousedown",
      handlePointerDown,
    );

    document.addEventListener(
      "keydown",
      handleEscape,
    );

    return () => {
      document.removeEventListener(
        "mousedown",
        handlePointerDown,
      );

      document.removeEventListener(
        "keydown",
        handleEscape,
      );
    };
  }, [open]);

  return (
    <div className="relative">
      <button
        ref={buttonRef}
        type="button"
        aria-label={
          unreadCount > 0
            ? `${unreadCount} unread notifications`
            : "Notifications"
        }
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() =>
          setOpen((current) => !current)
        }
        className={[
          "relative flex size-10 items-center justify-center",
          "rounded-full border border-slate-200",
          "bg-white text-slate-600",
          "shadow-sm",
          "transition duration-200",
          "hover:border-violet-200",
          "hover:bg-violet-50",
          "hover:text-violet-700",
          "focus-visible:outline-none",
          "focus-visible:ring-2",
          "focus-visible:ring-violet-500/35",
        ].join(" ")}
      >
        <Bell
          aria-hidden="true"
          className="size-[19px]"
          strokeWidth={1.9}
        />

        {unreadCount > 0 ? (
          <span
            aria-hidden="true"
            className={[
              "absolute -right-1 -top-1",
              "flex min-h-[17px] min-w-[17px]",
              "items-center justify-center",
              "rounded-full bg-red-500 px-1",
              "text-[8px] font-extrabold leading-none text-white",
              "ring-2 ring-white",
            ].join(" ")}
          >
            {formatNotificationCount(
              unreadCount,
            )}
          </span>
        ) : null}
      </button>

      {open ? (
        <div
          ref={menuRef}
          id={menuId}
          role="menu"
          aria-label="Notifications"
          className={[
            "absolute right-0 top-[calc(100%+12px)] z-[70]",
            "w-[min(360px,calc(100vw-24px))]",
            "overflow-hidden rounded-[20px]",
            "border border-slate-200",
            "bg-white",
            "shadow-[0_24px_70px_rgba(15,23,42,0.16)]",
          ].join(" ")}
        >
          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-4">
            <div>
              <p className="text-[15px] font-bold text-slate-950">
                Notifications
              </p>

              <p className="mt-0.5 text-[10px] text-slate-500">
                {unreadCount > 0
                  ? `${unreadCount} unread notification${
                      unreadCount === 1
                        ? ""
                        : "s"
                    }`
                  : "You are all caught up"}
              </p>
            </div>

            <span className="flex size-9 items-center justify-center rounded-full bg-violet-50 text-violet-700">
              <Bell
                aria-hidden="true"
                className="size-4"
                strokeWidth={2}
              />
            </span>
          </div>

          <div className="max-h-[340px] overflow-y-auto">
            {notifications.length > 0 ? (
              notifications
                .slice(0, 5)
                .map((notification) => {
                  const content = (
                    <div
                      className={cn(
                        [
                          "flex items-start gap-3",
                          "border-b border-slate-100",
                          "px-4 py-3.5",
                          "transition",
                        ],
                        notification.read
                          ? "bg-white"
                          : "bg-violet-50/55",
                        notification.href &&
                          "hover:bg-slate-50",
                      )}
                    >
                      <span
                        className={cn(
                          [
                            "mt-1 size-2 shrink-0",
                            "rounded-full",
                          ],
                          notification.read
                            ? "bg-slate-300"
                            : "bg-violet-600",
                        )}
                      />

                      <div className="min-w-0 flex-1">
                        <p className="text-[12px] font-semibold leading-5 text-slate-900">
                          {notification.title}
                        </p>

                        {notification.description ? (
                          <p className="mt-0.5 line-clamp-2 text-[10px] leading-4 text-slate-500">
                            {
                              notification.description
                            }
                          </p>
                        ) : null}

                        {notification.createdAtLabel ? (
                          <p className="mt-1.5 text-[9px] font-medium text-slate-400">
                            {
                              notification.createdAtLabel
                            }
                          </p>
                        ) : null}
                      </div>
                    </div>
                  );

                  if (
                    isSafeInternalPath(
                      notification.href,
                    )
                  ) {
                    return (
                      <Link
                        key={notification.id}
                        href={notification.href}
                        role="menuitem"
                        onClick={() =>
                          setOpen(false)
                        }
                        className="block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-violet-500/35"
                      >
                        {content}
                      </Link>
                    );
                  }

                  return (
                    <div
                      key={notification.id}
                    >
                      {content}
                    </div>
                  );
                })
            ) : (
              <div className="px-5 py-9 text-center">
                <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                  <Bell
                    aria-hidden="true"
                    className="size-5"
                    strokeWidth={1.8}
                  />
                </span>

                <p className="mt-3 text-[13px] font-semibold text-slate-900">
                  No notifications
                </p>

                <p className="mt-1 text-[10px] leading-4 text-slate-500">
                  New banking and security updates
                  will appear here.
                </p>
              </div>
            )}
          </div>

          <Link
            href={notificationsHref}
            role="menuitem"
            onClick={() =>
              setOpen(false)
            }
            className={[
              "flex min-h-12 items-center justify-center",
              "border-t border-slate-100",
              "px-4",
              "text-[11px] font-semibold text-violet-700",
              "transition hover:bg-violet-50",
              "focus-visible:outline-none",
              "focus-visible:ring-2",
              "focus-visible:ring-inset",
              "focus-visible:ring-violet-500/35",
            ].join(" ")}
          >
            View all notifications
          </Link>
        </div>
      ) : null}
    </div>
  );
}

/* =========================================================
 * PROFILE
 * ======================================================= */

function ProfileAvatar({
  user,
  size = "default",
}: {
  user: BankingHeaderUser;
  size?: "default" | "large";
}) {
  const initials = getInitials(
    user.firstName,
    user.lastName,
  );

  if (user.avatarUrl) {
    return (
      <span
        className={cn(
          [
            "relative shrink-0 overflow-hidden",
            "rounded-full bg-slate-100",
            "ring-2 ring-white",
          ],
          size === "large"
            ? "size-12"
            : "size-9",
        )}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={user.avatarUrl}
          alt={`${user.firstName} ${user.lastName}`}
          className="size-full object-cover"
        />
      </span>
    );
  }

  return (
    <span
      aria-hidden="true"
      className={cn(
        [
          "flex shrink-0 items-center justify-center",
          "rounded-full",
          "bg-gradient-to-br",
          "from-violet-700 via-indigo-600 to-blue-500",
          "font-bold text-white",
          "ring-2 ring-white",
          "shadow-sm",
        ],
        size === "large"
          ? "size-12 text-[14px]"
          : "size-9 text-[11px]",
      )}
    >
      {initials}
    </span>
  );
}

function ProfileMenu({
  user,
  profileHref,
  settingsHref,
  kycHref,
  supportHref,
  logoutEndpoint,
  loginHref,
}: {
  user: BankingHeaderUser;
  profileHref: string;
  settingsHref: string;
  kycHref: string;
  supportHref: string;
  logoutEndpoint: string;
  loginHref: string;
}) {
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

  useEffect(() => {
    if (!open) {
      return;
    }

    function handlePointerDown(
      event: MouseEvent,
    ): void {
      const target =
        event.target as Node;

      if (
        !menuRef.current?.contains(target) &&
        !buttonRef.current?.contains(target)
      ) {
        setOpen(false);
      }
    }

    function handleEscape(
      event: globalThis.KeyboardEvent,
    ): void {
      if (event.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    }

    document.addEventListener(
      "mousedown",
      handlePointerDown,
    );

    document.addEventListener(
      "keydown",
      handleEscape,
    );

    return () => {
      document.removeEventListener(
        "mousedown",
        handlePointerDown,
      );

      document.removeEventListener(
        "keydown",
        handleEscape,
      );
    };
  }, [open]);

  async function handleLogout(): Promise<void> {
    if (isLoggingOut) {
      return;
    }

    setIsLoggingOut(true);

    try {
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

      let redirectTo = loginHref;

      if (
        response.headers
          .get("content-type")
          ?.includes("application/json")
      ) {
        const data = (await response.json()) as {
          redirectTo?: string;
        };

        if (
          isSafeInternalPath(
            data.redirectTo,
          )
        ) {
          redirectTo = data.redirectTo;
        }
      }

      router.replace(redirectTo);
      router.refresh();
    } catch {
      router.replace(loginHref);
      router.refresh();
    }
  }

  const profileLinks = [
    {
      id: "profile",
      label: "My Profile",
      description:
        "Personal information",
      href: profileHref,
      icon: UserRound,
    },
    {
      id: "settings",
      label: "Settings",
      description:
        "Preferences and account",
      href: settingsHref,
      icon: Settings,
    },
    {
      id: "security",
      label: "Security",
      description:
        "Password and devices",
      href: `${settingsHref}/security`,
      icon: LockKeyhole,
    },
    {
      id: "kyc",
      label: "Identity Verification",
      description:
        "Verification status",
      href: kycHref,
      icon: FileCheck2,
    },
    {
      id: "support",
      label: "Help & Support",
      description:
        "Get assistance",
      href: supportHref,
      icon: CircleHelp,
    },
  ] as const;

  return (
    <div className="relative">
      <button
        ref={buttonRef}
        type="button"
        aria-label="Open account menu"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() =>
          setOpen((current) => !current)
        }
        className={[
          "flex min-h-10 items-center gap-2",
          "rounded-full border border-slate-200",
          "bg-white py-1 pl-1 pr-1.5",
          "shadow-sm",
          "transition duration-200",
          "hover:border-violet-200",
          "hover:bg-violet-50/60",
          "focus-visible:outline-none",
          "focus-visible:ring-2",
          "focus-visible:ring-violet-500/35",
          "sm:pr-3",
        ].join(" ")}
      >
        <ProfileAvatar user={user} />

        <span className="hidden min-w-0 text-left sm:block">
          <span className="block max-w-[130px] truncate text-[11px] font-bold text-slate-900">
            {user.firstName} {user.lastName}
          </span>

          <span className="mt-0.5 block text-[8px] font-semibold uppercase tracking-[0.1em] text-emerald-600">
            Secure account
          </span>
        </span>

        <ChevronDown
          aria-hidden="true"
          className={cn(
            [
              "hidden size-3.5 text-slate-400",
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
          className={[
            "absolute right-0 top-[calc(100%+12px)] z-[70]",
            "w-[min(310px,calc(100vw-24px))]",
            "overflow-hidden rounded-[20px]",
            "border border-slate-200",
            "bg-white",
            "shadow-[0_24px_70px_rgba(15,23,42,0.16)]",
          ].join(" ")}
        >
          <div className="border-b border-slate-100 bg-slate-50/70 px-4 py-4">
            <div className="flex items-center gap-3">
              <ProfileAvatar
                user={user}
                size="large"
              />

              <div className="min-w-0">
                <p className="truncate text-[14px] font-bold text-slate-950">
                  {user.firstName}{" "}
                  {user.lastName}
                </p>

                {user.email ? (
                  <p className="mt-0.5 truncate text-[10px] text-slate-500">
                    {user.email}
                  </p>
                ) : null}

                <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-1 text-[8px] font-bold uppercase tracking-[0.08em] text-emerald-700">
                  <ShieldCheck
                    aria-hidden="true"
                    className="size-3"
                    strokeWidth={2}
                  />
                  Protected account
                </span>
              </div>
            </div>
          </div>

          <div className="p-2">
            {profileLinks.map((item) => {
              const Icon = item.icon;

              return (
                <Link
                  key={item.id}
                  href={item.href}
                  role="menuitem"
                  onClick={() =>
                    setOpen(false)
                  }
                  className={[
                    "flex items-center gap-3",
                    "rounded-[14px] px-3 py-2.5",
                    "transition hover:bg-slate-50",
                    "focus-visible:outline-none",
                    "focus-visible:ring-2",
                    "focus-visible:ring-violet-500/30",
                  ].join(" ")}
                >
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-[11px] bg-slate-100 text-slate-600">
                    <Icon
                      aria-hidden="true"
                      className="size-4"
                      strokeWidth={1.9}
                    />
                  </span>

                  <span className="min-w-0">
                    <span className="block text-[11px] font-semibold text-slate-900">
                      {item.label}
                    </span>

                    <span className="mt-0.5 block text-[9px] text-slate-500">
                      {item.description}
                    </span>
                  </span>
                </Link>
              );
            })}
          </div>

          <div className="border-t border-slate-100 p-2">
            <button
              type="button"
              role="menuitem"
              disabled={isLoggingOut}
              onClick={() =>
                void handleLogout()
              }
              className={[
                "flex min-h-11 w-full items-center gap-3",
                "rounded-[14px] px-3",
                "text-left text-red-600",
                "transition hover:bg-red-50",
                "focus-visible:outline-none",
                "focus-visible:ring-2",
                "focus-visible:ring-red-500/25",
                "disabled:cursor-not-allowed",
                "disabled:opacity-60",
              ].join(" ")}
            >
              <span className="flex size-9 items-center justify-center rounded-[11px] bg-red-50">
                {isLoggingOut ? (
                  <span className="size-4 animate-spin rounded-full border-2 border-red-200 border-t-red-600" />
                ) : (
                  <LogOut
                    aria-hidden="true"
                    className="size-4"
                    strokeWidth={1.9}
                  />
                )}
              </span>

              <span>
                <span className="block text-[11px] font-semibold">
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

/* =========================================================
 * MOBILE DRAWER
 * ======================================================= */

function MobileMenuDrawer({
  open,
  pathname,
  onClose,
}: {
  open: boolean;
  pathname: string;
  onClose: () => void;
}) {
  useEffect(() => {
    if (!open) {
      return;
    }

    const previousOverflow =
      document.body.style.overflow;

    document.body.style.overflow =
      "hidden";

    function handleEscape(
      event: globalThis.KeyboardEvent,
    ): void {
      if (event.key === "Escape") {
        onClose();
      }
    }

    document.addEventListener(
      "keydown",
      handleEscape,
    );

    return () => {
      document.body.style.overflow =
        previousOverflow;

      document.removeEventListener(
        "keydown",
        handleEscape,
      );
    };
  }, [onClose, open]);

  if (!open) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-[90] lg:hidden">
      <button
        type="button"
        aria-label="Close navigation menu"
        onClick={onClose}
        className="absolute inset-0 bg-slate-950/45 backdrop-blur-[2px]"
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Banking navigation"
        className={[
          "absolute inset-y-0 left-0",
          "flex w-[min(320px,88vw)] flex-col",
          "bg-white",
          "shadow-[20px_0_60px_rgba(15,23,42,0.2)]",
        ].join(" ")}
      >
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <NoveraLogo />

          <button
            type="button"
            aria-label="Close menu"
            onClick={onClose}
            className="flex size-10 items-center justify-center rounded-full bg-slate-100 text-slate-600 transition hover:bg-slate-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/30"
          >
            <X
              aria-hidden="true"
              className="size-5"
              strokeWidth={2}
            />
          </button>
        </div>

        <nav
          aria-label="Mobile banking menu"
          className="flex-1 space-y-1 overflow-y-auto p-4"
        >
          {MOBILE_MENU_ITEMS.map((item) => {
            const Icon = item.icon;

            const active = routeMatches(
              pathname,
              item.href,
            );

            return (
              <Link
                key={item.id}
                href={item.href}
                aria-current={
                  active ? "page" : undefined
                }
                onClick={onClose}
                className={cn(
                  [
                    "flex min-h-12 items-center gap-3",
                    "rounded-[14px] px-3",
                    "transition",
                    "focus-visible:outline-none",
                    "focus-visible:ring-2",
                    "focus-visible:ring-violet-500/30",
                  ],
                  active
                    ? "bg-violet-50 text-violet-700"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-950",
                )}
              >
                <span
                  className={cn(
                    [
                      "flex size-9 items-center justify-center",
                      "rounded-[11px]",
                    ],
                    active
                      ? "bg-violet-100"
                      : "bg-slate-100",
                  )}
                >
                  <Icon
                    aria-hidden="true"
                    className="size-4.5"
                    strokeWidth={
                      active ? 2.1 : 1.8
                    }
                  />
                </span>

                <span className="text-[13px] font-semibold">
                  {item.label}
                </span>
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-slate-100 p-4">
          <div className="flex items-start gap-3 rounded-[15px] bg-emerald-50 px-3 py-3">
            <ShieldCheck
              aria-hidden="true"
              className="mt-0.5 size-5 shrink-0 text-emerald-700"
              strokeWidth={2}
            />

            <div>
              <p className="text-[11px] font-semibold text-emerald-950">
                Secure banking session
              </p>

              <p className="mt-0.5 text-[9px] leading-4 text-emerald-700/75">
                Your connection is encrypted and
                protected.
              </p>
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}

/* =========================================================
 * MAIN COMPONENT
 * ======================================================= */

export function BankingHeader({
  user,
  notifications = [],
  unreadNotificationCount,
  pageTitle,
  pageDescription,
  showPageTitle = true,
  showMobileMenuButton = true,
  onMobileMenuClick,
  notificationsHref = "/notifications",
  settingsHref = "/settings",
  profileHref = "/settings/profile",
  kycHref = "/kyc",
  supportHref = "/settings/help",
  logoutEndpoint = "/api/auth/logout",
  loginHref = "/login",
  actions,
  className,
  innerClassName,
}: BankingHeaderProps) {
  const pathname =
    usePathname() ?? "/dashboard";

  const [mobileMenuOpen, setMobileMenuOpen] =
    useState(false);

  const routeInformation = useMemo(
    () =>
      getRouteInformation(pathname),
    [pathname],
  );

  const effectiveTitle =
    pageTitle ??
    routeInformation.title;

  const effectiveDescription =
    pageDescription ??
    routeInformation.description;

  const calculatedUnreadCount =
    notifications.reduce(
      (total, notification) =>
        notification.read
          ? total
          : total + 1,
      0,
    );

  const unreadCount = Math.max(
    0,
    unreadNotificationCount ??
      calculatedUnreadCount,
  );

  function handleMobileMenu(): void {
    if (onMobileMenuClick) {
      onMobileMenuClick();
      return;
    }

    setMobileMenuOpen(true);
  }

  function handleHeaderKeyboard(
    event: KeyboardEvent<HTMLElement>,
  ): void {
    if (
      event.key === "Escape" &&
      mobileMenuOpen
    ) {
      setMobileMenuOpen(false);
    }
  }

  return (
    <>
      <header
        onKeyDown={handleHeaderKeyboard}
        className={cn(
          [
            "sticky top-0 z-50",
            "w-full",
            "border-b border-slate-200/80",
            "bg-white/95",
            "shadow-[0_4px_20px_rgba(15,23,42,0.04)]",
            "backdrop-blur-xl",
          ],
          className,
        )}
      >
        <div
          className={cn(
            [
              "mx-auto flex min-h-[68px]",
              "w-full items-center",
              "justify-between gap-3",
              "px-4",
              "sm:px-6",
              "lg:min-h-[76px]",
              "lg:px-8",
              "xl:px-10",
            ],
            innerClassName,
          )}
        >
          <div className="flex min-w-0 items-center gap-3">
            {showMobileMenuButton ? (
              <button
                type="button"
                aria-label="Open banking menu"
                onClick={handleMobileMenu}
                className={[
                  "flex size-10 shrink-0 items-center justify-center",
                  "rounded-full border border-slate-200",
                  "bg-white text-slate-600",
                  "shadow-sm",
                  "transition",
                  "hover:bg-slate-50",
                  "hover:text-violet-700",
                  "focus-visible:outline-none",
                  "focus-visible:ring-2",
                  "focus-visible:ring-violet-500/35",
                  "lg:hidden",
                ].join(" ")}
              >
                <Menu
                  aria-hidden="true"
                  className="size-5"
                  strokeWidth={2}
                />
              </button>
            ) : null}

            <NoveraLogo />

            {showPageTitle ? (
              <HeaderPageTitle
                title={effectiveTitle}
                description={
                  effectiveDescription
                }
              />
            ) : null}
          </div>

          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            {actions}

            <NotificationMenu
              notifications={notifications}
              unreadCount={unreadCount}
              notificationsHref={
                notificationsHref
              }
            />

            <ProfileMenu
              user={user}
              profileHref={profileHref}
              settingsHref={settingsHref}
              kycHref={kycHref}
              supportHref={supportHref}
              logoutEndpoint={
                logoutEndpoint
              }
              loginHref={loginHref}
            />
          </div>
        </div>
      </header>

      {!onMobileMenuClick ? (
        <MobileMenuDrawer
          open={mobileMenuOpen}
          pathname={pathname}
          onClose={() =>
            setMobileMenuOpen(false)
          }
        />
      ) : null}
    </>
  );
}

export default BankingHeader;