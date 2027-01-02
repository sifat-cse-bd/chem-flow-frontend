import type { ReactNode } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import AdminShell from "@/components/admin/AdminShell";
import { getPostAuthRoute, type AppRole } from "@/lib/auth";

export const instant = false;

const ACCESS_COOKIE_NAME = "access_token";
const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
).replace(/\/$/, "");

interface CurrentUser {
  role: AppRole;
  profileComplete?: boolean;
}

async function requireAdminSession(): Promise<void> {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get(ACCESS_COOKIE_NAME)?.value;

  if (!accessToken) redirect("/login");

  const response = await fetch(`${API_URL}/auth/me`, {
    method: "GET",
    headers: { Cookie: `${ACCESS_COOKIE_NAME}=${accessToken}` },
    cache: "no-store",
  });

  if (response.status === 401) redirect("/login");
  if (!response.ok) redirect("/chemicals");

  const user = (await response.json()) as CurrentUser;
  if (user.role !== "ADMIN") redirect(getPostAuthRoute(user));
}

export default async function AdminLayout({
  children,
}: {
  children: ReactNode;
}) {
  await requireAdminSession();
  return <AdminShell>{children}</AdminShell>;
}
