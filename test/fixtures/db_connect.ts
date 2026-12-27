import { test as viTest } from "vitest";
import process from "node:process";
import { PgPool, connectFromNet } from "@asla/pg";
import { PUBLIC_CONNECT_INFO } from "@test/utils/db.ts";
import { setDbPool } from "@ijia/school-db/query";

export interface BaseContext {
  publicDbPool: PgPool;
}
const VITEST_WORKER_ID = +process.env.VITEST_WORKER_ID!;

export const test = viTest.extend<BaseContext>({
  async publicDbPool({}, use) {
    await using pool = new PgPool({
      create: () => connectFromNet(PUBLIC_CONNECT_INFO),
    });
    setDbPool(pool);
    await use(pool);
  },
});
