import Link from "next/link";
import { csrfToken, requireAdmin } from "@/features/admin/auth";
import { PageHeader } from "@/features/admin/shared/ui";
import {
  CONTENT_GROUPS,
  FIXED_LENGTH,
  HOME_BLOCK,
  SECTIONS,
  sectionTitle,
  tabId,
  type SectionKey,
} from "../sections";
import { getSection, sectionHistory } from "../server/queries";
import { resumeInfo } from "../server/resume";
import ResumePdf from "./ResumePdf";
import SectionCards, { type CardData } from "./SectionCards";

// Plain JSON for the client: section values are already JSON, this drops readonly types.
const plain = <T,>(v: unknown) => JSON.parse(JSON.stringify(v)) as T;

/** Cards for the given sections, with their save history. */
export async function cardsFor(keys: SectionKey[]): Promise<CardData[]> {
  const [values, history] = await Promise.all([
    Promise.all(keys.map((k) => getSection(k))),
    sectionHistory(keys),
  ]);
  return keys.map((k, i) => ({
    sectionKey: k,
    title: sectionTitle(k),
    value: plain(values[i]),
    shape: plain(SECTIONS[k].fallback),
    fixed: FIXED_LENGTH.includes(k),
    ...history[k],
    homeBlock: HOME_BLOCK[k],
  }));
}

export default async function ContentPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string | string[] }>;
}) {
  const s = await requireAdmin();
  const { tab } = await searchParams;
  const [group, keys] = CONTENT_GROUPS.find(([g]) => tabId(g) === tab) ?? CONTENT_GROUPS[0];
  const id = tabId(group);
  const isHome = keys.includes("home.sections");
  const [cards, home, pdf] = await Promise.all([
    cardsFor(keys.filter((k) => k !== "home.sections")),
    isHome ? getSection("home.sections") : undefined,
    id === "resume" ? resumeInfo() : null,
  ]);
  const csrf = csrfToken(s);
  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="Website text"
        note="Saving updates the live site. Every section keeps its earlier versions."
      />
      {/* The border sits on a wrapper: inside the scrolling bar, the tab underline would add a vertical scrollbar. */}
      <div className="border-line border-b">
        <nav aria-label="Website text pages" className="flex gap-1 overflow-x-auto">
          {CONTENT_GROUPS.map(([g]) => (
            <Link
              key={g}
              href={`/admin/content?tab=${tabId(g)}`}
              aria-current={g === group ? "page" : undefined}
              className="text-muted hover:text-ink aria-[current=page]:border-accent aria-[current=page]:text-ink flex h-10 items-center border-b-2 border-transparent px-3 text-[13.5px] whitespace-nowrap"
            >
              {g}
            </Link>
          ))}
        </nav>
      </div>
      <SectionCards key={id} cards={cards} home={home && plain(home)} csrf={csrf}>
        {id === "resume" && <ResumePdf info={pdf} csrf={csrf} />}
      </SectionCards>
    </div>
  );
}
