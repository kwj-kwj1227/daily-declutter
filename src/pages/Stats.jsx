import React, { useMemo } from 'react';
import { useTask } from '../context/TaskContext';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, PieChart, Pie } from 'recharts';
import { format, subDays, isSameDay, startOfWeek, addDays } from 'date-fns';
import { zhTW } from 'date-fns/locale';

const Stats = () => {
    const { completedTasks, categories, currentStreak } = useTask();

    // Weekly Data
    const weeklyData = useMemo(() => {
        const data = [];
        const today = new Date();

        for (let i = 6; i >= 0; i--) {
            const date = subDays(today, i);
            const count = completedTasks.filter(t => isSameDay(new Date(t.completedAt), date)).length;
            data.push({
                name: format(date, 'MM/dd'),
                day: format(date, 'EEE', { locale: zhTW }), // 周一
                count
            });
        }
        return data;
    }, [completedTasks]);

    // Category Data
    const categoryData = useMemo(() => {
        const counts = {};
        completedTasks.forEach(t => {
            const cat = t.category || 'other';
            counts[cat] = (counts[cat] || 0) + 1;
        });

        return Object.entries(counts).map(([key, value]) => ({
            name: categories[key.toUpperCase()]?.name || '其他',
            value
        }));
    }, [completedTasks, categories]);

    const COLORS = ['#2A9D8F', '#E9C46A', '#F4A261', '#E76F51', '#264653', '#8AB17D', '#B5838D'];

    const totalTasks = completedTasks.length;
    // Calculate streak logic quickly roughly
    // Calculate streak logic quickly roughly
    // const currentStreak = 0; // Placeholder for logic


    return (
        <div className="slide-up" style={{ padding: '1rem 0' }}>
            <h2 style={{ marginBottom: '1.5rem', textAlign: 'center' }}>你的成就</h2>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '2rem' }}>
                <div className="card" style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--color-primary)' }}>{totalTasks}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--color-text-light)' }}>總完成數</div>
                </div>
                <div className="card" style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--color-accent)' }}>
                        {currentStreak}
                    </div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--color-text-light)' }}>連續天數</div>
                </div>
            </div>

            <div className="card" style={{ marginBottom: '1.5rem', paddingBottom: '2rem' }}>
                <h3 style={{ marginBottom: '1rem', fontSize: '1rem' }}>近七日完成數</h3>
                <div style={{ height: 200, width: '100%' }}>
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={weeklyData}>
                            <XAxis dataKey="day" style={{ fontSize: '12px' }} axisLine={false} tickLine={false} />
                            <Tooltip cursor={{ fill: 'transparent' }} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }} />
                            <Bar dataKey="count" fill="var(--color-primary)" radius={[4, 4, 0, 0]}>
                                {weeklyData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={entry.count > 0 ? 'var(--color-primary)' : '#eee'} />
                                ))}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {categoryData.length > 0 && (
                <div className="card">
                    <h3 style={{ marginBottom: '1rem', fontSize: '1rem' }}>類別分布</h3>
                    <div style={{ height: 200, width: '100%' }}>
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={categoryData}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={60}
                                    outerRadius={80}
                                    paddingAngle={5}
                                    dataKey="value"
                                >
                                    {categoryData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '8px', marginTop: '1rem' }}>
                        {categoryData.map((entry, index) => (
                            <div key={index} style={{ display: 'flex', alignItems: 'center', fontSize: '12px' }}>
                                <div style={{ width: 8, height: 8, borderRadius: '50%', background: COLORS[index % COLORS.length], marginRight: 4 }} />
                                {entry.name}
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

export default Stats;
