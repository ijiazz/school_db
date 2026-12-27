import { PgPool, QueryOperation } from "@asla/pg";
export type PrunedPool = QueryOperation & Pick<PgPool, "borrow">;

export let dbPool: PrunedPool;

export function setDbPool(pool: PrunedPool) {
	dbPool = pool;
}
