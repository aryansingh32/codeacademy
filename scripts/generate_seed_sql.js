
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

// Load env vars
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY; // Use anon key for now, hoping RLS allows insert or I use service role if available. 
// Actually RLS usually blocks INSERTs from anon. I might need a service_role key OR I can just use SQL to insert.
// A better approach for a migration script is to print SQL statements if I don't have the service role key.
// But wait, I have the database connection string! I can use `pg` or just `psql`.

// Let's generate a SQL file instead. It's safer and I have direct psql access.

import fs from 'fs';

// --- DATA FROM CONSTANTS.JS ---
const CATEGORIES = {
    dsa: { id: 'dsa', name: 'DSA', color: '#f59e0b', icon: '🧮', xpMultiplier: 1.2, description: 'Data Structures & Algorithms' },
    flutter: { id: 'flutter', name: 'Flutter', color: '#3b82f6', icon: '📱', xpMultiplier: 1.0, description: 'Flutter App Development' },
    springboot: { id: 'springboot', name: 'Spring Boot', color: '#22c55e', icon: '☕', xpMultiplier: 1.0, description: 'Spring Boot Backend Development' },
    portfolio: { id: 'portfolio', name: 'Portfolio', color: '#ec4899', icon: '💼', xpMultiplier: 0.8, description: 'Portfolio & Personal Branding' },
    freelancing: { id: 'freelancing', name: 'Freelancing', color: '#14b8a6', icon: '💰', xpMultiplier: 1.1, description: 'Freelance Work & Client Outreach' },
    linkedin: { id: 'linkedin', name: 'LinkedIn', color: '#0077b5', icon: '🔗', xpMultiplier: 0.7, description: 'LinkedIn Content & Networking' },
    communication: { id: 'communication', name: 'Communication', color: '#f97316', icon: '🗣️', xpMultiplier: 0.8, description: 'Communication & Soft Skills' }
};

const BADGES = {
    streak3: { id: 'streak3', name: '3-Day Streak', icon: '🔥', description: 'Maintain a 3-day streak', requirement: { type: 'streak', value: 3 } },
    streak7: { id: 'streak7', name: 'Week Warrior', icon: '⚡', description: 'Maintain a 7-day streak', requirement: { type: 'streak', value: 7 } },
    streak14: { id: 'streak14', name: 'Fortnight Fighter', icon: '💪', description: 'Maintain a 14-day streak', requirement: { type: 'streak', value: 14 } },
    streak30: { id: 'streak30', name: 'Monthly Master', icon: '🏆', description: 'Maintain a 30-day streak', requirement: { type: 'streak', value: 30 } },
    streak60: { id: 'streak60', name: 'Unstoppable', icon: '👑', description: 'Maintain a 60-day streak', requirement: { type: 'streak', value: 60 } },
    streak100: { id: 'streak100', name: 'Century Legend', icon: '💎', description: 'Maintain a 100-day streak', requirement: { type: 'streak', value: 100 } },
    dsa10: { id: 'dsa10', name: 'Problem Solver', icon: '🧩', description: 'Solve 10 DSA problems', requirement: { type: 'dsaProblems', value: 10 } },
    dsa50: { id: 'dsa50', name: 'Algorithm Adept', icon: '🎯', description: 'Solve 50 DSA problems', requirement: { type: 'dsaProblems', value: 50 } },
    dsa100: { id: 'dsa100', name: 'DSA Master', icon: '🏅', description: 'Solve 100 DSA problems', requirement: { type: 'dsaProblems', value: 100 } },
    dsa200: { id: 'dsa200', name: 'Algorithm God', icon: '⭐', description: 'Solve 200 DSA problems', requirement: { type: 'dsaProblems', value: 200 } },
    tasks10: { id: 'tasks10', name: 'Getting Started', icon: '🚀', description: 'Complete 10 tasks', requirement: { type: 'tasksCompleted', value: 10 } },
    tasks50: { id: 'tasks50', name: 'Task Crusher', icon: '💥', description: 'Complete 50 tasks', requirement: { type: 'tasksCompleted', value: 50 } },
    tasks100: { id: 'tasks100', name: 'Productivity Pro', icon: '🎖️', description: 'Complete 100 tasks', requirement: { type: 'tasksCompleted', value: 100 } },
    tasks500: { id: 'tasks500', name: 'Task Titan', icon: '🌟', description: 'Complete 500 tasks', requirement: { type: 'tasksCompleted', value: 500 } },
    level5: { id: 'level5', name: 'Rising Star', icon: '✨', description: 'Reach level 5', requirement: { type: 'level', value: 5 } },
    level10: { id: 'level10', name: 'Champion', icon: '🏆', description: 'Reach level 10', requirement: { type: 'level', value: 10 } },
    perfectWeek: { id: 'perfectWeek', name: 'Perfect Week', icon: '💯', description: 'Complete all daily goals for a week', requirement: { type: 'perfectWeek', value: 1 } },
    nightOwl: { id: 'nightOwl', name: 'Night Owl', icon: '🦉', description: 'Complete 10 tasks after midnight', requirement: { type: 'nightTasks', value: 10 } },
    freelanceFirst: { id: 'freelanceFirst', name: 'First Client', icon: '💼', description: 'Land your first freelance client', requirement: { type: 'freelanceClients', value: 1 } },
    screens10: { id: 'screens10', name: 'UI Builder', icon: '📱', description: 'Build 10 Flutter screens', requirement: { type: 'flutterScreens', value: 10 } },
    apis10: { id: 'apis10', name: 'API Architect', icon: '🔌', description: 'Build 10 Spring Boot APIs', requirement: { type: 'springApis', value: 10 } }
};

