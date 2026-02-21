const { EntitySchema } = require('typeorm');
const User = require('../../../../domain/aggregates/User');

module.exports = new EntitySchema({
    name: 'User',
    target: User,
    tableName: 'users',
    columns: {
        id: {
            primary: true,
            type: 'uuid',
            generated: false,
        },
        email: {
            type: 'varchar',
            length: 255,
            unique: true,
        },
        // Password removed
        firstName: {
            name: 'first_name',
            type: 'varchar',
            length: 255,
            nullable: true,
        },
        lastName: {
            name: 'last_name',
            type: 'varchar',
            length: 255,
            nullable: true,
        },
        mobileNumber: {
            name: 'mobile_number',
            type: 'varchar',
            length: 20,
            nullable: true,
        },
        role: {
            type: 'varchar',
            length: 50,
            default: 'customer',
        },
        loyaltyPoints: {
            name: 'loyalty_points',
            type: 'int',
            default: 0,
        },
        isActive: {
            name: 'is_active',
            type: 'boolean',
            default: true
        },
        lastLoginAt: {
            name: 'last_login_at',
            type: 'timestamp with time zone',
            nullable: true
        },
        createdAt: {
            name: 'created_at',
            type: 'timestamp with time zone',
            createDate: true,
        },
        updatedAt: {
            name: 'updated_at', // Auto-managed by TypeORM if needed, but not in our Domain model explicitly
            type: 'timestamp with time zone',
            updateDate: true,
            nullable: true
        }
    },
});
