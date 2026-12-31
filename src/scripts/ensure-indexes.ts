import { connectDB } from "@/lib/db";
import * as models from "@/models";

async function main() {
  await connectDB();
  console.log("Ensuring MongoDB indexes across all collections...");

  const entries = Object.entries(models);
  for (const [name, model] of entries) {
    if (model && typeof (model as { syncIndexes?: () => Promise<unknown> }).syncIndexes === "function") {
      await (model as { syncIndexes: () => Promise<unknown> }).syncIndexes();
      console.log(`  ✓ ${name}`);
    }
  }

  console.log("All indexes synchronized.");
  process.exit(0);
}

main().catch((err) => {
  console.error("Failed to sync indexes:", err);
  process.exit(1);
});
