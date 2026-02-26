const { SlashCommandBuilder } = require('discord.js');
const { ConfigDatabase } = require('../../utils/database');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('set-qris')
        .setDescription('Set QRIS image global untuk semua session')
        .addAttachmentOption(option =>
            option.setName('qris-image')
                .setDescription('Upload gambar QRIS')
                .setRequired(true)
        ),
    
    async execute(interaction) {
        if (!interaction.member.permissions.has('Administrator')) {
            return interaction.reply({ content: '❌ Anda tidak memiliki permission!', ephemeral: true });
        }

        const attachment = interaction.options.getAttachment('qris-image');

        if (!attachment.contentType?.startsWith('image/')) {
            return interaction.reply({ content: '❌ File harus berupa gambar!', ephemeral: true });
        }

        const configDb = new ConfigDatabase();
        configDb.setQRIS(attachment.url);

        await interaction.reply({ 
            content: `✅ QRIS global berhasil diset! QRIS ini akan digunakan untuk semua session.`, 
            ephemeral: true 
        });
    }
};