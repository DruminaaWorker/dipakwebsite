export const pad2 = (n: number) => String(n).padStart(2, "0");

export const isCurrent = (pathname: string, href: string) =>
  href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
