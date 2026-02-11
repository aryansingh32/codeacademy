// Data Service - LocalStorage operations with data persistence

import { XP_CONFIG, DEFAULT_SCHEDULE, BADGES } from '../utils/constants';

const STORAGE_KEYS = {
    USER_PROFILE: 'pgd_user_profile',
    TASKS: 'pgd_tasks',
    GOALS: 'pgd_goals',
    STREAKS: 'pgd_streaks',
    DSA_PROGRESS: 'pgd_dsa_progress',
    DSA_COMPLETED: 'pgd_dsa_completed',  // NEW: Track completed question IDs
    CODING_PROGRESS: 'pgd_coding_progress',
    FREELANCING: 'pgd_freelancing',
    SCHEDULE: 'pgd_schedule',
    REPORTS: 'pgd_reports',
    BADGES: 'pgd_badges',
    SETTINGS: 'pgd_settings',
    CALENDAR_EVENTS: 'pgd_calendar_events'  // NEW: Calendar events
};

// Helper function to safely parse JSON
const safeJsonParse = (str, fallback = null) => {
    try {
        return JSON.parse(str) || fallback;
    } catch {
        return fallback;
    }
};

// Get current date string
const getDateString = (date = new Date()) => {
    return date.toISOString().split('T')[0];
};

// ===================
// USER PROFILE
// ===================
export const getUserProfile = () => {
    const default_profile = {
        name: 'Growth Warrior',
        level: 1,
        totalXp: 0,
        currentXp: 0,
        xpToNextLevel: 100,
        joinDate: getDateString(),
        stats: {
            tasksCompleted: 0,
            dsaProblems: 0,
            hoursWorked: 0,
            currentStreak: 0,
            longestStreak: 0,
            flutterScreens: 0,
            springApis: 0,
            freelanceClients: 0,
            perfectDays: 0,
            nightTasks: 0
        }
    };

    const stored = localStorage.getItem(STORAGE_KEYS.USER_PROFILE);
    return stored ? { ...default_profile, ...safeJsonParse(stored, default_profile) } : default_profile;
};

export const saveUserProfile = (profile) => {
    localStorage.setItem(STORAGE_KEYS.USER_PROFILE, JSON.stringify(profile));
};

export const updateUserXp = (xpChange) => {
    const profile = getUserProfile();

    profile.totalXp = Math.max(0, profile.totalXp + xpChange);
    profile.currentXp += xpChange;

    // Check for level up
    const currentLevelData = XP_CONFIG.levels.find(l => l.level === profile.level);
    const nextLevelData = XP_CONFIG.levels.find(l => l.level === profile.level + 1);

    if (nextLevelData && profile.totalXp >= nextLevelData.requiredXp) {
        profile.level = nextLevelData.level;
        profile.xpToNextLevel = XP_CONFIG.levels.find(l => l.level === profile.level + 1)?.requiredXp - nextLevelData.requiredXp || 1000;
        profile.currentXp = profile.totalXp - nextLevelData.requiredXp;
    }

    saveUserProfile(profile);
    return profile;
};

// ===================
// TASKS
// ===================
export const getTasks = () => {
    const stored = localStorage.getItem(STORAGE_KEYS.TASKS);
    return safeJsonParse(stored, []);
};

export const saveTasks = (tasks) => {
    localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(tasks));
};

export const addTask = (task) => {
    const tasks = getTasks();
    const newTask = {
        id: crypto.randomUUID(),
        createdAt: new Date().toISOString(),
        completed: false,
        completedAt: null,
        ...task
    };
    tasks.push(newTask);
    saveTasks(tasks);
    return newTask;
};

export const updateTask = (taskId, updates) => {
    const tasks = getTasks();
    const index = tasks.findIndex(t => t.id === taskId);
    if (index !== -1) {
        tasks[index] = { ...tasks[index], ...updates };
        if (updates.completed && !tasks[index].completedAt) {
            tasks[index].completedAt = new Date().toISOString();
        }
        saveTasks(tasks);
        return tasks[index];
    }
    return null;
};

