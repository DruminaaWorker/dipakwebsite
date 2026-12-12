import {
  siAndroid,
  siExpress,
  siNextdotjs,
  siNodedotjs,
  siPostgresql,
  siReact,
  siSqlite,
} from "simple-icons";

const ICONS: Record<string, { path: string }> = {
  "Node.js": siNodedotjs,
  Express: siExpress,
  PostgreSQL: siPostgresql,
  React: siReact,
  "Next.js": siNextdotjs,
  "React Native": siReact,
  Android: siAndroid,
  SQLite: siSqlite,
};

/** Tech logo from simple-icons; tools without a logo (e.g. ExoPlayer) get a two-letter monogram. */
export function TechIcon({ name, size = 20 }: { name: string; size?: number }) {
  const icon = ICONS[name];
  if (icon)
    return (
      <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor" aria-hidden="true">
        <path d={icon.path} />
      </svg>
    );
  return (
    <span
      aria-hidden="true"
      className="inline-block flex-none rounded-full border border-current text-center tracking-normal"
      style={{ width: size, height: size, fontSize: size * 0.45, lineHeight: `${size - 2}px` }}
    >
      {name.replace(/[^A-Za-z0-9]/g, "").slice(0, 2)}
    </span>
  );
}

/** Rounded logo pills used in the case-study hero; they rise in one after another. */
export default function StackLogos({ stack }: { stack: string[] }) {
  return (
    <ul aria-label="Tech stack" className="flex flex-wrap gap-2">
      {stack.map((t, i) => (
        <li
          key={t}
          className="logo-pill mono-label border-paper/30 flex items-center gap-2 rounded-full border py-1.5 pr-3 pl-2 text-[11px] max-md:text-[12px]"
          style={{ animationDelay: `${0.5 + i * 0.09}s` }}
        >
          <span className="logo-ico inline-flex">
            <TechIcon name={t} size={16} />
          </span>
          {t}
        </li>
      ))}
    </ul>
  );
}
