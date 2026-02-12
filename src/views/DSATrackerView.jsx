
import { useState, useEffect, useMemo } from 'react';
import {
    Code2, CheckCircle2, Circle, Search, Filter,
    BarChart3, Brain, RefreshCw, Trophy
} from 'lucide-react';
import { ShimmerList } from '../components/Shimmer';
import { Doughnut } from 'react-chartjs-2';
import {
    Chart as ChartJS,
    ArcElement,
    Tooltip,
    Legend
} from 'chart.js';

import { getDsaStats } from '../services/dsaService';
import { useDSAProgress, useDSAStructure, useToggleDSAQuestion, useSaveDSAQuestion } from '../hooks/useDSA';
import { useAuth } from '../contexts/AuthContext';
import DSAQuestionModal from '../components/dsa/DSAQuestionModal';

ChartJS.register(ArcElement, Tooltip, Legend);

// DSA Patterns for filtering (Simplified list)
const DSA_PATTERNS = [
    'Two Pointers', 'Sliding Window', 'Hash Map', 'Binary Search',
    'DFS', 'BFS', 'Dynamic Programming', 'Backtracking', 'Greedy',
    'Stack', 'Introduction'
];

function DSATrackerView() {
    const { user, profile } = useAuth();
    const [activeTab, setActiveTab] = useState('questions');

    // Data Fetching with Hooks
    const {
        data: progressMap = {},
        isLoading: isLoadingProgress
    } = useDSAProgress(user?.id);

    const {
        data: dsaStructure = {},
        isLoading: isLoadingStructure
    } = useDSAStructure();

    const toggleMutation = useToggleDSAQuestion();
    const saveMutation = useSaveDSAQuestion();

    const loading = isLoadingProgress || isLoadingStructure;
    // const [loadError, setLoadError] = useState(null); // Managed by QueryStatus if needed

    // Filter State
    const [selectedTopic, setSelectedTopic] = useState('all');
    const [selectedDifficulty, setSelectedDifficulty] = useState('all');
    const [selectedPattern, setSelectedPattern] = useState('all');
    const [searchQuery, setSearchQuery] = useState('');

    // Modal State
    const [selectedQuestion, setSelectedQuestion] = useState(null);

    // Effects removed - React Query handles loading
    // Loading Timeout removed - React Query handles timeouts via config if needed

    const handleToggle = async (question) => {
        try {
            const currentStatus = progressMap[question.id]?.status;
            await toggleMutation.mutateAsync({
                userId: user.id,
                questionId: question.id,
                currentStatus,
                questionData: question
            });
        } catch (error) {
            console.error('Failed to toggle status:', error);
        }
    };

    const handleSaveDetails = async (questionId, details) => {
        try {
            await saveMutation.mutateAsync({
                userId: user.id,
                questionId,
                details
            });
        } catch (error) {
            console.error('Failed to save details:', error);
        }
    };

    // Derived Stats
    const stats = useMemo(() => getDsaStats(progressMap, dsaStructure), [progressMap, dsaStructure]);

    // Flatten questions for list view
    const allQuestions = useMemo(() => {
        const list = [];
        Object.entries(dsaStructure).forEach(([topicKey, topicData]) => {
            ['easy', 'medium', 'hard'].forEach(diff => {
                if (topicData[diff]) {
                    topicData[diff].forEach(q => {
                        list.push({ ...q, topic: topicKey, difficulty: diff });
                    });
                }
            });
        });
        return list;
    }, [dsaStructure]);

    // Filter Logic
    const filteredQuestions = allQuestions.filter(q => {
        const matchesTopic = selectedTopic === 'all' || q.topic === selectedTopic;
        const matchesDiff = selectedDifficulty === 'all' || q.difficulty === selectedDifficulty;
        const matchesPattern = selectedPattern === 'all' || q.pattern === selectedPattern;
        const matchesSearch = !searchQuery || q.title.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesTopic && matchesDiff && matchesPattern && matchesSearch;
    });

    // Pagination State
    const [displayLimit, setDisplayLimit] = useState(20);

    useEffect(() => {
        // Reset limit when filters change
        setDisplayLimit(20);
    }, [selectedTopic, selectedDifficulty, selectedPattern, searchQuery]);

    const displayedQuestions = filteredQuestions.slice(0, displayLimit);

    if (loading) {
        return <ShimmerList count={8} type="row" style={{ padding: '20px' }} />;
    }

    return (
        <>
            {loadError && (
                <div style={{ background: '#ef444420', border: '1px solid #ef4444', borderRadius: '8px', padding: '12px 16px', margin: '0 0 16px 0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: '#ef4444' }}>
                    <span>{loadError}</span>
                    <button className="btn btn-sm" style={{ color: '#ef4444', border: '1px solid #ef4444', background: 'transparent' }} onClick={loadProgress}>Retry</button>
                </div>
            )}
            <div className="dsa-tracker-view">
                <header className="page-header">
                    <div>
                        <h1 className="page-title">
                            <Code2 size={32} style={{ display: 'inline', marginRight: '12px' }} />
                            DSA Tracker
                        </h1>
                        <p className="page-subtitle">Master Data Structures & Algorithms</p>
                    </div>
                    <div className="xp-chip">
                        <Trophy size={16} color="#FFD700" />
                        <span>Level {profile?.level || 1}</span>
                    </div>
                </header>

                {/* Stats Cards */}
                <div className="grid-4" style={{ marginBottom: '24px' }}>
                    <div className="stat-card">
                        <div className="stat-card-value">{stats.totalSolved}</div>
                        <div className="stat-card-label">Problems Solved</div>
                    </div>
                    <div className="stat-card">
                        <div className="stat-card-value" style={{ color: '#22c55e' }}>{stats.easy}</div>
                        <div className="stat-card-label">Easy</div>
                    </div>
                    <div className="stat-card">
                        <div className="stat-card-value" style={{ color: '#f59e0b' }}>{stats.medium}</div>
                        <div className="stat-card-label">Medium</div>
                    </div>
                    <div className="stat-card">
                        <div className="stat-card-value" style={{ color: '#ef4444' }}>{stats.hard}</div>
                        <div className="stat-card-label">Hard</div>
                    </div>
                </div>

                {/* Filters */}
                <div className="card" style={{ marginBottom: '24px' }}>
                    <div className="card-body">
                        <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
                            <div style={{ position: 'relative', flex: 1, minWidth: '200px' }}>
                                <Search size={18} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-tertiary)' }} />
                                <input
                                    type="text"
                                    placeholder="Search Expected Questions..."
                                    className="form-input"
                                    style={{ paddingLeft: '40px' }}
                                    value={searchQuery}
                                    onChange={e => setSearchQuery(e.target.value)}
                                />
                            </div>
                            <select className="form-select" value={selectedTopic} onChange={e => setSelectedTopic(e.target.value)}>
                                <option value="all">All Topics</option>
                                {Object.keys(dsaStructure).map(key => (
                                    <option key={key} value={key}>{dsaStructure[key].name}</option>
                                ))}
                            </select>
                            <select className="form-select" value={selectedDifficulty} onChange={e => setSelectedDifficulty(e.target.value)}>
                                <option value="all">All Difficulties</option>
                                <option value="easy">Easy</option>
                                <option value="medium">Medium</option>
                                <option value="hard">Hard</option>
                            </select>
                            <select className="form-select" value={selectedPattern} onChange={e => setSelectedPattern(e.target.value)}>
                                <option value="all">All Patterns</option>
                                {DSA_PATTERNS.map(p => <option key={p} value={p}>{p}</option>)}
                            </select>
                        </div>
                    </div>
                </div>

                {/* Question List */}
                <div className="card">
                    <div className="card-header">
                        <h2 className="card-title"><Brain size={20} /> Problem List</h2>
                        <span className="badge">{filteredQuestions.length} Questions</span>
                    </div>
                    <div className="card-body">
                        {filteredQuestions.length === 0 ? (
                            <div className="empty-state">No questions match your filters.</div>
                        ) : (
                            <>
                                <div className="questions-list">
                                    {displayedQuestions.map((q, idx) => {
                                        const isSolved = progressMap[q.id]?.status === 'solved';
                                        const diffColor = q.difficulty === 'easy' ? '#22c55e' : q.difficulty === 'medium' ? '#f59e0b' : '#ef4444';

                                        return (
                                            <div key={idx} className={`question-row ${isSolved ? 'solved' : ''}`}>
                                                <div className="q-status" onClick={() => handleToggle(q)}>
                                                    {isSolved ? <CheckCircle2 size={20} color="#22c55e" /> : <Circle size={20} color="var(--text-tertiary)" />}
                                                </div>
                                                <div className="q-info" onClick={() => setSelectedQuestion(q)}>
                                                    <div className="q-title">{q.title}</div>
                                                    <div className="q-meta">
                                                        <span className="q-tag" style={{ borderColor: diffColor, color: diffColor }}>{q.difficulty}</span>
                                                        <span className="q-tag">{q.pattern}</span>
                                                    </div>
                                                </div>
                                                <div className="q-actions">
                                                    <a href={q.url} target="_blank" rel="noreferrer" className="btn-icon"><Code2 size={18} /></a>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>

                                {/* Load More Button */}
                                {displayLimit < filteredQuestions.length && (
                                    <div style={{ marginTop: '20px', textAlign: 'center' }}>
                                        <button
                                            className="btn btn-secondary"
                                            onClick={() => setDisplayLimit(prev => prev + 20)}
                                        >
                                            Load More
                                        </button>
                                    </div>
                                )}
                            </>
                        )}
                    </div>
                </div>

                {selectedQuestion && (
                    <DSAQuestionModal
                        question={selectedQuestion}
                        completed={progressMap[selectedQuestion.id]}
                        onClose={() => setSelectedQuestion(null)}
                        onSave={handleSaveDetails}
                    />
                )}
            </div>
        </>
    );
}

export default DSATrackerView;
