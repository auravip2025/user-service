const { EntitySchema } = require('typeorm');
const ActivityLog = require('../../../../domain/aggregates/ActivityLog');

module.exports = new EntitySchema({
    name: 'ActivityLog',
    target: ActivityLog,
    tableName: 'activity_logs',
    columns: {
        id: {
            primary: true,
            type: 'uuid',
            generated: false,
        },
        userId: {
            name: 'user_id',
            type: 'uuid',
        },
        eventType: {
            name: 'event_type',
            type: 'varchar',
            length: 100,
        },
        metadata: {
            type: 'jsonb',
            nullable: true,
        },
        ipAddress: {
            name: 'ip_address',
            type: 'varchar',
            length: 50,
            nullable: true,
        },
        userAgent: {
            name: 'user_agent',
            type: 'varchar',
            length: 255,
            nullable: true,
        },
        timestamp: {
            createDate: true,
            type: 'timestamp with time zone',
        }
    },
    relations: {
        user: {
            target: 'User',
            type: 'many-to-one',
            joinColumn: { name: 'user_id' },
            onDelete: 'CASCADE'
        }
    }
});
