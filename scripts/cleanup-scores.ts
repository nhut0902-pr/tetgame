import { sql } from '@/lib/db';

async function cleanupTestScores() {
    // Delete all neon-dash scores (test data)
    const result = await sql`
        DELETE FROM scores 
        WHERE game_type = 'neon-dash'
        RETURNING *
    `;
    console.log("Deleted scores:", result);
}

cleanupTestScores();
