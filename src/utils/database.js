const fs = require('fs');
const path = require('path');

class Database {
    constructor(filename) {
        this.filepath = path.join(__dirname, '../../data', filename);
        this.ensureFile();
    }

    ensureFile() {
        const dir = path.dirname(this.filepath);
        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir, { recursive: true });
        }
        if (!fs.existsSync(this.filepath)) {
            fs.writeFileSync(this.filepath, JSON.stringify({}, null, 2));
        }
    }

    read() {
        const data = fs.readFileSync(this.filepath, 'utf8');
        return JSON.parse(data);
    }

    write(data) {
        fs.writeFileSync(this.filepath, JSON.stringify(data, null, 2));
    }

    get(key) {
        const data = this.read();
        return data[key];
    }

    set(key, value) {
        const data = this.read();
        data[key] = value;
        this.write(data);
    }

    delete(key) {
        const data = this.read();
        delete data[key];
        this.write(data);
    }

    getAll() {
        return this.read();
    }
}

class ConfigDatabase {
    constructor() {
        this.filepath = path.join(__dirname, '../../data/config.json');
        this.ensureFile();
    }

    ensureFile() {
        const dir = path.dirname(this.filepath);
        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir, { recursive: true });
        }
        if (!fs.existsSync(this.filepath)) {
            fs.writeFileSync(this.filepath, JSON.stringify({ 
                qrisImageUrl: null, 
                notificationChannelId: null,
                ticketCategoryId: null,
                archiveCategoryId: null,
                adminRoleId: null
            }, null, 2));
        }
    }

    read() {
        const data = fs.readFileSync(this.filepath, 'utf8');
        return JSON.parse(data);
    }

    write(data) {
        fs.writeFileSync(this.filepath, JSON.stringify(data, null, 2));
    }

    getQRIS() {
        const data = this.read();
        return data.qrisImageUrl;
    }

    setQRIS(url) {
        const data = this.read();
        data.qrisImageUrl = url;
        this.write(data);
    }

    getNotificationChannel() {
        const data = this.read();
        return data.notificationChannelId;
    }

    setNotificationChannel(channelId) {
        const data = this.read();
        data.notificationChannelId = channelId;
        this.write(data);
    }

    getTicketCategory() {
        const data = this.read();
        return data.ticketCategoryId;
    }

    setTicketCategory(categoryId) {
        const data = this.read();
        data.ticketCategoryId = categoryId;
        this.write(data);
    }

    getArchiveCategory() {
        const data = this.read();
        return data.archiveCategoryId;
    }

    setArchiveCategory(categoryId) {
        const data = this.read();
        data.archiveCategoryId = categoryId;
        this.write(data);
    }

    getAdminRole() {
        const data = this.read();
        return data.adminRoleId;
    }

    setAdminRole(roleId) {
        const data = this.read();
        data.adminRoleId = roleId;
        this.write(data);
    }
}

module.exports = { Database, ConfigDatabase };