import { redirect } from "next/navigation";

export default function NewChemicalRoute() {
  redirect("/admin?section=chemicals");
}
