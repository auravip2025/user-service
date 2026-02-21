const User = require('../../../src/domain/aggregates/User');

describe('User Domain Aggregate', () => {
    describe('Constructor', () => {
        it('should create a valid user with required fields', () => {
            const user = new User('user-123', 'test@example.com');
            expect(user.id).toBe('user-123');
            expect(user.email).toBe('test@example.com');
            expect(user.role).toBe('customer');
            expect(user.loyaltyPoints).toBe(0);
        });

        it('should throw error if ID is missing', () => {
            expect(() => new User(null, 'test@example.com')).toThrow("ID is required");
        });

        it('should throw error if Email is missing', () => {
            expect(() => new User('user-123', null)).toThrow("Email is required");
        });
    });

    describe('Profile Management', () => {
        it('should update profile fields', () => {
            const user = new User('user-123', 'test@example.com');
            user.updateProfile({ firstName: 'John', lastName: 'Doe', mobileNumber: '1234567890' });

            expect(user.firstName).toBe('John');
            expect(user.lastName).toBe('Doe');
            expect(user.mobileNumber).toBe('1234567890');
        });

        it('should only update provided fields', () => {
            const user = new User('user-123', 'test@example.com', 'customer', 'OldName');
            user.updateProfile({ lastName: 'Doe' });

            expect(user.firstName).toBe('OldName');
            expect(user.lastName).toBe('Doe');
        });
    });

    describe('Loyalty Points', () => {
        it('should add points correctly', () => {
            const user = new User('user-123', 'test@example.com');
            user.addPoints(100);
            expect(user.loyaltyPoints).toBe(100);
        });

        it('should throw error when adding non-positive points', () => {
            const user = new User('user-123', 'test@example.com');
            expect(() => user.addPoints(0)).toThrow("Points to add must be positive");
            expect(() => user.addPoints(-10)).toThrow("Points to add must be positive");
        });

        it('should redeem points correctly', () => {
            const user = new User('user-123', 'test@example.com', 'customer', null, null, null, 200);
            user.redeemPoints(50);
            expect(user.loyaltyPoints).toBe(150);
        });

        it('should throw error when redeeming non-positive points', () => {
            const user = new User('user-123', 'test@example.com');
            expect(() => user.redeemPoints(0)).toThrow("Points to redeem must be positive");
        });

        it('should throw error when insufficient points', () => {
            const user = new User('user-123', 'test@example.com', 'customer', null, null, null, 50);
            expect(() => user.redeemPoints(100)).toThrow("Insufficient loyalty points");
        });
    });

    describe('Login', () => {
        it('should update lastLoginAt', () => {
            const user = new User('user-123', 'test@example.com');
            const beforeLogin = new Date();
            // user.login() updates to new Date(), so we just check it is roughly now or greater than before

            // Allow small delay
            setTimeout(() => {
                user.login();
                expect(user.lastLoginAt.getTime()).toBeGreaterThanOrEqual(beforeLogin.getTime());
            }, 10);
        });
    });
});
