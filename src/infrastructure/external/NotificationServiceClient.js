const axios = require('axios');

class NotificationServiceClient {
    constructor(baseUrl) {
        this.baseUrl = baseUrl || 'http://localhost:3010/api';
    }

    async sendNotification(userId, type, channel, content) {
        try {
            console.log(`[NotificationServiceClient] Sending ${type} to ${userId} via ${channel}`);
            const response = await axios.post(`${this.baseUrl}/notifications/send`, {
                userId,
                type,
                channel,
                content
            });
            return response.data;
        } catch (error) {
            console.error('Failed to send notification via service:', error.message);
            // Non-blocking failure
            return null;
        }
    }
}

module.exports = NotificationServiceClient;
