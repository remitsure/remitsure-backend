import { createRequire } from "node:module";
import { buildApp } from "./app.js";
import { loadConfig } from "./config.js";
import { prisma } from "./lib/db.js";
import { createIndexer, type Indexer } from "./indexer/indexer.js";
import { prismaReadRepository } from "./repositories/prisma.js";

// package.json sits one level up from both src/server.ts and dist/server.js.
const { version } = createRequire(import.meta.url)("../package.json") as { version: string };

const config = loadConfig();
let indexer: Indexer | undefined;

const app = await buildApp({
  repo: prismaReadRepository(prisma),
  corsOrigins: config.CORS_ORIGINS,
  logLevel: config.LOG_LEVEL,
  version,
  checkDb: async () => {
    await prisma.$queryRaw`SELECT 1`;
    return true;
  },
  indexerStatus: () => indexer?.status() ?? { lastLedger: null, running: false },
});

if (config.INDEXER_ENABLED) {
  if (config.REMITSURE_CONTRACT_ID) {
    indexer = createIndexer({
      db: prisma,
      rpcUrl: config.SOROBAN_RPC_URL,
      contractId: config.REMITSURE_CONTRACT_ID,
      pollMs: config.INDEXER_POLL_MS,
      startLedger: config.INDEXER_START_LEDGER,
      log: app.log,
    });
    indexer.start();
  } else {
    app.log.warn("INDEXER_ENABLED is true but REMITSURE_CONTRACT_ID is empty, indexer not started");
  }
}

const shutdown = async () => {
  await indexer?.stop();
  await app.close();
  await prisma.$disconnect();
  process.exit(0);
};
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);

await app.listen({ port: config.PORT, host: config.HOST });

// One line that says what this deploy is pointed at. Never log DATABASE_URL, it holds a password.
app.log.info(
  {
    version,
    network: config.STELLAR_NETWORK,
    rpcUrl: config.SOROBAN_RPC_URL,
    contractId: config.REMITSURE_CONTRACT_ID ?? null,
    indexer: indexer ? "running" : "off",
    startLedger: config.INDEXER_START_LEDGER ?? null,
    corsOrigins: config.CORS_ORIGINS,
  },
  "remitsure-backend started",
);