export const deleteTask = (taskId) => {
    const tasks = getTasks();
    const filtered = tasks.filter(t => t.id !== taskId);
    saveTasks(filtered);
    return filtered;
};

export const completeTask = (taskId) => {
    const task = getTasks().find(t => t.id === taskId);
    if (!task || task.completed) return task;

    // Update the task
    updateTask(taskId, {
        completed: true,
        completedAt: new Date().toISOString()
    });

    // Award XP based on priority/difficulty
    const xpMap = {
        high: XP_CONFIG.taskXp.hard,
        medium: XP_CONFIG.taskXp.medium,
        low: XP_CONFIG.taskXp.easy
    };
    const xpEarned = xpMap[task.priority] || XP_CONFIG.taskXp.medium;
    updateUserXp(xpEarned);

    // Update user stats
    const profile = getUserProfile();
    profile.stats.tasksCompleted = (profile.stats.tasksCompleted || 0) + 1;
    saveUserProfile(profile);

    // Check if it's a night task (between 7 PM and 3 AM)
    const hour = new Date().getHours();
    if (hour >= 19 || hour < 3) {
        profile.stats.nightTasks = (profile.stats.nightTasks || 0) + 1;
        saveUserProfile(profile);
    }

    // Update streak
    updateStreak(true);

    return getTasks().find(t => t.id === taskId);
};

export const getTasksByDate = (date) => {
    const tasks = getTasks();
    const dateStr = getDateString(new Date(date));
    return tasks.filter(t => t.dueDate === dateStr);
};

export const getTodaysTasks = () => {
    return getTasksByDate(new Date());
};

export const getOverdueTasks = () => {
    const tasks = getTasks();
    const today = getDateString();
    return tasks.filter(t => !t.completed && t.dueDate < today);
};

export const carryOverTasks = () => {
    const overdue = getOverdueTasks();
    const today = getDateString();

    overdue.forEach(task => {
        updateTask(task.id, {
            dueDate: today,
            carriedOver: true,
            originalDueDate: task.originalDueDate || task.dueDate
        });
    });

    return overdue.length;
};

// ===================
// GOALS
// ===================
export const getGoals = () => {
    const stored = localStorage.getItem(STORAGE_KEYS.GOALS);
    return safeJsonParse(stored, []);
};

export const saveGoals = (goals) => {
    localStorage.setItem(STORAGE_KEYS.GOALS, JSON.stringify(goals));
};

export const addGoal = (goal) => {
    const goals = getGoals();
    const newGoal = {
        id: crypto.randomUUID(),
        createdAt: new Date().toISOString(),
        progress: 0,
        ...goal
    };
    goals.push(newGoal);
    saveGoals(goals);
    return newGoal;
};

export const updateGoal = (goalId, updates) => {
    const goals = getGoals();
    const index = goals.findIndex(g => g.id === goalId);
    if (index !== -1) {
        goals[index] = { ...goals[index], ...updates };
        saveGoals(goals);
        return goals[index];
    }
    return null;
};

export const deleteGoal = (goalId) => {
    const goals = getGoals();
    const filtered = goals.filter(g => g.id !== goalId);
    saveGoals(filtered);
    return filtered;
};

export const getGoalsByType = (type) => {
    const goals = getGoals();
    return goals.filter(g => g.type === type);
};

// ===================
// STREAKS
// ===================
export const getStreaks = () => {
    const default_streaks = {
        current: 0,
        longest: 0,
        lastActiveDate: null,
        history: []
    };
    const stored = localStorage.getItem(STORAGE_KEYS.STREAKS);
    return stored ? { ...default_streaks, ...safeJsonParse(stored, default_streaks) } : default_streaks;
};

export const saveStreaks = (streaks) => {
    localStorage.setItem(STORAGE_KEYS.STREAKS, JSON.stringify(streaks));
};

