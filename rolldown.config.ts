import { defineConfig } from "rolldown";
import { dts } from "rolldown-plugin-dts";

export default defineConfig({
  platform: "node",
  plugins: [dts()],
  input: ["src/db.ts", "src/query.ts", "src/auth.ts", "src/oss.ts", "src/testlib.ts"],
  output: { dir: "dist", cleanDir: true },
});
