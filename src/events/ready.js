const { Events, REST, Routes } = require('discord.js');
require('dotenv').config();

module.exports = {
    name: Events.ClientReady,
    once: true,
    async execute(client) {
        console.log(`✅ Bot ready! Logged in as ${client.user.tag}`);

        // Register slash commands
        const commands = [];
        client.commands.forEach(command => {
            commands.push(command.data.toJSON());
        });

        const rest = new REST().setToken(process.env.DISCORD_TOKEN);

        try {
            console.log('🔄 Registering slash commands...');
            await rest.put(
                Routes.applicationGuildCommands(client.user.id, process.env.GUILD_ID),
                { body: commands }
            );
            console.log('✅ Slash commands registered!');
        } catch (error) {
            console.error('❌ Error registering commands:', error);
        }

        // Auto-refresh published sessions every 30 seconds
        setInterval(async () => {
            const { Database } = require('../utils/database');
            const sessionDb = new Database('sessions.json');
            const allSessions = sessionDb.getAll();

            for (const [sessionId, session] of Object.entries(allSessions)) {
                if (session.status === 'OPEN' && session.publishedMessageId && session.publishedChannelId) {
                    try {
                        const channel = client.channels.cache.get(session.publishedChannelId);
                        if (channel) {
                            const message = await channel.messages.fetch(session.publishedMessageId);
                            const { EmbedTemplates } = require('../utils/embedBuilder');
                            const { ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');

                            const embed = EmbedTemplates.sessionEmbed(session);
                            const row = new ActionRowBuilder()
                                .addComponents(
                                    new ButtonBuilder()
                                        .setCustomId(`join_${sessionId}`)
                                        .setLabel('Join')
                                        .setStyle(ButtonStyle.Success)
                                        .setEmoji('✅'),
                                    new ButtonBuilder()
                                        .setCustomId(`participants_${sessionId}`)
                                        .setLabel('Participants')
                                        .setStyle(ButtonStyle.Primary)
                                        .setEmoji('👥'),
                                    new ButtonBuilder()
                                        .setCustomId(`delete_${sessionId}`)
                                        .setLabel('Delete')
                                        .setStyle(ButtonStyle.Danger)
                                        .setEmoji('🗑️')
                                );

                            await message.edit({ embeds: [embed], components: [row] });
                        }
                    } catch (error) {
                        console.error(`Error refreshing session ${sessionId}:`, error);
                    }
                }
            }
        }, 30000); // 30 seconds
    }
};