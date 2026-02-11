
import { useState, useEffect } from 'react';
import {
    FolderGit2, PlayCircle, CheckCircle2, Clock,
    ChevronRight, Code, ExternalLink
} from 'lucide-react';
import { ShimmerList } from '../components/Shimmer';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../services/supabaseClient';

function ProjectsView() {
    const { user } = useAuth();
    const [loading, setLoading] = useState(true);
    const [projects, setProjects] = useState([]);
    const [userProjects, setUserProjects] = useState([]);
    const [selectedProject, setSelectedProject] = useState(null);
    const [activeTab, setActiveTab] = useState('browse');

    useEffect(() => {
        if (user) loadProjects();
    }, [user]);

    const loadProjects = async () => {
        setLoading(true);
        try {
            // Load available projects
            const { data: allProjects } = await supabase
                .from('projects')
                .select('*')
                .order('difficulty', { ascending: true });

            setProjects(allProjects || []);

            // Load user's active projects
            const { data: myProjects } = await supabase
                .from('user_projects')
                .select('*, projects(*)')
                .eq('user_id', user.id);

            setUserProjects(myProjects || []);
        } catch (error) {
            console.error('Failed to load projects:', error);
        } finally {
            setLoading(false);
        }
    };

    const startProject = async (projectId) => {
        try {
            const { error } = await supabase
                .from('user_projects')
                .insert({
                    user_id: user.id,
                    project_id: projectId,
                    status: 'in_progress',
                    current_step: 1,
                    started_at: new Date().toISOString()
                });

            if (error) throw error;
            await loadProjects();
        } catch (error) {
            console.error('Failed to start project:', error);
        }
    };

    const updateProjectStep = async (userProjectId, newStep, totalSteps) => {
        try {
            const isComplete = newStep > totalSteps;
            const { error } = await supabase
                .from('user_projects')
                .update({
                    current_step: isComplete ? totalSteps : newStep,
                    status: isComplete ? 'completed' : 'in_progress',
                    ...(isComplete ? { completed_at: new Date().toISOString() } : {})
                })
                .eq('id', userProjectId);

            if (error) throw error;
            await loadProjects();
        } catch (error) {
            console.error('Failed to update project step:', error);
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

    if (loading) return <ShimmerList count={3} type="row" style={{ padding: '20px' }} />;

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
                                            <button className="btn btn-primary" style={{ width: '100%' }} onClick={() => startProject(project.id)}>
                                                <PlayCircle size={16} style={{ marginRight: '8px' }} /> Start Project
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
                    {userProjects.length === 0 ? (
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
                                                        >
                                                            Complete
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
