import { cardClass, h2Class } from "@/features/admin/shared/ui";
import { getAssignments, listMedia } from "../server/queries";
import { PROJECT_IMAGES, projectSlot } from "../slots";
import MediaPicker from "./MediaPicker";

const LABELS = {
  hero: "Main image (cards and top of the page)",
  "shot-1": "Screenshot 1",
  "shot-2": "Screenshot 2",
  og: "Link preview image (optional)",
};

/** Image pickers for one project. The caller has already checked the admin session. */
export default async function ProjectImages({
  projectId,
  csrf,
}: {
  projectId: string;
  csrf: string;
}) {
  const [items, assigned] = await Promise.all([listMedia(), getAssignments()]);
  const options = items.map(({ id, src, alt }) => ({ id, src, alt }));
  return (
    <section className="flex flex-col gap-4">
      <h2 className={h2Class}>Images</h2>
      <div className={`${cardClass} divide-ink/10 divide-y`}>
        {PROJECT_IMAGES.map((name) => (
          <MediaPicker
            key={name}
            slot={projectSlot(projectId, name)}
            label={LABELS[name]}
            options={options}
            current={assigned[projectSlot(projectId, name)]}
            csrf={csrf}
          />
        ))}
      </div>
    </section>
  );
}
