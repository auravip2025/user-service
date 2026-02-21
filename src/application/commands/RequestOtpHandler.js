const { redisClient } = require('../../infrastructure/messaging/redis-client');
const EventBus = require('../../infrastructure/messaging/EventBus');

class RequestOtpHandler {
    constructor(notificationServiceClient) {
        this.notificationServiceClient = notificationServiceClient;
    }

    async execute({ email }) {
        if (!email) throw new Error("Email is required");

        // Generate 6-digit OTP
        const otp = Math.floor(100000 + Math.random() * 900000).toString();

        // Store in Redis with 5 minute TTL (300 seconds)
        await redisClient.setEx(`otp:${email}`, 300, otp);

        console.log(`[DEBUG] OTP for ${email}: ${otp}`);

        // Send OTP via Notification Service
        if (this.notificationServiceClient) {
            await this.notificationServiceClient.sendNotification(
                email, // User ID key
                'LOGIN_OTP',
                'EMAIL',
                `Your login OTP is: ${otp}`
            );
        } else {
            console.warn("[RequestOtpHandler] NotificationServiceClient not provided");
        }

        return { message: 'OTP sent successfully' };
    }
}

module.exports = RequestOtpHandler;
