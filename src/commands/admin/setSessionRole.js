const { SlashCommandBuilder } = require('discord.js');
const { Database } = require('../../utils/database');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('set-session-role')
        .setDescription('Tambah role untuk session (member akan dapat semua role ini setelah approve)')
        .addStringOption(option =>
            option.setName('session-id')
                .setDescription('ID session')
                .setRequired(true)
        )
        .addRoleOption(option =>
            option.setName('role')
                .setDescription('Role yang akan ditambahkan ke daftar')
                .setRequired(true)
        ),
    
    async execute(interaction) {
        if (!interaction.member.permissions.has('Administrator')) {
            return interaction.reply({ content: '❌ Anda tidak memiliki permission!', ephemeral: true });
        }

        const sessionId = interaction.options.getString('session-id');
        const role = interaction.options.getRole('role');

        const db = new Database('sessions.json');
        const session = db.get(sessionId);

        if (!session) {
            return interaction.reply({ 
                content: '❌ Session tidak ditemukan!', 
                ephemeral: true 
            });
        }

        // Migration logic: move old roleId to roleIds array
        if (!session.roleIds) {
            session.roleIds = session.roleId ? [session.roleId] : [];
        }
        
        // Add role if not already in list
        if (!session.roleIds.includes(role.id)) {
            session.roleIds.push(role.id);
            // Optionally remove old single roleId field to keep data clean
            delete session.roleId; 
            
            db.set(sessionId, session);

            const roleList = session.roleIds.map(rid => `<@&${rid}>`).join(', ');
            await interaction.reply({ 
                content: `✅ Role ${role} berhasil ditambahkan untuk session **${session.title}**!\n\n**Daftar Role Saat Ini:** ${roleList}\n\nSetelah pembayaran diapprove, member akan otomatis mendapat semua role tersebut.`, 
                ephemeral: true 
            });
        } else {
            await interaction.reply({ 
                content: `ℹ️ Role ${role} sudah ada dalam daftar untuk session ini.`, 
                ephemeral: true 
            });
        }
    }
};
