import React, { useState } from 'react';
import { UserProfile, Assignment, DailyGoal, CalendarEvent, Subject } from '../types';
import { Award, CheckSquare, Clock, Plus, Sparkles, Trophy, Flame, AlertCircle, BookOpen, Target } from 'lucide-react';
import { motion } from 'motion/react';

interface DashboardTabProps {
  user: UserProfile;
  assignments: Assignment[];
  goals: DailyGoal[];
  events: CalendarEvent[];
  subjects: Subject[];
  onToggleGoal: (id: string) => void;
  onAddGoal: (title: string, type: 'hours' | 'assignment' | 'revision' | 'custom') => void;
  onNavigateToTab: (tab: string) => void;
}

export default function DashboardTab({
  user,
  assignments,
  goals,
  events,
  subjects,
  onToggleGoal,
  onAddGoal,
  onNavigateToTab
}: DashboardTabProps) {
  const [newGoalTitle, setNewGoalTitle] = useState('');
  const [newGoalType, setNewGoalType] = useState<'hours' | 'assignment' | 'revision' | 'custom'>('custom');

  const pendingAssignments = assignments.filter(a => a.status !== 'Completed');
  const completedAssignments = assignments.filter(a => a.status === 'Completed');
  
  // Urgent assignments (due in next 3 days)
  const urgentAssignments = pendingAssignments.filter(a => {
    const due = new Date(a.dueDate);
    const today = new Date();
    const diff = due.getTime() - today.getTime();
    const diffDays = Math.ceil(diff / (1000 * 60 * 60 * 24));
    return diffDays >= 0 && diffDays <= 4;
  }).sort((a,b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());

  // Goals percentage completion
  const completedGoalsCount = goals.filter(g => g.completed).length;
  const goalsProgress = goals.length > 0 ? Math.round((completedGoalsCount / goals.length) * 100) : 0;

  const handleAddGoalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGoalTitle.trim()) return;
    onAddGoal(newGoalTitle, newGoalType);
    setNewGoalTitle('');
  };

  return (
    <div className="space-y-6 font-sans">
      {/* 1. GREETING BANNER WITH LIVE SCORE */}
      <div className="relative overflow-hidden bg-gradient-to-r from-blue-600 to-indigo-700 text-white rounded-3xl p-6 sm:p-8 shadow-md border border-blue-500/10">
        <div className="absolute right-0 top-0 translate-x-12 -translate-y-12 w-64 h-64 bg-white/5 rounded-full pointer-events-none" />
        <div className="absolute left-1/3 bottom-0 translate-y-16 w-48 h-48 bg-white/5 rounded-full pointer-events-none" />
        
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-white/10 rounded-full text-xs font-semibold backdrop-blur-sm">
              <Sparkles className="w-3.5 h-3.5 text-yellow-300 fill-yellow-300" />
              AI Study Assistant Active
            </div>
            <h2 className="text-3xl font-display font-extrabold tracking-tight">
              Welcome back, {user.name}!
            </h2>
            <p className="text-blue-100 text-sm max-w-md">
              Your academic assistant has analyzed your workload. Ready to unlock some rewards and boost your grades today?
            </p>
          </div>

          <div className="flex gap-4">
            <div className="bg-white/10 p-4 rounded-2xl backdrop-blur-sm border border-white/5 text-center min-w-[100px]">
              <div className="text-2xl font-display font-extrabold text-yellow-300">{user.academicScore}%</div>
              <div className="text-[10px] text-blue-100 uppercase tracking-wider font-semibold mt-1">Productivity Rating</div>
            </div>
            <div className="bg-white/10 p-4 rounded-2xl backdrop-blur-sm border border-white/5 text-center min-w-[100px]">
              <div className="text-2xl font-display font-extrabold text-orange-400 flex items-center justify-center gap-1">
                <Flame className="w-6 h-6 fill-orange-500 stroke-none animate-bounce" />
                {user.streakDays}
              </div>
              <div className="text-[10px] text-blue-100 uppercase tracking-wider font-semibold mt-1">Day Streak</div>
            </div>
          </div>
        </div>
      </div>

      {/* 2. STATS OVERVIEW BENTO */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-gray-900 p-5 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-blue-50 dark:bg-blue-950/40 rounded-xl text-blue-500">
            <BookOpen className="w-6 h-6" />
          </div>
          <div>
            <div className="text-xs text-gray-400 dark:text-gray-500 uppercase tracking-wide font-mono">Active Subjects</div>
            <div className="text-xl font-display font-bold mt-0.5">{subjects.length}</div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-900 p-5 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-indigo-50 dark:bg-indigo-950/40 rounded-xl text-indigo-500">
            <CheckSquare className="w-6 h-6" />
          </div>
          <div>
            <div className="text-xs text-gray-400 dark:text-gray-500 uppercase tracking-wide font-mono">Pending Tasks</div>
            <div className="text-xl font-display font-bold mt-0.5">{pendingAssignments.length}</div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-900 p-5 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 rounded-xl text-emerald-500">
            <Trophy className="w-6 h-6" />
          </div>
          <div>
            <div className="text-xs text-gray-400 dark:text-gray-500 uppercase tracking-wide font-mono">Reward Points</div>
            <div className="text-xl font-display font-bold mt-0.5 text-emerald-600 dark:text-emerald-400">{user.totalPoints}</div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-900 p-5 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-purple-50 dark:bg-purple-950/40 rounded-xl text-purple-500">
            <Award className="w-6 h-6" />
          </div>
          <div>
            <div className="text-xs text-gray-400 dark:text-gray-500 uppercase tracking-wide font-mono">Scholar Rank</div>
            <div className="text-xl font-display font-bold mt-0.5">Lvl {user.level}</div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* 3. DAILY GOALS LIST (2/3 width) */}
        <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 border border-gray-100 dark:border-gray-800 shadow-sm lg:col-span-2 space-y-6">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="text-lg font-display font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <Target className="w-5 h-5 text-blue-500" />
                Your Study Goals
              </h3>
              <p className="text-xs text-gray-500 dark:text-gray-400">Complete goals to trigger dynamic rewards and build your daily habits.</p>
            </div>
            <span className="text-xs font-mono font-bold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/40 px-2.5 py-1 rounded-full">
              {completedGoalsCount}/{goals.length} Done ({goalsProgress}%)
            </span>
          </div>

          {/* Goals Progress Bar */}
          <div className="w-full bg-gray-100 dark:bg-gray-800 rounded-full h-2 overflow-hidden">
            <div className="bg-blue-500 h-full transition-all duration-300" style={{ width: `${goalsProgress}%` }} />
          </div>

          <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
            {goals.map(goal => (
              <motion.div
                key={goal.id}
                whileHover={{ scale: 1.005 }}
                className={`flex items-center justify-between p-3.5 rounded-xl border transition-all ${
                  goal.completed 
                    ? 'bg-gray-50 dark:bg-gray-800/30 border-gray-100 dark:border-gray-800 line-through text-gray-400 dark:text-gray-500' 
                    : 'bg-white dark:bg-gray-950 border-gray-100 dark:border-gray-800 hover:border-gray-200 text-gray-700 dark:text-gray-200'
                }`}
              >
                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={goal.completed}
                    onChange={() => onToggleGoal(goal.id)}
                    className="w-4 h-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500 cursor-pointer"
                  />
                  <span className="text-sm font-medium">{goal.title}</span>
                </div>
                <span className="text-[10px] font-mono px-2 py-0.5 bg-gray-100 dark:bg-gray-800 rounded-full text-gray-500 dark:text-gray-400 uppercase">
                  {goal.type}
                </span>
              </motion.div>
            ))}
          </div>

          {/* Quick Add Goal Form */}
          <form onSubmit={handleAddGoalSubmit} className="flex gap-2 pt-2">
            <input
              type="text"
              value={newGoalTitle}
              onChange={(e) => setNewGoalTitle(e.target.value)}
              placeholder="Add a new custom study goal..."
              className="flex-1 text-sm bg-gray-50 dark:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded-xl px-3.5 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:text-white"
            />
            <select
              value={newGoalType}
              onChange={(e: any) => setNewGoalType(e.target.value)}
              className="text-xs bg-gray-50 dark:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded-xl px-2.5 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:text-white"
            >
              <option value="custom">Custom</option>
              <option value="hours">Hours</option>
              <option value="assignment">Homework</option>
              <option value="revision">Revision</option>
            </select>
            <button
              type="submit"
              className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl p-2.5 flex items-center justify-center transition-colors"
            >
              <Plus className="w-5 h-5" />
            </button>
          </form>
        </div>

        {/* 4. URGENT DEADLINES TICKER (1/3 width) */}
        <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 border border-gray-100 dark:border-gray-800 shadow-sm space-y-4 flex flex-col justify-between">
          <div>
            <h3 className="text-lg font-display font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-red-500" />
              Critical Deadlines
            </h3>
            <p className="text-xs text-gray-500 dark:text-gray-400">Assignments and items due in the next 4 days.</p>
          </div>

          <div className="space-y-3 my-4 overflow-y-auto max-h-[220px] flex-1 pr-1">
            {urgentAssignments.length === 0 ? (
              <div className="text-center py-8 text-gray-400 dark:text-gray-500 text-sm">
                🎉 No critical deadlines imminent!
              </div>
            ) : (
              urgentAssignments.map(asg => {
                const subject = subjects.find(s => s.id === asg.subjectId);
                return (
                  <div 
                    key={asg.id} 
                    className="p-3 bg-red-50/50 dark:bg-red-950/20 border border-red-100/50 dark:border-red-900/30 rounded-xl space-y-1.5 cursor-pointer hover:border-red-300 transition-colors"
                    onClick={() => onNavigateToTab('assignments')}
                  >
                    <div className="flex justify-between items-start gap-2">
                      <span className="text-xs font-semibold text-gray-800 dark:text-gray-200 truncate">{asg.title}</span>
                      <span className="text-[9px] font-bold uppercase tracking-wider text-red-600 dark:text-red-400 bg-red-100 dark:bg-red-950 px-1.5 py-0.5 rounded">
                        High
                      </span>
                    </div>
                    <div className="flex justify-between items-center text-[10px] text-gray-500 dark:text-gray-400">
                      <span className="truncate" style={{ color: subject?.color }}>{subject?.name || 'Class'}</span>
                      <span className="font-mono flex items-center gap-1">
                        <Clock className="w-3 h-3 text-red-400" />
                        {asg.dueDate}
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          <button
            onClick={() => onNavigateToTab('planner')}
            className="w-full text-xs font-semibold py-2.5 text-center text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/40 hover:bg-blue-100 dark:hover:bg-blue-900/30 rounded-xl transition-colors flex items-center justify-center gap-1.5"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Let AI Build a Revision Study Plan
          </button>
        </div>
      </div>
    </div>
  );
}
