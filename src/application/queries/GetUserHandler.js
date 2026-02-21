class GetUserHandler {
    constructor(userRepository) {
        this.userRepository = userRepository;
    }

    async execute(query) {
        const { userId } = query;
        if (!userId) throw new Error("User ID is required");

        const user = await this.userRepository.findById(userId);
        if (!user) {
            throw new Error("User not found");
        }

        // Return DTO or Domain Object (for simplicity returning Domain Object, but should filter sensitive data like password)
        const { password, ...userWithoutPassword } = user;
        return userWithoutPassword;
    }
}

module.exports = GetUserHandler;
