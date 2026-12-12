import { SECURITY_RULES, csrfToken, requireAdmin, securityInfo } from "@/features/admin/auth";
import { Security } from "@/features/admin/auth/pages";
import { getInboxSettings } from "@/features/admin/inbox/server/service";
import { PageHeader } from "@/features/admin/shared/ui";
import { siteUrl } from "@/lib/seo";
import { getSection } from "../server/queries";
import SettingsScreen from "./SettingsScreen";

export default async function SettingsPage() {
  const s = await requireAdmin();
  const csrf = csrfToken(s);
  const [site, primary, menu, seo, inbox, info] = await Promise.all([
    getSection("site.settings"),
    getSection("site.primary_nav"),
    getSection("site.menu_nav"),
    getSection("seo.pages"),
    getInboxSettings(),
    securityInfo(s.adminId),
  ]);
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Settings"
        note="Site-wide details, menus, Google listings and sign-in security."
      />
      <SettingsScreen
        initial={{ site, primary, menu, seo, inbox }}
        csrf={csrf}
        host={new URL(siteUrl).host}
        security={<Security csrf={csrf} rules={SECURITY_RULES} {...info} />}
      />
    </div>
  );
}
