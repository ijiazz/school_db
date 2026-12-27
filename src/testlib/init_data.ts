import { DbClassCreate, PUBLIC_CLASS_ROOT_ID } from "@ijia/school-db/db";
import { dbPool } from "../query/dbclient.ts";
import { insertIntoValues, sql } from "../common/sql.ts";

export async function initPublicClass() {
  const list: DbClassCreate[] = [];
  for (let i = 1; i <= 29; i++) {
    list.push({ class_name: `JiaJia-${i}`, description: `${i} 群`, parent_class_id: PUBLIC_CLASS_ROOT_ID });
  }
  const q = sql.create(insertIntoValues("class", list).onConflict(["id"]).doNotThing().genSql());
  const inserted = await dbPool.query(q).rowCount();

  console.log(`新增${inserted}个班级`);
}

export function initRoles() {
  const sql = insertIntoValues("role", [
    { id: "root", role_name: "超级管理员", description: "超级管理员" },
    { id: "admin", role_name: "管理员", description: "管理员" },
  ]);

  return sql.genSql();
}
