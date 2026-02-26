const { SlashCommandBuilder, ModalBuilder, TextInputBuilder, TextInputStyle, ActionRowBuilder } = require('discord.js');
const { Database } = require('../../utils/database');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('edit-session')
        .setDescription('Edit session yang sudah ada')
        .addStringOption(option =>
            option.setName('session-id')
                .setDescription('ID Session yang akan diedit')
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

        const modal = new ModalBuilder()
            .setCustomId(`editSessionModal_${sessionId}`)
            .setTitle('Edit Session');

        const titleInput = new TextInputBuilder()
            .setCustomId('sessionTitle')
            .setLabel('Judul Session')
            .setStyle(TextInputStyle.Short)
            .setValue(session.title)
            .setRequired(true);

        const priceInput = new TextInputBuilder()
            .setCustomId('sessionPrice')
            .setLabel('Harga')
            .setStyle(TextInputStyle.Short)
            .setValue(session.price.toString())
            .setRequired(true);

        const slotsInput = new TextInputBuilder()
            .setCustomId('sessionSlots')
            .setLabel('Jumlah Slot')
            .setStyle(TextInputStyle.Short)
            .setValue(session.maxSlots.toString())
            .setRequired(true);

        const durationInput = new TextInputBuilder()
            .setCustomId('sessionDuration')
            .setLabel('Durasi')
            .setStyle(TextInputStyle.Short)
            .setValue(session.duration)
            .setRequired(true);

        const statusInput = new TextInputBuilder()
            .setCustomId('sessionStatus')
            .setLabel('Status (DRAFT/OPEN/CLOSED)')
            .setStyle(TextInputStyle.Short)
            .setValue(session.status)
            .setRequired(true);

        modal.addComponents(
            new ActionRowBuilder().addComponents(titleInput),
            new ActionRowBuilder().addComponents(priceInput),
            new ActionRowBuilder().addComponents(slotsInput),
            new ActionRowBuilder().addComponents(durationInput),
            new ActionRowBuilder().addComponents(statusInput)
        );

        await interaction.showModal(modal);
    }
};