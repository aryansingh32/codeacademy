// Gemini AI Service - AI-powered recommendations and insights

import { GoogleGenerativeAI } from '@google/generative-ai';
import { API_CONFIG } from '../utils/constants';

// Initialize the Gemini API
const genAI = new GoogleGenerativeAI(API_CONFIG.gemini.apiKey);
const model = genAI.getGenerativeModel({ model: API_CONFIG.gemini.model });

// Generate AI response with error handling
const generateContent = async (prompt) => {
    try {
        const result = await model.generateContent(prompt);
        const response = await result.response;
        return response.text();
    } catch (error) {
        if (error.message?.includes('429')) {
            console.warn('Gemini API Quota Exceeded (429). Switch to cached/default data.');
        } else {
            console.error('Gemini API Error:', error);
        }
        return null;
    }
};

// Helper to cached/retrieve from localStorage
const getCachedData = (key, durationMinutes = 240) => { // Default 4 hours
    try {
        const cached = localStorage.getItem(key);
        if (!cached) return null;

        const { data, timestamp } = JSON.parse(cached);
        const ageMinutes = (Date.now() - timestamp) / (1000 * 60);

        if (ageMinutes < durationMinutes) {
            console.log(`Using cached data for ${key}`);
            return data;
        }
    } catch (e) {
        console.error('Cache retrieve error:', e);
    }
    return null;
};

const setCachedData = (key, data) => {
    try {
        localStorage.setItem(key, JSON.stringify({
            data,
            timestamp: Date.now()
        }));
    } catch (e) {
        console.error('Cache save error:', e);
    }
};

// ===================
// DAILY BRIEFING
// ===================
export const generateDailyBriefing = async (userData) => {
    const { profile, tasks, streaks, yesterdayStats } = userData;
    const dateKey = new Date().toISOString().split('T')[0];
    const cacheKey = `gemini_daily_briefing_${dateKey}`;

    // Check cache
    const cached = getCachedData(cacheKey);
    if (cached) return cached;

    const prompt = `You are a personal growth AI assistant for a final-year student who works from 7 PM to 3 AM (night owl schedule) and has college from 9 AM to 4:30 PM (mobile-only time). 

Current Stats:
- Level: ${profile.level}
- Current Streak: ${streaks.current} days
- Tasks Today: ${tasks.length}
- Completed Yesterday: ${yesterdayStats?.completed || 0}/${yesterdayStats?.total || 0}
- DSA Problems Solved: ${profile.stats.dsaProblems}
- Total Tasks Completed: ${profile.stats.tasksCompleted}

Today's Tasks Categories:
${tasks.map(t => `- ${t.title} (${t.category}, ${t.difficulty || 'medium'})`).join('\n')}

Generate a brief, motivating morning briefing (max 150 words) that:
1. Acknowledges their progress and streak
2. Highlights today's key priorities
3. Provides one actionable tip for the day
4. Ends with a motivational note appropriate for someone facing high pressure and working on their transformation

Be encouraging but realistic. Use emojis sparingly. Format as plain text, not markdown.`;

    const response = await generateContent(prompt);

    // Only cache if successful response
    const finalResponse = response || getDefaultBriefing(profile, streaks);
    if (response) {
        setCachedData(cacheKey, finalResponse);
    }

    return finalResponse;
};

// ===================
// TASK RECOMMENDATIONS
// ===================
// ===================
// TASK RECOMMENDATIONS
// ===================
export const generateTaskRecommendations = async (userData) => {
    const { profile, completedToday, goals, category, timeAvailable } = userData;
    const dateKey = new Date().toISOString().split('T')[0];
    // Cache per category if present, or general
    const cacheKey = `gemini_task_recs_${dateKey}_${category || 'all'}`;

    const cached = getCachedData(cacheKey);
    if (cached) return cached;

    const prompt = `As a productivity AI for a student learning DSA, Flutter, and Spring Boot while preparing for freelancing:

Current Focus Areas:
- DSA problems solved: ${profile.stats.dsaProblems}
- Flutter screens built: ${profile.stats.flutterScreens}
- Spring Boot APIs: ${profile.stats.springApis}
- Today's completed tasks: ${completedToday}
- Time available: ${timeAvailable || '2 hours'}
${category ? `- Preferred category: ${category}` : ''}

Active Goals:
${goals.slice(0, 5).map(g => `- ${g.title} (${g.progress}% complete)`).join('\n')}

Suggest 3-5 specific, actionable tasks for today. For each task include:
1. Task title (clear and specific)
2. Category (dsa/flutter/springboot/portfolio/freelancing/linkedin/communication)
3. Estimated time in minutes
4. Difficulty (easy/medium/hard)

Format as JSON array:
[{"title": "...", "category": "...", "estimatedTime": 30, "difficulty": "medium"}]

Only return the JSON array, no other text.`;

    try {
        const response = await generateContent(prompt);
        if (response) {
            // Extract JSON from response
            const jsonMatch = response.match(/\[[\s\S]*\]/);
            if (jsonMatch) {
                const data = JSON.parse(jsonMatch[0]);
                setCachedData(cacheKey, data);
                return data;
            }
        }
    } catch (error) {
        console.error('Task recommendation error:', error);
    }

    return getDefaultTaskRecommendations(category);
};

