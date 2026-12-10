import app from "./app.js";
import { env } from "./config/env.js";
import { connectDatabase, disconnectDatabase } from "./config/db.js";
import { seedDefaultUsers } from "./services/authService.js";

async function start() {
  const connected = await connectDatabase();
  if (connected) {
    try {
      await seedDefaultUsers();
    } catch (err) {
      console.warn("[auth] Could not seed default accounts on startup:", err.message);
    }
  }

  const server = app.listen(env.PORT, () => {
    console.log(`[server] Daily Brew API listening on http://127.0.0.1:${env.PORT}`);
  });

  const shutdown = async (signal) => {
    console.log(`[server] Received ${signal}. Shutting down gracefully...`);
    server.close(async () => {
      await disconnectDatabase();
      process.exit(0);
    });
  };

  process.on("SIGINT", () => shutdown("SIGINT"));
  process.on("SIGTERM", () => shutdown("SIGTERM"));
}

start();
