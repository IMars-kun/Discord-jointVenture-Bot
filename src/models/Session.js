class Session {
    constructor(data) {
        this.id = data.id || `session_${Date.now()}`;
        this.title = data.title;
        this.price = data.price;
        this.startType = data.startType || 'MANUAL';
        this.maxSlots = data.maxSlots;
        this.duration = data.duration;
        this.status = data.status || 'DRAFT';
        this.participants = data.participants || [];
        this.privateChannelId = data.privateChannelId || null;
        this.roleIds = data.roleIds || []; // Changed to array for multiple roles
        this.createdAt = data.createdAt || new Date().toISOString();
        this.publishedMessageId = data.publishedMessageId || null;
        this.publishedChannelId = data.publishedChannelId || null;
    }

    toJSON() {
        return {
            id: this.id,
            title: this.title,
            price: this.price,
            startType: this.startType,
            maxSlots: this.maxSlots,
            duration: this.duration,
            status: this.status,
            participants: this.participants,
            privateChannelId: this.privateChannelId,
            roleIds: this.roleIds,
            createdAt: this.createdAt,
            publishedMessageId: this.publishedMessageId,
            publishedChannelId: this.publishedChannelId
        };
    }
}

module.exports = { Session };
