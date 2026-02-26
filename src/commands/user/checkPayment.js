const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { Database } = require('../../utils/database');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('check-payment')
        .setDescription('Cek status pembayaran Anda'),
    
    async execute(interaction) {
        const paymentDb = new Database('payments.json');
        const allPayments = paymentDb.getAll();

        const userPayments = Object.values(allPayments).filter(
            p => p.userId === interaction.user.id
        );

        if (userPayments.length === 0) {
            return interaction.reply({ content: '📭 Anda belum memiliki riwayat pembayaran.', ephemeral: true });
        }

        const embed = new EmbedBuilder()
            .setColor(0x0099ff)
            .setTitle('💳 Riwayat Pembayaran Anda')
            .setTimestamp();

        const sessionDb = new Database('sessions.json');

        for (const payment of userPayments) {
            const session = sessionDb.get(payment.sessionId);
            const sessionTitle = session ? session.title : 'Session Dihapus';
            
            let statusEmoji = '⏳';
            if (payment.status === 'APPROVED') statusEmoji = '✅';
            if (payment.status === 'REJECTED') statusEmoji = '❌';

            embed.addFields({
                name: `${statusEmoji} ${sessionTitle}`,
                value: `**Jumlah:** Rp ${payment.amount.toLocaleString('id-ID')}\n**Status:** ${payment.status}\n**Tanggal:** ${new Date(payment.createdAt).toLocaleString('id-ID')}`,
                inline: false
            });
        }

        await interaction.reply({ embeds: [embed], ephemeral: true });
    }
};