const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
require('reflect-metadata'); // Required for TypeORM
require('dotenv').config();

const userRoutes = require('./src/interfaces/http/routes/userRoutes');
const AppDataSource = require('./src/infrastructure/database/data-source');
const { connectRedis } = require('./src/infrastructure/messaging/redis-client');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(helmet());
app.use(cors());
app.use(morgan('dev'));
app.use(express.json());

// Routes
app.use('/api/users', userRoutes);

// Basic Health Check
app.get('/health', (req, res) => {
    res.status(200).json({ status: 'OK', service: 'User Management Service' });
});

// Start Server
const startServer = async () => {
    try {
        // Initialize TypeORM
        await AppDataSource.initialize();
        console.log('Database connected via TypeORM');

        // Connect Redis
        await connectRedis();

        app.listen(PORT, () => {
            console.log(`User Management Service running on port ${PORT}`);
        });
    } catch (error) {
        console.error('Error starting server:', error);
        process.exit(1);
    }
}

startServer();
