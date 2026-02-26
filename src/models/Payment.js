class Payment {
    constructor(data) {
        this.id = data.id || `payment_${Date.now()}`;
        this.sessionId = data.sessionId;
        this.userId = data.userId;
        this.username = data.username;
        this.amount = data.amount;
        this.proofImageUrl = data.proofImageUrl;
        this.status = data.status || 'PENDING'; // PENDING, APPROVED, REJECTED
        this.ticketChannelId = data.ticketChannelId || null; // For ticket system
        this.createdAt = data.createdAt || new Date().toISOString();
        this.processedAt = data.processedAt || null;
        this.processedBy = data.processedBy || null;
    }

    toJSON() {
        return {
            id: this.id,
            sessionId: this.sessionId,
            userId: this.userId,
            username: this.username,
            amount: this.amount,
            proofImageUrl: this.proofImageUrl,
            status: this.status,
            ticketChannelId: this.ticketChannelId,
            createdAt: this.createdAt,
            processedAt: this.processedAt,
            processedBy: this.processedBy
        };
    }
}

module.exports = { Payment };