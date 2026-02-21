class User {
    constructor(id, email, role = 'customer', firstName = null, lastName = null, mobileNumber = null, loyaltyPoints = 0, createdAt = new Date(), lastLoginAt = null, isActive = true) {
        if (!id) throw new Error("ID is required");
        if (!email) throw new Error("Email is required");

        this.id = id;
        this.email = email;
        this.role = role;
        this.firstName = firstName;
        this.lastName = lastName;
        this.mobileNumber = mobileNumber;
        this.loyaltyPoints = loyaltyPoints;
        this.createdAt = createdAt;
        this.lastLoginAt = lastLoginAt;
        this.isActive = isActive;
    }

    updateProfile({ firstName, lastName, mobileNumber }) {
        if (firstName !== undefined) this.firstName = firstName;
        if (lastName !== undefined) this.lastName = lastName;
        if (mobileNumber !== undefined) this.mobileNumber = mobileNumber;
    }

    // Email is immutable, no setter or update method for it.

    addPoints(points) {
        if (points <= 0) throw new Error("Points to add must be positive");
        this.loyaltyPoints += points;
    }

    redeemPoints(points) {
        if (points <= 0) throw new Error("Points to redeem must be positive");
        if (this.loyaltyPoints < points) throw new Error("Insufficient loyalty points");
        this.loyaltyPoints -= points;
    }

    login() {
        this.lastLoginAt = new Date();
    }
}

module.exports = User;
