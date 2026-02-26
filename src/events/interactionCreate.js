const { Events, ActionRowBuilder, ButtonBuilder, ButtonStyle, ModalBuilder, TextInputBuilder, TextInputStyle } = require('discord.js');
const { Database } = require('../utils/database');
const { Session } = require('../models/Session');
const { Payment } = require('../models/Payment');
const { EmbedTemplates } = require('../utils/embedBuilder');

module.exports = {
    name: Events.InteractionCreate,
    async execute(interaction, client) {
        // Handle Slash Commands
        if (interaction.isChatInputCommand()) {
            const command = client.commands.get(interaction.commandName);
            if (!command) return;

            try {
                await command.execute(interaction);
            } catch (error) {
                console.error(error);
                await interaction.reply({ content: 'Terjadi error saat menjalankan command!', ephemeral: true });
            }
        }

        // Handle Modal Submit
        if (interaction.isModalSubmit()) {
            if (interaction.customId === 'createSessionModal') {
                const title = interaction.fields.getTextInputValue('sessionTitle');
                const price = parseInt(interaction.fields.getTextInputValue('sessionPrice'));
                const maxSlots = parseInt(interaction.fields.getTextInputValue('sessionSlots'));
                const duration = interaction.fields.getTextInputValue('sessionDuration');
                const startType = interaction.fields.getTextInputValue('sessionStartType').toUpperCase();

                const session = new Session({
                    title,
                    price,
                    maxSlots,
                    duration,
                    startType,
                    status: 'DRAFT'
                });

                const db = new Database('sessions.json');
                db.set(session.id, session.toJSON());

                await interaction.reply({ 
                    content: `✅ Session berhasil dibuat!\n**ID:** ${session.id}\n**Title:** ${title}\n\nGunakan \`/publish-sessions\` untuk publish semua session DRAFT ke channel ini.`, 
                    ephemeral: true 
                });
            }

            // Handle Edit Session Modal
            if (interaction.customId.startsWith('editSessionModal_')) {
                const sessionId = interaction.customId.replace('editSessionModal_', '');
                const db = new Database('sessions.json');
                const session = db.get(sessionId);

                if (!session) {
                    return interaction.reply({ content: '❌ Session tidak ditemukan!', ephemeral: true });
                }

                session.title = interaction.fields.getTextInputValue('sessionTitle');
                session.price = parseInt(interaction.fields.getTextInputValue('sessionPrice'));
                session.maxSlots = parseInt(interaction.fields.getTextInputValue('sessionSlots'));
                session.duration = interaction.fields.getTextInputValue('sessionDuration');
                session.status = interaction.fields.getTextInputValue('sessionStatus').toUpperCase();

                db.set(sessionId, session);

                // Update published message if exists
                if (session.publishedMessageId && session.publishedChannelId) {
                    try {
                        const channel = client.channels.cache.get(session.publishedChannelId);
                        if (channel) {
                            const message = await channel.messages.fetch(session.publishedMessageId);
                            const embed = EmbedTemplates.sessionEmbed(session);
                            
                            const row = new ActionRowBuilder()
                                .addComponents(
                                    new ButtonBuilder()
                                        .setCustomId(`join_${sessionId}`)
                                        .setLabel('Join')
                                        .setStyle(ButtonStyle.Success)
                                        .setEmoji('✅'),
                                    new ButtonBuilder()
                                        .setCustomId(`participants_${sessionId}`)
                                        .setLabel('Participants')
                                        .setStyle(ButtonStyle.Primary)
                                        .setEmoji('👥'),
                                    new ButtonBuilder()
                                        .setCustomId(`delete_${sessionId}`)
                                        .setLabel('Delete')
                                        .setStyle(ButtonStyle.Danger)
                                        .setEmoji('🗑️')
                                );

                            await message.edit({ embeds: [embed], components: [row] });
                        }
                    } catch (error) {
                        console.error('Error updating message:', error);
                    }
                }

                await interaction.reply({ 
                    content: `✅ Session **${session.title}** berhasil diupdate!`, 
                    ephemeral: true 
                });
            }
        }

        // Handle Button Clicks
        if (interaction.isButton()) {
            const action = interaction.customId.split('_')[0];
            const sessionId = interaction.customId.replace(`${action}_`, '');
            
            const sessionDb = new Database('sessions.json');

            // JOIN BUTTON
            if (action === 'join') {
                const session = sessionDb.get(sessionId);
                if (!session) {
                    return interaction.reply({ content: '❌ Session tidak ditemukan!', ephemeral: true });
                }
                
                if (session.status !== 'OPEN') {
                    return interaction.reply({ content: '❌ Session sudah ditutup!', ephemeral: true });
                }

                // Check if user already joined
                const alreadyJoined = session.participants.some(p => p.userId === interaction.user.id);
                if (alreadyJoined) {
                    return interaction.reply({ content: '⚠️ Anda sudah terdaftar di session ini!', ephemeral: true });
                }

                // Check slots
                if (session.participants.length >= session.maxSlots) {
                    return interaction.reply({ content: '❌ Slot sudah penuh!', ephemeral: true });
                }

                // Get config
                const { ConfigDatabase } = require('../utils/database');
                const configDb = new ConfigDatabase();
                const ticketCategoryId = configDb.getTicketCategory();
                const adminRoleId = configDb.getAdminRole();
                const qrisUrl = configDb.getQRIS();

                if (!ticketCategoryId || !adminRoleId) {
                    return interaction.reply({ 
                        content: '❌ Bot belum dikonfigurasi! Admin harus run `/set-ticket-category` dan `/set-admin-role` terlebih dahulu.', 
                        ephemeral: true 
                    });
                }

                if (!qrisUrl) {
                    return interaction.reply({ 
                        content: '❌ QRIS belum diset! Admin harus run `/set-qris` terlebih dahulu.',
                        ephemeral: true 
                    });
                }

                await interaction.deferReply({ ephemeral: true });

                try {
                    // Create ticket channel
                    const ticketName = `ticket-${interaction.user.username}-${Date.now()}`;
                    const ticketChannel = await interaction.guild.channels.create({
                        name: ticketName,
                        type: 0, // Text channel
                        parent: ticketCategoryId,
                        permissionOverwrites: [
                            {
                                id: interaction.guild.id, // @everyone
                                deny: ['ViewChannel']
                            },
                            {
                                id: interaction.user.id, // User
                                allow: ['ViewChannel', 'SendMessages', 'ReadMessageHistory', 'AttachFiles']
                            },
                            {
                                id: adminRoleId, // Admin role
                                allow: ['ViewChannel', 'SendMessages', 'ReadMessageHistory', 'ManageChannels']
                            }
                        ]
                    });

                    // Send welcome message
               await ticketChannel.send(`👋 **Halo ${interaction.user}!**\n\nIni adalah ticket pembayaran Anda untuk session **${session.title}**.\n\nℹ️ Hanya Anda dan admin yang bisa melihat channel ini.`);

                    // Send payment info
                    const paymentEmbed = EmbedTemplates.paymentRequestEmbed(session);
                    await ticketChannel.send({ 
                        embeds: [paymentEmbed],
                        files: qrisUrl ? [qrisUrl] : []
                    });

                    await ticketChannel.send('📸 **Kirim screenshot bukti pembayaran Anda di sini!**');

                    // Add user to pending participants with ticket channel ID
                    session.participants.push({
                        userId: interaction.user.id,
                        username: interaction.user.username,
                        status: 'PENDING_PAYMENT',
                        joinedAt: new Date().toISOString(),
                        ticketChannelId: ticketChannel.id
                    });
                    sessionDb.set(sessionId, session);

                    await interaction.editReply({ 
                        content: `✅ Ticket dibuat! Silakan ke ${ticketChannel} untuk melanjutkan pembayaran.`
                    });

                } catch (error) {
                    console.error('Error creating ticket:', error);
                    await interaction.editReply({ 
                        content: '❌ Terjadi error saat membuat ticket. Hubungi admin!',
                    });
                }
            }

            // PARTICIPANTS BUTTON
            if (action === 'participants') {
                const session = sessionDb.get(sessionId);
                if (!session) {
                    return interaction.reply({ content: '❌ Session tidak ditemukan!', ephemeral: true });
                }
                
                const participantsEmbed = EmbedTemplates.participantsEmbed(session, interaction.guild);
                await interaction.reply({ embeds: [participantsEmbed], ephemeral: true });
            }

            // DELETE BUTTON (Admin only)
            if (action === 'delete') {
                const session = sessionDb.get(sessionId);
                if (!session) {
                    return interaction.reply({ content: '❌ Session tidak ditemukan!', ephemeral: true });
                }
                
                if (!interaction.member.permissions.has('Administrator')) {
                    return interaction.reply({ content: '❌ Hanya admin yang bisa menghapus session!', ephemeral: true });
                }

                sessionDb.delete(sessionId);
                
                try {
                    // Delete the message first
                    await interaction.message.delete();
                    
                    // Send public confirmation
                    await interaction.channel.send(`🗑️ **Session ${session.title}** telah dihapus oleh admin.`);
                } catch (error) {
                    console.error('Error deleting session:', error);
                    // If we can't delete the message, at least reply to the user
                    await interaction.reply({ 
                        content: '✅ Session telah dihapus dari database, tapi gagal menghapus pesan.', 
                        ephemeral: true 
                    });
                }
            }

            // APPROVE PAYMENT BUTTON
            if (action === 'approve') {
                // Admin only
                const { ConfigDatabase } = require('../utils/database');
                const configDb = new ConfigDatabase();
                const adminRoleId = configDb.getAdminRole();
                
                const isUserAdmin = interaction.member.permissions.has('Administrator') || 
                                   (adminRoleId && interaction.member.roles.cache.has(adminRoleId));

                if (!isUserAdmin) {
                    return interaction.reply({ content: '❌ Anda tidak memiliki permission untuk approve pembayaran!', ephemeral: true });
                }

                const paymentId = sessionId; // In this case it's payment ID
                const paymentDb = new Database('payments.json');
                const payment = paymentDb.get(paymentId);
                console.log(`[DEBUG APPROVE] Processing Payment: ${paymentId}`);

                if (!payment) {
                    return interaction.reply({ content: '❌ Payment tidak ditemukan!', ephemeral: true });
                }

                console.log(`[DEBUG APPROVE] Looking for session ID: ${payment.sessionId}`);
                const sess = sessionDb.get(payment.sessionId);
                console.log(`[DEBUG APPROVE] Session found:`, sess);
                
                if (!sess) {
                    console.error(`[ERROR APPROVE] Session ${payment.sessionId} not found in database!`);
                    console.log('[DEBUG APPROVE] All sessions:', Object.keys(sessionDb.getAll()));
                    return interaction.reply({ content: '❌ Session tidak ditemukan!', ephemeral: true });
                }

                // Update payment status
                payment.status = 'APPROVED';
                payment.processedAt = new Date().toISOString();
                payment.processedBy = interaction.user.id;
                paymentDb.set(paymentId, payment);

                // Update participant status
                const participant = sess.participants.find(p => p.userId === payment.userId);
                if (participant) {
                    participant.status = 'PAID';
                }
                sessionDb.set(payment.sessionId, sess);

                // Give role and notify user via DM
                try {
                    const member = await interaction.guild.members.fetch(payment.userId);
                    
                    // Collect all roles to give (merge old and new fields)
                    const rolesToGive = [];
                    if (sess.roleIds && Array.isArray(sess.roleIds)) {
                        rolesToGive.push(...sess.roleIds);
                    }
                    if (sess.roleId && !rolesToGive.includes(sess.roleId)) {
                        rolesToGive.push(sess.roleId);
                    }

                    console.log(`[DEBUG ROLE] Roles to give for ${member.user.tag}:`, rolesToGive);

                    for (const roleId of rolesToGive) {
                        try {
                            // Check if bot's highest role is above target role
                            const botMember = interaction.guild.members.me;
                            const targetRole = interaction.guild.roles.cache.get(roleId);
                            
                            if (!targetRole) {
                                console.error(`[ERROR ROLE] Role ID ${roleId} not found in guild!`);
                                continue;
                            }

                            if (botMember.roles.highest.position <= targetRole.position) {
                                console.error(`[ERROR ROLE] Cannot give role ${targetRole.name} - Hierarchy too high for bot!`);
                                continue;
                            }

                            await member.roles.add(roleId);
                            console.log(`✅ Added role ${targetRole.name} to ${member.user.tag}`);
                        } catch (roleError) {
                            console.error(`Failed to add role ${roleId}:`, roleError);
                        }
                    }

                    if (rolesToGive.length === 0) {
                        console.log(`[DEBUG ROLE] No roles configured for this session.`);
                    }

                    // Send DM notification with embed (Styled like the user's example)
                    try {
                        const userDm = await member.createDM();
                        const { EmbedBuilder } = require('discord.js');
                        
                        const dmEmbed = new EmbedBuilder()
                            .setColor(0x2B2D31) // Dark themed
                            .setTitle(`🎫 Ticket #${paymentId.slice(-4).toUpperCase()} - Approved`)
                            .setDescription(`Ticket Anda telah **diapprove oleh staff**. Terima kasih telah berbelanja!`)
                            .addFields(
                                { name: '📦 Item', value: `\`${sess.title}\``, inline: false },
                                { name: '💰 Amount', value: `\`Rp ${payment.amount.toLocaleString('id-ID')}\``, inline: true },
                                { name: '👤 User', value: `\`${payment.username}\``, inline: true },
                                { name: '💡 Informasi', value: 'Role akses telah diberikan. Silakan cek channel private yang tersedia.', inline: false }
                            )
                            .setFooter({ text: 'Terima kasih telah berbelanja dengan kami!' })
                            .setTimestamp();

                        await userDm.send({ embeds: [dmEmbed] });
                    } catch (dmError) {
                        console.error('Could not send DM to user:', dmError);
                    }
                } catch (error) {
                    console.error('Error giving role:', error);
                }

                // Delete ticket channel
                if (payment.ticketChannelId) {
                    try {
                        // Update message first before deleting channel
                        await interaction.update({ 
                            content: `✅ Pembayaran dari <@${payment.userId}> telah diapprove! Ticket akan dihapus...`,
                            embeds: [],
                            components: []
                        });

                        const ticketChannel = await interaction.guild.channels.fetch(payment.ticketChannelId);
                        await ticketChannel.delete('Payment approved - ticket closed');
                        console.log(`🗑️ Deleted ticket channel for approved payment: ${paymentId}`);
                    } catch (error) {
                        console.error('Error deleting ticket channel:', error);
                    }
                } else {
                    // No ticket channel, just update the message
                    await interaction.update({ 
                        content: `✅ Pembayaran dari <@${payment.userId}> telah diapprove!`,
                        embeds: [],
                        components: []
                    });
                }
            }

            // REJECT PAYMENT BUTTON
            if (action === 'reject') {
                // Admin only
                const { ConfigDatabase } = require('../utils/database');
                const configDb = new ConfigDatabase();
                const adminRoleId = configDb.getAdminRole();
                
                const isUserAdmin = interaction.member.permissions.has('Administrator') || 
                                   (adminRoleId && interaction.member.roles.cache.has(adminRoleId));

                if (!isUserAdmin) {
                    return interaction.reply({ content: '❌ Anda tidak memiliki permission untuk reject pembayaran!', ephemeral: true });
                }

                const paymentId = sessionId;
                const paymentDb = new Database('payments.json');
                const payment = paymentDb.get(paymentId);

                if (!payment) {
                    return interaction.reply({ content: '❌ Payment tidak ditemukan!', ephemeral: true });
                }

                payment.status = 'REJECTED';
                payment.processedAt = new Date().toISOString();
                payment.processedBy = interaction.user.id;
                paymentDb.set(paymentId, payment);

                // Remove from participants
                const sess = sessionDb.get(payment.sessionId);
                sess.participants = sess.participants.filter(p => p.userId !== payment.userId);
                sessionDb.set(payment.sessionId, sess);

                // Notify user via DM
                try {
                    const member = await interaction.guild.members.fetch(payment.userId);
                    try {
                        const userDm = await member.createDM();
                        const { EmbedBuilder } = require('discord.js');
                        
                        const dmEmbed = new EmbedBuilder()
                            .setColor(0x2B2D31)
                            .setTitle(`🎫 Ticket #${paymentId.slice(-4).toUpperCase()} - Rejected`)
                            .setDescription(`Ticket Anda telah **ditolak oleh staff**. Silakan hubungi admin untuk info lebih lanjut.`)
                            .addFields(
                                { name: '📦 Item', value: `\`${sess.title}\``, inline: false },
                                { name: '💰 Amount', value: `\`Rp ${payment.amount.toLocaleString('id-ID')}\``, inline: true },
                                { name: '👤 User', value: `\`${payment.username}\``, inline: true },
                                { name: '❌ Status', value: 'REJECTED', inline: true },
                                { name: '💬 Informasi', value: 'Mohon maaf, bukti pembayaran Anda tidak valid atau tidak terbaca.', inline: false }
                            )
                            .setFooter({ text: 'Silakan hubungi admin jika ini adalah kesalahan.' })
                            .setTimestamp();

                        await userDm.send({ embeds: [dmEmbed] });
                    } catch (dmError) {
                        console.error('Could not send DM to user:', dmError);
                    }
                } catch (error) {
                    console.error('Error notifying user:', error);
                }

                // Delete ticket channel
                if (payment.ticketChannelId) {
                    try {
                        // Update message first before deleting channel
                        await interaction.update({ 
                            content: `❌ Pembayaran dari <@${payment.userId}> telah ditolak! Ticket akan dihapus...`,
                            embeds: [],
                            components: []
                        });

                        const ticketChannel = await interaction.guild.channels.fetch(payment.ticketChannelId);
                        await ticketChannel.delete('Payment rejected - ticket closed');
                        console.log(`🗑️ Deleted ticket channel for rejected payment: ${paymentId}`);
                    } catch (error) {
                        console.error('Error deleting ticket channel:', error);
                    }
                } else {
                    // No ticket channel, just update the message
                    await interaction.update({ 
                        content: `❌ Pembayaran dari <@${payment.userId}> telah ditolak!`,
                        embeds: [],
                        components: []
                    });
                }
            }
        }
    }
};
