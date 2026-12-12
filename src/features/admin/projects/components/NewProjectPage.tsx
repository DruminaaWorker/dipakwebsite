import { csrfToken, requireAdmin } from "@/features/admin/auth";
import { cardClass } from "@/features/admin/shared/ui";
import { EMPTY_PROJECT } from "../form";
import ProjectForm from "./ProjectForm";

export default async function NewProjectPage() {
  const s = await requireAdmin();
  return (
    <>
      <h1 className="sr-only">New project</h1>
      <ProjectForm csrf={csrfToken(s)} initial={EMPTY_PROJECT}>
        <p className={`${cardClass} text-muted m-0 p-4 text-[12.5px]`}>
          You can add images after the first save.
        </p>
      </ProjectForm>
    </>
  );
}
