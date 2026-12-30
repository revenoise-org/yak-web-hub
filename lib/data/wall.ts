import "server-only";
import { randomUUID } from "node:crypto";
import { can } from "@/lib/permissions/check";
import { audit } from "./audit";
import { authorize } from "./index";
import { notify } from "./notifications";
import { names } from "./people";
import { store } from "./store";
import type { Id } from "./types";

/** Muro de los dos equipos. No tiene relación con el del Hub de Revenoise. */
const SHOWN = 30;
const clean = (text: string) => {
  const out = text.trim().slice(0, 2000);
  if (!out) throw new Error("Texto vacío");
  return out;
};

export async function getWall() {
  const viewer = await authorize("wall", "view");
  const [posts, comments, people] = await Promise.all([store.read("wallPosts"), store.read("wallComments"), names()]);
  const canPost = can(viewer, "wall", "create"), any = can(viewer, "wall", "delete");
  const view = <T extends { authorId: Id }>(x: T) => ({ ...x, author: people.get(x.authorId) ?? "", canDelete: any || (canPost && x.authorId === viewer.user.id) });
  return {
    canPost,
    posts: posts.toSorted((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, SHOWN).map((p) => ({ ...view(p), comments: comments.filter((c) => c.postId === p.id).map(view) })),
  };
}
export type WallData = Awaited<ReturnType<typeof getWall>>;

export async function publish(text: string): Promise<void> {
  const { user } = await authorize("wall", "create");
  const post = { id: randomUUID(), authorId: user.id, text: clean(text), createdAt: new Date().toISOString() };
  await store.update("wallPosts", (rows) => [...rows, post]);
  await audit(user.id, "section_created", "wall");
}

/** Avisa a quien publicó y a quienes ya comentaron. */
export async function commentPost(postId: Id, text: string): Promise<void> {
  const { user } = await authorize("wall", "create");
  const post = (await store.read("wallPosts")).find((p) => p.id === postId);
  if (!post) throw new Error("La publicación ya no existe");
  const comment = { id: randomUUID(), postId, authorId: user.id, text: clean(text), createdAt: new Date().toISOString() };
  let others: Id[] = [];
  await store.update("wallComments", (rows) => { others = rows.filter((c) => c.postId === postId).map((c) => c.authorId); return [...rows, comment]; });
  await audit(user.id, "section_created", "wall");
  await notify([post.authorId, ...others].filter((id) => id !== user.id), { path: "/?wall=1", text: { es: `${user.firstName} comentó en el Wall`, en: `${user.firstName} commented on the Wall` } });
}

export async function removeFromWall(kind: "post" | "comment", id: Id): Promise<void> {
  const viewer = await authorize("wall", "view");
  const collection = kind === "post" ? "wallPosts" : "wallComments";
  const row = (await store.read(collection)).find((x) => x.id === id);
  if (!row) return;
  if (!can(viewer, "wall", "delete") && !(can(viewer, "wall", "create") && row.authorId === viewer.user.id)) throw new Error("Sin permiso para borrar");
  if (kind === "post") {
    await store.update("wallPosts", (rows) => rows.filter((x) => x.id !== id));
    await store.update("wallComments", (rows) => rows.filter((x) => x.postId !== id));
  } else await store.update("wallComments", (rows) => rows.filter((x) => x.id !== id));
  await audit(viewer.user.id, "section_deleted", "wall");
}
