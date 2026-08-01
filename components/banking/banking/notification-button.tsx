"use client";

import {
  Bell,
  CheckCheck,
  ChevronRight,
  LoaderCircle,
  ShieldCheck,
} from "lucide-react";
import Link from "next/link";
import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";

import { cn } from "@/lib/utils";

/* =========================================================
 * TYPES
 * ======================================================= */

export type BankingNotification = {
  id: string;
  title: string;
  description?: string | null;

  /**
   * Route interne ouverte lorsque le client clique
   * sur la notification.
   */
  href?: string | null;

  /**
   * Indique si la notification a déjà été lue.
   */
  read?: boolean;

  /**
   * Texte déjà formaté, par exemple :
   * - Just now
   * - 5 minutes ago
   * - Yesterday
   */
  createdAtLabel?: string | null;

  /**
   * Catégorie visuelle facultative.
   */
  type?:
    | "security"
    | "transaction"
    | "transfer"
    | "card"
    | "loan"
    | "kyc"
    | "support"
    | "system"
    | "default";
};

export type NotificationButtonProps = {
  /**
   * Notifications affichées dans le menu.
   */
  notifications?: readonly BankingNotification[];

  /**
   * Nombre de notifications non lues.
   *
   * Lorsqu’il est absent, il est calculé automatiquement.
   */
  unreadCount?: number;

  /**
   * Route de la page complète des notifications.
   */
  notificationsHref?: string;

  /**
   * Route API utilisée pour marquer une notification comme lue.
   *
   * L’API recevra :
   * PATCH /api/notifications/[id]/read
   */
  markAsReadEndpoint?: string;

  /**
   * Route API utilisée pour marquer toutes les notifications comme lues.
   */
  markAllAsReadEndpoint?: string;

  /**
   * Affiche ou masque le bouton "Mark all as read".
   */
  showMarkAllAsRead?: boolean;

  /**
   * Callback après qu’une notification a été marquée comme lue.
   */
  onNotificationRead?: (
    notificationId: string,
  ) => void | Promise<void>;

  /**
   * Callback après que toutes les notifications ont été marquées comme lues.
   */
  onAllNotificationsRead?: () =>
    | void
    | Promise<void>;

  className?: string;
  buttonClassName?: string;
  menuClassName?: string;
};

/* =========================================================
 * HELPERS
 * ======================================================= */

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

function getTypeStyles(
  type: BankingNotification["type"],
): {
  dotClassName: string;
  iconClassName: string;
  iconBackgroundClassName: string;
} {
  switch (type) {
    case "security":
      return {
        dotClassName: "bg-red-500",
        iconClassName: "text-red-700",
        iconBackgroundClassName:
          "bg-red-50",
      };

    case "transaction":
      return {
        dotClassName: "bg-emerald-500",
        iconClassName:
          "text-emerald-700",
        iconBackgroundClassName:
          "bg-emerald-50",
      };

    case "transfer":
      return {
        dotClassName: "bg-blue-500",
        iconClassName: "text-blue-700",
        iconBackgroundClassName:
          "bg-blue-50",
      };

    case "card":
      return {
        dotClassName: "bg-indigo-500",
        iconClassName:
          "text-indigo-700",
        iconBackgroundClassName:
          "bg-indigo-50",
      };

    case "loan":
      return {
        dotClassName: "bg-amber-500",
        iconClassName: "text-amber-700",
        iconBackgroundClassName:
          "bg-amber-50",
      };

    case "kyc":
      return {
        dotClassName: "bg-violet-500",
        iconClassName:
          "text-violet-700",
        iconBackgroundClassName:
          "bg-violet-50",
      };

    case "support":
      return {
        dotClassName: "bg-cyan-500",
        iconClassName: "text-cyan-700",
        iconBackgroundClassName:
          "bg-cyan-50",
      };

    case "system":
      return {
        dotClassName: "bg-slate-500",
        iconClassName: "text-slate-700",
        iconBackgroundClassName:
          "bg-slate-100",
      };

    case "default":
    default:
      return {
        dotClassName: "bg-violet-500",
        iconClassName:
          "text-violet-700",
        iconBackgroundClassName:
          "bg-violet-50",
      };
  }
}

async function safelyReadJson(
  response: Response,
): Promise<unknown | null> {
  const contentType =
    response.headers.get("content-type") ??
    "";

  if (
    !contentType.includes(
      "application/json",
    )
  ) {
    return null;
  }

  try {
    return await response.json();
  } catch {
    return null;
  }
}

