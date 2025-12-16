import React from 'react';
import { useTask } from '../context/TaskContext';
import { useNavigate } from 'react-router-dom';
import * as Icons from 'lucide-react';

const Home = () => {
    const { categories, generateTask } = useTask();
    const navigate = useNavigate();

    const handleCategoryClick = (categoryId) => {
        generateTask(categoryId);
        navigate('/task');
    };

    return (
        <div style={{ padding: '1rem 0' }}>
            <h2 style={{ marginBottom: '1.5rem', textAlign: 'center' }}>Choose a Category</h2>

            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(2, 1fr)',
                gap: '1rem'
            }}>
                {Object.values(categories).map(cat => {
                    const Icon = Icons[cat.icon] || Icons.HelpCircle;
                    return (
                        <button
                            key={cat.id}
                            className="card"
                            onClick={() => handleCategoryClick(cat.id)}
                            style={{
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'center',
                                justifyContent: 'center',
                                padding: '1.5rem',
                                aspectRatio: '1',
                                border: '1px solid transparent'
                            }}
                        >
                            <div style={{
                                background: 'rgba(42, 157, 143, 0.1)',
                                padding: '1rem',
                                borderRadius: '50%',
                                marginBottom: '0.5rem',
                                color: 'var(--color-primary)'
                            }}>
                                <Icon size={32} />
                            </div>
                            <span style={{ fontWeight: 600, color: 'var(--color-dark)' }}>{cat.name}</span>
                        </button>
                    );
                })}

                {/* Random Button */}
                <button
                    className="card"
                    onClick={() => handleCategoryClick('random')}
                    style={{
                        background: 'linear-gradient(135deg, var(--color-accent) 0%, #E76F51 100%)', // Gradient
                        border: 'none',
                        color: 'white',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        aspectRatio: '1',
                        boxShadow: '0 8px 20px rgba(244, 162, 97, 0.4)'
                    }}
                >
                    <div style={{
                        background: 'rgba(255,255,255,0.2)',
                        padding: '1rem',
                        borderRadius: '50%',
                        marginBottom: '0.8rem',
                        animation: 'pulse 2s infinite'
                    }}>
                        <Icons.Shuffle size={40} color="white" />
                    </div>
                    <span style={{ fontWeight: 700, fontSize: '1.2rem', letterSpacing: '1px' }}>隨機挑戰</span>
                    <span style={{ fontSize: '0.8rem', opacity: 0.9, marginTop: '4px' }}>不知道選哪裡？</span>
                </button>
            </div>
        </div>
    );
};

export default Home;
