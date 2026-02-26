# 🤖 Discord Bot Patungan QRIS

Bot Discord profesional untuk sistem patungan dengan pembayaran QRIS dan approval manual.

## 📋 Fitur Lengkap

### Admin Features:
- ✅ **QRIS Global** - Upload 1x untuk semua session
- ✅ **Publish Semua Session** - 1 command publish semua session sekaligus
- ✅ Create, Edit, Delete Session (CRUD)
- ✅ List semua session
- ✅ Check QRIS yang digunakan
- ✅ Approve/Reject payment dengan bukti screenshot
- ✅ Auto-refresh display setiap 30 detik
- ✅ Fleksibel - command bisa digunakan di channel manapun

### User Features:
- ✅ Join session via button
- ✅ Terima QRIS di DM otomatis
- ✅ Upload bukti pembayaran ke bot
- ✅ Notifikasi status pembayaran
- ✅ Auto-role setelah approved
- ✅ Akses private channel otomatis
- ✅ Check payment history

## 🚀 Setup & Installation

### 1. Prerequisites
- Node.js v16.9.0 atau lebih tinggi
- Discord Bot Token
- Server Discord dengan permission Administrator

### 2. Install Dependencies

```bash
npm install discord.js@14.14.1 dotenv@16.3.1
```

### 3. Setup Discord Bot

1. Buka https://discord.com/developers/applications
2. Create New Application
3. Masuk ke tab "Bot"
4. Click "Add Bot"
5. Enable intents:
   - ✅ Presence Intent
   - ✅ Server Members Intent
   - ✅ Message Content Intent
6. Copy token

### 4. Invite Bot ke Server

URL Template:
```
https://discord.com/api/oauth2/authorize?client_id=YOUR_CLIENT_ID&permissions=8&scope=bot%20applications.commands
```

Ganti `YOUR_CLIENT_ID` dengan Application ID bot Anda.

### 5. Setup Environment Variables

Buat file `.env` di root folder:

```env
DISCORD_TOKEN=your_bot_token_here
GUILD_ID=your_server_id
```

**Cara mendapatkan ID:**
1. Enable Developer Mode di Discord (Settings > Advanced > Developer Mode)
2. Right click server → Copy ID

**CATATAN:** Tidak perlu setup channel ID! Admin bebas menggunakan command di channel manapun.

### 6. Setup Folders

Buat struktur folder:
```bash
mkdir -p data images/qris
```

### 7. Jalankan Bot

```bash
npm start
```

atau untuk development:
```bash
npm install -g nodemon
npm run dev
```

## 📖 Cara Penggunaan

### Untuk Admin:

1. **Set QRIS Global** (sekali saja untuk semua session)
   ```
   /set-qris qris-image: [upload gambar]
   ```
   - Upload QRIS yang akan digunakan untuk SEMUA session
   - Cek QRIS dengan `/check-qris`

2. **Buat Session Baru** (di channel manapun)
   ```
   /create-session
   ```
   - Isi form: Title, Harga, Slot, Durasi, Start Type
   - Bisa buat banyak session sekaligus

3. **Publish Semua Sessions** (ke channel manapun)
   ```
   /publish-sessions channel: #general
   ```
   - Akan publish **SEMUA** session yang status DRAFT/OPEN
   - Jika tidak pilih channel, akan publish di channel saat ini
   - Semua session akan muncul di channel yang dipilih

4. **Manage Session**
   ```
   /list-sessions          # Lihat semua session
   /edit-session           # Edit session
   /delete-session         # Hapus session
   /check-qris             # Lihat QRIS yang digunakan
   ```

5. **Approve Payment**
   - Bot otomatis kirim notifikasi ke channel admin (channel dengan nama: admin, staff, moderator, payment, konfirmasi)
   - Jika tidak ada, bot kirim ke system channel
   - Lihat bukti screenshot dari user
   - Klik "Approve" atau "Reject"

### Untuk User/Member:

1. **Join Session**
   - Klik tombol "Join" di general channel
   - Bot akan kirim DM dengan QRIS

2. **Bayar & Upload Bukti**
   - Scan QRIS dan bayar
   - Screenshot bukti pembayaran
   - Kirim screenshot ke bot (DM bot)

3. **Tunggu Approval**
   - Owner akan review pembayaran
   - Setelah approved, otomatis dapat role
   - Bisa akses private channel

4. **Check Status**
   ```
   /check-payment
   ```

## 🎯 Workflow Lengkap

**Keuntungan Sistem Baru:**
- 🎯 **Efisien**: Set QRIS 1x untuk semua session
- ⚡ **Cepat**: Publish semua session dengan 1 command
- 🔄 **Fleksibel**: Bisa publish ke channel berbeda-beda
- 📦 **Batch Processing**: Buat banyak session, publish sekaligus

