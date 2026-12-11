const LABELS: Record<string, string> = {
  "auth.admin_created": "Admin account created",
  "auth.login": "Logged in",
  "auth.logout": "Logged out",
  "auth.logout_all": "Logged out on all devices",
  "auth.password_failed": "Wrong password",
  "auth.code_failed": "Wrong login code",
  "content.save": "Website text saved",
  "data.export": "Backup downloaded",
  "media.assign": "Image placed on the site",
  "media.create": "Image uploaded",
  "media.replace": "Image replaced",
  "media.update": "Image details saved",
  "media.delete": "Image deleted",
  "media.restore_trash": "Image restored from the trash",
  "message.restore_trash": "Message restored from the trash",
  "project.restore_trash": "Project restored from the trash",
  "message.status": "Message status changed",
  "message.archive": "Message archived or unarchived",
  "message.delete": "Message deleted",
  "message.read": "Message opened",
  "message.reply": "Reply sent",
  "project.create": "Project created",
  "project.update": "Project saved",
  "project.duplicate": "Project duplicated",
  "project.delete": "Project deleted",
  "project.restore": "Older version restored",
  "project.reorder": "Project order changed",
  "resume.upload": "Résumé PDF uploaded",
  "resume.delete": "Résumé PDF removed",
  "settings.inbox": "Message settings saved",
};

/** Plain words for an audit action; unknown ones fall back to their own name. */
export const actionLabel = (action: string) => {
  const s = LABELS[action] ?? action.replace(/[._]/g, " ");
  return s[0].toUpperCase() + s.slice(1);
};

const fmt = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Asia/Kolkata",
});
export const formatDate = (d: Date) => fmt.format(d);
