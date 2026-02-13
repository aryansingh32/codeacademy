// Constants and configuration for the Personal Growth Dashboard

// Constants and configuration for the Personal Growth Dashboard

// DEPRECATED: Static constants have been moved to the database.
// - Categories -> public.categories_config
// - XP Rules -> public.gamification_settings
// - Schedule -> public.system_config (or user_settings)
// - Badges -> public.badges_config
// - DSA Topics -> public.questions (distinct topics)
// - Quotes -> public.system_config (quotes array)
// - Challenges -> public.system_config (challenges array)

// API Configuration (To be moved to server-side env vars in future)

// API Configuration
export const API_CONFIG = {
  gemini: {
    apiKey: import.meta.env.VITE_GEMINI_API_KEY || '',
    model: 'gemini-2.5-flash'
  }
};
