const { Events, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const { Database } = require('../utils/database');
const { Payment } = require('../models/Payment');
const { EmbedTemplates } = require('../utils/embedBuilder');

module.exports = {
    name: Events.MessageCreate,
    async execute(message, client) {
        // Ignore bot messages
        if (message.author.bot) return;

        // Check if message is in a ticket channel and has attachment (payment proof)
        if (message.channel.type === 0 && message.channel.name.startsWith('ticket-') && message.attachments.size > 0) {
            const attachment = message.attachments.first();
            
            // Check if it's an image
            if (!attachment.contentType?.startsWith('image/')) {
                return message.reply('❌ Mohon kirim file gambar (screenshot bukti pembayaran)!');
            }

            // Find session linked to this ticket channel
            const sessionDb = new Database('sessions.json');
            const allSessions = sessionDb.getAll();
            
            let userSession = null;
            let participant = null;
            
            for (const [sessionId, session] of Object.entries(allSessions)) {
                const foundParticipant = session.participants.find(
                    p => p.ticketChannelId === message.channel.id && p.userId === message.author.id
                );
                if (foundParticipant) {
                    userSession = { id: sessionId, ...session };
                    participant = foundParticipant;
                    break;
                }
            }

            if (!userSession || !participant) {
                return message.reply('❌ Ticket ini tidak terhubung dengan session manapun!');
            }

            if (participant.status !== 'PENDING_PAYMENT') {
                return message.reply('❌ Pembayaran Anda sudah diproses!');
            }

            // Create payment record
            const payment = new Payment({
                sessionId: userSession.id,
                userId: message.author.id,
                username: message.author.username,
                amount: userSession.price,
                proofImageUrl: attachment.url,
                status: 'PENDING',
                ticketChannelId: message.channel.id
            });

            const paymentDb = new Database('payments.json');
            paymentDb.set(payment.id, payment.toJSON());

            // Send confirmation to user
            await message.reply('✅ Bukti pembayaran telah diterima! Menunggu konfirmasi dari admin...');

            // Send approve/reject buttons in the same ticket
            const confirmEmbed = EmbedTemplates.paymentConfirmationEmbed(payment, userSession);
            
            const row = new ActionRowBuilder()
                .addComponents(
                    new ButtonBuilder()
                        .setCustomId(`approve_${payment.id}`)
                        .setLabel('Approve')
                        .setStyle(ButtonStyle.Success)
                        .setEmoji('✅'),
                    new ButtonBuilder()
                        .setCustomId(`reject_${payment.id}`)
                        .setLabel('Reject')
                        .setStyle(ButtonStyle.Danger)
                        .setEmoji('❌')
                );

            await message.channel.send({ 
                content: `<@&${require('../utils/database').ConfigDatabase.prototype.read.call({filepath: require('path').join(__dirname, '../../data/config.json')}).adminRoleId}> **Konfirmasi Pembayaran!**`,
                embeds: [confirmEmbed], 
                components: [row] 
            });
        }
    }
};
