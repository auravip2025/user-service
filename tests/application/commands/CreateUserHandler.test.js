const CreateUserHandler = require('../../../../src/application/commands/CreateUserHandler');
const User = require('../../../../src/domain/aggregates/User');
const EventBus = require('../../../../src/infrastructure/messaging/EventBus');

// Mock EventBus
jest.mock('../../../../src/infrastructure/messaging/EventBus', () => ({
    publish: jest.fn()
}));

// Mock UUID
jest.mock('uuid', () => ({
    v4: () => 'mock-uuid-123'
}));

describe('CreateUserHandler', () => {
    let handler;
    let mockUserRepository;

    beforeEach(() => {
        // Reset mocks
        jest.clearAllMocks();

        // Mock Repository
        mockUserRepository = {
            findByEmail: jest.fn(),
            save: jest.fn()
        };

        handler = new CreateUserHandler(mockUserRepository);
    });

    it('should create a new user successfully when email does not exist', async () => {
        const command = {
            name: 'John Doe',
            email: 'john@example.com',
            password: 'password123'
        };

        // Mock repo returning null (no existing user)
        mockUserRepository.findByEmail.mockResolvedValue(null);
        mockUserRepository.save.mockResolvedValue(true);

        const result = await handler.execute(command);

        // Verify repository calls
        expect(mockUserRepository.findByEmail).toHaveBeenCalledWith('john@example.com');
        expect(mockUserRepository.save).toHaveBeenCalled();

        const savedUser = mockUserRepository.save.mock.calls[0][0];
        expect(savedUser).toBeInstanceOf(User);
        expect(savedUser.id).toBe('mock-uuid-123');
        expect(savedUser.email).toBe('john@example.com');
        expect(savedUser.firstName).toBe('John');
        expect(savedUser.lastName).toBe('Doe'); // Split name logic

        // Verify EventBus call
        expect(EventBus.publish).toHaveBeenCalledWith('user_events', expect.objectContaining({
            type: 'UserCreated',
            payload: expect.objectContaining({
                id: 'mock-uuid-123',
                email: 'john@example.com'
            })
        }));

        expect(result).toBe(savedUser);
    });

    it('should throw error if required fields are missing', async () => {
        await expect(handler.execute({ email: 'test@example.com' }))
            .rejects.toThrow("Missing required fields");
    });

    it('should throw error if user with email already exists', async () => {
        const command = {
            name: 'Jane Doe',
            email: 'jane@example.com',
            password: 'password123'
        };

        // Mock repo returning existing user
        mockUserRepository.findByEmail.mockResolvedValue({ id: 'existing-id', email: 'jane@example.com' });

        await expect(handler.execute(command))
            .rejects.toThrow('User with this email already exists');

        expect(mockUserRepository.save).not.toHaveBeenCalled();
        expect(EventBus.publish).not.toHaveBeenCalled();
    });
});
