import { redirect } from "next/navigation";

export const instant = false;

export default function NewChemicalRoute() {
  redirect("/admin?section=chemicals");
}
