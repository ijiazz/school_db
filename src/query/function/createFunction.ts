import { v, type SqlValuesCreator } from "@asla/yoursql";
import { statement } from "../../common/statement.ts";
import type { DbFunctions } from "./function.ts";
import { dbPool } from "../dbclient.ts";

function createDbFunction<T extends object = DbFunctions>(v: SqlValuesCreator): GenFunctionType<T> {
  const target = new Proxy(v, {
    get(target, p, receiver) {
      if (typeof p !== "string") throw new Error("Invalid property type");
      return (...args: unknown[]) => {
        checkName(p);
        const query = `SELECT "${p}"(${v.toValues(args)}) AS res`;
        return dbPool
          .query(statement<{ res: unknown }>(query))
          .row()
          .then((row) => row.res);
      };
    },
  });
  return target as any;
}
export const dbfn: DbFunctions = createDbFunction(v);

function checkName(name: string) {
  if (!/^[a-z_][a-z0-9_]*$/.test(name)) throw new Error("Invalid function name");
}
type GenFunctionType<F extends object> = {
  [K in keyof F]: F[K] extends (...args: any[]) => any
    ? (...args: Parameters<F[K]>) => Promise<ReturnType<F[K]>>
    : never;
};
