const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { Database } = require('../../utils/database');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('list-sessions')
        .setDescription('Lihat semua session yang ada'),
    
    async execute(interaction) {
        if (!interaction.member.permissions.has('Administrator')) {
            return interaction.reply({ content: '❌ Anda tidak memiliki permission!', ephemeral: true });
        }

        const db = new Database('sessions.json');
        const allSessions = db.getAll();

        if (Object.keys(allSessions).length === 0) {
            return interaction.reply({ content: '📭 Belum ada session yang dibuat.', ephemeral: true });
        }

        const embed = new EmbedBuilder()
            .setColor(0x0099ff)
            .setTitle('📋 Daftar Semua Session')
            .setTimestamp();

        for (const [sessionId, session] of Object.entries(allSessions)) {
            const participants = session.participants.length;
            embed.addFields({
                name: `${session.title} [${session.status}]`,
                value: `**ID:** ${sessionId}\n**Harga:** Rp ${session.price.toLocaleString('id-ID')}\n**Slot:** ${participants}/${session.maxSlots}\n**Durasi:** ${session.duration}`,
                inline: false
            });
        }

        await interaction.reply({ embeds: [embed], ephemeral: true });
    }
};
