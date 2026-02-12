import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { generateDailyTasks, updateDailyTasks } from '../services/taskEngine';
import { logger } from '../services/logger';

export const TASK_KEYS = {
    all: ['tasks'],
    daily: (userId, date) => ['tasks', 'daily', userId, date],
};

export function useDailyTasks(userId) {
    const date = new Date().toISOString().split('T')[0];

    return useQuery({
        queryKey: TASK_KEYS.daily(userId, date),
        queryFn: async () => {
            if (!userId) return [];
            return generateDailyTasks(userId);
        },
        enabled: !!userId,
        staleTime: 1000 * 60 * 10, // 10 minutes
        retry: 2,
    });
}

export function useUpdateDailyTasks() {
    const queryClient = useQueryClient();
    const date = new Date().toISOString().split('T')[0];

    return useMutation({
        mutationFn: async ({ userId, tasks }) => {
            return updateDailyTasks(userId, tasks);
        },
        onMutate: async ({ userId, tasks }) => {
            const queryKey = TASK_KEYS.daily(userId, date);
            await queryClient.cancelQueries({ queryKey });
            const previousTasks = queryClient.getQueryData(queryKey);
            queryClient.setQueryData(queryKey, tasks);
            return { previousTasks };
        },
        onError: (err, newTodo, context) => {
            queryClient.setQueryData(TASK_KEYS.daily(newTodo.userId, date), context.previousTasks);
            logger.error('Failed to update tasks:', err);
        },
        onSettled: (_, __, { userId }) => {
            queryClient.invalidateQueries({ queryKey: TASK_KEYS.daily(userId, date) });
        },
    });
}
