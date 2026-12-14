const fs = require('node:fs');
const path = require('node:path');
const { botName, botStatusFile, botStatusHeartbeatMs, botVersion, serverName } = require('../config');

function writeRuntimeStatus(client) {
  try {
    const targetPath = path.resolve(botStatusFile);
    fs.mkdirSync(path.dirname(targetPath), { recursive: true });

    const payload = {
      updatedAt: new Date().toISOString(),
      startedAt: new Date(client.startedAt || Date.now()).toISOString(),
      bot: {
        name: botName,
        version: botVersion,
        status: 'running',
        userTag: client.user?.tag || null,
        guildCount: client.guilds?.cache?.size || 0,
      },
      discord: {
        gatewayStatus: client.ws?.status === 0 ? 'online' : 'degraded',
        pingMs: Number.isFinite(client.ws?.ping) ? client.ws.ping : null,
      },
      minecraft: {
        serverName,
      },
    };

    fs.writeFileSync(targetPath, JSON.stringify(payload, null, 2));
  } catch (error) {
    console.error('[runtime-status] Failed to write bot status file:', error);
  }
}

function startRuntimeStatusHeartbeat(client) {
  writeRuntimeStatus(client);

  const interval = setInterval(() => {
    writeRuntimeStatus(client);
  }, Math.max(botStatusHeartbeatMs, 5000));

  interval.unref();
  return interval;
}

module.exports = {
  startRuntimeStatusHeartbeat,
  writeRuntimeStatus,
};
