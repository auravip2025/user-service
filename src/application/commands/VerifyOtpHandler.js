const User = require('../../domain/aggregates/User');
const ActivityLog = require('../../domain/aggregates/ActivityLog');
const { v4: uuidv4 } = require('uuid');
const { redisClient } = require('../../infrastructure/messaging/redis-client');
const EventBus = require('../../infrastructure/messaging/EventBus');

class VerifyOtpHandler {
    constructor(userRepository, activityLogRepository) {
        this.userRepository = userRepository;
        this.activityLogRepository = activityLogRepository;
    }

    async execute({ email, otp, ipAddress, userAgent }) {
        if (!email || !otp) throw new Error("Email and OTP are required");

        // 1. Verify OTP from Redis
        const storedOtp = await redisClient.get(`otp:${email}`);
        if (!storedOtp || storedOtp !== otp) {
            throw new Error("Invalid or expired OTP");
        }

        // 2. Clear OTP after usage
        await redisClient.del(`otp:${email}`);

        // 3. Find or Create User
        let user = await this.userRepository.findByEmail(email);
        let isNewUser = false;

        if (!user) {
            // Register new user
            isNewUser = true;
            const userId = uuidv4();
            user = new User(userId, email); // Default role customer
            await this.userRepository.save(user);

            // Publish UserCreated event
            await EventBus.publish('user_events', {
                type: 'UserCreated',
                payload: { id: user.id, email: user.email, createdAt: user.createdAt }
            });
        } else {
            // Login existing user
            user.login();
            await this.userRepository.save(user);
        }

        // 4. Log Activity
        const activityId = uuidv4();
        const eventType = isNewUser ? 'USER_REGISTERED' : 'USER_LOGIN';
        const activityLog = new ActivityLog(activityId, user.id, eventType, {}, ipAddress, userAgent);
        await this.activityLogRepository.save(activityLog);

        // 5. Return Session/Token
        // In a real app, generate JWT here. For now, return mock session.
        return {
            token: `mock_jwt_token_${user.id}`, // Placeholder
            user: {
                id: user.id,
                email: user.email,
                role: user.role,
                firstName: user.firstName,
                lastName: user.lastName
            },
            isNewUser
        };
    }
}

module.exports = VerifyOtpHandler;