const MOTIVATIONAL_QUOTES = [
    { text: "The only way to do great work is to love what you do.", author: "Steve Jobs" },
    { text: "Success is not final, failure is not fatal: it is the courage to continue that counts.", author: "Winston Churchill" },
    { text: "Hard work beats talent when talent doesn't work hard.", author: "Tim Notke" },
    { text: "The future belongs to those who believe in the beauty of their dreams.", author: "Eleanor Roosevelt" },
    { text: "Don't watch the clock; do what it does. Keep going.", author: "Sam Levenson" },
    { text: "Consistency is the key to achieving and maintaining momentum.", author: "Darren Hardy" },
    { text: "You don't have to be great to start, but you have to start to be great.", author: "Zig Ziglar" },
    { text: "The pain you feel today will be the strength you feel tomorrow.", author: "Unknown" },
    { text: "Small daily improvements over time lead to stunning results.", author: "Robin Sharma" },
    { text: "Discipline is choosing between what you want now and what you want most.", author: "Abraham Lincoln" }
];

const DISCOMFORT_CHALLENGES = [
    { id: 1, title: 'Solve a Hard DSA Problem', category: 'dsa', xp: 50 },
    { id: 2, title: 'Record a 2-minute explanation video', category: 'communication', xp: 40 },
    { id: 3, title: 'Send 5 cold outreach messages', category: 'freelancing', xp: 35 },
    { id: 4, title: 'Write a LinkedIn post about your learning', category: 'linkedin', xp: 30 },
    { id: 5, title: 'Build a new Flutter widget from scratch', category: 'flutter', xp: 45 },
    { id: 6, title: 'Implement a REST API endpoint', category: 'springboot', xp: 45 },
    { id: 7, title: 'Teach someone a concept you learned', category: 'communication', xp: 40 },
    { id: 8, title: 'Debug a complex issue without looking it up', category: 'dsa', xp: 55 },
    { id: 9, title: 'Work for 2 hours without checking phone', category: 'portfolio', xp: 35 },
    { id: 10, title: 'Complete a task before the estimated time', category: 'portfolio', xp: 30 }
];

