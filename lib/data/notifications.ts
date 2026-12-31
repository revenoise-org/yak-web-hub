import "server-only";
import { randomUUID } from "node:crypto";
import { usersWho } from "@/lib/hub/recipients";
import type { Action, Section } from "@/lib/permissions/types";
import { systemStore } from "./store";
import type { Id, Notification } from "./types";

/** Solo para lib/data. Las pantallas leen los avisos con `myNotifications`. */
type Notice = Pick<Notification, "text" | "path">;
const KEEP = 100;

export async function notify(userIds: Id[], notice: Notice): Promise<void> {
  if (!userIds.length) return;
  const createdAt = new Date().toISOString();
  const fresh = [...new Set(userIds)].map((userId) => ({ id: randomUUID(), userId, ...notice, createdAt }));
  await systemStore.add("notifications", fresh, (rows) => {
    const count = new Map<Id, number>();
    return rows.filter((n) => {
      count.set(n.userId, (count.get(n.userId) ?? 0) + 1);
      return count.get(n.userId)! <= KEEP;
    });
  });
}

export async function idsWho(section: Section, action: Action): Promise<Id[]> {
  const [users, levels] = await Promise.all([systemStore.read("users"), systemStore.read("levels")]);
  return usersWho(users, levels, section, action);
}

export async function notifyWho(section: Section, action: Action, notice: Notice, except?: Id): Promise<void> {
  await notify((await idsWho(section, action)).filter((id) => id !== except), notice);
}
