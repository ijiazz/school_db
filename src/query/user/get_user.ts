import { dbPool } from "../dbclient.ts";
import { sql } from "../../common/statement.ts";
/**
 * @deprecated  做独立鉴权服务后删除导出
 */
export type SampleUserInfo = {
	user_id: number;
	email: string;
	nickname: string | null;
	is_deleted?: boolean;
};
/**
 * @deprecated  做独立鉴权服务后删除导出
 */
export type UserWithRole = SampleUserInfo & { role_id_list: string[] };

/**
 * @deprecated  做独立鉴权服务后删除导出
 */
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
/**
 * @deprecated  做独立鉴权服务后删除导出
 */
export function getValidUserSampleInfoByUserId(userId: number) {
	const queryable = sql<SampleUserInfo>`SELECT id AS user_id,email,nickname,is_deleted FROM public.user WHERE id=${userId}`;
	return dbPool.query(queryable).firstRow();
}
