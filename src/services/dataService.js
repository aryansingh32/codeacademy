// DEPRECATED: This service is a compatibility shim.
// Data persistence is now handled by Supabase and React Query hooks.
// See src/hooks/ and src/services/ for the new architecture.
// These stubs exist only to prevent crashes in legacy views that haven't been migrated yet.

const WARN = () => console.warn('[dataService] This function is deprecated. Migrate to hooks/services.');

// Profile
export const getUserProfile = () => { WARN(); return {}; };
export const saveUserProfile = () => { WARN(); };

// Tasks
export const getTasks = () => [];
export const saveTasks = () => { };
export const completeTask = () => { WARN(); };
export const updateTask = () => { WARN(); };
export const addTask = () => { WARN(); };
export const deleteTask = () => { WARN(); };

// Goals
export const getGoals = () => [];
export const saveGoals = () => { };
export const addGoal = () => { WARN(); };
export const updateGoal = () => { WARN(); };
export const deleteGoal = () => { WARN(); };

// Streaks & Badges
export const getStreaks = () => ({});
export const saveStreaks = () => { };
export const getBadges = () => [];
export const saveBadges = () => { };
export const getUnlockedBadges = () => [];
export const checkBadgeProgress = () => ({});

// DSA
export const getDsaProgress = () => ({});
export const saveDsaProgress = () => { };

// Coding
export const getCodingProgress = () => ({});
export const saveCodingProgress = () => { };
export const updateCodingProgress = () => { WARN(); };

// Freelancing
export const getFreelancingData = () => ({});
export const saveFreelancingData = () => { };
export const getFreelancing = () => ({});
export const updateFreelancing = () => { WARN(); };

// Schedule
export const getSchedule = () => ({ deepWork: [], college: [] });
export const saveSchedule = () => { WARN(); };

// Reports & Analytics
export const getReports = () => [];
export const saveReports = () => { };
export const getProductivityStats = () => ({ dailyHours: [], weeklyTrend: [], categoryBreakdown: {} });

// Settings
export const getSettings = () => ({});
export const saveSettings = () => { WARN(); };

// Calendar
export const getCalendarEvents = () => [];
export const saveCalendarEvents = () => { };

// Data Management (Export/Import/Reset)
export const exportAllData = () => {
    WARN();
    return {
        profile: getUserProfile(),
        tasks: getTasks(),
        goals: getGoals(),
        settings: getSettings(),
        schedule: getSchedule(),
        exportedAt: new Date().toISOString()
    };
};

export const importAllData = (data) => {
    WARN();
    console.log('Import attempted with:', Object.keys(data || {}));
};

export const resetAllData = () => {
    WARN();
    console.log('Reset attempted - no-op in deprecated service');
};
