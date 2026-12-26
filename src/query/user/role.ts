import { sql } from "../../common/statement.ts";
export type Role = { id: string; description?: string; roleName: string };
export function createRole(role: Role) {
  return sql<{
    id: string;
  }>`INSERT INTO role(id,description,role_name) VALUES (${role.id},${role.description ?? null},${role.roleName}) RETURNING id`;
}
export function addRoleToUser(userId: number, roleId: string) {
  return sql`INSERT INTO user_role_bind(user_id,role_id) VALUES (${userId},${roleId}) ON CONFLICT(user_id,role_id) DO NOTHING`;
}
export function deleteUserRole(userId: number, roleId: string) {
  return sql`DELETE FROM user_role_bind WHERE user_id=${userId} AND role_id=${roleId}`;
}
