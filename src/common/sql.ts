import { insertInto, ObjectToValueKeys, pgSqlTransformer, SqlValuesCreator } from "@asla/yoursql";
import { createSqlBuilder, JS_DATA_ENCODER_V1, PG_DATA_DECODER_V1 } from "@asla/pg/sql";
import { QueryableStatement } from "@asla/pg";

const transformers = new Map(pgSqlTransformer);
transformers.set(Temporal.Instant, (value: Temporal.Instant) =>
  SqlValuesCreator.string(value.toString({ fractionalSecondDigits: 6 })),
);
export const v = SqlValuesCreator.create(transformers);
export function insertIntoValues(
  table: string,
  values: object | object[],
  columnsTypes?: ObjectToValueKeys<object | object[]>,
) {
  const { columns, text } = v.createImplicitValues(values, columnsTypes);
  return insertInto(table, columns).values(text);
}
export const sql = createSqlBuilder(JS_DATA_ENCODER_V1, PG_DATA_DECODER_V1);
export type DbColumns<T> = { [K in keyof T & string]-?: [K, T[K]] }[keyof T & string][];
export type Statement<T> = QueryableStatement<DbColumns<T>>;
