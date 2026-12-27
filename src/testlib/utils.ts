import { checkDbName } from "@/common/statement.ts";
import { QueryOperation, PgNetConnectOptions } from "@asla/pg";

export function parserDbConnectUrl(url: string | URL | PgNetConnectOptions): PgNetConnectOptions {
  if (typeof url === "string") {
    url = new URL(url);
  }
  if (url instanceof URL) {
    return {
      hostname: url.hostname,
      port: Number(url.port),
      user: url.username,
      password: url.password,
      database: url.pathname.slice(1),
    } satisfies PgNetConnectOptions;
  }
  return url;
}

export async function dropDbIfExists(conn: QueryOperation, dbName: string) {
  checkDbName(dbName);
  await conn.query(`DROP DATABASE IF EXISTS "${dbName}"`).execute();
}
