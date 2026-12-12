import type { Group } from "@/content/schema";

/** Group name · items rows. Experience "Skills & tools" and About "Toolkit". */
export default function ToolkitList({ groups }: { groups: Group[] }) {
  return (
    <div className="border-b border-current/20">
      {groups.map((g) => (
        <div
          key={g.group}
          data-row
          data-fade
          className="relative grid grid-cols-1 items-baseline gap-[max(12px,2vw)] border-t border-current/20 py-[3vh] md:grid-cols-[minmax(220px,30%)_minmax(0,1fr)]"
        >
          <span data-rowt className="headline text-[clamp(32px,3.6vw,56px)]">
            {g.group}
          </span>
          <span className="text-[clamp(18px,1.6vw,22px)] leading-[1.5]">{g.items}</span>
        </div>
      ))}
    </div>
  );
}
