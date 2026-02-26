const { SlashCommandBuilder, ChannelType } = require('discord.js');
const { ConfigDatabase } = require('../../utils/database');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('set-archive-category')
        .setDescription('Set category untuk ticket yang sudah selesai (akan auto-delete setelah 24 jam)')
        .addChannelOption(option =>
            option.setName('category')
                .setDescription('Category untuk archived tickets')
                .addChannelTypes(ChannelType.GuildCategory)
                .setRequired(true)
        ),
    
    async execute(interaction) {
        if (!interaction.member.permissions.has('Administrator')) {
            return interaction.reply({ content: '❌ Anda tidak memiliki permission!', ephemeral: true });
        }

        const category = interaction.options.getChannel('category');

        const configDb = new ConfigDatabase();
        configDb.setArchiveCategory(category.id);

        await interaction.reply({ 
            content: `✅ Archive category berhasil diset ke **${category.name}**! Ticket yang sudah ditutup akan dipindahkan ke sini dan dihapus otomatis setelah 24 jam.`, 
            ephemeral: true 
        });
    }
};
