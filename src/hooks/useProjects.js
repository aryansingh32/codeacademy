import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchProjects, fetchUserProjects, startProject, updateProjectStep } from '../services/projectsService';
import { logger } from '../services/logger';

export const PROJECT_KEYS = {
    all: ['projects'],
    user: (userId) => ['user_projects', userId],
};

export function useProjects() {
    return useQuery({
        queryKey: PROJECT_KEYS.all,
        queryFn: async () => {
            logger.info('Fetching accessible projects');
            return fetchProjects();
        },
        staleTime: 1000 * 60 * 10,
        retry: 1,
    });
}

export function useUserProjects(userId) {
    return useQuery({
        queryKey: PROJECT_KEYS.user(userId),
        queryFn: async () => {
            if (!userId) return [];
            logger.info(`Fetching projects for user: ${userId}`);
            return fetchUserProjects(userId);
        },
        enabled: !!userId,
        staleTime: 1000 * 60 * 5,
        retry: 1,
    });
}

export function useStartProject() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ userId, projectId }) => {
            logger.info(`Starting project ${projectId} for user ${userId}`);
            return startProject(userId, projectId);
        },
        onSuccess: (_, { userId }) => {
            queryClient.invalidateQueries(PROJECT_KEYS.user(userId));
        },
        onError: (error) => {
            logger.error('Failed to start project:', error);
        }
    });
}

export function useUpdateProjectStep() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ userProjectId, newStep, totalSteps }) => {
            logger.info(`Updating project ${userProjectId} to step ${newStep}`);
            return updateProjectStep(userProjectId, newStep, totalSteps);
        },
        onSuccess: () => {
            // Invalidate all user projects to reflect progress
            queryClient.invalidateQueries(['user_projects']);
        },
        onError: (error) => {
            logger.error('Failed to update project step:', error);
        }
    });
}
