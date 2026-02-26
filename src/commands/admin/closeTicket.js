const { SlashCommandBuilder } = require('discord.js');
const { Database } = require('../../utils/database');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('close-ticket')
        .setDescription('Close ticket pembayaran secara manual')
        .addChannelOption(option =>
            option.setName('ticket')
                .setDescription('Ticket channel yang mau ditutup (opsional, default: channel ini)')
                .setRequired(false)
        )
        .addStringOption(option =>
            option.setName('reason')
                .setDescription('Alasan close ticket')
                .addChoices(
                    { name: 'Ghosting/No Response', value: 'ghosting' },
                    { name: 'Duplicate Ticket', value: 'duplicate' },
                    { name: 'Invalid Payment', value: 'invalid' },
                    { name: 'User Request', value: 'user_request' },
                    { name: 'Other', value: 'other' }
                )
                .setRequired(false)
        ),
    
    async execute(interaction) {
        if (!interaction.member.permissions.has('Administrator')) {
            return interaction.reply({ content: '❌ Anda tidak memiliki permission!', ephemeral: true });
        }

        const targetChannel = interaction.options.getChannel('ticket') || interaction.channel;
        const reason = interaction.options.getString('reason') || 'other';

        // Check if channel is a ticket
        if (!targetChannel.name.startsWith('ticket-')) {
            return interaction.reply({ 
                content: '❌ Channel ini bukan ticket! Pastikan nama channel dimulai dengan `ticket-`', 
                ephemeral: true 
            });
        }

        await interaction.deferReply({ ephemeral: true });

        const paymentDb = new Database('payments.json');
        const sessionDb = new Database('sessions.json');
        
        // Find payment by ticket channel ID
        const allPayments = paymentDb.getAll();
        let foundPayment = null;

        for (const [paymentId, payment] of Object.entries(allPayments)) {
            if (payment.ticketChannelId === targetChannel.id) {
                foundPayment = { id: paymentId, ...payment };
                break;
            }
        }

        if (foundPayment) {
            // Remove from session participants if still pending
            if (foundPayment.status === 'PENDING') {
                const session = sessionDb.get(foundPayment.sessionId);
                if (session) {
                    session.participants = session.participants.filter(p => p.userId !== foundPayment.userId);
                    sessionDb.set(foundPayment.sessionId, session);
                }
            }

            // Delete payment record
            paymentDb.delete(foundPayment.id);
        }

        const reasonText = {
            'ghosting': 'Tidak ada response dari user',
            'duplicate': 'Ticket duplikat',
            'invalid': 'Pembayaran tidak valid',
            'user_request': 'Permintaan user',
            'other': 'Alasan lain'
        };

        try {
            await interaction.editReply({ 
                content: `✅ Ticket akan ditutup...\n**Alasan:** ${reasonText[reason]}` 
            });

            // Delete the ticket channel
            await targetChannel.delete(`Ticket closed manually by admin - Reason: ${reasonText[reason]}`);
            
            console.log(`🔒 Ticket ${targetChannel.name} closed by ${interaction.user.tag} - Reason: ${reason}`);

        } catch (error) {
            console.error('Error closing ticket:', error);
            await interaction.editReply({ 
                content: '❌ Terjadi error saat menutup ticket!' 
            });
        }
    }
};
