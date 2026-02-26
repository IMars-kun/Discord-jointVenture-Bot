const { EmbedBuilder } = require('discord.js');

class EmbedTemplates {
    static sessionEmbed(session) {
        const currentSlots = session.participants.length;
        const slotText = `${currentSlots}/${session.maxSlots}`;
        
        const embed = new EmbedBuilder()
            .setColor(session.status === 'OPEN' ? 0x00ff00 : 0xff0000)
            .setTitle(`🎮 ${session.title}`)
            .setDescription(
                `Klik **Join** untuk masuk. Klik **Participants** untuk lihat isi slot.\n` +
                `Dashboard auto-refresh setiap 30 detik.`
            )
            .addFields(
                { name: '💰 Harga', value: `Rp ${session.price.toLocaleString('id-ID')}`, inline: true },
                { name: '📅 Mulai', value: session.startType, inline: true },
                { name: '👥 Slot', value: slotText, inline: true },
                { name: '⏱️ Durasi', value: session.duration, inline: true },
                { name: '📊 Status', value: `**${session.status}**`, inline: true }
            )
            .setTimestamp();

        return embed;
    }

    static paymentRequestEmbed(session) {
        return new EmbedBuilder()
            .setColor(0x0099ff)
            .setTitle(`💳 Pembayaran - ${session.title}`)
            .setDescription(`Silakan lakukan pembayaran sebesar **Rp ${session.price.toLocaleString('id-ID')}**`)
            .addFields({
                name: '📋 Instruksi',
                value: 
                    '1. Scan QRIS di bawah ini\n' +
                    '2. Lakukan pembayaran sesuai jumlah\n' +
                    '3. Screenshot bukti pembayaran\n' +
                    '4. Kirim screenshot ke bot (DM bot ini)\n' +
                    '5. Tunggu konfirmasi dari owner',
                inline: false
            })
            .setFooter({ text: 'Kirim bukti pembayaran melalui DM bot ini' })
            .setTimestamp();
    }

    static paymentConfirmationEmbed(payment, session) {
        return new EmbedBuilder()
            .setColor(0xffff00)
            .setTitle('⚠️ Konfirmasi Pembayaran')
            .setDescription(`**User:** <@${payment.userId}> (${payment.username})`)
            .addFields(
                { name: '📦 Session', value: session.title, inline: true },
                { name: '💰 Jumlah', value: `Rp ${payment.amount.toLocaleString('id-ID')}`, inline: true },
                { name: '🕐 Waktu', value: new Date(payment.createdAt).toLocaleString('id-ID'), inline: false }
            )
            .setImage(payment.proofImageUrl)
            .setFooter({ text: 'Klik tombol di bawah untuk approve atau reject' })
            .setTimestamp();
    }

    static participantsEmbed(session, guild) {
        const embed = new EmbedBuilder()
            .setColor(0x0099ff)
            .setTitle(`👥 Participants - ${session.title}`)
            .setDescription(`Total: ${session.participants.length}/${session.maxSlots} slot`);

        if (session.participants.length === 0) {
            embed.addFields({ name: 'Status', value: 'Belum ada peserta', inline: false });
        } else {
            const participantList = session.participants
                .map((p, index) => `${index + 1}. <@${p.userId}> - ${p.status}`)
                .join('\n');
            embed.addFields({ name: 'Daftar Peserta', value: participantList, inline: false });
        }

        return embed;
    }
}

module.exports = { EmbedTemplates };
