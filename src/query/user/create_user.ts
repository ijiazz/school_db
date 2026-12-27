import { insertInto, withAs } from "@asla/yoursql";
import { insertIntoValues, sql } from "../../common/sql.ts";
import { SingleQueryOperation } from "@asla/pg";

//TODO 账号注销后重新注册 (is_deleted = true). 需要清除账号数据

export type CreateUserOption = {
  password?: string;
  salt?: string;
  nickname?: string;
  /** 指定用户 ID */
  id?: number;
};

/**
 * 创建用户。返回创建的用户 id, 如果用户已存在则返回 undefined。
 */
export async function createUser(
  t: SingleQueryOperation,
  email: string,
  info: CreateUserOption,
): Promise<{ user_id: number } | null> {
  const { password, salt, nickname, id } = info;

  const base = withAs("inserted", () => {
    return insertIntoValues("public.user", { email, password: password, pwd_salt: salt, nickname, id })
      .onConflict(["email"])
      .doNotThing()
      .returning<{ user_id: number }>({ user_id: "id" })
      .genSql();
  }).as("add_profile", () => {
    return insertInto("user_profile", ["user_id"]).select(`SELECT user_id FROM inserted`).genSql();
  });
  const q = sql.create<[["user_id", number]]>(`${base.toString()}\nSELECT * FROM inserted`);
  const user = await t.query(q).firstRow();
  return user;
}
