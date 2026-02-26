const { SlashCommandBuilder, ModalBuilder, TextInputBuilder, TextInputStyle, ActionRowBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('create-session')
        .setDescription('Buat session patungan baru'),
    
    async execute(interaction) {
        // Check if user has admin permission
        if (!interaction.member.permissions.has('Administrator')) {
            return interaction.reply({ content: '❌ Anda tidak memiliki permission!', ephemeral: true });
        }

        const modal = new ModalBuilder()
            .setCustomId('createSessionModal')
            .setTitle('Buat Session Baru');

        const titleInput = new TextInputBuilder()
            .setCustomId('sessionTitle')
            .setLabel('Judul Session (contoh: X8 • 48h • AXO 48)')
            .setStyle(TextInputStyle.Short)
            .setRequired(true);

        const priceInput = new TextInputBuilder()
            .setCustomId('sessionPrice')
            .setLabel('Harga (angka saja, contoh: 29000)')
            .setStyle(TextInputStyle.Short)
            .setRequired(true);

        const slotsInput = new TextInputBuilder()
            .setCustomId('sessionSlots')
            .setLabel('Jumlah Slot (contoh: 19)')
            .setStyle(TextInputStyle.Short)
            .setRequired(true);

        const durationInput = new TextInputBuilder()
            .setCustomId('sessionDuration')
            .setLabel('Durasi (contoh: 48 jam)')
            .setStyle(TextInputStyle.Short)
            .setRequired(true);

        const startTypeInput = new TextInputBuilder()
            .setCustomId('sessionStartType')
            .setLabel('Tipe Mulai (MANUAL/AUTO)')
            .setStyle(TextInputStyle.Short)
            .setValue('MANUAL')
            .setRequired(true);

        modal.addComponents(
            new ActionRowBuilder().addComponents(titleInput),
            new ActionRowBuilder().addComponents(priceInput),
            new ActionRowBuilder().addComponents(slotsInput),
            new ActionRowBuilder().addComponents(durationInput),
            new ActionRowBuilder().addComponents(startTypeInput)
        );

        await interaction.showModal(modal);
    }
};