import { useState } from 'react';
import {
    FolderGit2, PlayCircle, CheckCircle2, Clock,
    ChevronRight, Code, ExternalLink
} from 'lucide-react';
import { ShimmerList } from '../components/Shimmer';
import { useAuth } from '../contexts/AuthContext';
import {
    useProjects,
    useUserProjects,
    useStartProject,
    useUpdateProjectStep
} from '../hooks/useProjects';
import { logger } from '../services/logger';

function ProjectsView() {
    const { user } = useAuth();
    const [activeTab, setActiveTab] = useState('browse');

    // Data Fetching with Caching
    const {
        data: projects = [],
        isLoading: isLoadingProjects,
        error: projectsError
    } = useProjects();

    const {
        data: userProjects = [],
        isLoading: isLoadingUserProjects
    } = useUserProjects(user?.id);

    // Mutations
    const startProjectMutation = useStartProject();
    const updateProjectStepMutation = useUpdateProjectStep();

    const startProject = async (projectId) => {
        if (!user) return;
        try {
            await startProjectMutation.mutateAsync({ userId: user.id, projectId });
            logger.info('Project started successfully');
        } catch (error) {
            // Error is already logged in the hook
        }
    };

    const updateProjectStep = async (userProjectId, newStep, totalSteps) => {
        try {
            await updateProjectStepMutation.mutateAsync({ userProjectId, newStep, totalSteps });
            logger.info('Project step updated successfully');
        } catch (error) {
            // Error is already logged in the hook
        }
    };

    const getDifficultyColor = (level) => {
        switch (level) {
            case 'beginner': return '#22c55e';
            case 'intermediate': return '#f59e0b';
            case 'advanced': return '#ef4444';
            default: return '#6366f1';
        }
    };

    const isProjectStarted = (projectId) => {
        return userProjects.find(up => up.project_id === projectId);
    };

    // Show Shimmer only on initial load of projects
    if (isLoadingProjects) {
        return <ShimmerList count={3} type="row" style={{ padding: '20px' }} />;
    }

    if (projectsError) {
        return (
            <div className="card" style={{ padding: '20px', margin: '20px', textAlign: 'center' }}>
                <h3 style={{ color: 'var(--error-color, #ef4444)' }}>Failed to load projects</h3>
                <p>Please try again later.</p>
            </div>
        );
    }

    return (
        <div className="projects-view">
            <header className="page-header">
                <div>
                    <h1 className="page-title">
                        <FolderGit2 size={32} style={{ marginRight: '12px', display: 'inline-block' }} />
                        Projects
                    </h1>
                    <p className="page-subtitle">Build real-world projects to strengthen your portfolio</p>
                </div>
            </header>

            {/* Tabs */}
            <div className="card" style={{ marginBottom: '20px' }}>
                <div className="card-body" style={{ padding: '12px', display: 'flex', gap: '12px' }}>
                    <button
                        className={`btn ${activeTab === 'browse' ? 'btn-primary' : 'btn-ghost'}`}
                        onClick={() => setActiveTab('browse')}
                    >
                        <Code size={16} style={{ marginRight: '8px' }} /> Browse Projects
                    </button>
                    <button
                        className={`btn ${activeTab === 'my' ? 'btn-primary' : 'btn-ghost'}`}
                        onClick={() => setActiveTab('my')}
                    >
                        <FolderGit2 size={16} style={{ marginRight: '8px' }} /> My Projects ({userProjects.length})
                    </button>
                </div>
            </div>

            {/* Browse Tab */}
            {activeTab === 'browse' && (
                <div className="grid-2">
                    {projects.length === 0 ? (
                        <div className="card" style={{ gridColumn: '1 / -1' }}>
                            <div className="empty-state">
                                <FolderGit2 size={48} style={{ opacity: 0.3, marginBottom: '16px' }} />
                                <h3 className="empty-state-title">No Projects Available</h3>
                                <p className="empty-state-text">Projects will appear here when they're added by the admin.</p>
                            </div>
                        </div>
                    ) : (
                        projects.map(project => {
                            const started = isProjectStarted(project.id);
                            return (
                                <div key={project.id} className="card" style={{ overflow: 'hidden' }}>
                                    <div className="card-body">
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                                            <h3 style={{ fontWeight: 600, marginBottom: '4px' }}>{project.title}</h3>
                                            <span style={{
                                                fontSize: '11px',
                                                padding: '2px 8px',
                                                borderRadius: '12px',
                                                background: `${getDifficultyColor(project.difficulty)}20`,
                                                color: getDifficultyColor(project.difficulty),
                                                fontWeight: 600
                                            }}>
                                                {project.difficulty}
                                            </span>
                                        </div>
                                        <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginBottom: '16px' }}>
                                            {project.description || 'Build a complete project from scratch'}
                                        </p>
                                        <div style={{ display: 'flex', gap: '12px', fontSize: '12px', color: 'var(--text-tertiary)', marginBottom: '16px' }}>
                                            <span>📝 {project.steps?.length || 0} steps</span>
                                            <span>⭐ {project.xp_reward || 0} XP</span>
                                        </div>

                                        {started ? (
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                <div className="progress-bar-container" style={{ flex: 1, height: '6px' }}>
                                                    <div className="progress-bar" style={{
                                                        width: `${(started.current_step / (project.steps?.length || 1)) * 100}%`
                                                    }}></div>
                                                </div>
                                                <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                                                    {started.status === 'completed' ? '✓ Done' : `Step ${started.current_step}`}
                                                </span>
                                            </div>
                                        ) : (
                                            <button
                                                className="btn btn-primary"
                                                style={{ width: '100%' }}
                                                onClick={() => startProject(project.id)}
                                                disabled={startProjectMutation.isLoading}
                                            >
                                                {startProjectMutation.isLoading ? (
                                                    <span className="spinner-small"></span>
                                                ) : (
                                                    <>
                                                        <PlayCircle size={16} style={{ marginRight: '8px' }} /> Start Project
                                                    </>
                                                )}
                                            </button>
                                        )}
                                    </div>
                                </div>
                            );
                        })
                    )}
                </div>
            )}

            {/* My Projects Tab */}
            {activeTab === 'my' && (
                <div>
                    {isLoadingUserProjects ? (
                        <ShimmerList count={2} type="row" />
                    ) : userProjects.length === 0 ? (
                        <div className="card">
                            <div className="empty-state">
                                <FolderGit2 size={48} style={{ opacity: 0.3, marginBottom: '16px' }} />
                                <h3 className="empty-state-title">No Active Projects</h3>
                                <p className="empty-state-text">Start a project from the Browse tab to begin building!</p>
                            </div>
                        </div>
                    ) : (
                        userProjects.map(up => {
                            const project = up.projects || {};
                            const totalSteps = project.steps?.length || 1;
                            const progress = Math.round((up.current_step / totalSteps) * 100);

                            return (
                                <div key={up.id} className="card" style={{ marginBottom: '16px' }}>
                                    <div className="card-header">
                                        <h3 className="card-title">{project.title}</h3>
                                        <span style={{
                                            fontSize: '12px',
                                            padding: '4px 10px',
                                            borderRadius: '12px',
                                            background: up.status === 'completed' ? '#22c55e20' : '#6366f120',
                                            color: up.status === 'completed' ? '#22c55e' : '#6366f1'
                                        }}>
                                            {up.status === 'completed' ? '✓ Completed' : `${progress}% Complete`}
                                        </span>
                                    </div>
                                    <div className="card-body">
                                        {/* Progress Bar */}
                                        <div className="progress-bar-container" style={{ height: '8px', marginBottom: '20px' }}>
                                            <div className="progress-bar" style={{ width: `${progress}%` }}></div>
                                        </div>

                                        {/* Steps */}
                                        {project.steps?.map((step, idx) => {
                                            const stepNum = idx + 1;
                                            const isComplete = stepNum < up.current_step;
                                            const isCurrent = stepNum === up.current_step;

                                            return (
                                                <div key={idx} style={{
                                                    display: 'flex', alignItems: 'center', gap: '12px',
                                                    padding: '12px', marginBottom: '8px',
                                                    background: isCurrent ? 'rgba(99, 102, 241, 0.1)' : 'var(--bg-tertiary)',
                                                    borderRadius: '8px',
                                                    border: isCurrent ? '1px solid var(--accent-primary)' : '1px solid transparent',
                                                    opacity: isComplete ? 0.6 : 1
                                                }}>
                                                    {isComplete ? (
                                                        <CheckCircle2 size={20} color="#22c55e" />
                                                    ) : isCurrent ? (
                                                        <PlayCircle size={20} color="var(--accent-primary)" />
                                                    ) : (
                                                        <Clock size={20} color="var(--text-tertiary)" />
                                                    )}
                                                    <span style={{ flex: 1, fontWeight: isCurrent ? 600 : 400 }}>
                                                        {typeof step === 'string' ? step : step.title || `Step ${stepNum}`}
                                                    </span>
                                                    {isCurrent && up.status !== 'completed' && (
                                                        <button
                                                            className="btn btn-primary btn-sm"
                                                            onClick={() => updateProjectStep(up.id, stepNum + 1, totalSteps)}
                                                            disabled={updateProjectStepMutation.isLoading}
                                                        >
                                                            {updateProjectStepMutation.isLoading ? '...' : 'Complete'}
                                                        </button>
                                                    )}
                                                </div>
                                            );
                                        })}

                                        {/* GitHub Repo Link */}
                                        {up.repo_url && (
                                            <a
                                                href={up.repo_url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                style={{
                                                    display: 'flex', alignItems: 'center', gap: '8px',
                                                    marginTop: '16px', color: 'var(--accent-primary)', fontSize: '14px'
                                                }}
                                            >
                                                <ExternalLink size={14} /> View on GitHub
                                            </a>
                                        )}
                                    </div>
                                </div>
                            );
                        })
                    )}
                </div>
            )}
        </div>
    );
}

export default ProjectsView;
