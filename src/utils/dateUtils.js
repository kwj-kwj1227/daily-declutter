import { startOfDay, subDays, isSameDay } from 'date-fns';

/**
 * Calculates the current streak based on completed tasks.
 * A streak is defined as consecutive days with at least one completed task.
 * The streak must include "today" or "yesterday" to be considered active.
 * 
 * @param {Array} completedTasks - List of task objects with 'completedAt' timestamp
 * @returns {number} Current streak count
 */
export const calculateStreak = (completedTasks) => {
    if (!completedTasks || completedTasks.length === 0) return 0;

    // Get unique dates of completion, sorted descending
    const uniqueDates = [...new Set(
        completedTasks.map(task => startOfDay(new Date(task.completedAt)).getTime())
    )].sort((a, b) => b - a); // Newest first

    if (uniqueDates.length === 0) return 0;

    const today = startOfDay(new Date()).getTime();
    const yesterday = subDays(today, 1).getTime();
    const lastActiveDate = uniqueDates[0];

    // If the last activity wasn't today or yesterday, streak is broken (0)
    // Exception: If the user hasn't opened the app today yet, yesterday's streak is still valid to be extended today.
    // However, if we just want to show "Current Streak", usually it implies an active chain.
    // If last active was yesterday, streak is X. If last active was today, streak is X (potentially X+1 if yesterday was also done).

    // Let's simplified logic: 
    // If most recent is neither today nor yesterday, streak is 0.
    if (!isSameDay(lastActiveDate, today) && !isSameDay(lastActiveDate, yesterday)) {
        return 0;
    }

    let streak = 0;
    let checkDate = lastActiveDate;

    // Iterate through unique dates
    for (let i = 0; i < uniqueDates.length; i++) {
        // If the date matches the expected consecutive date
        if (isSameDay(uniqueDates[i], checkDate)) {
            streak++;
            // Prepare next expected date (previous day)
            checkDate = subDays(checkDate, 1).getTime();
        } else {
            // Gap found
            break;
        }
    }

    return streak;
};