/* =========================================================
 * EMPTY STATE
 * ======================================================= */

function EmptyNotificationsState() {
  return (
    <div className="px-5 py-10 text-center">
      <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-slate-100 text-slate-400">
        <Bell
          aria-hidden="true"
          className="size-6"
          strokeWidth={1.8}
        />
      </span>

      <p className="mt-4 text-[14px] font-bold text-slate-950">
        No notifications
      </p>

      <p className="mx-auto mt-1.5 max-w-[240px] text-[11px] leading-5 text-slate-500">
        Banking, security and account updates
        will appear here.
      </p>
    </div>
  );
}

/* =========================================================
 * NOTIFICATION ITEM
 * ======================================================= */

function NotificationItem({
  notification,
  isReading,
  onOpen,
}: {
  notification: BankingNotification;
  isReading: boolean;
  onOpen: (
    notification: BankingNotification,
  ) => void;
}) {
  const styles = getTypeStyles(
    notification.type,
  );

  const content = (
    <div
      className={cn(
        [
          "group flex items-start gap-3",
          "border-b border-slate-100",
          "px-4 py-3.5",
          "transition duration-200",
        ],
        notification.read
          ? "bg-white"
          : "bg-violet-50/45",
        notification.href &&
          "hover:bg-slate-50",
      )}
    >
      <span
        className={cn(
          [
            "mt-0.5 flex size-10 shrink-0",
            "items-center justify-center",
            "rounded-[13px]",
          ],
          styles.iconBackgroundClassName,
          styles.iconClassName,
        )}
      >
        {isReading ? (
          <LoaderCircle
            aria-hidden="true"
            className="size-4 animate-spin"
            strokeWidth={2}
          />
        ) : (
          <ShieldCheck
            aria-hidden="true"
            className="size-[18px]"
            strokeWidth={1.9}
          />
        )}
      </span>

      <div className="min-w-0 flex-1">
        <div className="flex items-start gap-2">
          <div className="min-w-0 flex-1">
            <p className="text-[12px] font-bold leading-5 text-slate-950">
              {notification.title}
            </p>

            {notification.description ? (
              <p className="mt-0.5 line-clamp-2 text-[10px] leading-4 text-slate-500">
                {notification.description}
              </p>
            ) : null}
          </div>

          {!notification.read ? (
            <span
              aria-label="Unread notification"
              className={cn(
                "mt-1.5 size-2 shrink-0 rounded-full",
                styles.dotClassName,
              )}
            />
          ) : null}
        </div>

        <div className="mt-2 flex items-center justify-between gap-3">
          {notification.createdAtLabel ? (
            <p className="truncate text-[9px] font-medium text-slate-400">
              {notification.createdAtLabel}
            </p>
          ) : (
            <span />
          )}

          {notification.href ? (
            <ChevronRight
              aria-hidden="true"
              className="size-3.5 shrink-0 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-violet-600"
              strokeWidth={2}
            />
          ) : null}
        </div>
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
        href={notification.href}
        onClick={() =>
          onOpen(notification)
        }
        className="block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-violet-500/30"
      >
        {content}
      </Link>
    );
  }

  return (
    <button
      type="button"
      onClick={() =>
        onOpen(notification)
      }
      className="block w-full text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-violet-500/30"
    >
      {content}
    </button>
  );
}

/* =========================================================
 * MAIN COMPONENT
 * ======================================================= */

