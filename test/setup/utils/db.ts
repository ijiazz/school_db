import { createIJiaDb } from "@ijia/school-db/testlib";
import { DB_CONNECT_INFO, PUBLIC_DB_NAME } from "@test/utils/db.ts";
import { connectFromNet } from "@asla/pg";
import { sql } from "@/common/sql.ts";
export async function initPublicDB() {
  await using conn = await connectFromNet(DB_CONNECT_INFO);

  const q = sql<[["connections", number]]>`
    SELECT count(*)::INT AS connections
    FROM pg_stat_activity WHERE datname = ${PUBLIC_DB_NAME}`;
  const info = await conn.query(q).row();
  if (info.connections) {
    console.log("跳过初始化公共数据库");
    return;
  }
  console.log("初始化公共数据库");
  await createIJiaDb(DB_CONNECT_INFO, PUBLIC_DB_NAME, { dropIfExists: true, test: true });
}
