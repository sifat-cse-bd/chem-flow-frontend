import type { AppRole } from "@/lib/auth";

export interface NavItem {
  label: string;
  href: string;
  roles: AppRole[];
}

export const NAV_ITEMS: NavItem[] = [
  { label: "Dashboard", href: "/dashboard", roles: ["ADMIN", "MANAGER", "LAB_ASSISTANT", "MEMBER"] },
  { label: "Chemicals", href: "/chemicals", roles: ["ADMIN", "MANAGER", "LAB_ASSISTANT", "MEMBER"] },
  { label: "Equipment", href: "/equipment", roles: ["ADMIN", "MANAGER", "LAB_ASSISTANT"] },
  { label: "Verification", href: "/verification", roles: ["ADMIN", "LAB_ASSISTANT", "MEMBER"] },
  { label: "Reports", href: "/reports", roles: ["ADMIN", "MANAGER"] },
  { label: "Users", href: "/admin?section=users", roles: ["ADMIN"] },
  { label: "Settings", href: "/admin?section=settings", roles: ["ADMIN"] },
];

export function getNavForRole(role: AppRole): NavItem[] {
  return NAV_ITEMS.filter((item) => item.roles.includes(role));
}