import type { Solution } from "@/content/schema";

const SHAPES: Record<Solution["icon"], React.ReactNode> = {
  truck: (
    <>
      <path d="M2 6h11v10H2z" />
      <path d="M13 9.5h4l3.5 3.5v3H13z" />
      <circle cx="6" cy="17.5" r="1.8" />
      <circle cx="17" cy="17.5" r="1.8" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3.2 2.2" />
    </>
  ),
  chart: (
    <>
      <path d="M3 20h18" />
      <path d="M5 16l4-5 4 3 6-7" />
      <path d="M15 7h4v4" />
    </>
  ),
  smile: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M8.5 14.5c1 1.3 2.2 2 3.5 2s2.5-.7 3.5-2" />
      <path d="M9 9.5v1" />
      <path d="M15 9.5v1" />
    </>
  ),
  cash: (
    <>
      <rect x="2" y="6" width="20" height="12" rx="1.5" />
      <circle cx="12" cy="12" r="2.8" />
      <path d="M6 10v4" />
      <path d="M18 10v4" />
    </>
  ),
  signpost: (
    <>
      <path d="M12 3v18" />
      <path d="M5 5.5h11l3 2.5-3 2.5H5z" />
      <path d="M19 13H8l-3 2.5L8 18h11z" />
    </>
  ),
};

export default function SolutionIcon({ name }: { name: Solution["icon"] }) {
  return (
    <svg
      aria-hidden="true"
      width="40"
      height="40"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {SHAPES[name]}
    </svg>
  );
}
