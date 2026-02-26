const { SlashCommandBuilder, ChannelType } = require('discord.js');
const { ConfigDatabase } = require('../../utils/database');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('set-ticket-category')
        .setDescription('Set category untuk ticket pembayaran')
        .addChannelOption(option =>
            option.setName('category')
                .setDescription('Category untuk ticket')
                .addChannelTypes(ChannelType.GuildCategory)
                .setRequired(true)
        ),
    
    async execute(interaction) {
        if (!interaction.member.permissions.has('Administrator')) {
            return interaction.reply({ content: '❌ Anda tidak memiliki permission!', ephemeral: true });
        }

        const category = interaction.options.getChannel('category');

        const configDb = new ConfigDatabase();
        configDb.setTicketCategory(category.id);

        await interaction.reply({ 
            content: `✅ Ticket category berhasil diset ke **${category.name}**! Ticket pembayaran akan dibuat di category ini.`, 
            ephemeral: true 
        });
    }
};
