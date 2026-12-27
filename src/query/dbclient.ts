import { PgPool } from "@asla/pg";

export let dbPool: PgPool;

export function setDbPool(pool: PgPool) {
  dbPool = pool;
}
