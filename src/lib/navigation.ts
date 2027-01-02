import type { AppRole } from "@/lib/auth";
import { getHomeRouteByRole } from "@/lib/auth";

export interface NavItem {
  label: string;
  href: string;
  roles: AppRole[];
}

export const NAV_ITEMS: NavItem[] = [
  { label: "Dashboard", href: "/dashboard", roles: ["ADMIN", "MANAGER", "LAB_ASSISTANT", "MEMBER"] },
  { label: "Chemical catalog", href: "/chemicals", roles: ["ADMIN", "MANAGER", "LAB_ASSISTANT", "MEMBER"] },
];

export function getNavForRole(role: AppRole): NavItem[] {
  return NAV_ITEMS.filter((item) => item.roles.includes(role)).map((item) =>
    item.label === "Dashboard"
      ? { ...item, href: getHomeRouteByRole(role) }
      : item,
  );
}