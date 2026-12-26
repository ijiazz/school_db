import { insertInto, ObjectToValueKeys, pgSqlTransformer, SqlValuesCreator } from "@asla/yoursql";
import { createSqlBuilder, JS_DATA_ENCODER_V1, PG_DATA_DECODER_V1 } from "@asla/pg/sql";

export const v = SqlValuesCreator.create(pgSqlTransformer);
export function insertIntoValues(
  table: string,
  values: object | object[],
  columnsTypes?: ObjectToValueKeys<object | object[]>,
) {
  const { columns, text } = v.createImplicitValues(values, columnsTypes);
  return insertInto(table, columns).values(text);
}
export const sql = createSqlBuilder(JS_DATA_ENCODER_V1, PG_DATA_DECODER_V1);
