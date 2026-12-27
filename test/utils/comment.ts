import { sql } from "@/common/statement.ts";
import { dbPool } from "@/query/dbclient.ts";
import { newTestUser } from "@/testlib/create_user.ts";
import type { DbComment } from "@ijia/school-db/db";

type CommentRow = Pick<DbComment, "id" | "reply_count" | "is_root_reply_count"> & { is_delete: boolean };

export async function prepareComments() {
  const owner = await newTestUser("owner");
  const q = sql<{
    id: number;
  }>`INSERT INTO comment_tree (group_type, owner_id) VALUES ('post', ${owner.id}) RETURNING id`;
  const { id: treeId } = await dbPool.query(q).row();

  return {
    treeId,
    ownerId: owner.id,
  };
}

export async function getCommentRow(commentId: number): Promise<CommentRow | null> {
  const rows = await dbPool
    .query(sql<CommentRow>`SELECT id, reply_count, is_root_reply_count, is_delete FROM comment WHERE id = ${commentId}`)
    .rows();
  return rows[0] ?? null;
}

export async function getCommentTotal(treeId: number) {
  const { comment_total } = await dbPool
    .query(sql<{ comment_total: number }>`SELECT comment_total FROM comment_tree WHERE id = ${treeId}`)
    .row();
  return comment_total;
}
