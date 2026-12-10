import { type RunningOrdersServer, startServer } from './server';

let runningServer: RunningOrdersServer | undefined;
let shutdownStarted = false;

async function shutdown(signal: NodeJS.Signals): Promise<void> {
  if (shutdownStarted) {
    return;
  }

  shutdownStarted = true;
  console.log(`[orders-api] received ${signal}, shutting down`);

  const current = runningServer;
  if (!current) {
    process.exitCode = 0;
    return;
  }

  try {
    await current.close();
    process.exitCode = 0;
  } catch (error) {
    console.error('[orders-api] graceful shutdown failed', error);
    process.exitCode = 1;
  }
}

async function main(): Promise<void> {
  runningServer = await startServer();

  const address = runningServer.server.address();
  const port =
    typeof address === 'object' && address !== null
      ? address.port
      : runningServer.config.port;

  console.log(
    `[orders-api] listening on port ${port} (${runningServer.config.nodeEnv})`,
  );

  process.once('SIGINT', () => {
    void shutdown('SIGINT');
  });
  process.once('SIGTERM', () => {
    void shutdown('SIGTERM');
  });
}

void main().catch((error: unknown) => {
  console.error('[orders-api] startup failed', error);
  process.exitCode = 1;
});