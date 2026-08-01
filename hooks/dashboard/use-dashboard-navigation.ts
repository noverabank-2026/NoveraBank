"use client";

import {
  useCallback,
  useMemo,
  useTransition,
} from "react";
import {
  usePathname,
  useRouter,
} from "next/navigation";

import {
  DASHBOARD_ROUTES,
} from "@/lib/dashboard/constants";

export type DashboardRouteKey =
  keyof typeof DASHBOARD_ROUTES;

type NavigateOptions = {
  replace?: boolean;
  scroll?: boolean;
};

type UseDashboardNavigationResult = {
  pathname: string;
  isNavigating: boolean;
  routes: typeof DASHBOARD_ROUTES;
  navigateTo: (
    route: DashboardRouteKey | string,
    options?: NavigateOptions,
  ) => void;
  isActiveRoute: (
    route: DashboardRouteKey | string,
    exact?: boolean,
  ) => boolean;
  goBack: () => void;
};

function resolveRoute(
  route: DashboardRouteKey | string,
): string {
  if (
    route in DASHBOARD_ROUTES
  ) {
    return DASHBOARD_ROUTES[
      route as DashboardRouteKey
    ];
  }

  return route.startsWith("/")
    ? route
    : `/${route}`;
}

export function useDashboardNavigation():
UseDashboardNavigationResult {
  const router = useRouter();
  const pathname = usePathname();
  const [
    isNavigating,
    startTransition,
  ] = useTransition();

  const routes = useMemo(
    () => DASHBOARD_ROUTES,
    [],
  );

  const navigateTo = useCallback(
    (
      route: DashboardRouteKey | string,
      options: NavigateOptions = {},
    ) => {
      const href = resolveRoute(route);

      startTransition(() => {
        if (options.replace) {
          router.replace(href, {
            scroll: options.scroll ?? true,
          });
          return;
        }

        router.push(href, {
          scroll: options.scroll ?? true,
        });
      });
    },
    [router],
  );

  const isActiveRoute = useCallback(
    (
      route: DashboardRouteKey | string,
      exact = false,
    ): boolean => {
      const href = resolveRoute(route);

      if (exact) {
        return pathname === href;
      }

      return (
        pathname === href ||
        pathname.startsWith(`${href}/`)
      );
    },
    [pathname],
  );

  const goBack = useCallback(() => {
    router.back();
  }, [router]);

  return {
    pathname,
    isNavigating,
    routes,
    navigateTo,
    isActiveRoute,
    goBack,
  };
}

export default useDashboardNavigation;