// ===================
// BURNOUT DETECTION
// ===================
// ===================
// BURNOUT DETECTION
// ===================
export const analyzeBurnout = async (userData) => {
    const { weeklyStats, streaks, averageHoursWorked, missedTasks } = userData;
    const dateKey = new Date().toISOString().split('T')[0];
    const cacheKey = `gemini_burnout_analysis_${dateKey}`;

    const cached = getCachedData(cacheKey);
    if (cached) return cached;

    const prompt = `Analyze these productivity patterns for burnout signals:

Weekly Completion Rates: ${weeklyStats.map(d => `${d.label}: ${d.percentage}%`).join(', ')}
Current Streak: ${streaks.current} days
Average Hours Worked: ${averageHoursWorked || 5} hours/day
Missed Tasks This Week: ${missedTasks || 0}

Context: This is a final-year student with mental exhaustion, no discipline history, working night shifts (7PM-3AM), and needing income in 2-3 months.

Provide a brief burnout analysis (max 100 words) with:
1. Burnout Risk Level: Low/Medium/High
2. Key indicators observed
3. One actionable recommendation

Format as JSON:
{"riskLevel": "Low/Medium/High", "indicators": ["..."], "recommendation": "..."}

Only return the JSON, no other text.`;

    try {
        const response = await generateContent(prompt);
        if (response) {
            const jsonMatch = response.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
                const data = JSON.parse(jsonMatch[0]);
                setCachedData(cacheKey, data);
                return data;
            }
        }
    } catch (error) {
        console.error('Burnout analysis error:', error);
    }

    return { riskLevel: 'Low', indicators: [], recommendation: 'Keep up the consistent work!' };
};

// ===================
// DAILY REPORT
// ===================
export const generateDailyReport = async (userData) => {
    const { tasks, hoursWorked, dsaProblemsSolved, codingProgress, disciplineScore } = userData;

    const completed = tasks.filter(t => t.completed);
    const pending = tasks.filter(t => !t.completed);

    const prompt = `Generate a concise end-of-day report:

Today's Performance:
- Tasks Completed: ${completed.length}/${tasks.length}
- Hours Worked: ${hoursWorked || 0}
- DSA Problems: ${dsaProblemsSolved || 0}
- Discipline Score: ${disciplineScore}/10
- Coding Progress: ${codingProgress || 'No updates'}

Completed Tasks:
${completed.slice(0, 5).map(t => `- ${t.title} (${t.category})`).join('\n') || 'None'}

Pending Tasks:
${pending.slice(0, 5).map(t => `- ${t.title} (${t.category})`).join('\n') || 'None'}

Generate a brief report (max 150 words) with:
1. Key achievements today
2. Areas that need improvement
3. Specific suggestions for tomorrow
4. An encouraging closing note

Keep it honest but motivating. No markdown formatting.`;

    const response = await generateContent(prompt);
    return response || generateDefaultReport(completed.length, tasks.length, disciplineScore);
};

// ===================
// WEEKLY INSIGHTS
// ===================
export const generateWeeklyInsights = async (userData) => {
    const { weeklyStats, goals, streaks, topCategory, weakestCategory } = userData;

    const avgCompletion = weeklyStats.reduce((sum, d) => sum + d.percentage, 0) / weeklyStats.length;

    const prompt = `Generate weekly productivity insights:

This Week's Data:
- Average Completion: ${Math.round(avgCompletion)}%
- Current Streak: ${streaks.current} days
- Strongest Category: ${topCategory || 'DSA'}
- Weakest Category: ${weakestCategory || 'Communication'}
- Daily Completion: ${weeklyStats.map(d => `${d.label}: ${d.percentage}%`).join(', ')}

Goal Progress:
${goals.slice(0, 3).map(g => `- ${g.title}: ${g.progress}%`).join('\n') || 'No active goals'}

Provide weekly insights (max 150 words):
1. Overall assessment
2. Trend analysis (improving/declining/stable)
3. Top recommendation for next week
4. Motivational insight

Keep it direct and actionable. No markdown.`;

    const response = await generateContent(prompt);
    return response || getDefaultWeeklyInsights(avgCompletion, streaks.current);
};