export const updateStreak = (tasksCompletedToday = true) => {
    const streaks = getStreaks();
    const today = getDateString();
    const yesterday = getDateString(new Date(Date.now() - 86400000));

    if (tasksCompletedToday) {
        if (streaks.lastActiveDate === today) {
            // Already updated today
            return streaks;
        } else if (streaks.lastActiveDate === yesterday) {
            // Continue streak
            streaks.current += 1;
        } else {
            // Start new streak
            streaks.current = 1;
        }

        streaks.lastActiveDate = today;
        streaks.longest = Math.max(streaks.longest, streaks.current);
        streaks.history.push({ date: today, streak: streaks.current });

        // Keep only last 90 days of history
        if (streaks.history.length > 90) {
            streaks.history = streaks.history.slice(-90);
        }
    } else if (streaks.lastActiveDate !== today && streaks.lastActiveDate !== yesterday) {
        // Broken streak - reset
        streaks.current = 0;
    }

    saveStreaks(streaks);
    return streaks;
};

// ===================
// DSA PROGRESS
// ===================
export const getDsaProgress = () => {
    const default_dsa = {
        totalSolved: 0,
        problemsByTopic: {},
        problemsByDifficulty: { easy: 0, medium: 0, hard: 0 },
        recentProblems: [],
        timeSpent: 0
    };
    const stored = localStorage.getItem(STORAGE_KEYS.DSA_PROGRESS);
    return stored ? { ...default_dsa, ...safeJsonParse(stored, default_dsa) } : default_dsa;
};

export const saveDsaProgress = (progress) => {
    localStorage.setItem(STORAGE_KEYS.DSA_PROGRESS, JSON.stringify(progress));
};

export const addDsaProblem = (problem) => {
    const progress = getDsaProgress();

    progress.totalSolved += 1;
    progress.problemsByDifficulty[problem.difficulty] =
        (progress.problemsByDifficulty[problem.difficulty] || 0) + 1;
    progress.problemsByTopic[problem.topic] =
        (progress.problemsByTopic[problem.topic] || 0) + 1;
    progress.timeSpent += problem.timeTaken || 0;

    progress.recentProblems.unshift({
        ...problem,
        solvedAt: new Date().toISOString()
    });

    // Keep only last 50 problems
    if (progress.recentProblems.length > 50) {
        progress.recentProblems = progress.recentProblems.slice(0, 50);
    }

    saveDsaProgress(progress);

    // Update user stats
    const profile = getUserProfile();
    profile.stats.dsaProblems = progress.totalSolved;
    saveUserProfile(profile);

    return progress;
};

// ===================
// DSA COMPLETED QUESTIONS TRACKING
// ===================
export const getCompletedDsaQuestions = () => {
    const stored = localStorage.getItem(STORAGE_KEYS.DSA_COMPLETED);
    return safeJsonParse(stored, {});
};

export const saveCompletedDsaQuestions = (completed) => {
    localStorage.setItem(STORAGE_KEYS.DSA_COMPLETED, JSON.stringify(completed));
};

export const toggleDsaQuestion = (questionId, questionData = {}) => {
    const completed = getCompletedDsaQuestions();

    if (completed[questionId]) {
        // Unmark as completed
        delete completed[questionId];

        // Update progress stats (decrease)
        const progress = getDsaProgress();
        progress.totalSolved = Math.max(0, progress.totalSolved - 1);
        if (questionData.difficulty) {
            progress.problemsByDifficulty[questionData.difficulty] =
                Math.max(0, (progress.problemsByDifficulty[questionData.difficulty] || 0) - 1);
        }
        if (questionData.topic) {
            progress.problemsByTopic[questionData.topic] =
                Math.max(0, (progress.problemsByTopic[questionData.topic] || 0) - 1);
        }
        saveDsaProgress(progress);
    } else {
        // Mark as completed
        completed[questionId] = {
            completedAt: new Date().toISOString(),
            ...questionData
        };

        // Update progress stats (increase)
        const progress = getDsaProgress();
        progress.totalSolved += 1;
        if (questionData.difficulty) {
            progress.problemsByDifficulty[questionData.difficulty] =
                (progress.problemsByDifficulty[questionData.difficulty] || 0) + 1;
        }
        if (questionData.topic) {
            progress.problemsByTopic[questionData.topic] =
                (progress.problemsByTopic[questionData.topic] || 0) + 1;
        }
        progress.recentProblems.unshift({
            id: questionId,
            ...questionData,
            solvedAt: new Date().toISOString()
        });
        if (progress.recentProblems.length > 100) {
            progress.recentProblems = progress.recentProblems.slice(0, 100);
        }
        saveDsaProgress(progress);

        // Award XP
        const xpMap = { easy: 5, medium: 10, hard: 20 };
        updateUserXp(xpMap[questionData.difficulty] || 10);

        // Update user stats
        const profile = getUserProfile();
        profile.stats.dsaProblems = progress.totalSolved;
        saveUserProfile(profile);
    }

    saveCompletedDsaQuestions(completed);
    return completed;
};

