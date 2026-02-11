import { createContext, useContext, useState, useCallback } from 'react';

const ToastContext = createContext(null);

export const useToast = () => useContext(ToastContext);

export function ToastProvider({ children }) {
    const [toasts, setToasts] = useState([]);

    const addToast = useCallback((message, type = 'info', duration = 4000) => {
        const id = Date.now() + Math.random();
        setToasts(prev => [...prev, { id, message, type }]);
        setTimeout(() => {
            setToasts(prev => prev.filter(t => t.id !== id));
        }, duration);
    }, []);

    const toast = {
        success: (msg) => addToast(msg, 'success'),
        error: (msg) => addToast(msg, 'error'),
        info: (msg) => addToast(msg, 'info'),
        warning: (msg) => addToast(msg, 'warning'),
    };

    return (
        <ToastContext.Provider value={toast}>
            {children}

            {/* Toast Container */}
            <div style={{
                position: 'fixed',
                top: '20px',
                right: '20px',
                zIndex: 9999,
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
                maxWidth: '380px'
            }}>
                {toasts.map(t => (
                    <div
                        key={t.id}
                        className={`toast ${t.type}`}
                        style={{
                            padding: '12px 16px',
                            borderRadius: 'var(--radius-md, 8px)',
                            background: t.type === 'error' ? 'rgba(239, 68, 68, 0.15)'
                                : t.type === 'success' ? 'rgba(34, 197, 94, 0.15)'
                                    : t.type === 'warning' ? 'rgba(245, 158, 11, 0.15)'
                                        : 'rgba(99, 102, 241, 0.15)',
                            border: `1px solid ${t.type === 'error' ? '#ef4444'
                                    : t.type === 'success' ? '#22c55e'
                                        : t.type === 'warning' ? '#f59e0b'
                                            : '#6366f1'
                                }`,
                            color: t.type === 'error' ? '#fca5a5'
                                : t.type === 'success' ? '#86efac'
                                    : t.type === 'warning' ? '#fcd34d'
                                        : '#a5b4fc',
                            fontSize: '14px',
                            fontWeight: 500,
                            animation: 'fadeIn 0.3s ease',
                            backdropFilter: 'blur(10px)',
                            boxShadow: '0 4px 12px rgba(0,0,0,0.3)'
                        }}
                    >
                        {t.type === 'success' && '✓ '}
                        {t.type === 'error' && '✗ '}
                        {t.type === 'warning' && '⚠ '}
                        {t.type === 'info' && 'ℹ '}
                        {t.message}
                    </div>
                ))}
            </div>
        </ToastContext.Provider>
    );
}
