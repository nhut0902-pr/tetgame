import { neon } from '@neondatabase/serverless';

const connectionString = process.env.DATABASE_URL!;

export const sql = neon(connectionString);

// Initialize database tables
export const initDatabase = async () => {
  try {
    // Players table
    await sql`
      CREATE TABLE IF NOT EXISTS players (
        id SERIAL PRIMARY KEY,
        username VARCHAR(50) NOT NULL UNIQUE,
        password_hash VARCHAR(255) NOT NULL,
        display_name VARCHAR(100),
        role VARCHAR(20) DEFAULT 'user',
        created_at TIMESTAMP DEFAULT NOW()
      )
    `;

    // Ensure role column exists
    await sql`
      DO $$ 
      BEGIN 
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='players' AND column_name='role') THEN
          ALTER TABLE players ADD COLUMN role VARCHAR(20) DEFAULT 'user';
        END IF;
      END $$;
    `;

    // Scores table
    await sql`
      CREATE TABLE IF NOT EXISTS scores (
        id SERIAL PRIMARY KEY,
        player_id INT REFERENCES players(id),
        player_name VARCHAR(100) NOT NULL,
        game_type VARCHAR(50) NOT NULL,
        score INT NOT NULL,
        played_at TIMESTAMP DEFAULT NOW()
      )
    `;

    console.log('Database initialized successfully');
  } catch (error) {
    console.error('Database initialization error:', error);
  }
};

// Get top scores for leaderboard
export const getTopScores = async (gameType?: string, limit = 10) => {
  try {
    if (gameType) {
      return await sql`
        SELECT player_name, score, game_type, played_at
        FROM scores
        WHERE game_type = ${gameType}
        ORDER BY score DESC
        LIMIT ${limit}
      `;
    }
    return await sql`
      SELECT player_name, SUM(score) as total_score
      FROM scores
      GROUP BY player_name
      ORDER BY total_score DESC
      LIMIT ${limit}
    `;
  } catch (error) {
    console.error('Error getting scores:', error);
    return [];
  }
};

// Save score
export const saveScore = async (playerName: string, gameType: string, score: number, playerId?: number) => {
  try {
    const result = await sql`
      INSERT INTO scores (player_id, player_name, game_type, score)
      VALUES (${playerId || null}, ${playerName}, ${gameType}, ${score})
      RETURNING *
    `;
    return result[0];
  } catch (error) {
    console.error('Error saving score:', error);
    return null;
  }
};

export const createPlayer = async (username: string, passwordHash: string, displayName: string) => {
  try {
    // Check if this is the first player
    const playerCount = await sql`SELECT COUNT(*) as count FROM players`;
    const role = parseInt(playerCount[0].count as string) === 0 ? 'admin' : 'user';

    const result = await sql`
      INSERT INTO players (username, password_hash, display_name, role)
      VALUES (${username}, ${passwordHash}, ${displayName}, ${role})
      RETURNING id, username, display_name, role
    `;
    return result[0];
  } catch (error) {
    console.error('Error creating player:', error);
    return null;
  }
};

// Get player by username
export const getPlayerByUsername = async (username: string) => {
  try {
    const result = await sql`
      SELECT id, username, password_hash, display_name, role
      FROM players
      WHERE username = ${username}
    `;
    return result[0] || null;
  } catch (error) {
    console.error('Error getting player:', error);
    return null;
  }
};

// Check if username exists
export const usernameExists = async (username: string) => {
  try {
    const result = await sql`
      SELECT id FROM players WHERE username = ${username}
    `;
    return result.length > 0;
  } catch (error) {
    console.error('Error checking username:', error);
    return false;
  }
};