const XP_CONFIG = {
    levels: [
        { level: 1, requiredXp: 0, title: 'Novice' },
        { level: 2, requiredXp: 100, title: 'Beginner' },
        { level: 3, requiredXp: 300, title: 'Apprentice' },
        { level: 4, requiredXp: 600, title: 'Practitioner' },
        { level: 5, requiredXp: 1000, title: 'Skilled' },
        { level: 6, requiredXp: 1500, title: 'Proficient' },
        { level: 7, requiredXp: 2200, title: 'Advanced' },
        { level: 8, requiredXp: 3000, title: 'Expert' },
        { level: 9, requiredXp: 4000, title: 'Master' },
        { level: 10, requiredXp: 5500, title: 'Grandmaster' },
        { level: 11, requiredXp: 7500, title: 'Legend' },
        { level: 12, requiredXp: 10000, title: 'Mythic' }
    ],
    taskXp: { easy: 10, medium: 25, hard: 50, epic: 100 },
    bonuses: { streakDaily: 15, dailyGoalsComplete: 100, weeklyGoalsComplete: 300, perfectDay: 50, earlyBird: 20, nightOwl: 20 },
    penalties: { missedTask: -20, brokenStreak: -50, zeroDay: -30 }
};

// Default schedule blocks
const DEFAULT_SCHEDULE = {
    deepWork: [
        { id: 'warmup', start: '19:00', end: '20:00', title: 'Warm-up & Planning', category: null, type: 'warmup', description: 'Review yesterday, plan today, set intentions' },
        { id: 'dsa1', start: '20:00', end: '22:00', title: 'DSA Deep Work', category: 'dsa', type: 'focus', description: 'Problem solving, pattern practice' },
        { id: 'coding1', start: '22:00', end: '00:00', title: 'Flutter/Spring Boot', category: 'flutter', type: 'focus', description: 'Building features, coding practice' },
        { id: 'break1', start: '00:00', end: '00:15', title: 'Break', category: null, type: 'break', description: 'Rest, stretch, refresh' },
        { id: 'portfolio', start: '00:15', end: '01:30', title: 'Portfolio & Freelancing', category: 'portfolio', type: 'focus', description: 'Outreach, updates, proposals' },
        { id: 'learning', start: '01:30', end: '02:30', title: 'Learning & Review', category: null, type: 'learning', description: 'Study new concepts, review progress' },
        { id: 'winddown', start: '02:30', end: '03:00', title: 'Wind-down', category: null, type: 'winddown', description: 'Daily report, tomorrow prep' }
    ],
    college: [
        { id: 'morning', start: '09:00', end: '10:30', title: 'Quick DSA Review', category: 'dsa', type: 'mobile', description: 'Review concepts on mobile, read problems' },
        { id: 'midday', start: '10:30', end: '12:00', title: 'LinkedIn & Communication', category: 'linkedin', type: 'mobile', description: 'Post content, engage with network' },
        { id: 'lunch', start: '12:00', end: '13:00', title: 'Lunch Break', category: null, type: 'break', description: 'Rest and recharge' },
        { id: 'afternoon1', start: '13:00', end: '14:30', title: 'Learning on Mobile', category: null, type: 'mobile', description: 'Watch tutorials, read documentation' },
        { id: 'afternoon2', start: '14:30', end: '16:30', title: 'Communication Practice', category: 'communication', type: 'mobile', description: 'Speaking tasks, soft skill development' }
    ]
};

