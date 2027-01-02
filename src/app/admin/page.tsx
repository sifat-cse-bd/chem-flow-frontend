import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import ChemicalList from "@/components/chemical/ChemicalList";
import MenuBar from "@/components/menubar/Menubar";

export const instant = false;

const sections = ["dashboard", "chemicals", "equipment", "users", "settings"] as const;
type AdminSection = (typeof sections)[number];

const ACCESS_COOKIE_NAME = "access_token";

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
).replace(/\/$/, "");

interface CurrentUser {
  userId: string;
  role: "ADMIN" | "MANAGER" | "LAB_ASSISTANT" | "MEMBER";
}

const sectionTitles: Record<AdminSection, string> = {
  dashboard: "Admin Dashboard",
  chemicals: "Chemicals",
  equipment: "Equipment",
  users: "Users",
  settings: "Workspace settings",
};

// Verify the HttpOnly cookie on the server so unauthorized users never see admin chrome
async function requireAdminSession(): Promise<CurrentUser> {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get(ACCESS_COOKIE_NAME)?.value;

  if (!accessToken) {
    redirect("/login");
  }

  const response = await fetch(`${API_URL}/auth/me`, {
    method: "GET",
    headers: {
      Cookie: `${ACCESS_COOKIE_NAME}=${accessToken}`,
    },
    cache: "no-store",
  });

  if (response.status === 401) {
    redirect("/login");
  }

  if (!response.ok) {
    redirect("/chemicals");
  }

  const user = (await response.json()) as CurrentUser;

  // Redirect non-admin authenticated roles away from /admin instead of looping to /login
  if (user.role !== "ADMIN") {
    redirect("/chemicals");
  }

  return user;
}

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ section?: string | string[] }>;
}) {
  await requireAdminSession();

  const params = await searchParams;
  const requestedSection = Array.isArray(params.section)
    ? params.section[0]
    : params.section;
  const activeSection: AdminSection = sections.includes(
    requestedSection as AdminSection
  )
    ? (requestedSection as AdminSection)
    : "chemicals";

  return (
    <div className="min-h-screen bg-slate-50 md:flex dark:bg-slate-950">
      <MenuBar activeSection={activeSection} />
      <main className="min-w-0 flex-1 p-6 sm:p-8">
        {activeSection === "chemicals" ? (
          <ChemicalList canManage />
        ) : (
          <AdminSectionContent section={activeSection} />
        )}
      </main>
    </div>
  );
}

function AdminSectionContent({ section }: { section: AdminSection }) {
  if (section === "dashboard") {
    return (
      <section>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          {sectionTitles.dashboard}
        </h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
          Choose a workspace section from the menu.
        </p>
        <Link
          href="/admin?section=chemicals"
          className="mt-5 inline-flex rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white"
        >
          Manage chemicals
        </Link>
      </section>
    );
  }

  return (
    <section>
      <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
        {sectionTitles[section]}
      </h1>
      {section === "settings" && (
        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600 dark:text-slate-400">
          This workspace uses one configured lab branch. Set NEXT_PUBLIC_API_URL
          in the frontend environment to connect to the ChemFlow API.
        </p>
      )}
    </section>
  );
}