export function NotificationButton({
  notifications = [],
  unreadCount,
  notificationsHref = "/notifications",
  markAsReadEndpoint =
    "/api/notifications",
  markAllAsReadEndpoint =
    "/api/notifications/read-all",
  showMarkAllAsRead = true,
  onNotificationRead,
  onAllNotificationsRead,
  className,
  buttonClassName,
  menuClassName,
}: NotificationButtonProps) {
  const menuId = useId();

  const buttonRef =
    useRef<HTMLButtonElement>(null);

  const menuRef =
    useRef<HTMLDivElement>(null);

  const [open, setOpen] =
    useState(false);

  const [localNotifications, setLocalNotifications] =
    useState<readonly BankingNotification[]>(
      notifications,
    );

  const [readingNotificationId, setReadingNotificationId] =
    useState<string | null>(null);

  const [isMarkingAllAsRead, setIsMarkingAllAsRead] =
    useState(false);

  const [actionError, setActionError] =
    useState<string | null>(null);

  useEffect(() => {
    setLocalNotifications(notifications);
  }, [notifications]);

  const calculatedUnreadCount =
    useMemo(
      () =>
        localNotifications.reduce(
          (total, notification) =>
            notification.read
              ? total
              : total + 1,
          0,
        ),
      [localNotifications],
    );

  const effectiveUnreadCount = Math.max(
    0,
    unreadCount ??
      calculatedUnreadCount,
  );

  useEffect(() => {
    if (!open) {
      return;
    }

    function handleOutsideClick(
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

  function updateNotificationLocally(
    notificationId: string,
  ): void {
    setLocalNotifications(
      (currentNotifications) =>
        currentNotifications.map(
          (notification) =>
            notification.id ===
            notificationId
              ? {
                  ...notification,
                  read: true,
                }
              : notification,
        ),
    );
  }

  async function markNotificationAsRead(
    notification: BankingNotification,
  ): Promise<void> {
    if (notification.read) {
      return;
    }

    setActionError(null);
    setReadingNotificationId(
      notification.id,
    );

    updateNotificationLocally(
      notification.id,
    );

    try {
      await onNotificationRead?.(
        notification.id,
      );

      if (!onNotificationRead) {
        const response = await fetch(
          `${markAsReadEndpoint}/${encodeURIComponent(
            notification.id,
          )}/read`,
          {
            method: "PATCH",
            credentials: "same-origin",
            cache: "no-store",
            headers: {
              Accept:
                "application/json",
            },
          },
        );

        await safelyReadJson(response);

        if (!response.ok) {
          throw new Error(
            "Unable to mark notification as read.",
          );
        }
      }
    } catch {
      setLocalNotifications(
        (currentNotifications) =>
          currentNotifications.map(
            (currentNotification) =>
              currentNotification.id ===
              notification.id
                ? {
                    ...currentNotification,
                    read: false,
                  }
                : currentNotification,
          ),
      );

      setActionError(
        "The notification could not be updated.",
      );
    } finally {
      setReadingNotificationId(null);
    }
  }

  async function handleNotificationOpen(
    notification: BankingNotification,
  ): Promise<void> {
    await markNotificationAsRead(
      notification,
    );

    if (notification.href) {
      setOpen(false);
    }
  }

  async function handleMarkAllAsRead(): Promise<void> {
    if (
      isMarkingAllAsRead ||
      effectiveUnreadCount === 0
    ) {
      return;
    }

    setActionError(null);
    setIsMarkingAllAsRead(true);

    const previousNotifications =
      localNotifications;

    setLocalNotifications(
      (currentNotifications) =>
        currentNotifications.map(
          (notification) => ({
            ...notification,
            read: true,
          }),
        ),
    );

    try {
      await onAllNotificationsRead?.();

      if (!onAllNotificationsRead) {
        const response = await fetch(
          markAllAsReadEndpoint,
          {
            method: "PATCH",
            credentials: "same-origin",
            cache: "no-store",
            headers: {
              Accept:
                "application/json",
            },
          },
        );

        await safelyReadJson(response);

        if (!response.ok) {
          throw new Error(
            "Unable to mark all notifications as read.",
          );
        }
      }
    } catch {
      setLocalNotifications(
        previousNotifications,
      );

      setActionError(
        "Notifications could not be updated.",
      );
    } finally {
      setIsMarkingAllAsRead(false);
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
        aria-label={
          effectiveUnreadCount > 0
            ? `${effectiveUnreadCount} unread notifications`
            : "Notifications"
        }
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => {
          setActionError(null);

          setOpen(
            (currentOpen) =>
              !currentOpen,
          );
        }}
        className={cn(
          [
            "relative flex size-10",
            "items-center justify-center",
            "rounded-full",
            "border border-slate-200",
            "bg-white text-slate-600",
            "shadow-sm",
            "transition duration-200",
            "hover:border-violet-200",
            "hover:bg-violet-50",
            "hover:text-violet-700",
            "focus-visible:outline-none",
            "focus-visible:ring-2",
            "focus-visible:ring-violet-500/35",
          ],
          open &&
            "border-violet-200 bg-violet-50 text-violet-700",
          buttonClassName,
        )}
      >
        <Bell
          aria-hidden="true"
          className="size-[19px]"
          strokeWidth={1.9}
        />

        {effectiveUnreadCount > 0 ? (
          <span
            aria-hidden="true"
            className={[
              "absolute -right-1 -top-1",
              "flex min-h-[17px] min-w-[17px]",
              "items-center justify-center",
              "rounded-full bg-red-500",
              "px-1",
              "text-[8px] font-extrabold",
              "leading-none text-white",
              "ring-2 ring-white",
            ].join(" ")}
          >
            {formatNotificationCount(
              effectiveUnreadCount,
            )}
          </span>
        ) : null}
      </button>

      {open ? (
        <div
          ref={menuRef}
          id={menuId}
          role="menu"
          aria-label="Banking notifications"
          className={cn(
            [
              "absolute right-0",
              "top-[calc(100%+12px)]",
              "z-[80]",
              "w-[min(370px,calc(100vw-24px))]",
              "overflow-hidden",
              "rounded-[20px]",
              "border border-slate-200",
              "bg-white",
              "shadow-[0_24px_70px_rgba(15,23,42,0.16)]",
            ],
            menuClassName,
          )}
        >
          <div className="flex items-center justify-between gap-4 border-b border-slate-100 px-4 py-4">
            <div className="min-w-0">
              <p className="text-[15px] font-extrabold tracking-[-0.02em] text-slate-950">
                Notifications
              </p>

              <p className="mt-0.5 text-[10px] text-slate-500">
                {effectiveUnreadCount > 0
                  ? `${effectiveUnreadCount} unread notification${
                      effectiveUnreadCount === 1
                        ? ""
                        : "s"
                    }`
                  : "You are all caught up"}
              </p>
            </div>

            {showMarkAllAsRead &&
            effectiveUnreadCount > 0 ? (
              <button
                type="button"
                disabled={
                  isMarkingAllAsRead
                }
                onClick={() =>
                  void handleMarkAllAsRead()
                }
                className={[
                  "inline-flex min-h-9",
                  "shrink-0 items-center",
                  "gap-1.5 rounded-full",
                  "bg-violet-50 px-3",
                  "text-[9px] font-bold",
                  "text-violet-700",
                  "transition",
                  "hover:bg-violet-100",
                  "focus-visible:outline-none",
                  "focus-visible:ring-2",
                  "focus-visible:ring-violet-500/30",
                  "disabled:cursor-not-allowed",
                  "disabled:opacity-60",
                ].join(" ")}
              >
                {isMarkingAllAsRead ? (
                  <LoaderCircle
                    aria-hidden="true"
                    className="size-3.5 animate-spin"
                    strokeWidth={2}
                  />
                ) : (
                  <CheckCheck
                    aria-hidden="true"
                    className="size-3.5"
                    strokeWidth={2}
                  />
                )}

                Mark all as read
              </button>
            ) : (
              <span className="flex size-9 items-center justify-center rounded-full bg-violet-50 text-violet-700">
                <Bell
                  aria-hidden="true"
                  className="size-4"
                  strokeWidth={2}
                />
              </span>
            )}
          </div>

          {actionError ? (
            <div
              role="alert"
              className="border-b border-red-100 bg-red-50 px-4 py-2.5 text-[10px] font-medium text-red-700"
            >
              {actionError}
            </div>
          ) : null}

          <div className="max-h-[360px] overflow-y-auto overscroll-contain">
            {localNotifications.length >
            0 ? (
              localNotifications
                .slice(0, 8)
                .map((notification) => (
                  <NotificationItem
                    key={notification.id}
                    notification={
                      notification
                    }
                    isReading={
                      readingNotificationId ===
                      notification.id
                    }
                    onOpen={(selectedNotification) =>
                      void handleNotificationOpen(
                        selectedNotification,
                      )
                    }
                  />
                ))
            ) : (
              <EmptyNotificationsState />
            )}
          </div>

          <Link
            href={notificationsHref}
            role="menuitem"
            onClick={() =>
              setOpen(false)
            }
            className={[
              "flex min-h-12",
              "items-center justify-center",
              "gap-2 border-t",
              "border-slate-100 px-4",
              "text-[11px] font-bold",
              "text-violet-700",
              "transition",
              "hover:bg-violet-50",
              "focus-visible:outline-none",
              "focus-visible:ring-2",
              "focus-visible:ring-inset",
              "focus-visible:ring-violet-500/30",
            ].join(" ")}
          >
            View all notifications

            <ChevronRight
              aria-hidden="true"
              className="size-4"
              strokeWidth={2}
            />
          </Link>
        </div>
      ) : null}
    </div>
  );
}

export default NotificationButton;