import React from 'react';
import { useTask } from '../context/TaskContext';
import { format } from 'date-fns';
import { zhTW } from 'date-fns/locale';
import { Heart } from 'lucide-react';

const History = () => {
    const { completedTasks, favorites, toggleFavorite, categories } = useTask();

    // Sort by date desc
    const sortedTasks = [...completedTasks].sort((a, b) => b.completedAt - a.completedAt);

    return (
        <div className="slide-up" style={{ padding: '1rem 0' }}>
            <h2 style={{ marginBottom: '1.5rem', textAlign: 'center' }}>歷史紀錄</h2>

            {sortedTasks.length === 0 ? (
                <div style={{ textAlign: 'center', color: 'var(--color-text-light)', marginTop: '3rem' }}>
                    <p>尚未有完成紀錄</p>
                    <p>快去完成第一個任務吧！</p>
                </div>
            ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    {sortedTasks.map(task => {
                        const isFav = favorites.includes(task.text);
                        const catName = categories[task.category?.toUpperCase()]?.name || '隨機';

                        return (
                            <div key={`${task.id}-${task.completedAt}`} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                <div style={{ flex: 1 }}>
                                    <div style={{ fontSize: '0.75rem', color: 'var(--color-text-light)', marginBottom: '4px' }}>
                                        {format(task.completedAt, 'MM/dd p', { locale: zhTW })} • {catName}
                                    </div>
                                    <div style={{ fontWeight: 600, marginBottom: '8px' }}>{task.text}</div>
                                    {task.image && (
                                        <div style={{ marginTop: '0.5rem', marginBottom: '0.5rem', borderRadius: '8px', overflow: 'hidden' }}>
                                            <img src={task.image} alt="紀錄" style={{ width: '100%', maxHeight: '200px', objectFit: 'cover' }} />
                                        </div>
                                    )}
                                    {task.note && (
                                        <div style={{ fontSize: '0.9rem', color: 'var(--color-text-light)', background: 'var(--color-light)', padding: '0.5rem', borderRadius: '4px' }}>
                                            {task.note}
                                        </div>
                                    )}
                                </div>
                                <button
                                    onClick={() => toggleFavorite(task.text)}
                                    style={{
                                        background: 'none',
                                        color: isFav ? 'var(--color-danger)' : '#ccc',
                                        padding: '4px'
                                    }}
                                >
                                    <Heart size={20} fill={isFav ? 'currentColor' : 'none'} />
                                </button>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export default History;
