export const pad2 = (n: number) => String(n).padStart(2, "0");

// Safari lacks requestIdleCallback: fall back to a short timeout there.
export const onIdle = (cb: () => void, timeout: number): number =>
  typeof requestIdleCallback === "function"
    ? requestIdleCallback(cb, { timeout })
    : (setTimeout(cb, 1) as unknown as number);

export const cancelIdle = (id: number) =>
  typeof cancelIdleCallback === "function" ? cancelIdleCallback(id) : clearTimeout(id);

export const isCurrent = (pathname: string, href: string) =>
  href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);

/** Opens a WhatsApp chat with the number (stored as +countrycode and digits). */
export const whatsappLink = (number: string) => `https://wa.me/${number.replace(/\D/g, "")}`;
