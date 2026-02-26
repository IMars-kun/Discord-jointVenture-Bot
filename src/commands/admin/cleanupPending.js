const { SlashCommandBuilder } = require('discord.js');
const { Database } = require('../../utils/database');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('cleanup-pending')
        .setDescription('Hapus pending payments yang sudah lewat dari timeout (default 30 menit)')
        .addIntegerOption(option =>
            option.setName('timeout-minutes')
                .setDescription('Timeout dalam menit (default: 30)')
                .setRequired(false)
        ),
    
    async execute(interaction) {
        if (!interaction.member.permissions.has('Administrator')) {
            return interaction.reply({ content: '❌ Anda tidak memiliki permission!', ephemeral: true });
        }

        await interaction.deferReply({ ephemeral: true });

        const timeoutMinutes = interaction.options.getInteger('timeout-minutes') || 30;
        const timeoutMs = timeoutMinutes * 60 * 1000;
        const now = Date.now();

        const sessionDb = new Database('sessions.json');
        const paymentDb = new Database('payments.json');
        
        const allSessions = sessionDb.getAll();
        const allPayments = paymentDb.getAll();

        let cleanedCount = 0;
        let freedSlots = 0;

        // Check all pending payments
        for (const [paymentId, payment] of Object.entries(allPayments)) {
            if (payment.status === 'PENDING') {
                const createdAt = new Date(payment.createdAt).getTime();
                const age = now - createdAt;

                if (age >= timeoutMs) {
                    // Remove from session participants
                    const session = sessionDb.get(payment.sessionId);
                    if (session) {
                        const originalLength = session.participants.length;
                        session.participants = session.participants.filter(p => p.userId !== payment.userId);
                        sessionDb.set(payment.sessionId, session);
                        
                        if (session.participants.length < originalLength) {
                            freedSlots++;
                        }
                    }

                    // Delete ticket channel if exists
                    if (payment.ticketChannelId) {
                        try {
                            const channel = await interaction.guild.channels.fetch(payment.ticketChannelId);
                            if (channel) {
                                await channel.delete('Payment timeout - no response');
                            }
                        } catch (error) {
                            console.error(`Failed to delete ticket ${payment.ticketChannelId}:`, error);
                        }
                    }

                    // Delete payment record
                    paymentDb.delete(paymentId);
                    cleanedCount++;

                    console.log(`🧹 Cleaned up pending payment: ${paymentId} (age: ${Math.floor(age / 60000)} minutes)`);
                }
            }
        }

        await interaction.editReply({ 
            content: `✅ Cleanup selesai!\n\n📊 **Hasil:**\n- Pending payments dihapus: **${cleanedCount}**\n- Slot dibebaskan: **${freedSlots}**\n- Timeout: **${timeoutMinutes} menit**`
        });
    }
};
