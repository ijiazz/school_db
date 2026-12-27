import { sql, statement } from "@/common/statement.ts";
import { dbPool } from "@/query/dbclient.ts";
import { test } from "@test/fixtures/db_connect.ts";
import { insertIntoValues, v } from "@/common/sql.ts";
import { expect } from "vitest";
import { type DbReviewCreate, ReviewTargetType } from "@ijia/school-db/db";
import { newTestUser } from "@/testlib/create_user.ts";
import { dbfn } from "@ijia/school-db/query";

const f = dbfn;

test("review_commit", async function ({ publicDbPool }) {
  const id = await createReviewRecord(ReviewTargetType.post);
  const { id: u1 } = await newTestUser("user1");
  const { id: u2 } = await newTestUser("user2");
  const { id: u3 } = await newTestUser("user3");

  const f1 = await f.review_commit(id, u1, true, null);
  expect(f1).toBe(1);

  await expect(f.review_commit(id, u1, true, null), "同一个用户不能重复提交审核").rejects.toThrowError();
  const f3 = await f.review_commit(id, u2, true, null);
  expect(f3).toBe(2);

  const res = await publicDbPool.query(sql`SELECT pass_count, reject_count FROM review WHERE id = ${id}`).row();
  console.log(res);

  const f4 = await f.review_commit(id, u3, false, null);
  expect(f4).toBe(1);
});

function createReviewRecord(type: ReviewTargetType) {
  const sq = insertIntoValues("review", { target_type: type, info: {} } satisfies DbReviewCreate).returning("id");
  return dbPool
    .query(statement<{ id: number }>(sq))
    .row()
    .then((r) => r.id);
}
