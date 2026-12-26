import { dbPool } from "../../common/dbclient.ts";
import { sql } from "../../common/statement.ts";
export type SampleUserInfo = { user_id: number; email: string; nickname: string | null; is_deleted?: boolean };
export type UserWithRole = SampleUserInfo & { role_id_list: string[] };
export function getUserRoleNameList(userId: number) {
  const queryable = sql<UserWithRole>`
SELECT
  u.id AS user_id,
  email,
  nickname,
  (SELECT COALESCE(json_agg(role_id),'[]') FROM user_role_bind WHERE user_id=u.id) AS role_id_list
  FROM public.user u
    WHERE NOT u.is_deleted AND u.id=${userId}`;

  return dbPool.query(queryable).firstRow();
}
export function getValidUserSampleInfoByUserId(userId: number) {
  const queryable = sql<SampleUserInfo>`SELECT id AS user_id,email,nickname,is_deleted FROM public.user WHERE id=${userId}`;
  return dbPool.query(queryable).firstRow();
}
