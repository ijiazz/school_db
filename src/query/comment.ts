import { dbPool } from "./dbclient.ts";
import type { DbComment } from "@ijia/school-db/db";
import { sql, insertIntoValues, DbColumns } from "../common/sql.ts";

export type CreateCommentOption = { userId: number; comment_tree_id: number; text: string; replyCommentId?: number };

export async function createComment(
  option: CreateCommentOption,
): Promise<{ id: number; error?: undefined } | { error: string; id?: undefined }> {
  const { userId, comment_tree_id, text, replyCommentId } = option;

  await using t = dbPool.begin("READ COMMITTED");
  let rootCommentId: number | undefined;
  if (replyCommentId !== undefined) {
    const q = sql<DbColumns<Pick<DbComment, "id" | "root_comment_id">>>`SELECT id, root_comment_id FROM comment
        WHERE id=${replyCommentId} AND comment_tree_id=${comment_tree_id} AND NOT is_delete
        LIMIT 1`;
    const parent = await t.query(q).firstRow();
    if (!parent) return { error: `parent comment "${replyCommentId}" 不存在` };
    rootCommentId = parent.root_comment_id ?? parent.id;
  }
  const q = sql`
    UPDATE comment_tree SET comment_total = comment_total + 1 WHERE id = ${comment_tree_id}`;
  const count = await t.query(q).rowCount();
  if (count === 0) {
    return { error: `comment tree "${comment_tree_id}" 不存在` };
  }

  const insert = insertIntoValues("comment", {
    content_text: text,
    comment_tree_id,
    user_id: userId,
    parent_comment_id: replyCommentId,
    root_comment_id: rootCommentId,
  })
    .returning("id")
    .genSql();
  const { id } = await t.query(sql.create<[["id", number]]>(insert)).row();

  if (replyCommentId !== undefined) {
    const incrementReplies = sql`
      UPDATE comment SET reply_count = reply_count + 1 WHERE id = ${replyCommentId}`;
    await t.query(incrementReplies).execute();
    const incrementRootReplies = sql`
      UPDATE comment SET is_root_reply_count = is_root_reply_count + 1 WHERE id = ${rootCommentId}`;
    await t.query(incrementRootReplies).execute();
  }

  await t.commit();
  return { id };
}
