const User = require('../../domain/aggregates/User');
const EventBus = require('../../infrastructure/messaging/EventBus');
const { v4: uuidv4 } = require('uuid');

class CreateUserHandler {
    constructor(userRepository) {
        this.userRepository = userRepository;
    }

    async execute(command) {
        const { name, email, password } = command;

        if (!name || !email || !password) {
            throw new Error("Missing required fields");
        }

        const existingUser = await this.userRepository.findByEmail(email);
        if (existingUser) {
            throw new Error('User with this email already exists');
        }

        // Hash password here in a real app (e.g. using bcrypt)
        // const hashedPassword = await bcrypt.hash(password, 10);

        const userId = uuidv4();
        const [firstName, ...lastNameParts] = name.trim().split(' ');
        const lastName = lastNameParts.join(' ');

        // Note: Password handling is deferred/omitted for now as User aggregate doesn't store it directly.
        // In a real app, this would likely involve a separate Auth aggregate or service.

        const newUser = new User(userId, email, 'customer', firstName, lastName);

        await this.userRepository.save(newUser);

        // Publish event
        await EventBus.publish('user_events', {
            type: 'UserCreated',
            payload: {
                id: newUser.id,
                name: newUser.name,
                email: newUser.email,
                role: newUser.role,
                createdAt: newUser.createdAt
            }
        });

        return newUser;
    }
}

module.exports = CreateUserHandler;
