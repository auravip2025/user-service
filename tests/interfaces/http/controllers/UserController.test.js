const UserController = require('../../../../../src/interfaces/http/controllers/UserController');
const RequestOtpHandler = require('../../../../../src/application/commands/RequestOtpHandler');
const VerifyOtpHandler = require('../../../../../src/application/commands/VerifyOtpHandler');
const UpdateUserProfileHandler = require('../../../../../src/application/commands/UpdateUserProfileHandler');
const GetUserHandler = require('../../../../../src/application/queries/GetUserHandler');

// Mock Handlers
jest.mock('../../../../../src/application/commands/RequestOtpHandler');
jest.mock('../../../../../src/application/commands/VerifyOtpHandler');
jest.mock('../../../../../src/application/commands/UpdateUserProfileHandler');
jest.mock('../../../../../src/application/queries/GetUserHandler');
// Mock Repositories (referenced in UserController but not used directly by Controller methods, only by Handlers which we mock)
jest.mock('../../../../../src/infrastructure/repositories/TypeORMUserRepository');
jest.mock('../../../../../src/infrastructure/repositories/TypeORMActivityLogRepository');

describe('UserController', () => {
    let mockRequestOtpExecute;
    let mockVerifyOtpExecute;
    let mockUpdateProfileExecute;
    let mockGetUserExecute;

    let mockReq;
    let mockRes;

    beforeAll(() => {
        // Capture the mock instances used by the singleton controller
        // Note: The controller is instantiated when required, so the mocks must be set up (hoisted)
        // usage: const requestOtpHandler = new RequestOtpHandler();

        // We need to grab the mock instance that was created.
        // Since jest.mock mocks the constructor, we can inspect mock.instances

        const requestOtpHandlerInstance = RequestOtpHandler.mock.instances[0];
        const verifyOtpHandlerInstance = VerifyOtpHandler.mock.instances[0];
        const updateUserProfileHandlerInstance = UpdateUserProfileHandler.mock.instances[0];
        const getUserHandlerInstance = GetUserHandler.mock.instances[0];

        // Ensure instances verify existence (if not, maybe controller required before mock?)
        // With Jest, mocks are hoisted, but Singleton pattern makes it tricky if module cache exists.
        // Jest resets module registry between test files usually.

        // Attach execute mocks to these instances
        // Note: Automatic mocks might already have 'execute' if class has it? 
        // If not, we define them.

        mockRequestOtpExecute = requestOtpHandlerInstance.execute = jest.fn();
        mockVerifyOtpExecute = verifyOtpHandlerInstance.execute = jest.fn();
        mockUpdateProfileExecute = updateUserProfileHandlerInstance.execute = jest.fn();
        mockGetUserExecute = getUserHandlerInstance.execute = jest.fn();
    });

    beforeEach(() => {
        jest.clearAllMocks();

        mockReq = {
            body: {},
            params: {},
            ip: '127.0.0.1',
            get: jest.fn().mockReturnValue('TestAgent')
        };
        mockRes = {
            status: jest.fn().mockReturnThis(),
            json: jest.fn()
        };
    });

    describe('requestOtp', () => {
        it('should call RequestOtpHandler and return 200', async () => {
            mockReq.body.email = 'test@example.com';
            mockRequestOtpExecute.mockResolvedValue({ message: 'OTP sent' });

            await UserController.requestOtp(mockReq, mockRes);

            expect(mockRequestOtpExecute).toHaveBeenCalledWith({ email: 'test@example.com' });
            expect(mockRes.status).toHaveBeenCalledWith(200);
            expect(mockRes.json).toHaveBeenCalledWith({ message: 'OTP sent' });
        });

        it('should return 400 on error', async () => {
            mockReq.body.email = 'test@example.com';
            mockRequestOtpExecute.mockRejectedValue(new Error('Invalid email'));

            await UserController.requestOtp(mockReq, mockRes);

            expect(mockRes.status).toHaveBeenCalledWith(400);
            expect(mockRes.json).toHaveBeenCalledWith({ error: 'Invalid email' });
        });
    });

    describe('verifyOtp', () => {
        it('should call VerifyOtpHandler and return 200', async () => {
            mockReq.body = { email: 'test@example.com', otp: '123456' };
            mockVerifyOtpExecute.mockResolvedValue({ token: 'jwt-token' });

            await UserController.verifyOtp(mockReq, mockRes);

            expect(mockVerifyOtpExecute).toHaveBeenCalledWith({
                email: 'test@example.com',
                otp: '123456',
                ipAddress: '127.0.0.1',
                userAgent: 'TestAgent'
            });
            expect(mockRes.status).toHaveBeenCalledWith(200);
            expect(mockRes.json).toHaveBeenCalledWith({ token: 'jwt-token' });
        });
    });

    describe('getProfile', () => {
        it('should return user profile', async () => {
            mockReq.params.id = 'user-123';
            const mockUser = { id: 'user-123', email: 'test@example.com' };
            mockGetUserExecute.mockResolvedValue(mockUser);

            await UserController.getProfile(mockReq, mockRes);

            expect(mockGetUserExecute).toHaveBeenCalledWith({ userId: 'user-123' });
            expect(mockRes.json).toHaveBeenCalledWith(mockUser);
        });
    });
});
