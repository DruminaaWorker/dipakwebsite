import Link from "next/link";
import { csrfToken, requireAdmin } from "@/features/admin/auth";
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
    <div className="flex flex-col gap-8">
      <Link href="/admin/projects" className="mono-label hover:text-accent w-max text-[13px]">
        ← Projects
      </Link>
      <h1 className="headline text-[clamp(40px,5vw,72px)] uppercase">New project</h1>
      <ProjectForm csrf={csrfToken(s)} initial={EMPTY} />
    </div>
  );
}