export const isQuestionCompleted = (questionId) => {
    const completed = getCompletedDsaQuestions();
    return !!completed[questionId];
};

// Save additional details for a DSA question (time, notes, code link, revision)
export const saveDsaQuestionDetails = (questionId, details) => {
    const completed = getCompletedDsaQuestions();
    if (completed[questionId]) {
        completed[questionId] = {
            ...completed[questionId],
            ...details,
            updatedAt: new Date().toISOString()
        };
        saveCompletedDsaQuestions(completed);
    } else {
        // If not completed, create new entry
        completed[questionId] = {
            completedAt: new Date().toISOString(),
            ...details
        };
        saveCompletedDsaQuestions(completed);
    }
    return completed;
};

export const getDsaCompletionStats = () => {
    const completed = getCompletedDsaQuestions();
    const completedList = Object.values(completed);

    const stats = {
        total: completedList.length,
        byDifficulty: { easy: 0, medium: 0, hard: 0 },
        byTopic: {},
        byPattern: {},
        recentCompletions: completedList
            .sort((a, b) => new Date(b.completedAt) - new Date(a.completedAt))
            .slice(0, 10)
    };

    completedList.forEach(q => {
        if (q.difficulty) {
            stats.byDifficulty[q.difficulty] = (stats.byDifficulty[q.difficulty] || 0) + 1;
        }
        if (q.topic) {
            stats.byTopic[q.topic] = (stats.byTopic[q.topic] || 0) + 1;
        }
        if (q.pattern) {
            stats.byPattern[q.pattern] = (stats.byPattern[q.pattern] || 0) + 1;
        }
    });

    return stats;
};

// ===================
// CALENDAR EVENTS
// ===================
export const getCalendarEvents = () => {
    const stored = localStorage.getItem(STORAGE_KEYS.CALENDAR_EVENTS);
    return safeJsonParse(stored, []);
};

export const saveCalendarEvents = (events) => {
    localStorage.setItem(STORAGE_KEYS.CALENDAR_EVENTS, JSON.stringify(events));
};

export const addCalendarEvent = (event) => {
    const events = getCalendarEvents();
    const newEvent = {
        id: crypto.randomUUID(),
        createdAt: new Date().toISOString(),
        ...event
    };
    events.push(newEvent);
    saveCalendarEvents(events);
    return newEvent;
};

export const updateCalendarEvent = (eventId, updates) => {
    const events = getCalendarEvents();
    const index = events.findIndex(e => e.id === eventId);
    if (index !== -1) {
        events[index] = { ...events[index], ...updates };
        saveCalendarEvents(events);
        return events[index];
    }
    return null;
};

export const deleteCalendarEvent = (eventId) => {
    const events = getCalendarEvents();
    const filtered = events.filter(e => e.id !== eventId);
    saveCalendarEvents(filtered);
    return filtered;
};

export const getEventsByDate = (date) => {
    const events = getCalendarEvents();
    const dateStr = getDateString(new Date(date));
    return events.filter(e => e.date === dateStr);
};

export const getEventsByMonth = (year, month) => {
    const events = getCalendarEvents();
    return events.filter(e => {
        const eventDate = new Date(e.date);
        return eventDate.getFullYear() === year && eventDate.getMonth() === month;
    });
};