// ===================
// DSA RECOMMENDATIONS
// ===================
export const getDsaRecommendations = async (dsaProgress) => {
    const { problemsByTopic, problemsByDifficulty, totalSolved } = dsaProgress;

    const prompt = `As a DSA mentor, analyze this progress and recommend next steps:

Total Problems Solved: ${totalSolved}
By Topic: ${JSON.stringify(problemsByTopic)}
By Difficulty: Easy: ${problemsByDifficulty.easy}, Medium: ${problemsByDifficulty.medium}, Hard: ${problemsByDifficulty.hard}

Based on this progress, suggest:
1. Which topic to focus on next
2. What difficulty level is appropriate
3. Specific pattern to practice
4. 2-3 problem types to attempt

Format as JSON:
{
  "focusTopic": "...",
  "difficulty": "...",
  "pattern": "...",
  "suggestedProblems": ["type1", "type2", "type3"]
}

Only return JSON.`;

    try {
        const response = await generateContent(prompt);
        if (response) {
            const jsonMatch = response.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
                return JSON.parse(jsonMatch[0]);
            }
        }
    } catch (error) {
        console.error('DSA recommendation error:', error);
    }

    return getDefaultDsaRecommendation(totalSolved);
};

// ===================
// MOTIVATIONAL NUDGE
// ===================
export const getMotivationalNudge = async (context) => {
    const { situation, currentStreak, hoursWorked, timeOfDay } = context;

    const prompt = `Generate a brief motivational message (max 50 words) for:
Situation: ${situation || 'general encouragement'}
Current Streak: ${currentStreak || 0} days
Hours Worked Today: ${hoursWorked || 0}
Time: ${timeOfDay || 'evening'}

Context: Final-year student with pressure, needs income, prone to overthinking.
Be specific, encouraging, and action-oriented. No generic advice.`;

    const response = await generateContent(prompt);
    return response || getDefaultNudge(situation);
};

// ===================
// DSA TRACKER RECOMMENDATION
// ===================
export const generateDsaRecommendation = async (stats) => {
    const { totalSolved, byTopic, byDifficulty, recentProblems } = stats;

    const prompt = `You are a DSA study coach. Analyze this student's LeetCode progress and provide personalized advice:

Total Problems Solved: ${totalSolved}
By Difficulty: Easy: ${byDifficulty?.easy || 0}, Medium: ${byDifficulty?.medium || 0}, Hard: ${byDifficulty?.hard || 0}
By Topic: ${JSON.stringify(byTopic || {})}
Recent Problems: ${recentProblems?.slice(0, 5).map(p => p.title).join(', ') || 'None'}

Provide a concise recommendation (max 150 words) including:
1. Which topic they should focus on next and why
2. What difficulty level to target
3. Specific patterns to practice
4. Daily target suggestion
5. A motivating note about their progress

Write in a friendly, encouraging tone. Be specific and actionable.`;

    try {
        const response = await generateContent(prompt);
        if (response) return response;
    } catch (error) {
        console.error('DSA recommendation error:', error);
    }

    // Default recommendation
    if (totalSolved < 20) {
        return `Great start with ${totalSolved} problems! 🎯

Focus on: **Arrays & Two Pointers** - These are foundational patterns.
Level: Start with Easy problems to build confidence.
Daily Goal: Solve 2 easy problems per day.

Patterns to master:
• Two Pointers (same direction & opposite)
• Hash Maps for O(1) lookups
• Basic sliding window

Keep building! Consistency over intensity. You're doing great! 💪`;
    } else if (totalSolved < 50) {
        return `Solid progress with ${totalSolved} problems! 📈

Time to level up:
• Move to 70% Medium, 30% Easy ratio
• Focus on: ${Object.keys(byTopic || {}).length < 3 ? 'Tree & Graph basics' : 'Dynamic Programming foundations'}
• Daily Goal: 1 Medium + 1 Easy per day

Key patterns to practice:
• BFS/DFS for graphs
• Binary Search variations
• Sliding Window (fixed & variable)

You're building real skills here. Keep the momentum! 🚀`;
    } else {
        return `Impressive work with ${totalSolved}+ problems! 🏆

Ready for interview prep mode:
• Mix: 50% Medium, 30% Hard, 20% Review
• Focus on: Weak topics from your pattern analysis
• Daily Goal: 2 Medium problems + 1 Hard weekly

Advanced patterns:
• Monotonic Stack/Queue
• Union Find
• DP optimization techniques

You're getting interview-ready. Stay consistent! 💎`;
    }
};

