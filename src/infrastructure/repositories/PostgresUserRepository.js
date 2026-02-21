const UserRepository = require('../../domain/repositories/UserRepository');
const db = require('../database');
const User = require('../../domain/aggregates/User');

class PostgresUserRepository extends UserRepository {
    async save(user) {
        const query = `
      INSERT INTO users (id, name, email, password, role, loyalty_points, created_at)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      ON CONFLICT (id) DO UPDATE SET
        name = EXCLUDED.name,
        email = EXCLUDED.email,
        password = EXCLUDED.password,
        role = EXCLUDED.role,
        loyalty_points = EXCLUDED.loyalty_points,
        updated_at = NOW()
      RETURNING *;
    `;
        const values = [
            user.id,
            user.name,
            user.email,
            user.password,
            user.role,
            user.loyaltyPoints,
            user.createdAt
        ];

        const { rows } = await db.query(query, values);
        return this._mapRowToUser(rows[0]);
    }

    async findById(id) {
        const query = 'SELECT * FROM users WHERE id = $1';
        const { rows } = await db.query(query, [id]);
        if (rows.length === 0) return null;
        return this._mapRowToUser(rows[0]);
    }

    async findByEmail(email) {
        const query = 'SELECT * FROM users WHERE email = $1';
        const { rows } = await db.query(query, [email]);
        if (rows.length === 0) return null;
        return this._mapRowToUser(rows[0]);
    }

    _mapRowToUser(row) {
        if (!row) return null;
        return new User(
            row.id,
            row.name,
            row.email,
            row.password,
            row.role,
            row.loyalty_points, // Note: snake_case from DB mapped to camelCase
            row.created_at
        );
    }
}

module.exports = PostgresUserRepository;
