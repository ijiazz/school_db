import { connectFromNet, PgPool, type PgNetConnectOptions } from "@asla/pg";

export let dbPool: PgPool;

export function setDbPool(pool: PgPool) {
  dbPool = pool;
}

export function parseDbUrl(input: string | URL): PgNetConnectOptions {
  const url = new URL(input);
  return {
    hostname: url.hostname.replace(/^\[|\]$/g, ""),
    port: Number(url.port || 5432),
    user: url.username,
    password: url.password,
    database: url.pathname.slice(1),
  };
}
export function createDbPool(source: PgNetConnectOptions | string | URL | (() => string)) {
  if (typeof source === "function") source = source();
  const options = typeof source === "string" || source instanceof URL ? parseDbUrl(source) : source;
  return new PgPool({ maxConnections: 5, create: () => connectFromNet(options) });
}
