class UpdateUserProfileHandler {
    constructor(userRepository) {
        this.userRepository = userRepository;
    }

    async execute({ userId, firstName, lastName, mobileNumber, email }) { // email passed to check generic attempts
        if (!userId) throw new Error("User ID is required");

        if (email) {
            throw new Error("Email address cannot be changed");
        }

        const user = await this.userRepository.findById(userId);
        if (!user) {
            throw new Error("User not found");
        }

        user.updateProfile({ firstName, lastName, mobileNumber });

        await this.userRepository.save(user);

        return {
            id: user.id,
            firstName: user.firstName,
            lastName: user.lastName,
            mobileNumber: user.mobileNumber,
            email: user.email
        };
    }
}

module.exports = UpdateUserProfileHandler;
