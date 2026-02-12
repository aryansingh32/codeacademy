import { supabase } from './supabaseClient';
import { safeQuery } from '../utils/safeQuery';

// Fetch all available projects
export const fetchProjects = async () => {
    return safeQuery(
        () => supabase.from('projects').select('*').order('difficulty', { ascending: true }),
        { fallback: [], label: 'Fetch projects' }
    ).then(res => res.data);
};

// Fetch user's specific projects
export const fetchUserProjects = async (userId) => {
    return safeQuery(
        () => supabase.from('user_projects').select('*, projects(*)').eq('user_id', userId),
        { fallback: [], label: 'Fetch user projects' }
    ).then(res => res.data);
};

// Start a new project
export const startProject = async (userId, projectId) => {
    const { error } = await supabase
        .from('user_projects')
        .insert({
            user_id: userId,
            project_id: projectId,
            status: 'in_progress',
            current_step_index: 0,
            started_at: new Date().toISOString()
        });

    if (error) throw error;
    return { success: true };
};

// Update project progress
export const updateProjectStep = async (userProjectId, newStep, totalSteps) => {
    const isComplete = newStep > totalSteps;
    const updates = {
        current_step_index: isComplete ? totalSteps : newStep,
        status: isComplete ? 'completed' : 'in_progress',
        ...(isComplete ? { completed_at: new Date().toISOString() } : {})
    };

    const { error } = await supabase
        .from('user_projects')
        .update(updates)
        .eq('id', userProjectId);

    if (error) throw error;
    return { success: true };
};
