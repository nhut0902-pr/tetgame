import { NextResponse } from "next/server";
import { sql } from "@/lib/db";

export async function GET() {
    try {
        // Get all scores from database
        const allScores = await sql`
      SELECT player_name, game_type, score, played_at
      FROM scores
      ORDER BY score DESC
    `;

        // Calculate total scores per player
        const playerTotals: Record<string, { total: number; games: Record<string, number> }> = {};

        for (const score of allScores) {
            const playerName = score.player_name as string;
            const gameType = score.game_type as string;
            const scoreValue = score.score as number;

            if (!playerTotals[playerName]) {
                playerTotals[playerName] = { total: 0, games: {} };
            }

            // Keep highest score per game type
            if (!playerTotals[playerName].games[gameType] ||
                scoreValue > playerTotals[playerName].games[gameType]) {
                playerTotals[playerName].games[gameType] = scoreValue;
            }
        }

        // Calculate totals
        for (const player of Object.keys(playerTotals)) {
            playerTotals[player].total = Object.values(playerTotals[player].games).reduce((a, b) => a + b, 0);
        }

        // Get top players
        const leaderboard = Object.entries(playerTotals)
            .map(([name, data]) => ({
                playerName: name,
                totalScore: data.total,
                games: data.games,
            }))
            .sort((a, b) => b.totalScore - a.totalScore)
            .slice(0, 20);

        // Get top scores per game from database
        const dragonRace = await sql`
      SELECT player_name, score FROM scores 
      WHERE game_type = 'dragon_race' 
      ORDER BY score DESC LIMIT 10
    `;

        const luckyMoney = await sql`
      SELECT player_name, score FROM scores 
      WHERE game_type = 'lucky_money' 
      ORDER BY score DESC LIMIT 10
    `;

        const towerClimb = await sql`
      SELECT player_name, score FROM scores 
      WHERE game_type = 'tower_climb' 
      ORDER BY score DESC LIMIT 10
    `;

        const neonDash = await sql`
      SELECT player_name, score FROM scores 
      WHERE game_type = 'neon-dash' 
      ORDER BY score DESC LIMIT 10
    `;

        return NextResponse.json({
            overall: leaderboard,
            byGame: {
                dragon_race: dragonRace,
                lucky_money: luckyMoney,
                tower_climb: towerClimb,
                neon_dash: neonDash,
            },
        });
    } catch (error) {
        console.error("Leaderboard error:", error);
        return NextResponse.json({
            overall: [],
            byGame: { dragon_race: [], lucky_money: [], tower_climb: [], neon_dash: [] },
        });
    }
}
