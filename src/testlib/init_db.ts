import { insertIntoValues } from "../common/sql.ts";
import { getSQLInitFiles } from "./sql_files.ts";
import process from "node:process";
import { QueryOperation, PgNetConnectOptions, SingleQueryOperation, connectFromNet } from "@asla/pg";
import { initRoles } from "./init_data.ts";
import { createUser } from "../query.ts";
export { getMergedFiles } from "./sql_files.ts";
import fs from "node:fs/promises";
import { dropDbIfExists, parserDbConnectUrl } from "./utils.ts";
import { checkDbName } from "@/common/statement.ts";

/**
 * 初始化数据库
 */
async function initIjiaDb(client: QueryOperation): Promise<void> {
  for await (const sqlFile of getSQLInitFiles()) {
    try {
      const data = await fs.readFile(sqlFile);
      await client.queryMultiple(data).execute();
    } catch (error) {
      if (process.env.TEST) {
        console.log(sqlFile, error);
      }
      throw new Error(`初始化数据库失败(${sqlFile})`, { cause: error });
    }
  }
}

export type CreateIJiaDbOption = {
  /** user 用于连接数据库，也将成为新建数据库的 owner。默认使用 connect url 的用户 */
  owner?: string;
  /** 如果为 true, 则如果 owner 不存在，则先创建 owner。这依赖 connect 的用户要拥有创建角色的权限 */
  ensureOwner?: boolean;
  /** 如为 true，则尝试删除同名数据库 */
  dropIfExists?: boolean;
  /** 初始化测试用户 */
  test?: boolean;
};

function checkOwnerName(owner: string) {
  if (/^[a-zA-Z0-9_]+$/.test(owner) === false) {
    throw new Error("Invalid owner name");
  }
}

/**
 * 创建并初始化 ijia_db
 * @param connectInfo 必须提供一个数据库连接，用于执行SQL语句创建数据库。要求这个连接用户拥有创建数据库的权限
 */
export async function createIJiaDb(
  connectInfo: PgNetConnectOptions | URL | string,
  dbname: string,
  option: CreateIJiaDbOption = {},
): Promise<void> {
  const { owner, ensureOwner, dropIfExists } = option;
  checkDbName(dbname);
  if (owner) checkOwnerName(owner);
  connectInfo = parserDbConnectUrl(connectInfo);

  await using mainConn = await connectFromNet(connectInfo);

  if (dropIfExists) {
    await dropDbIfExists(mainConn, dbname);
  }
  if (owner && ensureOwner) {
    const sql = `DO $$
BEGIN
   IF NOT EXISTS (SELECT FROM pg_catalog.pg_roles WHERE rolname = '${owner}')
   THEN CREATE USER "${owner}" WITH LOGIN;
   END IF;
END $$;`;
    await mainConn.queryMultiple(sql).execute();
  }
  await mainConn.query(`CREATE DATABASE "${dbname}"${owner ? ` OWNER "${owner}"` : ""}`).execute();

  const conn: PgNetConnectOptions = { ...connectInfo, database: dbname };
  try {
    await using client = await connectFromNet(conn);
    await initIjiaDb(client);
    await client.query(initRoles()).execute();
    if (option.test) {
      await initTestEnv(client);
    }
  } catch (error) {
    try {
      await dropDbIfExists(mainConn, dbname);
    } catch (cleanupError) {
      console.error(`清理初始化失败的数据库 "${dbname}" 时出错`, cleanupError);
    }
    throw error;
  }
}
/**
 * 为测试创建并初始化 ijia_db
 * 注意：这会创建并覆盖一个名为 ijia_test 的数据库，连接用户需要有创建数据库的权限，
 */
export async function createInitIjiaDbForTest() {
  await createIJiaDb(
    {
      database: "postgres", //这是要连接的数据库，不是要创建的数据库
      user: "postgres",
      // password: "pwd",
      hostname: "127.0.0.1",
      port: 5432,
    },
    "ijia_test",
    { ensureOwner: true, owner: "ijia_mr", dropIfExists: true, test: true },
  );
  console.log("创建完成: 数据名称：ijia_test, owner：ijia_mr");
}

async function initTestEnv(client: SingleQueryOperation) {
  const user = await createUser(client, "test@ijiazz.cn", { nickname: "测试" });
  if (!user) throw new Error("创建测试用户失败");
  await client.query(insertIntoValues("user_role_bind", { user_id: user.user_id, role_id: "root" }).genSql()).execute();
  await client.query(`CREATE SEQUENCE IF NOT EXISTS test_id_seq START 1;`).execute();
}
