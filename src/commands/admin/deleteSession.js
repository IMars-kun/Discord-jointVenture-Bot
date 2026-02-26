const { SlashCommandBuilder } = require('discord.js');
const { Database } = require('../../utils/database');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('delete-session')
        .setDescription('Hapus session')
        .addStringOption(option =>
            option.setName('session-id')
                .setDescription('ID Session yang akan dihapus')
                .setRequired(true)
        ),
    
    async execute(interaction) {
        if (!interaction.member.permissions.has('Administrator')) {
            return interaction.reply({ content: '❌ Anda tidak memiliki permission!', ephemeral: true });
        }

        const sessionId = interaction.options.getString('session-id');
        const db = new Database('sessions.json');
        const session = db.get(sessionId);

        if (!session) {
            return interaction.reply({ content: '❌ Session tidak ditemukan!', ephemeral: true });
        }

        // Delete published message if exists
        if (session.publishedMessageId && session.publishedChannelId) {
            try {
                const channel = interaction.guild.channels.cache.get(session.publishedChannelId);
                if (channel) {
                    const message = await channel.messages.fetch(session.publishedMessageId);
                    await message.delete();
                }
            } catch (error) {
                console.error('Error deleting message:', error);
            }
        }

        db.delete(sessionId);
        await interaction.reply({ content: `✅ Session **${session.title}** berhasil dihapus!`, ephemeral: true });
    }
};