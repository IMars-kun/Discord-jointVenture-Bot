const { SlashCommandBuilder, ChannelType } = require('discord.js');
const { ConfigDatabase } = require('../../utils/database');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('set-notification-channel')
        .setDescription('Set channel untuk notifikasi pembayaran owner')
        .addChannelOption(option =>
            option.setName('channel')
                .setDescription('Channel tujuan notifikasi')
                .addChannelTypes(ChannelType.GuildText)
                .setRequired(true)
        ),
    
    async execute(interaction) {
        if (!interaction.member.permissions.has('Administrator')) {
            return interaction.reply({ content: '❌ Anda tidak memiliki permission!', ephemeral: true });
        }

        const channel = interaction.options.getChannel('channel');

        const configDb = new ConfigDatabase();
        configDb.setNotificationChannel(channel.id);

        await interaction.reply({ 
            content: `✅ Channel notifikasi owner berhasil diset ke ${channel}! Notifikasi pembayaran sekarang akan dikirim ke sini.`, 
            ephemeral: true 
        });
    }
};