// ===================
// CODING PROGRESS
// ===================
export const getCodingProgress = () => {
    const default_coding = {
        flutter: {
            screens: 0,
            widgets: 0,
            features: [],
            milestones: []
        },
        springboot: {
            apis: 0,
            endpoints: [],
            services: 0,
            milestones: []
        },
        commits: 0,
        bugsFixed: 0
    };
    const stored = localStorage.getItem(STORAGE_KEYS.CODING_PROGRESS);
    return stored ? { ...default_coding, ...safeJsonParse(stored, default_coding) } : default_coding;
};

export const saveCodingProgress = (progress) => {
    localStorage.setItem(STORAGE_KEYS.CODING_PROGRESS, JSON.stringify(progress));
};

export const updateCodingProgress = (updates) => {
    const progress = getCodingProgress();

    if (updates.flutter) {
        progress.flutter = { ...progress.flutter, ...updates.flutter };
    }
    if (updates.springboot) {
        progress.springboot = { ...progress.springboot, ...updates.springboot };
    }
    if (updates.commits !== undefined) {
        progress.commits = updates.commits;
    }
    if (updates.bugsFixed !== undefined) {
        progress.bugsFixed = updates.bugsFixed;
    }

    saveCodingProgress(progress);

    // Update user stats
    const profile = getUserProfile();
    profile.stats.flutterScreens = progress.flutter.screens;
    profile.stats.springApis = progress.springboot.apis;
    saveUserProfile(profile);

    return progress;
};

// ===================
// FREELANCING
// ===================
export const getFreelancing = () => {
    const default_freelancing = {
        proposalsSent: 0,
        responses: 0,
        clients: [],
        earnings: 0,
        pipeline: [],
        dailyTarget: 5
    };
    const stored = localStorage.getItem(STORAGE_KEYS.FREELANCING);
    return stored ? { ...default_freelancing, ...safeJsonParse(stored, default_freelancing) } : default_freelancing;
};

export const saveFreelancing = (data) => {
    localStorage.setItem(STORAGE_KEYS.FREELANCING, JSON.stringify(data));
};

export const updateFreelancing = (updates) => {
    const data = getFreelancing();
    const updated = { ...data, ...updates };
    saveFreelancing(updated);

    // Update user stats
    const profile = getUserProfile();
    profile.stats.freelanceClients = updated.clients.length;
    saveUserProfile(profile);

    return updated;
};

// ===================
// SCHEDULE
// ===================
export const getSchedule = () => {
    const stored = localStorage.getItem(STORAGE_KEYS.SCHEDULE);
    return stored ? safeJsonParse(stored, DEFAULT_SCHEDULE) : DEFAULT_SCHEDULE;
};

export const saveSchedule = (schedule) => {
    localStorage.setItem(STORAGE_KEYS.SCHEDULE, JSON.stringify(schedule));
};

export const updateScheduleBlock = (blockId, updates, scheduleType = 'deepWork') => {
    const schedule = getSchedule();
    const blocks = schedule[scheduleType] || [];
    const index = blocks.findIndex(b => b.id === blockId);

    if (index !== -1) {
        blocks[index] = { ...blocks[index], ...updates };
        schedule[scheduleType] = blocks;
        saveSchedule(schedule);
        return schedule;
    }
    return schedule;
};

// ===================
// REPORTS
// ===================
export const getReports = () => {
    const stored = localStorage.getItem(STORAGE_KEYS.REPORTS);
    return safeJsonParse(stored, { daily: [], weekly: [], monthly: [] });
};

export const saveReports = (reports) => {
    localStorage.setItem(STORAGE_KEYS.REPORTS, JSON.stringify(reports));
};

export const addDailyReport = (report) => {
    const reports = getReports();
    reports.daily.unshift({
        id: crypto.randomUUID(),
        date: getDateString(),
        createdAt: new Date().toISOString(),
        ...report
    });

    // Keep only last 30 daily reports
    if (reports.daily.length > 30) {
        reports.daily = reports.daily.slice(0, 30);
    }

    saveReports(reports);
    return reports;
};

