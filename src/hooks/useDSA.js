import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchUserDsaProgress, fetchDSAStructure, saveDsaQuestionProgress, toggleDsaQuestionStatus } from '../services/dsaService';
import { logger } from '../services/logger';

export const DSA_KEYS = {
    all: ['dsa'],
    progress: (userId) => ['dsa', 'progress', userId],
    structure: ['dsa', 'structure']
};

export function useDSAProgress(userId) {
    return useQuery({
        queryKey: DSA_KEYS.progress(userId),
        queryFn: async () => {
            if (!userId) return {};
            return fetchUserDsaProgress(userId);
        },
        enabled: !!userId,
        staleTime: 1000 * 60 * 5, // 5 minutes
    });
}

export function useDSAStructure() {
    return useQuery({
        queryKey: DSA_KEYS.structure,
        queryFn: fetchDSAStructure,
        staleTime: 1000 * 60 * 60, // 1 hour (structure changes rarely)
    });
}

export function useSaveDSAQuestion() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ userId, questionId, details }) => {
            return saveDsaQuestionProgress(userId, questionId, details);
        },
        onSuccess: (_, { userId }) => {
            queryClient.invalidateQueries(DSA_KEYS.progress(userId));
        },
        onError: (error) => {
            logger.error('Failed to save DSA progress:', error);
        }
    });
}

export function useToggleDSAQuestion() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ userId, questionId, currentStatus, questionData }) => {
            return toggleDsaQuestionStatus(userId, questionId, currentStatus, questionData);
        },
        onSuccess: (_, { userId }) => {
            queryClient.invalidateQueries(DSA_KEYS.progress(userId));
        },
        onError: (error) => {
            logger.error('Failed to toggle DSA status:', error);
        }
    });
}
