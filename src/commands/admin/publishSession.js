const { SlashCommandBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, ChannelType } = require('discord.js');
const { Database, ConfigDatabase } = require('../../utils/database');
const { EmbedTemplates } = require('../../utils/embedBuilder');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('publish-sessions')
        .setDescription('Publish SEMUA session ke channel tertentu')
        .addChannelOption(option =>
            option.setName('channel')
                .setDescription('Channel tujuan publish (default: channel ini)')
                .addChannelTypes(ChannelType.GuildText)
                .setRequired(false)
        ),
    
    async execute(interaction) {
        if (!interaction.member.permissions.has('Administrator')) {
            return interaction.reply({ content: '❌ Anda tidak memiliki permission!', ephemeral: true });
        }

        await interaction.deferReply({ ephemeral: true });

        const targetChannel = interaction.options.getChannel('channel') || interaction.channel;
        
        const db = new Database('sessions.json');
        const allSessions = db.getAll();

        console.log(`[DEBUG PUBLISH] Total sessions in database: ${Object.keys(allSessions).length}`);
        console.log(`[DEBUG PUBLISH] All sessions:`, Object.entries(allSessions).map(([id, s]) => `${id}: ${s.status}`));

        // Get all DRAFT and OPEN sessions
        const sessionsToPublish = Object.entries(allSessions).filter(([_, session]) => 
            session.status === 'DRAFT' || session.status === 'OPEN'
        );

        console.log(`[DEBUG PUBLISH] Sessions to publish: ${sessionsToPublish.length}`);

        if (sessionsToPublish.length === 0) {
            return interaction.editReply({ content: '❌ Tidak ada session DRAFT atau OPEN yang ditemukan!' });
        }

        // Check if QRIS is set
        const configDb = new ConfigDatabase();
        const qrisUrl = configDb.getQRIS();
        
        if (!qrisUrl) {
            return interaction.editReply({ 
                content: '⚠️ QRIS belum diset! Gunakan `/set-qris` terlebih dahulu untuk upload QRIS global.' 
            });
        }

        let publishedCount = 0;
        let errorCount = 0;

        await interaction.editReply({ content: `⏳ Mempublish ${sessionsToPublish.length} session ke ${targetChannel}...` });

        for (const [sessionId, session] of sessionsToPublish) {
            console.log(`[DEBUG PUBLISH] ========== START Publishing session: ${sessionId} - ${session.title} ==========`);
            try {
                console.log(`[DEBUG PUBLISH] Creating buttons for ${sessionId}...`);
                // Create buttons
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

                console.log(`[DEBUG PUBLISH] Creating embed for ${sessionId}...`);
                const embed = EmbedTemplates.sessionEmbed(session);
                
                console.log(`[DEBUG PUBLISH] Sending message for ${sessionId}...`);
                const message = await targetChannel.send({ embeds: [embed], components: [row] });

                console.log(`[DEBUG PUBLISH] Updating database for ${sessionId}...`);
                // Update session with message ID, channel ID and status
                session.publishedMessageId = message.id;
                session.publishedChannelId = targetChannel.id;
                session.status = 'OPEN';
                db.set(sessionId, session);

                publishedCount++;
                console.log(`[DEBUG PUBLISH] ✅ Successfully published session ${sessionId}. Total so far: ${publishedCount}`);

                console.log(`[DEBUG PUBLISH] Waiting 500ms before next session...`);
                // Add delay to prevent rate limit (reduced from 1500ms)
                await new Promise(resolve => setTimeout(resolve, 500));
                console.log(`[DEBUG PUBLISH] ========== END session ${sessionId} ==========`);

            } catch (error) {
                console.error(`[ERROR PUBLISH] ❌ Error publishing session ${sessionId}:`, error);
                errorCount++;
            }
        }

        console.log(`[DEBUG PUBLISH] Loop completed. Published: ${publishedCount}, Errors: ${errorCount}`);

        let resultMsg = `✅ Selesai! Berhasil publish **${publishedCount}** session ke ${targetChannel}.`;
        if (errorCount > 0) {
            resultMsg += `\n⚠️ Gagal publish **${errorCount}** session. Cek logs untuk detail.`;
        }

        await interaction.editReply({ content: resultMsg });
    }
};