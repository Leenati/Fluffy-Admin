const { Events, ActivityType } = require('discord.js');
const { initializeRcon } = require('./rcon.js');
const { startRuntimeStatusHeartbeat } = require('../lib/runtimeStatus');

module.exports = {
	name: Events.ClientReady,
	once: true,
	async execute(client) {
		try {
			client.startedAt = client.startedAt || Date.now();

			client.user.setPresence({
				activities: [{ name: '🍞 breadland.fun', type: ActivityType.Watching }],
				status: 'online'
			});
			console.log(`Выполнен вход как: ${client.user.tag}`);

			initializeRcon(client);
			startRuntimeStatusHeartbeat(client);
		} catch (error) {
			console.error('Ошибка:', error);
		}
	},
};
