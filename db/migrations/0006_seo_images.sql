begin;

-- Adds share (Open Graph) image slots: one per page, and "og" per project.
alter table media_slots drop constraint media_slots_slot_check;
alter table media_slots add constraint media_slots_slot_check check (
  slot ~ '^(project:[0-9a-f-]{36}:(hero|shot-1|shot-2|og)|portrait|gallery:[0-9]{2}|chapter:[0-9]{2}|og:(home|work|experience|about|contact|resume))$'
);

commit;
