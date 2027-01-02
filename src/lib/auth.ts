export type AppRole = "ADMIN" | "MANAGER" | "LAB_ASSISTANT" | "MEMBER";

export interface AuthUser {
  userId: string;
  role: AppRole;
  accountType?: "USER" | "ADMIN";
  name?: string;
  email?: string;
  consumerType?: "STUDENT" | "RESEARCHER" | null;
  dateOfBirth?: string | null;
  profileComplete?: boolean;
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
      return "/dashboard";
  }
}

export function getPostAuthRoute(
  user: Pick<AuthUser, "role" | "profileComplete">,
): string {
  if (user.role === "MEMBER" && user.profileComplete === false) {
    return "/register/complete";
  }
  return getHomeRouteByRole(user.role);
}

export const chemicalPermissions = {
  canList: (role?: string) => Boolean(role),
  canViewById: (role?: string) =>
    role === "ADMIN" || role === "MANAGER" || role === "LAB_ASSISTANT",
  canMutateOrManageHazards: (role?: string) =>
    role === "ADMIN" || role === "MANAGER",
};