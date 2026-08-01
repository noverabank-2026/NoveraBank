"use client";

import {
  ArrowUpDown,
  CreditCard,
  House,
  Landmark,
  Settings,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { CSSProperties } from "react";

import { cn } from "@/lib/utils";

/* =========================================================
 * TYPES
 * ======================================================= */

export type MobileBankingNavigationItem = {
  id: string;
  label: string;
  href: string;
  icon: LucideIcon;

  /**
   * Routes considérées comme appartenant à cet élément.
   *
   * Exemple :
   * /accounts et /accounts/123 activeront "Accounts".
   */
  matchingPaths?: readonly string[];

  /**
   * Badge facultatif.
   *
   * Il pourra être utilisé plus tard pour afficher une information
   * comme le nombre d’éléments en attente.
   */
  badge?: number | string | null;

  /**
   * Met l’élément en avant au centre de la barre.
   */
  featured?: boolean;
};

export type MobileBottomNavigationProps = {
  /**
   * Permet de remplacer les éléments par défaut.
   */
  items?: readonly MobileBankingNavigationItem[];

  /**
   * Masque automatiquement la navigation sur certaines routes.
   */
  hiddenPaths?: readonly string[];

  /**
   * Classe CSS personnalisée du conteneur principal.
   */
  className?: string;

  /**
   * Classe CSS personnalisée de la barre.
   */
  navigationClassName?: string;

  /**
   * Label accessible de la navigation.
   */
  ariaLabel?: string;
};

/* =========================================================
 * CONFIGURATION
 * ======================================================= */

const DEFAULT_NAVIGATION_ITEMS: readonly MobileBankingNavigationItem[] = [
  {
    id: "home",
    label: "Home",
    href: "/dashboard",
    icon: House,
    matchingPaths: ["/dashboard"],
  },
  {
    id: "accounts",
    label: "Accounts",
    href: "/accounts",
    icon: Landmark,
    matchingPaths: [
      "/accounts",
      "/account",
      "/statements",
    ],
  },
  {
    id: "transfer",
    label: "Transfers",
    href: "/transfers",
    icon: ArrowUpDown,
    matchingPaths: [
      "/transfer",
      "/transfers",
      "/beneficiaries",
    ],
    featured: true,
  },
  {
    id: "cards",
    label: "Cards",
    href: "/cards",
    icon: CreditCard,
    matchingPaths: [
      "/cards",
      "/card",
    ],
  },
  {
    id: "settings",
    label: "Settings",
    href: "/settings",
    icon: Settings,
    matchingPaths: [
      "/settings",
      "/profile",
      "/security",
      "/notifications",
      "/devices",
      "/support",
    ],
  },
] as const;

const DEFAULT_HIDDEN_PATHS = [
  "/login",
  "/register",
  "/verify-email",
  "/forgot-password",
  "/reset-password",
  "/verify-two-factor",
] as const;

/* =========================================================
 * HELPERS
 * ======================================================= */

function normalizePathname(pathname: string): string {
  if (!pathname) {
    return "/";
  }

  if (pathname === "/") {
    return "/";
  }

  return pathname.replace(/\/+$/, "");
}

function pathMatchesRoute({
  pathname,
  route,
}: {
  pathname: string;
  route: string;
}): boolean {
  const normalizedPathname =
    normalizePathname(pathname);

  const normalizedRoute =
    normalizePathname(route);

  if (normalizedRoute === "/") {
    return normalizedPathname === "/";
  }

  return (
    normalizedPathname === normalizedRoute ||
    normalizedPathname.startsWith(
      `${normalizedRoute}/`,
    )
  );
}

function isNavigationItemActive({
  pathname,
  item,
}: {
  pathname: string;
  item: MobileBankingNavigationItem;
}): boolean {
  const pathsToMatch =
    item.matchingPaths &&
    item.matchingPaths.length > 0
      ? item.matchingPaths
      : [item.href];

  return pathsToMatch.some((route) =>
    pathMatchesRoute({
      pathname,
      route,
    }),
  );
}

function shouldHideNavigation({
  pathname,
  hiddenPaths,
}: {
  pathname: string;
  hiddenPaths: readonly string[];
}): boolean {
  return hiddenPaths.some((route) =>
    pathMatchesRoute({
      pathname,
      route,
    }),
  );
}

function formatBadge(
  badge: number | string | null | undefined,
): string | null {
  if (
    badge === null ||
    badge === undefined ||
    badge === ""
  ) {
    return null;
  }

  if (
    typeof badge === "number" &&
    badge > 99
  ) {
    return "99+";
  }

  return String(badge);
}

/* =========================================================
 * BADGE
 * ======================================================= */

function NavigationBadge({
  value,
  featured,
}: {
  value: string;
  featured: boolean;
}) {
  return (
    <span
      aria-label={`${value} pending items`}
      className={cn(
        [
          "absolute z-20",
          "flex min-w-[17px] items-center justify-center",
          "rounded-full px-1",
          "text-[8px] font-extrabold leading-[17px]",
          "shadow-[0_2px_8px_rgba(15,23,42,0.18)]",
        ],
        featured
          ? [
              "-right-1 -top-1",
              "bg-white text-violet-700",
              "ring-2 ring-violet-600",
            ]
          : [
              "-right-2 -top-1.5",
              "bg-red-500 text-white",
              "ring-2 ring-white",
            ],
      )}
    >
      {value}
    </span>
  );
}

/* =========================================================
 * STANDARD ITEM
 * ======================================================= */

function StandardNavigationItem({
  item,
  active,
}: {
  item: MobileBankingNavigationItem;
  active: boolean;
}) {
  const Icon = item.icon;
  const badge = formatBadge(item.badge);

  return (
    <Link
      href={item.href}
      prefetch
      aria-label={item.label}
      aria-current={
        active ? "page" : undefined
      }
      className={cn(
        [
          "group relative",
          "flex min-w-0 flex-1 flex-col",
          "items-center justify-center",
          "gap-1 rounded-[14px]",
          "px-1 py-1.5",
          "outline-none",
          "transition duration-200",
          "focus-visible:ring-2",
          "focus-visible:ring-violet-500/35",
          "active:scale-[0.96]",
        ],
        active
          ? "text-violet-700"
          : [
              "text-slate-500",
              "hover:text-slate-900",
            ],
      )}
    >
      <span
        className={cn(
          [
            "relative flex size-7",
            "items-center justify-center",
            "rounded-[10px]",
            "transition duration-200",
          ],
          active
            ? "bg-violet-50"
            : "group-hover:bg-slate-100",
        )}
      >
        <Icon
          aria-hidden="true"
          className={cn(
            "size-[18px]",
            active && "scale-[1.03]",
          )}
          strokeWidth={
            active ? 2.2 : 1.8
          }
        />

        {badge ? (
          <NavigationBadge
            value={badge}
            featured={false}
          />
        ) : null}
      </span>

      <span
        className={cn(
          [
            "max-w-full truncate",
            "text-[9px] leading-3",
            "transition duration-200",
            "min-[380px]:text-[10px]",
          ],
          active
            ? "font-bold"
            : "font-medium",
        )}
      >
        {item.label}
      </span>

      <span
        aria-hidden="true"
        className={cn(
          [
            "absolute bottom-0",
            "h-[2px] rounded-full",
            "bg-violet-600",
            "transition-all duration-200",
          ],
          active
            ? "w-4 opacity-100"
            : "w-0 opacity-0",
        )}
      />
    </Link>
  );
}

/* =========================================================
 * FEATURED TRANSFER ITEM
 * ======================================================= */

function FeaturedNavigationItem({
  item,
  active,
}: {
  item: MobileBankingNavigationItem;
  active: boolean;
}) {
  const Icon = item.icon;
  const badge = formatBadge(item.badge);

  return (
    <Link
      href={item.href}
      prefetch
      aria-label={item.label}
      aria-current={
        active ? "page" : undefined
      }
      className={cn(
        [
          "group relative z-20",
          "flex min-w-0 flex-1 flex-col",
          "items-center justify-end",
          "gap-1 pb-1.5",
          "outline-none",
          "transition duration-200",
          "focus-visible:rounded-[18px]",
          "focus-visible:ring-2",
          "focus-visible:ring-violet-500/40",
          "active:scale-[0.96]",
        ],
        active
          ? "text-violet-700"
          : "text-slate-600",
      )}
    >
      <span
        className={cn(
          [
            "relative -mt-8",
            "flex size-[54px]",
            "items-center justify-center",
            "rounded-full",
            "border-[5px] border-white",
            "bg-gradient-to-br",
            "from-violet-700",
            "via-indigo-600",
            "to-blue-500",
            "text-white",
            "shadow-[0_9px_24px_rgba(79,70,229,0.38)]",
            "transition duration-200",
            "group-hover:-translate-y-0.5",
            "group-hover:shadow-[0_12px_28px_rgba(79,70,229,0.46)]",
            "min-[380px]:size-[58px]",
          ],
          active &&
            "ring-2 ring-violet-200",
        )}
      >
        <Icon
          aria-hidden="true"
          className="size-[23px]"
          strokeWidth={2.1}
        />

        {badge ? (
          <NavigationBadge
            value={badge}
            featured
          />
        ) : null}
      </span>

      <span
        className={cn(
          [
            "max-w-full truncate",
            "text-[9px] leading-3",
            "transition duration-200",
            "min-[380px]:text-[10px]",
          ],
          active
            ? "font-bold text-violet-700"
            : "font-medium text-slate-600",
        )}
      >
        {item.label}
      </span>
    </Link>
  );
}

/* =========================================================
 * MAIN COMPONENT
 * ======================================================= */

export function MobileBottomNavigation({
  items = DEFAULT_NAVIGATION_ITEMS,
  hiddenPaths = DEFAULT_HIDDEN_PATHS,
  className,
  navigationClassName,
  ariaLabel = "Main banking navigation",
}: MobileBottomNavigationProps) {
  const pathname = usePathname();

  if (
    !pathname ||
    shouldHideNavigation({
      pathname,
      hiddenPaths,
    })
  ) {
    return null;
  }

  if (items.length === 0) {
    return null;
  }

  const navigationStyle = {
    "--mobile-banking-nav-height":
      "74px",
  } as CSSProperties;

  return (
    <>
      {/*
       * Cet espace évite que le dernier contenu d’une page
       * soit masqué par la barre fixe.
       */}
      <div
        aria-hidden="true"
        className={cn(
          [
            "h-[calc(74px+env(safe-area-inset-bottom))]",
            "lg:hidden",
          ],
          className,
        )}
      />

      <div
        className={cn(
          [
            "fixed inset-x-0 bottom-0 z-50",
            "lg:hidden",
          ],
          className,
        )}
        style={navigationStyle}
      >
        <div
          aria-hidden="true"
          className={[
            "absolute inset-x-0 bottom-0",
            "h-[calc(74px+env(safe-area-inset-bottom))]",
            "border-t border-slate-200/80",
            "bg-white/95",
            "shadow-[0_-10px_35px_rgba(15,23,42,0.08)]",
            "backdrop-blur-xl",
          ].join(" ")}
        />

        <nav
          aria-label={ariaLabel}
          className={cn(
            [
              "relative mx-auto",
              "grid h-[74px]",
              "max-w-[600px]",
              "grid-cols-5",
              "items-end",
              "px-2 pb-1 pt-2",
              "min-[380px]:px-3",
            ],
            navigationClassName,
          )}
        >
          {items.map((item) => {
            const active =
              isNavigationItemActive({
                pathname,
                item,
              });

            if (item.featured) {
              return (
                <FeaturedNavigationItem
                  key={item.id}
                  item={item}
                  active={active}
                />
              );
            }

            return (
              <StandardNavigationItem
                key={item.id}
                item={item}
                active={active}
              />
            );
          })}
        </nav>

        <div
          aria-hidden="true"
          className="relative h-[env(safe-area-inset-bottom)] bg-white/95"
        />
      </div>
    </>
  );
}

export default MobileBottomNavigation;