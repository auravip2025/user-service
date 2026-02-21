const { redisClient } = require('./redis-client');

class EventBus {
    async publish(channel, message) {
        try {
            const payload = JSON.stringify(message);
            await redisClient.publish(channel, payload);
            console.log(`Event published to ${channel}:`, payload);
        } catch (error) {
            console.error(`Failed to publish event to ${channel}:`, error);
        }
    }

    // Subscribe method can be added later if this service needs to listen to events
}

module.exports = new EventBus();
