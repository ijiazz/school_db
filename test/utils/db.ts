import { parserDbConnectUrl } from "@/testlib.ts";
import { PgNetConnectOptions } from "@asla/pg";

const TEST_DB_LOGIN_URL = process.env.PG_URL || "pg://postgres@127.0.0.1:5432/postgres";

export const DB_CONNECT_INFO: PgNetConnectOptions = parserDbConnectUrl(TEST_DB_LOGIN_URL);

export const PUBLIC_DB_NAME = "test_ijia_public";

export const PUBLIC_CONNECT_INFO: PgNetConnectOptions = { ...DB_CONNECT_INFO, database: PUBLIC_DB_NAME };
