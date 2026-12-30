export type AppRole = "ADMIN" | "MANAGER" | "LAB_ASSISTANT" | "MEMBER";

export interface AuthUser {
  userId: string;
  role: AppRole;
  accountType?: "USER" | "ADMIN";
}

export function getHomeRouteByRole(role?: string): string {
  switch (role?.toUpperCase()) {
    case "ADMIN":
      return "/admin";
    case "MANAGER":
      return "/manager";
    case "LAB_ASSISTANT":
      return "/lab";
    case "MEMBER":
    default:
      return "/chemicals";
  }
}

export const chemicalPermissions = {
  canList: (role?: string) => Boolean(role),
  canViewById: (role?: string) =>
    role === "ADMIN" || role === "MANAGER" || role === "LAB_ASSISTANT",
  canMutateOrManageHazards: (role?: string) =>
    role === "ADMIN" || role === "MANAGER",
};