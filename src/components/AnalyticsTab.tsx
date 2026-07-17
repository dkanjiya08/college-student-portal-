import React from 'react';
import { Subject, Assignment, AnalyticsTrend, UserProfile } from '../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, Cell, LineChart, Line } from 'recharts';
import { TrendingUp, Target, Clock, BookOpen, Award, CheckCircle2, AlertCircle } from 'lucide-react';

interface AnalyticsTabProps {
  subjects: Subject[];
  assignments: Assignment[];
  trends: AnalyticsTrend[];
  user: UserProfile;
}

export default function AnalyticsTab({
  subjects,
  assignments,
  trends,
  user
}: AnalyticsTabProps) {
  
  // 1. Calculations
  const totalCompletedHours = subjects.reduce((acc, curr) => acc + curr.completedHours, 0);
  const totalTargetHours = subjects.reduce((acc, curr) => acc + curr.targetHours, 0);
  const hourProgressPercent = totalTargetHours > 0 ? Math.round((totalCompletedHours / totalTargetHours) * 100) : 0;

  const totalTasks = assignments.length;
  const completedTasks = assignments.filter(a => a.status === 'Completed').length;
  const taskProgressPercent = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  // 2. Prep subject comparison data for recharts
  const subjectsChartData = subjects.map(s => ({
    name: s.name,
    "Completed Hours": s.completedHours,
    "Target Hours": s.targetHours,
    color: s.color
  }));

  // 3. Prep trends timeline data for recharts
  const trendChartData = trends.map(t => {
    // format date as "Jul 15"
    const dateObj = new Date(t.date);
    const formattedDate = dateObj.toLocaleDateString([], { month: 'short', day: 'numeric' });
    return {
      date: formattedDate,
      "Study Hours": t.hoursStudied,
      "Tasks Completed": t.tasksCompleted,
      "Productivity Index": t.productivityScore
    };
  });

  return (
    <div className="space-y-6 font-sans">
      
      {/* 1. TOP METRICS GRID */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        
        {/* Core Productivity Metric */}
        <div className="bg-white dark:bg-gray-900 rounded-2xl p-5 border border-gray-100 dark:border-gray-800 shadow-sm space-y-3.5">
          <div className="flex justify-between items-center">
            <span className="text-xs font-mono font-bold text-gray-400 uppercase tracking-wide">Academic Score</span>
            <TrendingUp className="w-5 h-5 text-blue-500" />
          </div>

          <div className="flex items-baseline gap-1.5">
            <span className="text-3xl font-display font-extrabold text-gray-900 dark:text-white">
              {user.academicScore}%
            </span>
            <span className="text-xs font-semibold text-emerald-500 font-mono">+4.2% this week</span>
          </div>

          <div className="space-y-1">
            <div className="w-full bg-gray-100 dark:bg-gray-850 rounded-full h-1.5 overflow-hidden">
              <div className="bg-blue-600 h-full transition-all duration-300" style={{ width: `${user.academicScore}%` }} />
            </div>
            <span className="text-[10px] text-gray-400 block leading-normal">
              Based on completion of study planner blocks, daily goal checks, and exam prep mock tests.
            </span>
          </div>
        </div>

        {/* Study Hours Metric */}
        <div className="bg-white dark:bg-gray-900 rounded-2xl p-5 border border-gray-100 dark:border-gray-800 shadow-sm space-y-3.5">
          <div className="flex justify-between items-center">
            <span className="text-xs font-mono font-bold text-gray-400 uppercase tracking-wide">Study Allocation</span>
            <Clock className="w-5 h-5 text-emerald-500" />
          </div>

          <div className="flex items-baseline gap-1.5">
            <span className="text-3xl font-display font-extrabold text-gray-900 dark:text-white">
              {totalCompletedHours} hrs
            </span>
            <span className="text-xs text-gray-400 font-mono">/ {totalTargetHours} hrs target</span>
          </div>

          <div className="space-y-1">
            <div className="w-full bg-gray-100 dark:bg-gray-850 rounded-full h-1.5 overflow-hidden">
              <div className="bg-emerald-500 h-full transition-all duration-300" style={{ width: `${hourProgressPercent}%` }} />
            </div>
            <span className="text-[10px] text-gray-400 block leading-normal">
              You are currently pacing at <span className="font-semibold text-emerald-500">{hourProgressPercent}%</span> of your semester targets.
            </span>
          </div>
        </div>

        {/* Assignment Track Score */}
        <div className="bg-white dark:bg-gray-900 rounded-2xl p-5 border border-gray-100 dark:border-gray-800 shadow-sm space-y-3.5">
          <div className="flex justify-between items-center">
            <span className="text-xs font-mono font-bold text-gray-400 uppercase tracking-wide">Assignments Clear Rate</span>
            <CheckCircle2 className="w-5 h-5 text-purple-500" />
          </div>

          <div className="flex items-baseline gap-1.5">
            <span className="text-3xl font-display font-extrabold text-gray-900 dark:text-white">
              {completedTasks} tasks
            </span>
            <span className="text-xs text-gray-400 font-mono">/ {totalTasks} total outstanding</span>
          </div>

          <div className="space-y-1">
            <div className="w-full bg-gray-100 dark:bg-gray-850 rounded-full h-1.5 overflow-hidden">
              <div className="bg-purple-500 h-full transition-all duration-300" style={{ width: `${taskProgressPercent}%` }} />
            </div>
            <span className="text-[10px] text-gray-400 block leading-normal">
              Completion rating is <span className="font-semibold text-purple-500">{taskProgressPercent}%</span>. Clean up homework to build points streak!
            </span>
          </div>
        </div>

      </div>

      {/* 2. RECHARTS PLOTS GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Plot A: Hours Studied vs Tasks Completed over time */}
        <div className="bg-white dark:bg-gray-900 rounded-2xl p-5 border border-gray-100 dark:border-gray-800 shadow-sm space-y-4">
          <div>
            <h4 className="font-display font-bold text-gray-900 dark:text-white text-sm">Historical Workload Metrics</h4>
            <span className="text-[10px] text-gray-400 font-mono uppercase">Daily learning pacing and homework achievements</span>
          </div>

          <div className="h-[280px] w-full text-xs font-mono">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={trendChartData} margin={{ top: 10, right: 10, left: -20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                <XAxis dataKey="date" stroke="#9ca3af" fontSize={10} tickLine={false} />
                <YAxis stroke="#9ca3af" fontSize={10} tickLine={false} />
                <Tooltip 
                  contentStyle={{ background: '#111827', border: 'none', borderRadius: '12px', color: '#fff', fontSize: '11px' }}
                />
                <Legend iconSize={8} iconType="circle" wrapperStyle={{ fontSize: '11px' }} />
                <Bar dataKey="Study Hours" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Tasks Completed" fill="#a855f7" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Plot B: Course distribution hours vs goals */}
        <div className="bg-white dark:bg-gray-900 rounded-2xl p-5 border border-gray-100 dark:border-gray-800 shadow-sm space-y-4">
          <div>
            <h4 className="font-display font-bold text-gray-900 dark:text-white text-sm">Course Subject Comparisons</h4>
            <span className="text-[10px] text-gray-400 font-mono uppercase">Target study hours compared against actual logged revisions</span>
          </div>

          <div className="h-[280px] w-full text-xs font-mono">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={subjectsChartData} margin={{ top: 10, right: 10, left: -20, bottom: 5 }} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f3f4f6" />
                <XAxis type="number" stroke="#9ca3af" fontSize={10} tickLine={false} />
                <YAxis dataKey="name" type="category" stroke="#9ca3af" fontSize={10} tickLine={false} />
                <Tooltip 
                  contentStyle={{ background: '#111827', border: 'none', borderRadius: '12px', color: '#fff', fontSize: '11px' }}
                />
                <Legend iconSize={8} iconType="circle" wrapperStyle={{ fontSize: '11px' }} />
                <Bar dataKey="Completed Hours" fill="#10b981" radius={[0, 4, 4, 0]} />
                <Bar dataKey="Target Hours" fill="#e5e7eb" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

    </div>
  );
}
