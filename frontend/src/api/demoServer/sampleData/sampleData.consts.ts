import type { TSchemas } from '@api/api.types'

type TDayItem = TSchemas['DayTemplateItem']

export const sampleProfile = { email: 'alex@example.com', name: 'Alex' }

export const historyWeeks = 12

export const planDays = { ahead: 14, behind: 35 }

export const workdayItems: Array<TDayItem> = [
  { durationSeconds: 900, startTime: '06:45', title: 'Wake up', type: 'EVENT' },
  { durationSeconds: 900, startTime: '07:15', title: 'Morning meditation', type: 'MEDITATION' },
  { durationSeconds: 1800, startTime: '07:45', title: 'Breakfast', type: 'BREAK' },
  { detail: 'Phone in another room', durationSeconds: 9600, startTime: '09:00', title: 'Deep work', type: 'FOCUS' },
  { durationSeconds: 2700, startTime: '12:30', title: 'Lunch', type: 'BREAK' },
  { durationSeconds: 6600, startTime: '13:30', title: 'Project work', type: 'FOCUS' },
  { durationSeconds: 2700, startTime: '19:15', title: 'Dinner', type: 'BREAK' },
  { durationSeconds: 900, startTime: '21:30', title: 'Evening meditation', type: 'MEDITATION' },
]

export const weekendItems: Array<TDayItem> = [
  { durationSeconds: 900, startTime: '08:30', title: 'Morning meditation', type: 'MEDITATION' },
  { durationSeconds: 3600, startTime: '10:00', title: 'Groceries and errands', type: 'TASK' },
  { durationSeconds: 7200, startTime: '15:00', title: 'Time with family', type: 'EVENT' },
  { durationSeconds: 900, startTime: '21:30', title: 'Evening meditation', type: 'MEDITATION' },
]

export const workdayFocusStarts = ['09:00', '09:55', '10:50', '13:30', '14:25']

/** How many of the focus sessions happen, from Monday to Sunday and then over again. */
export const focusCounts = [5, 4, 5, 3, 4, 1, 0, 4, 5, 4, 5, 3, 0, 0, 5, 5, 4, 4, 5, 1, 0]

export const focusTargetDays = [12_000, 12_000, 12_000, 12_000, 12_000, 3000, 0]

export const sampleTasks = {
  focus: ['Write the project proposal', 'Review the new designs', 'Prepare the quarterly report'],
  open: ['Book a dentist appointment', 'Compare electricity offers', 'Plan the summer trip', 'Fix the bike'],
}

export const sampleExercises = [
  { name: 'Bench press', reps: 8, startKg: 60, stepKg: 2.5 },
  { name: 'Barbell row', reps: 8, startKg: 52.5, stepKg: 2.5 },
  { name: 'Overhead press', reps: 8, startKg: 35, stepKg: 1.25 },
  { name: 'Squat', reps: 6, startKg: 80, stepKg: 2.5 },
  { name: 'Romanian deadlift', reps: 8, startKg: 70, stepKg: 2.5 },
  { name: 'Pull-ups', reps: 7, startKg: null, stepKg: 0 },
]

export const setsPerExercise = 3

export const sampleWorkouts = [
  { dayOfWeek: 1, exercises: ['Bench press', 'Barbell row', 'Overhead press'], title: 'Upper body' },
  { dayOfWeek: 3, exercises: ['Squat', 'Romanian deadlift'], title: 'Lower body' },
  { dayOfWeek: 5, exercises: ['Bench press', 'Squat', 'Pull-ups'], title: 'Full body' },
]

export const sampleHabits = [
  { days: [1, 2, 3, 4, 5, 6, 7], name: 'Read 20 pages', source: 'MANUAL' as const },
  { days: [1, 2, 3, 4, 5, 6, 7], name: 'Meditate', source: 'MEDITATION' as const },
  { days: [1, 3, 5], name: 'Train', source: 'WORKOUT' as const },
]

/** Days before today on which the sample person skipped or missed their own habits. */
export const habitGaps = { missed: [13, 30, 41], skipped: [4, 22] }

export const workoutTime = '17:30'

export const sampleBudgets = {
  Clothes: 30_000,
  'Eating out': 45_000,
  Entertainment: 25_000,
  Groceries: 140_000,
  Health: 20_000,
  Home: 30_000,
  Transport: 35_000,
}

export const sampleBills = [
  { amountMinor: 245_000, category: 'Home', dayOfMonth: 3, name: 'Rent' },
  { amountMinor: 12_900, category: 'Health', dayOfMonth: 5, name: 'Gym' },
  { amountMinor: 23_500, category: 'Home', dayOfMonth: 14, name: 'Electricity' },
  { amountMinor: 7000, category: 'Home', dayOfMonth: 18, name: 'Internet' },
  { amountMinor: 4900, category: 'Entertainment', dayOfMonth: 22, name: 'Streaming' },
  { amountMinor: 3500, category: null, dayOfMonth: 28, name: 'Phone' },
]

export const sampleSalary = { amountMinor: 860_000, dayOfMonth: 1, name: 'Salary' }

export const sampleSpending = [
  { amountMinor: 21_450, category: 'Groceries', dayOfMonth: 2, title: 'Supermarket' },
  { amountMinor: 11_900, category: 'Transport', dayOfMonth: 2, title: 'Monthly ticket' },
  { amountMinor: 6800, category: 'Eating out', dayOfMonth: 4, title: 'Pizza with friends' },
  { amountMinor: 8640, category: 'Groceries', dayOfMonth: 6, title: 'Farmers market' },
  { amountMinor: 24_310, category: 'Groceries', dayOfMonth: 9, title: 'Supermarket' },
  { amountMinor: 5200, category: 'Entertainment', dayOfMonth: 10, title: 'Cinema' },
  { amountMinor: 4300, category: 'Eating out', dayOfMonth: 12, title: 'Lunch in town' },
  { amountMinor: 3890, category: 'Health', dayOfMonth: 13, title: 'Pharmacy' },
  { amountMinor: 19_780, category: 'Groceries', dayOfMonth: 16, title: 'Supermarket' },
  { amountMinor: 15_900, category: 'Clothes', dayOfMonth: 17, title: 'Running shoes' },
  { amountMinor: 9200, category: 'Eating out', dayOfMonth: 19, title: 'Dinner out' },
  { amountMinor: 7350, category: 'Transport', dayOfMonth: 20, title: 'Taxi' },
  { amountMinor: 22_160, category: 'Groceries', dayOfMonth: 23, title: 'Supermarket' },
  { amountMinor: 11_400, category: 'Home', dayOfMonth: 25, title: 'Kitchen shelf' },
  { amountMinor: 5600, category: 'Eating out', dayOfMonth: 27, title: 'Coffee and cake' },
]

export const sampleGoals = [
  { monthlyPlanMinor: 100_000, name: 'Emergency fund', targetAmountMinor: 2_000_000 },
  { monthlyPlanMinor: 60_000, name: 'Trip to Japan', targetAmountMinor: 1_400_000 },
]

export const sampleReview = {
  difficulties: 'Too many meetings on Thursday, so the afternoon session was cut short.',
  lessons: 'Keep the phone in another room during the first block.',
  nextWeekPriorities: ['Finish the proposal', 'Three workouts', 'Call the bank'],
  wins: 'Finished the first draft ahead of plan and kept all three workouts.',
}
