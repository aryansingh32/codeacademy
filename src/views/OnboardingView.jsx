
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../services/supabaseClient';
import { Rocket, Clock, Target, GraduationCap } from 'lucide-react';

const OnboardingView = () => {
    const { user, fetchProfile } = useAuth();
    const navigate = useNavigate();
    const [step, setStep] = useState(1);
    const [loading, setLoading] = useState(false);

    // Form Data
    const [formData, setFormData] = useState({
        college_year: '1st',
        target_goal: 'placement_7_10',
        preferred_task_time: '19:00',
        roadmap_type: '6m'
    });

    const handleUpdate = (key, value) => {
        setFormData(prev => ({ ...prev, [key]: value }));
    };

    const handleNext = () => setStep(prev => prev + 1);
    const handleBack = () => setStep(prev => prev - 1);

    const handleComplete = async () => {
        console.log('--- Handle Complete Started ---');
        setLoading(true);
        try {
            if (!user) throw new Error("No user found");

            // 1. Find a suitable roadmap
            // Logic: partial match on name or description based on selection
            // '6m' -> 'Fast Track' or '6 Month'
            // '12m' -> 'Steady' or '12 Month'
            const searchTerm = formData.roadmap_type === '6m' ? '6 Month' : '12 Month';

            const { data: roadmaps, error: searchError } = await supabase
                .from('roadmaps')
                .select('id')
                .ilike('name', `%${searchTerm}%`)
                .eq('is_active', true)
                .limit(1);

            let assignedRoadmapId = null;
            if (roadmaps && roadmaps.length > 0) {
                assignedRoadmapId = roadmaps[0].id;
            } else {
                // Fallback: get ANY active roadmap
                const { data: anyRoadmap } = await supabase
                    .from('roadmaps')
                    .select('id')
                    .eq('is_active', true)
                    .limit(1);
                if (anyRoadmap && anyRoadmap.length > 0) {
                    assignedRoadmapId = anyRoadmap[0].id;
                }
            }

            // 2. Update Profile & Settings
            const { error: profileError } = await supabase
                .from('profiles')
                .update({
                    college_year: formData.college_year,
                    target_goal: formData.target_goal,
                    active_roadmap_id: assignedRoadmapId
                })
                .eq('id', user.id);

            if (profileError) throw profileError;

            const { error: settingsError } = await supabase
                .from('user_settings')
                .update({
                    preferred_task_time: formData.preferred_task_time,
                    roadmap_type: formData.roadmap_type
                })
                .eq('user_id', user.id);

            if (settingsError) throw settingsError;

            // 3. Initialize Roadmap Progress (if roadmap assigned)
            if (assignedRoadmapId) {
                await supabase.from('user_roadmap_progress').insert({
                    user_id: user.id,
                    roadmap_id: assignedRoadmapId,
                    current_step_index: 0,
                    completed_steps: []
                });
            }

            // 4. Refresh & Navigate
            await fetchProfile(user.id);
            navigate('/dashboard');

        } catch (error) {
            console.error('ONBOARDING ERROR:', error);
            alert(`Onboarding Error: ${error.message || JSON.stringify(error)}`);
        } finally {
            setLoading(false);
        }
    };

    const renderStep1 = () => (
        <div className="onboarding-step">
            <GraduationCap size={48} className="step-icon" />
            <h2>Current Status</h2>
            <p>Which year of college are you in?</p>
            <div className="options-grid">
                {['1st', '2nd', '3rd', '4th', 'graduate'].map(year => (
                    <button
                        key={year}
                        className={`option-btn ${formData.college_year === year ? 'selected' : ''}`}
                        onClick={() => handleUpdate('college_year', year)}
                    >
                        {year} Year
                    </button>
                ))}
            </div>
            <button className="primary-btn" onClick={handleNext}>Next</button>
        </div>
    );

    const renderStep2 = () => (
        <div className="onboarding-step">
            <Target size={48} className="step-icon" />
            <h2>Target Goal</h2>
            <p>What are you aiming for?</p>
            <div className="options-grid vertical">
                <button
                    className={`option-btn ${formData.target_goal === 'placement_5_7' ? 'selected' : ''}`}
                    onClick={() => handleUpdate('target_goal', 'placement_5_7')}
                >
                    <div className="btn-content">
                        <strong>Service Based</strong>
                        <span>₹5-7 LPA (TCS, Infy, etc)</span>
                    </div>
                </button>
                <button
                    className={`option-btn ${formData.target_goal === 'placement_7_10' ? 'selected' : ''}`}
                    onClick={() => handleUpdate('target_goal', 'placement_7_10')}
                >
                    <div className="btn-content">
                        <strong>Product Based</strong>
                        <span>₹7-10+ LPA (Startups)</span>
                    </div>
                </button>
                <button
                    className={`option-btn ${formData.target_goal === 'product_roles' ? 'selected' : ''}`}
                    onClick={() => handleUpdate('target_goal', 'product_roles')}
                >
                    <div className="btn-content">
                        <strong>Top Product Roles</strong>
                        <span>₹15+ LPA (FAANG, Unicorns)</span>
                    </div>
                </button>
            </div>
            <div className="btn-row">
                <button className="secondary-btn" onClick={handleBack}>Back</button>
                <button className="primary-btn" onClick={handleNext}>Next</button>
            </div>
        </div>
    );

    const renderStep3 = () => (
        <div className="onboarding-step">
            <Clock size={48} className="step-icon" />
            <h2>Study Routine</h2>
            <p>When do you want your daily tasks?</p>
            <input
                type="time"
                value={formData.preferred_task_time}
                onChange={(e) => handleUpdate('preferred_task_time', e.target.value)}
                className="time-input"
            />

            <p style={{ marginTop: '2rem' }}>Select Roadmap Pace</p>
            <div className="options-grid">
                <button
                    className={`option-btn ${formData.roadmap_type === '6m' ? 'selected' : ''}`}
                    onClick={() => handleUpdate('roadmap_type', '6m')}
                >
                    6 Months (Fast)
                </button>
                <button
                    className={`option-btn ${formData.roadmap_type === '12m' ? 'selected' : ''}`}
                    onClick={() => handleUpdate('roadmap_type', '12m')}
                >
                    12 Months (Steady)
                </button>
            </div>

            <div className="btn-row">
                <button className="secondary-btn" onClick={handleBack}>Back</button>
                <button className="primary-btn" onClick={handleComplete} disabled={loading}>
                    {loading ? 'Setting up...' : 'Get Started 🚀'}
                </button>
            </div>
        </div>
    );

    return (
        <div className="onboarding-container">
            <div className="onboarding-card">
                <div className="progress-bar">
                    <div className="progress-fill" style={{ width: `${(step / 3) * 100}%` }}></div>
                </div>

                {step === 1 && renderStep1()}
                {step === 2 && renderStep2()}
                {step === 3 && renderStep3()}
            </div>

            {/* Inline Styles for simplicity in Onboarding */}
            <style>{`
                .onboarding-container {
                    display: flex; justify-content: center; align-items: center;
                    min-height: 100vh; background: var(--bg-primary); padding: 1rem;
                }
                .onboarding-card {
                    width: 100%; max-width: 500px;
                    background: var(--bg-card); padding: 2rem;
                    border-radius: 1rem;
                    box-shadow: 0 4px 20px rgba(0,0,0,0.2);
                }
                .step-icon { color: var(--accent-primary); margin-bottom: 1rem; }
                .options-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; margin: 1.5rem 0; }
                .options-grid.vertical { grid-template-columns: 1fr; }
                .option-btn {
                    padding: 1rem; border: 2px solid var(--border-primary);
                    background: transparent; border-radius: 0.75rem;
                    color: var(--text-secondary); cursor: pointer;
                    transition: all 0.2s;
                    text-align: center;
                }
                .option-btn.selected {
                    border-color: var(--accent-primary);
                    background: rgba(99, 102, 241, 0.1);
                    color: var(--text-primary);
                }
                .primary-btn {
                    width: 100%; padding: 0.875rem;
                    background: var(--accent-primary); color: white;
                    border: none; border-radius: 0.75rem;
                    font-weight: 600; cursor: pointer;
                }
                .secondary-btn {
                    padding: 0.875rem; background: transparent;
                    color: var(--text-secondary); border: none;
                    cursor: pointer;
                }
                .btn-row { display: grid; grid-template-columns: 1fr 2fr; gap: 1rem; margin-top: 1rem; }
                .time-input {
                    font-size: 1.5rem; padding: 0.5rem;
                    background: var(--bg-primary); color: var(--text-primary);
                    border: 1px solid var(--border-primary); border-radius: 0.5rem;
                    width: 100%; text-align: center;
                }
                .progress-bar {
                    height: 4px; background: var(--border-primary);
                    border-radius: 2px; margin-bottom: 2rem; overflow: hidden;
                }
                .progress-fill {
                    height: 100%; background: var(--accent-primary); transition: width 0.3s ease;
                }
            `}</style>
        </div>
    );
};

export default OnboardingView;
