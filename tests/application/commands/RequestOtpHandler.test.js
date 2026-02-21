const RequestOtpHandler = require('../../src/application/commands/RequestOtpHandler');

// Mock Redis
jest.mock('../../src/infrastructure/messaging/redis-client', () => ({
    redisClient: {
        setEx: jest.fn()
    }
}));

const { redisClient } = require('../../src/infrastructure/messaging/redis-client');

describe('RequestOtpHandler', () => {
    let handler;
    let mockNotificationServiceClient;

    beforeEach(() => {
        mockNotificationServiceClient = {
            sendNotification: jest.fn()
        };
        handler = new RequestOtpHandler(mockNotificationServiceClient);
        jest.clearAllMocks();
    });

    it('should generate and send OTP via NotificationService', async () => {
        redisClient.setEx.mockResolvedValue('OK');
        mockNotificationServiceClient.sendNotification.mockResolvedValue(true);

        const result = await handler.execute({ email: 'test@example.com' });

        expect(redisClient.setEx).toHaveBeenCalledWith('otp:test@example.com', 300, expect.any(String));
        expect(mockNotificationServiceClient.sendNotification).toHaveBeenCalledWith(
            'test@example.com',
            'LOGIN_OTP',
            'EMAIL',
            expect.stringContaining('Your login OTP is:')
        );
        expect(result.message).toBe('OTP sent successfully');
    });

    it('should throw error if email is missing', async () => {
        await expect(handler.execute({})).rejects.toThrow('Email is required');
    });

    it('should handle missing NotificationServiceClient gracefully (or warn)', async () => {
        const handlerWithoutService = new RequestOtpHandler(null);
        redisClient.setEx.mockResolvedValue('OK');

        const consoleSpy = jest.spyOn(console, 'warn').mockImplementation();

        const result = await handlerWithoutService.execute({ email: 'test@example.com' });

        expect(result.message).toBe('OTP sent successfully');
        expect(consoleSpy).toHaveBeenCalledWith(expect.stringContaining('NotificationServiceClient not provided'));

        consoleSpy.mockRestore();
    });
});
