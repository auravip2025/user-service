const AppDataSource = require('../database/data-source');
const ActivityLog = require('../../domain/aggregates/ActivityLog');

class TypeORMActivityLogRepository {
    constructor() {
        this.repository = AppDataSource.getRepository(ActivityLog);
    }

    async save(activityLog) {
        return await this.repository.save(activityLog);
    }

    async findByUserId(userId) {
        return await this.repository.find({ where: { userId }, order: { timestamp: 'DESC' } });
    }
}

module.exports = TypeORMActivityLogRepository;