const DSA_TOPICS = {
    arrays: { name: 'Arrays', icon: '📊', patterns: ['Two Pointers', 'Sliding Window', 'Prefix Sum', 'Kadane\'s Algorithm'] },
    strings: { name: 'Strings', icon: '📝', patterns: ['Two Pointers', 'Sliding Window', 'KMP', 'Z-Algorithm'] },
    linkedLists: { name: 'Linked Lists', icon: '🔗', patterns: ['Fast & Slow Pointers', 'Reversal', 'Merge'] },
    stacks: { name: 'Stacks', icon: '📚', patterns: ['Monotonic Stack', 'Expression Parsing', 'Next Greater Element'] },
    queues: { name: 'Queues', icon: '🎫', patterns: ['BFS', 'Sliding Window Maximum', 'Priority Queue'] },
    trees: { name: 'Trees', icon: '🌳', patterns: ['DFS', 'BFS', 'Binary Search Tree', 'Lowest Common Ancestor'] },
    graphs: { name: 'Graphs', icon: '🕸️', patterns: ['DFS', 'BFS', 'Dijkstra', 'Union Find', 'Topological Sort'] },
    dp: { name: 'Dynamic Programming', icon: '🧮', patterns: ['Memoization', 'Tabulation', '0/1 Knapsack', 'LCS', 'LIS'] },
    greedy: { name: 'Greedy', icon: '🎯', patterns: ['Interval Scheduling', 'Huffman Coding', 'Activity Selection'] },
    backtracking: { name: 'Backtracking', icon: '🔙', patterns: ['Subsets', 'Permutations', 'N-Queens', 'Sudoku'] },
    binarySearch: { name: 'Binary Search', icon: '🔍', patterns: ['Classic', 'On Answer', 'Rotated Array'] },
    heaps: { name: 'Heaps', icon: '⛰️', patterns: ['Top K Elements', 'Merge K Lists', 'Median Finding'] },
    tries: { name: 'Tries', icon: '🌲', patterns: ['Prefix Matching', 'Word Search', 'Autocomplete'] },
    bitManipulation: { name: 'Bit Manipulation', icon: '🔢', patterns: ['XOR', 'Bit Masking', 'Power of Two'] }
};


// --- GENERATE SQL ---
let sql = '';
const escapeStr = (str) => str ? `'${str.replace(/'/g, "''")}'` : 'NULL';

// 1. Categories
Object.values(CATEGORIES).forEach(c => {
    sql += `INSERT INTO categories (id, name, color, icon, xp_multiplier, description) VALUES ('${c.id}', ${escapeStr(c.name)}, '${c.color}', '${c.icon}', ${c.xpMultiplier}, ${escapeStr(c.description)}) ON CONFLICT (id) DO NOTHING;\n`;
});

// 2. Badges
Object.values(BADGES).forEach(b => {
    sql += `INSERT INTO badges (id, name, icon, description, requirement) VALUES ('${b.id}', ${escapeStr(b.name)}, '${b.icon}', ${escapeStr(b.description)}, '${JSON.stringify(b.requirement)}') ON CONFLICT (id) DO NOTHING;\n`;
});

// 3. Quotes
MOTIVATIONAL_QUOTES.forEach(q => {
    sql += `INSERT INTO quotes (text, author) VALUES (${escapeStr(q.text)}, ${escapeStr(q.author)}) ON CONFLICT DO NOTHING;\n`;
});

// 4. Challenges
DISCOMFORT_CHALLENGES.forEach(c => {
    sql += `INSERT INTO challenges (id, title, category_id, xp) VALUES (${c.id}, ${escapeStr(c.title)}, '${c.category}', ${c.xp}) ON CONFLICT (id) DO NOTHING;\n`;
});

// 5. System Config
sql += `INSERT INTO system_config (key, value) VALUES ('xp_config', '${JSON.stringify(XP_CONFIG)}') ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value;\n`;
sql += `INSERT INTO system_config (key, value) VALUES ('default_schedule', '${JSON.stringify(DEFAULT_SCHEDULE)}') ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value;\n`;

// 6. DSA Topics
Object.entries(DSA_TOPICS).forEach(([id, t]) => {
    sql += `INSERT INTO dsa_topics (id, name, icon, patterns) VALUES ('${id}', ${escapeStr(t.name)}, '${t.icon}', '${JSON.stringify(t.patterns)}') ON CONFLICT (id) DO NOTHING;\n`;
});

// 7. DSA Questions (Reading from file since it's large and complex import)
// We will simply console.log the SQL and then I can run it.
// Actually, for dsaQuestions, I need to look at the file dsaQuestions.js again.
// To make this robust, I'll use the file content I already know about. 
// I'll grab the `DSA_QUESTIONS` object from the file content I saw earlier.
// Since I can't easily import it here without side effects, I'll just skip the questions for this specific file generation
// and handle questions in a separate step or assume I can run the SQL generated above first.

console.log(sql);
