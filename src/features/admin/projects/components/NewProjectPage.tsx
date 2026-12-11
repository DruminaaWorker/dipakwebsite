import { csrfToken, requireAdmin } from "@/features/admin/auth";
import { PageHeader } from "@/features/admin/shared/ui";
import type { ProjectFormValues } from "../schema";
import ProjectForm from "./ProjectForm";

const EMPTY: ProjectFormValues = {
  slug: "",
  name: "",
  category: "",
  type: "",
  year: "",
  role: "",
  stack: [],
  featured: false,
  desc: "",
  overview: "",
  problem: "",
  goals: [],
  approach: "",
  design: "",
  dev: "",
  arch: [],
  features: [],
  challenges: [],
  results: "",
  resList: [],
  publish: "draft",
};

export default async function NewProjectPage() {
  const s = await requireAdmin();
  return (
    <div className="flex flex-col gap-7">
      <PageHeader
        title="New project"
        note="Save it as a draft first. You can add images after the first save."
        back={{ href: "/admin/projects", label: "Projects" }}
      />
      <ProjectForm csrf={csrfToken(s)} initial={EMPTY} />
    </div>
  );
}
