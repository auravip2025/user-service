class ActivityLog {
    constructor(id, userId, eventType, metadata = {}, ipAddress = null, userAgent = null, timestamp = new Date()) {
        if (!id) throw new Error("ID is required");
        if (!userId) throw new Error("User ID is required");
        if (!eventType) throw new Error("Event Type is required");

        this.id = id;
        this.userId = userId;
        this.eventType = eventType;
        this.metadata = metadata;
        this.ipAddress = ipAddress;
        this.userAgent = userAgent;
        this.timestamp = timestamp;
    }
}

module.exports = ActivityLog;
