const UserRepository = require('../../domain/repositories/UserRepository');
const AppDataSource = require('../database/data-source');
const User = require('../../domain/aggregates/User');

class TypeORMUserRepository extends UserRepository {
    constructor() {
        super();
        this.repository = AppDataSource.getRepository(User);
    }

    async save(user) {
        return await this.repository.save(user);
    }

    async findById(id) {
        return await this.repository.findOneBy({ id });
    }

    async findByEmail(email) {
        return await this.repository.findOneBy({ email });
    }
}

module.exports = TypeORMUserRepository;
