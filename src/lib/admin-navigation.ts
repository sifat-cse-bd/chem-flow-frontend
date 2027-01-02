export const ADMIN_MENU_ITEMS = [
  {
    section: "dashboard",
    label: "Dashboard",
    description: "Admin workspace overview and quick links.",
    status: "ready",
  },
  {
    section: "chemicals",
    label: "Chemical management",
    description: "Manage the chemical catalog, hazard tags, and catalog records.",
    status: "ready",
  },
  {
    section: "equipment",
    label: "Equipment management",
    description: "Manage equipment records, units, maintenance, and usage.",
    status: "pending",
  },
  {
    section: "inventory",
    label: "Chemical inventory",
    description: "Receive containers, import stock, and track stock movements.",
    status: "pending",
  },
  {
    section: "bookings",
    label: "Booking approvals",
    description: "Review requests, make decisions, and manage lab check-ins.",
    status: "pending",
  },
  {
    section: "schedule",
    label: "Lab schedule",
    description: "Create, update, and remove bookable lab slots.",
    status: "pending",
  },
  {
    section: "verification",
    label: "Member verification",
    description: "Review member profiles and submitted verification documents.",
    status: "pending",
  },
  {
    section: "storage",
    label: "Storage management",
    description: "Manage storage locations and chemical placements.",
    status: "pending",
  },
  {
    section: "safety",
    label: "Safety management",
    description: "Review safety warnings, hazard records, and compatibility rules.",
    status: "pending",
  },
  {
    section: "users",
    label: "Staff management",
    description: "Create and manage manager and lab assistant accounts.",
    status: "ready",
  },
  {
    section: "consumers",
    label: "Consumer management",
    description: "Search member accounts, control access, and preserve removed records.",
    status: "ready",
  },
  {
    section: "audit",
    label: "Audit logs",
    description: "Review administrative and staff activity history.",
    status: "pending",
  },
  {
    section: "settings",
    label: "Settings",
    description: "View workspace connection configuration.",
    status: "ready",
  },
] as const;

export type AdminSection = (typeof ADMIN_MENU_ITEMS)[number]["section"];