```
┌─────────────────────────────────────────────────────────┐
│ 1. Admin: /set-qris (SEKALI untuk semua session)        │
│    └─> Upload QRIS global                               │
├─────────────────────────────────────────────────────────┤
│ 2. Admin: /create-session (buat session 1)              │
│    └─> Session 1 dalam status DRAFT                     │
├─────────────────────────────────────────────────────────┤
│ 3. Admin: /create-session (buat session 2)              │
│    └─> Session 2 dalam status DRAFT                     │
├─────────────────────────────────────────────────────────┤
│ 4. Admin: /create-session (buat session 3)              │
│    └─> Session 3 dalam status DRAFT                     │
├─────────────────────────────────────────────────────────┤
│ 5. Admin: /publish-sessions #general                    │
│    └─> Publish SEMUA session (1, 2, 3) ke #general      │
│    └─> Semua session jadi status OPEN                   │
├─────────────────────────────────────────────────────────┤
│ 6. User: Click "Join" di session manapun                │
│    └─> Terima DM dengan QRIS global                     │
├─────────────────────────────────────────────────────────┤
│ 7. User: Bayar & kirim screenshot ke bot                │
│    └─> Upload bukti pembayaran via DM                   │
├─────────────────────────────────────────────────────────┤
│ 8. Bot: Auto kirim ke channel admin                     │
│    └─> Mencari channel: admin/staff/moderator/payment   │
│    └─> Jika tidak ada, kirim ke system channel          │
├─────────────────────────────────────────────────────────┤
│ 9. Admin: Click "Approve" atau "Reject"                 │
│    └─> Proses verifikasi pembayaran                     │
├─────────────────────────────────────────────────────────┤
│ 10. Bot: Auto give role ke user (jika approved)         │
│     └─> User dapat akses private channel                │
├─────────────────────────────────────────────────────────┤
│ 11. User: Akses private channel session                 │
│     └─> Join ke session yang sudah dibayar              │
└─────────────────────────────────────────────────────────┘
```

## 🎨 Kustomisasi

### Menambah Role Otomatis

Saat ini role belum diset otomatis. Untuk menggunakan fitur auto-role:

1. Buat role di server Discord Anda
2. Copy Role ID (Right click role → Copy ID)
3. Setelah create session, update session data dengan role ID:

```javascript
// Di database sessions.json, tambahkan:
"roleId": "YOUR_ROLE_ID"
```

Atau buat command baru `/set-role` untuk set role per session.

### Menambah Private Channel

Sama seperti role, tambahkan channel ID ke session:

```javascript
"privateChannelId": "YOUR_CHANNEL_ID"
```

### Bot Auto-detect Admin Channel

Bot otomatis mencari channel untuk notifikasi pembayaran berdasarkan nama:
- `admin`
- `staff`
- `moderator`
- `payment`
- `konfirmasi`

Jika tidak ada, bot akan gunakan system channel server.

**Rekomendasi:** Buat channel dengan nama salah satu di atas agar bot bisa kirim notifikasi pembayaran dengan tepat.

### Customize Embed Colors

Edit file `src/utils/embedBuilder.js`:
```javascript
.setColor(0x00ff00) // Ganti dengan hex color pilihan
```

## 🐛 Troubleshooting

### Bot tidak merespon slash commands
- Pastikan bot sudah diinvite dengan scope `bot` dan `applications.commands`
- Cek GUILD_ID sudah benar di `.env`
- Restart bot setelah update commands

### User tidak terima DM
- User harus enable DM dari server members
- Settings → Privacy & Safety → Allow direct messages from server members

### Payment tidak terdeteksi
- Pastikan user kirim gambar (bukan file lain)
- Cek user sudah join session terlebih dahulu
- Lihat console untuk error messages

### Auto-refresh tidak jalan
- Cek connection bot ke Discord
- Lihat console log untuk errors
- Pastikan publishedMessageId tersimpan di database

## 📊 Database Structure

### sessions.json
```json
{
  "session_xxx": {
    "id": "session_xxx",
    "title": "X8 • 48h • AXO 48",
    "price": 29000,
    "maxSlots": 19,
    "duration": "48 jam",
    "status": "OPEN",
    "participants": [],
    "publishedMessageId": "123456789",
    "publishedChannelId": "987654321",
    "roleId": "987654321",
    "privateChannelId": "123987456"
  }
}
```

### config.json (BARU - untuk QRIS global)
```json
{
  "qrisImageUrl": "https://cdn.discordapp.com/attachments/xxx/qris.png"
}
```

### payments.json
```json
{
  "payment_xxx": {
    "id": "payment_xxx",
    "sessionId": "session_xxx",
    "userId": "user_id",
    "username": "username",
    "amount": 29000,
    "proofImageUrl": "https://...",
    "status": "PENDING",
    "createdAt": "2024-01-01T00:00:00.000Z"
  }
}
```

## 🔐 Security Best Practices

1. **Jangan share** `.env` file
2. **Backup** database (`data/` folder) secara berkala
3. **Gunakan** role permissions yang tepat
4. **Monitor** admin channel untuk suspicious activity
5. **Validasi** bukti pembayaran dengan teliti

## 📝 License

MIT License - Bebas digunakan untuk keperluan komersial dan pribadi.

## 💬 Support

Jika ada error atau pertanyaan:
1. Check console log untuk error messages
2. Verify semua environment variables sudah benar
3. Pastikan bot permissions sudah lengkap

## 🚀 Upcoming Features

- [ ] Export participants to Excel
- [ ] Auto-close session when full
- [ ] Multiple payment methods
- [ ] Refund system
- [ ] Statistics dashboard
- [ ] Webhook notifications
- [ ] Payment reminder
- [ ] Auto-start session timer

---
Made with ❤️ for Discord Communities