// ===================
// DEFAULT FALLBACKS
// ===================
const getDefaultBriefing = (profile, streaks) => {
    const greeting = new Date().getHours() < 12 ? 'Good morning' : 'Good evening';
    return `${greeting}, Growth Warrior! 🌟

You're on Level ${profile.level} with a ${streaks.current}-day streak. Keep the momentum going!

Today's Focus: Complete your high-priority tasks first, especially DSA practice. Remember, consistency beats perfection.

Tip: Start with a quick 5-minute review of yesterday's concepts to warm up your brain.

You're building something great. Every task completed brings you closer to your goals. Let's make today count! 💪`;
};

const getDefaultTaskRecommendations = (category) => {
    const recommendations = [
        { title: 'Solve 2 medium DSA problems', category: 'dsa', estimatedTime: 60, difficulty: 'medium' },
        { title: 'Build a new Flutter widget', category: 'flutter', estimatedTime: 45, difficulty: 'medium' },
        { title: 'Create a REST API endpoint', category: 'springboot', estimatedTime: 40, difficulty: 'medium' },
        { title: 'Send 3 freelance proposals', category: 'freelancing', estimatedTime: 30, difficulty: 'easy' },
        { title: 'Practice 5-minute speaking task', category: 'communication', estimatedTime: 10, difficulty: 'easy' }
    ];

    if (category) {
        return recommendations.filter(r => r.category === category).slice(0, 3);
    }
    return recommendations.slice(0, 4);
};

const generateDefaultReport = (completed, total, disciplineScore) => {
    const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;
    let assessment = '';

    if (percentage >= 80) {
        assessment = "Excellent day! You crushed your tasks and maintained strong discipline.";
    } else if (percentage >= 60) {
        assessment = "Good progress today. You completed most of your tasks.";
    } else if (percentage >= 40) {
        assessment = "Moderate day. There's room for improvement, but you showed up.";
    } else {
        assessment = "Challenging day. Tomorrow is a fresh start - let's regroup.";
    }

    return `📊 Daily Report

${assessment}

✅ Completed: ${completed}/${total} tasks (${percentage}%)
📈 Discipline Score: ${disciplineScore}/10

Tomorrow's Focus:
- Start with your most challenging task early
- Take short breaks to maintain energy
- Review what worked today and replicate it

Remember: Progress, not perfection. You showed up today, and that matters. Keep building! 🚀`;
};

const getDefaultWeeklyInsights = (avgCompletion, streak) => {
    let trend = 'stable';
    if (avgCompletion >= 70) trend = 'positive';
    else if (avgCompletion < 50) trend = 'needs attention';

    return `📈 Weekly Summary

Your average completion rate was ${Math.round(avgCompletion)}% this week with a ${streak}-day streak.

Trend: ${trend === 'positive' ? '📈 Improving' : trend === 'stable' ? '➡️ Stable' : '⚠️ Needs attention'}

Key Insight: ${avgCompletion >= 60
            ? 'You\'re building good momentum. Focus on maintaining consistency.'
            : 'Consider reducing task load slightly to improve completion rates.'}

Next Week's Focus: Pick one category and go deep. Depth beats breadth for skill building.

Keep pushing forward! 💪`;
};

const getDefaultDsaRecommendation = (totalSolved) => {
    if (totalSolved < 10) {
        return {
            focusTopic: 'Arrays',
            difficulty: 'easy',
            pattern: 'Two Pointers',
            suggestedProblems: ['Two Sum', 'Valid Palindrome', 'Merge Sorted Arrays']
        };
    } else if (totalSolved < 30) {
        return {
            focusTopic: 'Linked Lists',
            difficulty: 'medium',
            pattern: 'Fast & Slow Pointers',
            suggestedProblems: ['Reverse Linked List', 'Detect Cycle', 'Merge Two Lists']
        };
    } else {
        return {
            focusTopic: 'Dynamic Programming',
            difficulty: 'medium',
            pattern: 'Memoization',
            suggestedProblems: ['Climbing Stairs', 'Coin Change', 'Longest Common Subsequence']
        };
    }
};

const getDefaultNudge = (situation) => {
    const nudges = {
        'low-energy': "Take a 5-minute break, drink water, then tackle ONE small task. Movement creates momentum.",
        'procrastinating': "Start with just 2 minutes. The hardest part is starting. You've got this!",
        'overwhelmed': "Pick just ONE task right now. Ignore everything else. Small wins build confidence.",
        'default': "You're closer to your goals than you think. Keep showing up. Every effort counts! 🎯"
    };

    return nudges[situation] || nudges['default'];
};

// Export all functions
export default {
    generateDailyBriefing,
    generateTaskRecommendations,
    analyzeBurnout,
    generateDailyReport,
    generateWeeklyInsights,
    getDsaRecommendations,
    getMotivationalNudge
};
