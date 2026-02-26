const { SlashCommandBuilder } = require('discord.js');
const { ConfigDatabase } = require('../../utils/database');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('set-admin-role')
        .setDescription('Set role admin yang bisa melihat ticket pembayaran')
        .addRoleOption(option =>
            option.setName('role')
                .setDescription('Role admin')
                .setRequired(true)
        ),
    
    async execute(interaction) {
        if (!interaction.member.permissions.has('Administrator')) {
            return interaction.reply({ content: '❌ Anda tidak memiliki permission!', ephemeral: true });
        }

        const role = interaction.options.getRole('role');

        const configDb = new ConfigDatabase();
        configDb.setAdminRole(role.id);

        await interaction.reply({ 
            content: `✅ Admin role berhasil diset ke ${role}! Member dengan role ini akan bisa melihat semua ticket pembayaran.`, 
            ephemeral: true 
        });
    }
};
