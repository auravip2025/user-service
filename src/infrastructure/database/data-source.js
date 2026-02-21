const { DataSource } = require('typeorm');
require('dotenv').config();
const UserSchema = require('./schemas/UserSchema');
const ActivityLogSchema = require('./schemas/ActivityLogSchema');

const AppDataSource = new DataSource({
    type: 'postgres',
    host: process.env.DB_HOST,
    port: parseInt(process.env.DB_PORT || '5432'),
    username: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    synchronize: true, // Auto-schema sync (dev only)
    logging: false,
    entities: [UserSchema, ActivityLogSchema],
    migrations: [],
    subscribers: [],
});

module.exports = AppDataSource;
