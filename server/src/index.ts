import "dotenv/config";
import { createApp } from "./app.js";
import type { Server } from "node:http";

const port = Number(process.env.PORT) || 3001;

const app = createApp();

const server: Server = app.listen(port, () => {
  console.log(`Motor insurance API server is listening on port ${port}`);
});

function shutdown(signal: string): void {
  console.log(`${signal} received; closing HTTP server.`);

  server.close((error?: Error) => {
    if (error) {
      console.error("Error during shutdown:", error);
      process.exit(1);
    }

    process.exit(0);
  });
}

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));