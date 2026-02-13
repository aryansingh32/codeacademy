import { supabase } from './supabaseClient';
import { safeQuery } from '../utils/safeQuery';

// Fetch global system config (app name, maintenance mode, etc.)
export const fetchSystemConfig = async () => {
    const { data, error } = await safeQuery(
        () => supabase.from('system_config').select('*'),
        { fallback: [], timeout: 10000, label: 'Fetch system config' }
    );

    if (error || !data) return {};

    return data.reduce((acc, item) => {
        acc[item.key] = item.value;
        return acc;
    }, {});
};

// Fetch gamification settings (XP rules, levels, streak rules)
export const fetchGamificationSettings = async () => {
    const { data, error } = await safeQuery(
        () => supabase.from('gamification_settings').select('*'),
        { fallback: [], timeout: 10000, label: 'Fetch gamification settings' }
    );

    if (error || !data) return {};

    const settings = data.reduce((acc, item) => {
        acc[item.setting_key] = item.value;
        return acc;
    }, {});

    // Map to legacy structure for compatibility if needed, or return new structure
    // For now, returning as is, components might need adjustment or we map here
    return {
        xpConfig: settings['xp_rules'] || {},
        streakRules: settings['streak_rules'] || {},
        levelFormula: settings['level_formula'] || {}
    };
};

// Fetch categories from DB
export const fetchCategories = async () => {
    const { data, error } = await safeQuery(
        () => supabase.from('categories_config').select('*').eq('is_active', true).order('sort_order'),
        { fallback: [], timeout: 10000, label: 'Fetch categories' }
    );

    if (error || !data) return {};

    return data.reduce((acc, cat) => {
        acc[cat.key] = {
            id: cat.key,
            name: cat.name,
            icon: cat.icon,
            color: cat.color,
            xpMultiplier: cat.xp_multiplier,
            description: cat.description
        };
        return acc;
    }, {});
};

// Fetch badges from DB
export const fetchBadges = async () => {
    const { data, error } = await safeQuery(
        () => supabase.from('badges_config').select('*').eq('is_active', true),
        { fallback: [], timeout: 10000, label: 'Fetch badges' }
    );

    if (error || !data) return {};

    return data.reduce((acc, badge) => {
        acc[badge.key] = {
            id: badge.key,
            name: badge.name,
            icon: badge.icon,
            description: badge.description,
            requirement: badge.requirement,
            xpBonus: badge.xp_bonus
        };
        return acc;
    }, {});
};

// Fetch quotes (stored in system_config or potentially a separate table in future)
// For Phase 1, we didn't make a quotes table, typically it's nice to have.
// But for now, let's assume it's in system_config under 'quotes' key or we default to empty.
// Wait, the plan said "Quotes -> public.system_config (quotes array)".
export const fetchQuotes = async () => {
    // We already fetch system_config, but this is a specific helper
    const { data } = await safeQuery(
        () => supabase.from('system_config').select('value').eq('key', 'quotes').maybeSingle(),
        { fallback: { value: [] }, timeout: 5000, label: 'Fetch quotes' }
    );
    return data?.value || [];
};

// Fetch challenges
export const fetchChallenges = async () => {
    const { data } = await safeQuery(
        () => supabase.from('system_config').select('value').eq('key', 'challenges').maybeSingle(),
        { fallback: { value: [] }, timeout: 5000, label: 'Fetch challenges' }
    );
    return data?.value || [];
};

export const fetchAllConfig = async () => {
    try {
        const [sysConfig, gamification, categories, badges, quotes, challenges] = await Promise.all([
            fetchSystemConfig(),
            fetchGamificationSettings(),
            fetchCategories(),
            fetchBadges(),
            fetchQuotes(),
            fetchChallenges()
        ]);

        return {
            ...sysConfig, // spreads app_name, support_email etc
            ...gamification, // spreads xpConfig, streakRules
            categories,
            badges,
            quotes,
            challenges
        };
    } catch (error) {
        console.error("Failed to fetch config:", error);
        return {};
    }
};