// ===================
// BADGES
// ===================
export const getUnlockedBadges = () => {
    const stored = localStorage.getItem(STORAGE_KEYS.BADGES);
    return safeJsonParse(stored, []);
};

export const saveUnlockedBadges = (badges) => {
    localStorage.setItem(STORAGE_KEYS.BADGES, JSON.stringify(badges));
};

export const unlockBadge = (badgeId) => {
    const unlocked = getUnlockedBadges();
    if (!unlocked.includes(badgeId)) {
        unlocked.push(badgeId);
        saveUnlockedBadges(unlocked);
    }
    return unlocked;
};

export const checkBadgeProgress = () => {
    const profile = getUserProfile();
    const streaks = getStreaks();
    const unlocked = getUnlockedBadges();
    const newBadges = [];

    Object.entries(BADGES).forEach(([badgeId, badge]) => {
        if (unlocked.includes(badgeId)) return;

        const { type, value } = badge.requirement;
        let achieved = false;

        switch (type) {
            case 'streak':
                achieved = streaks.current >= value;
                break;
            case 'dsaProblems':
                achieved = profile.stats.dsaProblems >= value;
                break;
            case 'tasksCompleted':
                achieved = profile.stats.tasksCompleted >= value;
                break;
            case 'level':
                achieved = profile.level >= value;
                break;
            case 'flutterScreens':
                achieved = profile.stats.flutterScreens >= value;
                break;
            case 'springApis':
                achieved = profile.stats.springApis >= value;
                break;
            case 'freelanceClients':
                achieved = profile.stats.freelanceClients >= value;
                break;
            case 'nightTasks':
                achieved = profile.stats.nightTasks >= value;
                break;
        }

        if (achieved) {
            unlockBadge(badgeId);
            newBadges.push(badge);
        }
    });

    return newBadges;
};

// ===================
// SETTINGS
// ===================
export const getSettings = () => {
    const default_settings = {
        theme: 'dark',
        notifications: true,
        autoCarryOver: true,
        dailyTargetHours: 6,
        weekStartsOn: 'monday'
    };
    const stored = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    return stored ? { ...default_settings, ...safeJsonParse(stored, default_settings) } : default_settings;
};

export const saveSettings = (settings) => {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
};

// ===================
// EXPORT / IMPORT
// ===================
export const exportAllData = () => {
    const allData = {};
    Object.values(STORAGE_KEYS).forEach(key => {
        allData[key] = safeJsonParse(localStorage.getItem(key));
    });
    return allData;
};

export const resetAllData = () => {
    localStorage.clear();
};

export const importAllData = (data) => {
    Object.entries(data).forEach(([key, value]) => {
        if (value !== null) {
            localStorage.setItem(key, JSON.stringify(value));
        }
    });
};

// ===================
// UTILITY FUNCTIONS
// ===================
export const calculateDisciplineScore = () => {
    const todaysTasks = getTodaysTasks();
    const completed = todaysTasks.filter(t => t.completed).length;
    const total = todaysTasks.length || 1;

    const completionRate = completed / total;
    const streaks = getStreaks();
    const streakBonus = Math.min(streaks.current / 30, 1) * 0.2;

    const score = Math.round((completionRate * 0.8 + streakBonus) * 10);
    return Math.min(10, Math.max(0, score));
};

export const getProductivityStats = (days = 7) => {
    const tasks = getTasks();
    const stats = [];

    for (let i = days - 1; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        const dateStr = getDateString(date);

        const dayTasks = tasks.filter(t => t.dueDate === dateStr);
        const completed = dayTasks.filter(t => t.completed).length;

        stats.push({
            date: dateStr,
            label: date.toLocaleDateString('en-US', { weekday: 'short' }),
            total: dayTasks.length,
            completed,
            percentage: dayTasks.length > 0 ? Math.round((completed / dayTasks.length) * 100) : 0
        });
    }

    return stats;
};
