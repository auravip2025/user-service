const CreateUserHandler = require('../../../application/commands/CreateUserHandler');
const RequestOtpHandler = require('../../../application/commands/RequestOtpHandler');
const VerifyOtpHandler = require('../../../application/commands/VerifyOtpHandler');
const UpdateUserProfileHandler = require('../../../application/commands/UpdateUserProfileHandler');
const GetUserProfileHandler = require('../../../application/queries/GetUserProfileHandler');
const TypeORMUserRepository = require('../../../infrastructure/repositories/TypeORMUserRepository');
const NotificationServiceClient = require('../../../infrastructure/external/NotificationServiceClient');

// Dependency Injection
const userRepository = new TypeORMUserRepository();
const notificationServiceClient = new NotificationServiceClient();

const createUserHandler = new CreateUserHandler(userRepository);
const requestOtpHandler = new RequestOtpHandler(notificationServiceClient);
const verifyOtpHandler = new VerifyOtpHandler(userRepository);
const updateUserProfileHandler = new UpdateUserProfileHandler(userRepository);
const getUserProfileHandler = new GetUserProfileHandler(userRepository);

class UserController {
    async requestOtp(req, res) {
        try {
            const { email } = req.body;
            const result = await requestOtpHandler.execute({ email });
            res.status(200).json(result);
        } catch (error) {
            console.error(error);
            res.status(400).json({ error: error.message });
        }
    }

    async verifyOtp(req, res) {
        try {
            const { email, otp } = req.body;
            const ipAddress = req.ip;
            const userAgent = req.get('User-Agent');

            const result = await verifyOtpHandler.execute({ email, otp, ipAddress, userAgent });
            res.status(200).json(result);
        } catch (error) {
            console.error(error);
            res.status(401).json({ error: error.message });
        }
    }

    async updateProfile(req, res) {
        try {
            const { id } = req.params;
            const { firstName, lastName, mobileNumber, email } = req.body;

            // Ensure user can only update their own profile (Middleware should handle this usually)

            const updatedUser = await updateUserProfileHandler.execute({
                userId: id,
                firstName,
                lastName,
                mobileNumber,
                email // Passed to checking illegal updates
            });
            res.json(updatedUser);
        } catch (error) {
            console.error(error);
            res.status(400).json({ error: error.message });
        }
    }

    async getProfile(req, res) {
        try {
            const { id } = req.params;
            const user = await getUserHandler.execute({ userId: id });
            res.json(user);
        } catch (error) {
            console.error(error);
            res.status(404).json({ error: error.message });
        }
    }
}

module.exports = new UserController();
