import { dbPool } from "../query/dbclient.ts";
import { createUser } from "../query/user/create_user.ts";
import { v } from "@/common/sql.ts";
import { sql } from "@/common/sql.ts";

/** 获取数据库级别的自增唯一 ID */
export async function getUniqueIdFormDb() {
  return (await dbPool.query(sql<[["id", number]]>`SELECT nextval('test_id_seq')::int AS id`).row()).id;
}

/** 将角色绑定到用户，如果角色不存在，则创建 */
export async function bindUserRole(userId: number, rolesInput: Set<string> | string[]) {
  const roles = rolesInput instanceof Set ? rolesInput : new Set(rolesInput);
  const values = Array.from(roles).map((r) => ({ id: r }));
  const base2 = v.gen`WITH role_id(id) AS (
      VALUES ${new String(v.createExplicitValues(values, { id: { sqlType: "TEXT", assertJsType: "string" } }).text)}
    ), roles AS (
      INSERT INTO role (id) 
      SELECT role_id.id FROM role_id 
      ON CONFLICT (id) DO NOTHING
    )
    INSERT INTO user_role_bind(user_id, role_id)
    SELECT ${userId}, id AS role_id FROM role_id  
    `;
  await dbPool.query(sql.create(base2.genSql())).execute();
}

/**
 * 创建一个新的测试用户，并可选地绑定角色。
 * 邮箱会根据昵称和数据库生成的唯一 ID 自动生成。
 */
export async function newTestUser(nickname: string, option: PrepareUserOption = {}): Promise<TestUserInfo> {
  const nextId = await getUniqueIdFormDb();
  const email = `${nickname.toLowerCase()}${nextId}@ijiazz.cn`;
  const user = await createUser(dbPool, email, { nickname, password: option.password });
  if (!user) throw new Error(`邮箱 ${email} 已存在`);

  if (option.roles) await bindUserRole(user.user_id, option.roles);
  return { email, id: user.user_id, nickname, password: option.password };
}
export type TestUserInfo = {
  id: number;
  nickname: string;
  email: string;
  password?: string;
};

export type PrepareUserOption = {
  password?: string;
  roles?: Set<string> | string[]; // 角色
};
