
import React, { createContext, useContext, useState, useEffect } from 'react';
import { fetchAllConfig } from '../services/configService';
import {
    CATEGORIES as DEFAULT_CATEGORIES,
    BADGES as DEFAULT_BADGES,
    XP_CONFIG as DEFAULT_XP_CONFIG,
    DEFAULT_SCHEDULE as DEFAULT_DEFAULT_SCHEDULE,
    MOTIVATIONAL_QUOTES as DEFAULT_QUOTES,
    DISCOMFORT_CHALLENGES as DEFAULT_CHALLENGES
} from '../utils/constants';

const ConfigContext = createContext();

export const useConfig = () => {
    return useContext(ConfigContext);
};

export const ConfigProvider = ({ children }) => {
    const [config, setConfig] = useState({
        xpConfig: DEFAULT_XP_CONFIG,
        defaultSchedule: DEFAULT_DEFAULT_SCHEDULE,
        categories: DEFAULT_CATEGORIES,
        badges: DEFAULT_BADGES,
        quotes: DEFAULT_QUOTES,
        challenges: DEFAULT_CHALLENGES
    });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const loadConfig = async () => {
            try {
                // Determine if we should fetch from DB
                // For now, always try to fetch, fallback is handled in service
                const fetchedConfig = await fetchAllConfig();
                setConfig(prev => ({ ...prev, ...fetchedConfig }));
            } catch (err) {
                console.error("ConfigContext: Failed to load config", err);
                setError(err);
                // Fallback is already in initial state
            } finally {
                setLoading(false);
            }
        };

        loadConfig();
    }, []);

    const value = {
        ...config,
        loading,
        error,
        refreshConfig: fetchAllConfig // Expose if we need to force refresh
    };

    return (
        <ConfigContext.Provider value={value}>
            {children}
        </ConfigContext.Provider>
    );
};
