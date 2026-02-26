const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { ConfigDatabase } = require('../../utils/database');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('check-qris')
        .setDescription('Lihat QRIS global yang sedang digunakan'),
    
    async execute(interaction) {
        if (!interaction.member.permissions.has('Administrator')) {
            return interaction.reply({ content: '❌ Anda tidak memiliki permission!', ephemeral: true });
        }

        const configDb = new ConfigDatabase();
        const qrisUrl = configDb.getQRIS();

        if (!qrisUrl) {
            return interaction.reply({ 
                content: '❌ QRIS belum diset! Gunakan `/set-qris` untuk upload QRIS.', 
                ephemeral: true 
            });
        }

        const embed = new EmbedBuilder()
            .setColor(0x00ff00)
            .setTitle('✅ QRIS Global')
            .setDescription('QRIS ini digunakan untuk semua session')
            .setImage(qrisUrl)
            .setTimestamp();

        await interaction.reply({ embeds: [embed], ephemeral: true });
    }
};
