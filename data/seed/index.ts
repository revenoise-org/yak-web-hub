import type { FlyerSong } from "@/lib/flyers/songs";
import type {
  Activity, AgendaSettings, BankDetails, BarPromo, CatalogItem, Contact, HubAppearance, InnovationCost, ContactCategory, NightEvent, Slot, SlotResult, TalentProfile, VolunteerCount, Week, WeekGoal,
} from "@/lib/data/types";
import { media } from "@/client/content/media";
import type { AiReport, AlertRule, AuditEntry, Outage, ServiceStatus, SiteCheck, StoredKey, BrandFile, ListItem, ManualPromotion, IntegrationStatus, Invitation, Meeting, MessageTemplate, UsefulLink, WallComment, WallPost } from "@/lib/data/types";
import type { ChangeRequest, MediaFile, Notification, Preference, RequestComment, TableReservation, User, WebRecord } from "@/lib/data/types";
import type { Level } from "@/lib/permissions/types";
import * as agenda from "./agenda";
import * as docs from "./docs";
import { levels } from "./levels";
import { comments, notifications, requests, tables } from "./requests";
import { users } from "./users";
import { seedPages } from "@/client/content/pages";

/** Colecciones que se pueden guardar. Cada fase agrega las suyas. */
export interface Collections extends Record<string, unknown[]> {
  users: User[];
  levels: Level[];
  preferences: Preference[];
  web: WebRecord[];
  media: MediaFile[];
  tables: TableReservation[];
  requests: ChangeRequest[];
  comments: RequestComment[];
  notifications: Notification[];
  weeks: Week[];
  slots: Slot[];
  results: SlotResult[];
  goals: WeekGoal[];
  volunteers: VolunteerCount[];
  activities: Activity[];
  events: NightEvent[];
  catalog: CatalogItem[];
  promos: BarPromo[];
  agendaSettings: AgendaSettings[];
  appearance: HubAppearance[];
  innovation: InnovationCost[];
  songs: FlyerSong[];
  categories: ContactCategory[];
  contacts: Contact[];
  talents: TalentProfile[];
  bank: BankDetails[];
  links: UsefulLink[];
  messages: MessageTemplate[];
  lists: ListItem[];
  promotions: ManualPromotion[];
  meetings: Meeting[];
  wallPosts: WallPost[];
  wallComments: WallComment[];
  brandFiles: BrandFile[];
  invitations: Invitation[];
  integrations: IntegrationStatus[];
  audit: AuditEntry[];
  keys: StoredKey[];
  services: ServiceStatus[];
  siteChecks: SiteCheck[];
  outages: Outage[];
  alertRules: AlertRule[];
  reports: AiReport[];
}

export const seed: Collections = {
  users, levels, preferences: [],
  web: seedPages.map((page) => ({ slug: page.slug, rev: 0, published: page, versions: [] })),
  media, tables, requests, comments, notifications,
  ...agenda, ...docs,
  innovation: [{ id: "ic1", name: "Mejoras de la web", amount: 20_000, fromMonth: "2026-08" }, { id: "ic2", name: "Sesión de fotos", amount: 15_000, fromMonth: "2026-11", untilMonth: "2026-11" }],
  songs: [], appearance: [], invitations: [], integrations: [], audit: [], keys: [], services: [], siteChecks: [], outages: [], reports: [],
  alertRules: (["platform", "connection", "app", "security"] as const).map((id) => ({ id, active: true, userIds: ["u-super"], channels: ["hub"], minImpact: "major" })),
};
