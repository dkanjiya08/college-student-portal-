import React, { useState } from 'react';
import { StudyPlan, Subject } from '../types';
import { Sparkles, Calendar, Clock, BookOpen, CheckCircle, RefreshCw, AlertCircle, Loader2 } from 'lucide-react';
import { motion } from 'motion/react';

interface PlannerTabProps {
  planner: StudyPlan[];
  subjects: Subject[];
  onGeneratePlanner: () => Promise<void>;
  onTogglePlan: (id: string) => void;
}

const MOTIVATION_QUOTES = [
  "Formulating optimal study intervals...",
  "Analyzing class timelines and due-dates...",
  "Balancing your workload based on confidence ratings...",
  "Integrating high-yield pomodoro brackets...",
  "Almost ready! Preparing your high-impact study slots..."
];

export default function PlannerTab({
  planner,
  subjects,
  onGeneratePlanner,
  onTogglePlan
}: PlannerTabProps) {
  const [isGenerating, setIsGenerating] = useState(false);
  const [quoteIndex, setQuoteIndex] = useState(0);

  const handleGenerateClick = async () => {
    setIsGenerating(true);
    setQuoteIndex(0);

    // Dynamic quote interval rotating while AI queries
    const interval = setInterval(() => {
      setQuoteIndex(prev => (prev + 1) % MOTIVATION_QUOTES.length);
    }, 1800);

    try {
      await onGeneratePlanner();
    } catch (e) {
      console.error(e);
    } finally {
      clearInterval(interval);
      setIsGenerating(false);
    }
  };

  return (
    <div className="space-y-6 font-sans">
      
      {/* 1. PLANNER HEADER & GENERATOR TOOL */}
      <div className="bg-white dark:bg-gray-900 rounded-3xl p-6 border border-gray-100 dark:border-gray-800 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1.5 max-w-lg">
          <h2 className="text-xl font-display font-extrabold text-gray-900 dark:text-white flex items-center gap-2">
            <Sparkles className="w-5.5 h-5.5 text-blue-500 fill-blue-500/10" />
            AI-Engine Study Planner
          </h2>
          <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
            Generate an dynamic, optimized study schedule. Our AI analyzes your upcoming exam countdowns, assignment dates, and weak subjects to suggest high-impact revision blocks.
          </p>
        </div>

        <button
          disabled={isGenerating}
          onClick={handleGenerateClick}
          className="px-5 py-3 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 rounded-2xl flex items-center justify-center gap-2 transition-colors cursor-pointer shrink-0"
        >
          {isGenerating ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Sparkles className="w-4.5 h-4.5" />
          )}
          Generate Personalized AI Schedule
        </button>
      </div>

      {/* 2. DYNAMIC LOADING SPLASH OVERLAY */}
      {isGenerating && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="bg-blue-50/40 dark:bg-blue-950/20 rounded-2xl p-8 border border-blue-100 dark:border-blue-900/40 text-center space-y-4"
        >
          <Loader2 className="w-8 h-8 text-blue-500 animate-spin mx-auto" />
          <div className="space-y-1">
            <h4 className="font-display font-bold text-sm text-gray-900 dark:text-white">Formulating Academic Timetable</h4>
            <p className="text-xs font-mono text-blue-600 dark:text-blue-400 animate-pulse">
              {MOTIVATION_QUOTES[quoteIndex]}
            </p>
          </div>
        </motion.div>
      )}

      {/* 3. GENERATED PLANS SHEET */}
      {!isGenerating && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {planner.length === 0 ? (
            <div className="col-span-full bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 p-16 text-center rounded-3xl text-gray-400 space-y-3">
              <Calendar className="w-12 h-12 mx-auto text-gray-300 dark:text-gray-700" />
              <div>
                <h4 className="font-display font-bold text-sm text-gray-950 dark:text-white">Your study planner is empty</h4>
                <p className="text-xs text-gray-500 mt-1">Click the "Generate Schedule" button above to activate Gemini!</p>
              </div>
            </div>
          ) : (
            planner.map(plan => {
              const subject = subjects.find(s => s.id === plan.subjectId);
              return (
                <div
                  key={plan.id}
                  className={`p-5 rounded-2xl border transition-all ${
                    plan.completed 
                      ? 'bg-gray-50 dark:bg-gray-800/20 border-gray-100 dark:border-gray-800 opacity-60 line-through' 
                      : 'bg-white dark:bg-gray-900 border-gray-100 dark:border-gray-800 shadow-sm hover:border-blue-200'
                  }`}
                >
                  <div className="flex justify-between items-start gap-4">
                    <div className="space-y-2 flex-1">
                      {/* Subject banner */}
                      <span 
                        className="text-[9px] font-mono font-bold uppercase tracking-wider"
                        style={{ color: subject?.color || '#3b82f6' }}
                      >
                        {subject?.name || 'Academic Course'}
                      </span>

                      {/* Plan title */}
                      <h4 className="text-sm font-bold text-gray-950 dark:text-white leading-tight">
                        {plan.title}
                      </h4>

                      {/* Topic specification */}
                      <div className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed bg-gray-50 dark:bg-gray-950/40 p-2.5 rounded-xl font-mono">
                        <span className="font-bold text-[10px] text-gray-400 block mb-0.5 uppercase">Study Scope:</span>
                        {plan.topic}
                      </div>

                      {/* Recommendation Reason */}
                      {plan.recommendationReason && (
                        <div className="text-[11px] font-sans text-blue-600 dark:text-blue-400 flex items-start gap-1">
                          <AlertCircle className="w-3.5 h-3.5 mt-0.5 shrink-0" />
                          <span>{plan.recommendationReason}</span>
                        </div>
                      )}
                    </div>

                    {/* Completion trigger */}
                    <button
                      onClick={() => onTogglePlan(plan.id)}
                      className={`p-1.5 rounded-full transition-all cursor-pointer shrink-0 ${
                        plan.completed 
                          ? 'bg-blue-600 text-white hover:bg-blue-700' 
                          : 'bg-gray-100 dark:bg-gray-800 text-gray-400 hover:text-blue-600 hover:bg-blue-50'
                      }`}
                      title={plan.completed ? "Mark Incomplete" : "Mark Done (+15pts)"}
                    >
                      <CheckCircle className="w-5 h-5" />
                    </button>
                  </div>

                  {/* Footer metadata */}
                  <div className="flex items-center gap-4 text-[10px] font-mono text-gray-400 pt-3 mt-3 border-t border-gray-50 dark:border-gray-800/50">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" />
                      {plan.date}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      {plan.time} ({plan.durationMinutes} mins)
                    </span>
                  </div>

                </div>
              );
            })
          )}
        </div>
      )}

    </div>
  );
}
