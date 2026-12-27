import { defineConfig } from "rolldown";
import { dts } from "rolldown-plugin-dts";
import packageJSON from "./package.json" with { type: "json" };
const dependencies = Object.keys(packageJSON.dependencies);

export default defineConfig({
  external: (id) => dependencies.some((name) => id === name || id.startsWith(`${name}/`)),

  platform: "node",
  plugins: [dts()],
  input: ["src/db.ts", "src/query.ts", "src/auth.ts", "src/oss.ts", "src/testlib.ts"],
  output: { dir: "dist", cleanDir: true },
});
