/** Scopes the admin's dark colours (see [data-admin] in globals.css) to sign-in, panel and error screens. */
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div data-admin className="bg-paper text-ink min-h-svh">
      {children}
    </div>
  );
}
