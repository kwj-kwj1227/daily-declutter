import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import { TASK_POOLS, CATEGORIES } from '../data/tasks';
import { calculateStreak } from '../utils/dateUtils';

const TaskContext = createContext();

export const useTask = () => useContext(TaskContext);

export const TaskProvider = ({ children }) => {
    const [completedTasks, setCompletedTasks] = useState(() => {
        const saved = localStorage.getItem('declutter_completed');
        return saved ? JSON.parse(saved) : [];
    });

    const [favorites, setFavorites] = useState(() => {
        const saved = localStorage.getItem('declutter_favorites');
        return saved ? JSON.parse(saved) : [];
    });

    const [currentTask, setCurrentTask] = useState(null);

    // Calculate streak whenever completedTasks changes
    const currentStreak = useMemo(() => calculateStreak(completedTasks), [completedTasks]);

    useEffect(() => {
        localStorage.setItem('declutter_completed', JSON.stringify(completedTasks));
    }, [completedTasks]);

    useEffect(() => {
        localStorage.setItem('declutter_favorites', JSON.stringify(favorites));
    }, [favorites]);

    const generateTask = (categoryId) => {
        let pool = [];
        if (categoryId === 'random') {
            // Merge all pools
            Object.values(TASK_POOLS).forEach(tasks => {
                pool = [...pool, ...tasks];
            });
        } else {
            pool = TASK_POOLS[categoryId] || [];
        }

        if (pool.length === 0) return null;

        const randomIndex = Math.floor(Math.random() * pool.length);
        const taskText = pool[randomIndex];

        // Find category if random
        let category = categoryId;
        if (categoryId === 'random') {
            // Reverse lookup category (simple approach) or just mark as random
            // Better: find which pool it came from
            for (const [catId, tasks] of Object.entries(TASK_POOLS)) {
                if (tasks.includes(taskText)) {
                    category = catId;
                    break;
                }
            }
        }

        const newTask = {
            id: Date.now(), // Simple ID
            text: taskText,
            category: category,
            timestamp: Date.now()
        };

        setCurrentTask(newTask);
        return newTask;
    };

    const completeTask = (note = '', customText = null, image = null) => {
        if (!currentTask) return;

        const record = {
            ...currentTask,
            text: customText || currentTask.text,
            isCustom: !!customText,
            completedAt: Date.now(),
            note,
            image // Store Base64 image
        };

        setCompletedTasks(prev => [record, ...prev]);
        setCurrentTask(null); // Clear current task after completion
    };

    const toggleFavorite = (taskText) => {
        setFavorites(prev => {
            if (prev.includes(taskText)) {
                return prev.filter(t => t !== taskText);
            } else {
                return [...prev, taskText];
            }
        });
    };

    const contextValue = {
        PROJECT_NAME: 'Daily Declutter',
        completedTasks,
        favorites,
        currentTask,
        currentStreak, // Expose streak
        generateTask,
        completeTask,
        toggleFavorite,
        categories: CATEGORIES
    };

    return (
        <TaskContext.Provider value={contextValue}>
            {children}
        </TaskContext.Provider>
    );
};
