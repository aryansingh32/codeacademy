
import { supabase } from './supabaseClient';
import { safeQuery } from '../utils/safeQuery';
import {
    CATEGORIES as DEFAULT_CATEGORIES,
    BADGES as DEFAULT_BADGES,
    XP_CONFIG as DEFAULT_XP_CONFIG,
    DEFAULT_SCHEDULE as DEFAULT_DEFAULT_SCHEDULE,
    MOTIVATIONAL_QUOTES as DEFAULT_QUOTES,
    DISCOMFORT_CHALLENGES as DEFAULT_CHALLENGES
} from '../utils/constants';

// Cache to avoid hitting DB on every component remount if not using Context (but we will use Context)
// Actually, react-query or Context is better. We'll let the Context handle caching/state.

export const fetchSystemConfig = async () => {
    const { data, error } = await safeQuery(
        () => supabase.from('system_config').select('*'),
        { fallback: [], timeout: 3000, label: 'Fetch system config' }
    );

    if (error || !data || data.length === 0) return { xpConfig: DEFAULT_XP_CONFIG, defaultSchedule: DEFAULT_DEFAULT_SCHEDULE };

    const configMap = data.reduce((acc, item) => {
        acc[item.key] = item.value;
        return acc;
    }, {});

    return {
        xpConfig: configMap['xp_config'] || DEFAULT_XP_CONFIG,
        defaultSchedule: configMap['default_schedule'] || DEFAULT_DEFAULT_SCHEDULE
    };
};

export const fetchCategories = async () => {
    const { data, error } = await safeQuery(
        () => supabase.from('categories').select('*'),
        { fallback: [], timeout: 3000, label: 'Fetch categories' }
    );

    if (error || !data || data.length === 0) return DEFAULT_CATEGORIES;

    return data.reduce((acc, cat) => {
        acc[cat.id] = cat;
        return acc;
    }, {});
};

export const fetchBadges = async () => {
    const { data, error } = await safeQuery(
        () => supabase.from('badges').select('*'),
        { fallback: [], timeout: 3000, label: 'Fetch badges' }
    );

    if (error || !data || data.length === 0) return DEFAULT_BADGES;

    return data.reduce((acc, badge) => {
        acc[badge.id] = badge;
        return acc;
    }, {});
};

export const fetchQuotes = async () => {
    const { data, error } = await safeQuery(
        () => supabase.from('quotes').select('*'),
        { fallback: DEFAULT_QUOTES, timeout: 3000, label: 'Fetch quotes' }
    );
    return data && data.length > 0 ? data : DEFAULT_QUOTES;
};

export const fetchChallenges = async () => {
    const { data, error } = await safeQuery(
        () => supabase.from('challenges').select('*'),
        { fallback: DEFAULT_CHALLENGES, timeout: 3000, label: 'Fetch challenges' }
    );
    return data && data.length > 0 ? data : DEFAULT_CHALLENGES;
};

export const fetchAllConfig = async () => {
    try {
        const [systemConfig, categories, badges, quotes, challenges] = await Promise.all([
            fetchSystemConfig(),
            fetchCategories(),
            fetchBadges(),
            fetchQuotes(),
            fetchChallenges()
        ]);

        return {
            ...systemConfig,
            categories,
            badges,
            quotes,
            challenges
        };
    } catch (error) {
        console.error("Failed to fetch all config:", error);
        return {
            xpConfig: DEFAULT_XP_CONFIG,
            defaultSchedule: DEFAULT_DEFAULT_SCHEDULE,
            categories: DEFAULT_CATEGORIES,
            badges: DEFAULT_BADGES,
            quotes: DEFAULT_QUOTES,
            challenges: DEFAULT_CHALLENGES
        };
    }
};
