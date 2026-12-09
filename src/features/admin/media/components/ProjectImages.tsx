import { getAssignments, listMedia } from "../server/queries";
import { PROJECT_IMAGES, projectSlot } from "../slots";
import MediaPicker from "./MediaPicker";

const LABELS = {
  hero: "Hero (cards and case-study header)",
  "shot-1": "Screenshot 1",
  "shot-2": "Screenshot 2",
  og: "Share image (link previews; 1200×630 crop). Empty = generated card",
};

/** Image pickers for one project. The caller has already checked the admin session. */
export default async function ProjectImages({ projectId, csrf }: { projectId: string; csrf: string }) {
  const [items, assigned] = await Promise.all([listMedia(), getAssignments()]);
  const options = items.map(({ id, src, alt }) => ({ id, src, alt }));
  return (
    <section className="flex max-w-[880px] flex-col gap-2">
      <h2 className="font-display m-0 text-[28px] font-semibold tracking-[-.02em]">Images</h2>
      <div>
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
