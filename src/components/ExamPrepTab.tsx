import React, { useState, useEffect } from 'react';
import { ExamPrep, QuizQuestion, Subject } from '../types';
import { Award, BookOpen, Clock, AlertTriangle, Play, HelpCircle, Sparkles, Check, X, RefreshCw, Loader2, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface ExamPrepTabProps {
  examPreps: ExamPrep[];
  subjects: Subject[];
  onAddExamPrep: (subjectId: string, examDate: string, targetGrade: string, topics: { name: string; confidence: 'High' | 'Medium' | 'Low' }[]) => Promise<void>;
  onGenerateQuiz: (id: string) => Promise<void>;
  onUpdateExamPrep: (id: string, updates: Partial<ExamPrep>) => Promise<void>;
  userPoints: number;
}

export default function ExamPrepTab({
  examPreps,
  subjects,
  onAddExamPrep,
  onGenerateQuiz,
  onUpdateExamPrep,
  userPoints
}: ExamPrepTabProps) {
  const [isOpenAdd, setIsOpenAdd] = useState(false);
  const [newSubjId, setNewSubjId] = useState(subjects[0]?.id || '');
  const [newExamDate, setNewExamDate] = useState('');
  const [newTargetGrade, setNewTargetGrade] = useState('A');
  const [topicsStr, setTopicsStr] = useState('');

  // Active quiz state
  const [activePrepId, setActivePrepId] = useState<string | null>(null);
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState<number>(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [showExplanation, setShowExplanation] = useState<boolean>(false);
  const [score, setScore] = useState<number>(0);
  const [isQuizComplete, setIsQuizComplete] = useState<boolean>(false);
  
  const [isGenerating, setIsGenerating] = useState<string | null>(null);

  const activePrep = examPreps.find(p => p.id === activePrepId);

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubjId || !newExamDate) return;

    const formattedTopics = topicsStr
      .split(',')
      .map(t => t.trim())
      .filter(t => t.length > 0)
      .map(t => ({ name: t, confidence: 'Medium' as const }));

    await onAddExamPrep(newSubjId, newExamDate, newTargetGrade, formattedTopics);
    setNewExamDate('');
    setTopicsStr('');
    setIsOpenAdd(false);
  };

  const handleGenerateQuizClick = async (prepId: string) => {
    setIsGenerating(prepId);
    try {
      await onGenerateQuiz(prepId);
    } catch (e) {
      console.error(e);
    } finally {
      setIsGenerating(null);
    }
  };

  const startQuiz = (prepId: string) => {
    setActivePrepId(prepId);
    setCurrentQuestionIdx(0);
    setSelectedOption(null);
    setShowExplanation(false);
    setScore(0);
    setIsQuizComplete(false);
  };

  const handleOptionSelect = (optionIdx: number) => {
    if (selectedOption !== null) return; // Only allow answering once
    setSelectedOption(optionIdx);
    setShowExplanation(true);
    
    if (activePrep && activePrep.quizQuestions[currentQuestionIdx].correctAnswer === optionIdx) {
      setScore(prev => prev + 1);
    }
  };

  const handleNextQuestion = () => {
    if (!activePrep) return;
    setSelectedOption(null);
    setShowExplanation(false);

    if (currentQuestionIdx + 1 < activePrep.quizQuestions.length) {
      setCurrentQuestionIdx(prev => prev + 1);
    } else {
      setIsQuizComplete(true);
    }
  };

  const handleConfidenceChange = async (prepId: string, topicIdx: number, level: 'High' | 'Medium' | 'Low') => {
    const prep = examPreps.find(p => p.id === prepId);
    if (!prep) return;

    const updatedTopics = [...prep.topics];
    updatedTopics[topicIdx] = { ...updatedTopics[topicIdx], confidence: level };
    await onUpdateExamPrep(prepId, { topics: updatedTopics });
  };

  // Days countdown calculation helper
  const getDaysCountdown = (dateStr: string) => {
    const target = new Date(dateStr);
    const today = new Date();
    const diff = target.getTime() - today.getTime();
    const diffDays = Math.ceil(diff / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  return (
    <div className="space-y-6 font-sans">
      
      {/* 1. SECTION CONTROLS */}
      <div className="flex justify-between items-center bg-white dark:bg-gray-900 p-5 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm">
        <div>
          <h3 className="font-display font-bold text-lg text-gray-900 dark:text-white flex items-center gap-2">
            <Award className="w-5.5 h-5.5 text-blue-500" />
            Exam Preparation Hub
          </h3>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Simulate real examinations and practice high-yield quizzes powered by Gemini.</p>
        </div>

        {!activePrepId && (
          <button
            onClick={() => setIsOpenAdd(!isOpenAdd)}
            className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition-colors cursor-pointer"
          >
            Create Exam Profile
          </button>
        )}
      </div>

      {/* 2. EXAM PROFILE DRAWER */}
      {isOpenAdd && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          className="bg-white dark:bg-gray-900 rounded-2xl p-5 border border-blue-100 dark:border-blue-900/40 shadow-sm space-y-4"
        >
          <div className="flex justify-between items-center border-b border-gray-100 dark:border-gray-800 pb-2">
            <h4 className="font-display font-bold text-sm text-gray-900 dark:text-white">New Examination Profile</h4>
            <button onClick={() => setIsOpenAdd(false)} className="text-xs text-gray-400 hover:text-gray-600 font-semibold">Cancel</button>
          </div>

          <form onSubmit={handleAddSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div className="space-y-1">
              <label className="font-semibold text-gray-500">Subject</label>
              <select
                value={newSubjId}
                onChange={(e) => setNewSubjId(e.target.value)}
                className="w-full p-2.5 bg-gray-50 dark:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-500 dark:text-white"
              >
                {subjects.map(s => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="font-semibold text-gray-500">Exam Date</label>
              <input
                type="date"
                required
                value={newExamDate}
                onChange={(e) => setNewExamDate(e.target.value)}
                className="w-full p-2.5 bg-gray-50 dark:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-500 dark:text-white"
              />
            </div>

            <div className="space-y-1">
              <label className="font-semibold text-gray-500">Target Grade Goal</label>
              <select
                value={newTargetGrade}
                onChange={(e) => setNewTargetGrade(e.target.value)}
                className="w-full p-2.5 bg-gray-50 dark:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-500 dark:text-white"
              >
                <option value="A+">A+</option>
                <option value="A">A</option>
                <option value="B">B</option>
                <option value="C">C</option>
              </select>
            </div>

            <div className="md:col-span-3 space-y-1">
              <label className="font-semibold text-gray-500">Exam Core Syllabus Topics (comma-separated)</label>
              <input
                type="text"
                value={topicsStr}
                onChange={(e) => setTopicsStr(e.target.value)}
                placeholder="e.g., Tree rotations, AVL balancing metrics, Graph traversals, Space-bounds"
                className="w-full p-2.5 bg-gray-50 dark:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-500 dark:text-white"
              />
            </div>

            <button
              type="submit"
              className="md:col-span-3 py-2.5 text-center text-white bg-blue-600 hover:bg-blue-700 font-semibold rounded-xl transition-colors cursor-pointer"
            >
              Generate Exam Blueprint
            </button>
          </form>
        </motion.div>
      )}

      {/* 3. ACTIVE INTERACTIVE QUIZ SHELL OVERLAY */}
      {activePrepId && activePrep && (
        <div className="bg-white dark:bg-gray-900 rounded-3xl p-6 border border-blue-200 dark:border-blue-900/60 shadow-md space-y-6">
          
          {/* Quiz Header */}
          <div className="flex justify-between items-center border-b border-gray-100 dark:border-gray-800 pb-3">
            <div className="space-y-1">
              <span className="text-[10px] font-mono uppercase text-blue-500 font-bold bg-blue-50 dark:bg-blue-950/40 px-2 py-0.5 rounded-full">
                {subjects.find(s => s.id === activePrep.subjectId)?.name || 'Course Quiz'}
              </span>
              <h3 className="text-md font-display font-extrabold text-gray-950 dark:text-white mt-1">Revision Practice Exam</h3>
            </div>
            
            <button
              onClick={() => setActivePrepId(null)}
              className="text-xs text-gray-400 hover:text-gray-600 font-semibold border border-gray-100 dark:border-gray-800 px-3 py-1.5 rounded-xl transition-colors"
            >
              Quit Test
            </button>
          </div>

          {!isQuizComplete ? (
            <div className="space-y-6">
              {/* Question progress */}
              <div className="flex justify-between items-center text-xs font-mono text-gray-400">
                <span>Question {currentQuestionIdx + 1} of {activePrep.quizQuestions.length}</span>
                <span>Score: {score} Correct</span>
              </div>

              {/* Progress bar */}
              <div className="w-full bg-gray-100 dark:bg-gray-800 rounded-full h-1.5 overflow-hidden">
                <div 
                  className="bg-blue-500 h-full transition-all duration-300" 
                  style={{ width: `${((currentQuestionIdx + 1) / activePrep.quizQuestions.length) * 100}%` }} 
                />
              </div>

              {/* Question text */}
              <div className="p-4 bg-gray-50 dark:bg-gray-950/40 border border-gray-100 dark:border-gray-850 rounded-2xl">
                <p className="text-sm font-semibold text-gray-800 dark:text-gray-100 leading-relaxed font-sans">
                  {activePrep.quizQuestions[currentQuestionIdx].question}
                </p>
              </div>

              {/* Multiple choices */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {activePrep.quizQuestions[currentQuestionIdx].options.map((opt, i) => {
                  const isSelected = selectedOption === i;
                  const isCorrect = activePrep.quizQuestions[currentQuestionIdx].correctAnswer === i;
                  
                  let optionBg = 'bg-white dark:bg-gray-950 border-gray-100 dark:border-gray-800 hover:border-gray-200';
                  if (selectedOption !== null) {
                    if (isCorrect) optionBg = 'bg-emerald-50 dark:bg-emerald-950/20 border-emerald-500 text-emerald-800 dark:text-emerald-400';
                    else if (isSelected) optionBg = 'bg-red-50 dark:bg-red-950/20 border-red-500 text-red-800 dark:text-red-400';
                    else optionBg = 'bg-gray-50/50 dark:bg-gray-950/10 border-gray-100 dark:border-gray-800 opacity-60';
                  }

                  return (
                    <button
                      key={i}
                      disabled={selectedOption !== null}
                      onClick={() => handleOptionSelect(i)}
                      className={`p-4 text-left text-xs font-medium rounded-xl border transition-all cursor-pointer flex justify-between items-center gap-2 ${optionBg}`}
                    >
                      <span>{opt}</span>
                      {selectedOption !== null && isCorrect && <Check className="w-4 h-4 text-emerald-500 shrink-0" />}
                      {selectedOption !== null && isSelected && !isCorrect && <X className="w-4 h-4 text-red-500 shrink-0" />}
                    </button>
                  );
                })}
              </div>

              {/* Explanation panel */}
              {showExplanation && (
                <div className="p-4 bg-blue-50/40 dark:bg-blue-950/20 border border-blue-100/50 dark:border-blue-900/30 rounded-2xl text-xs space-y-1.5 leading-relaxed">
                  <div className="font-bold text-blue-700 dark:text-blue-400 flex items-center gap-1 uppercase tracking-wide text-[9px] font-mono">
                    <Sparkles className="w-3.5 h-3.5 fill-blue-100 dark:fill-none" />
                    Tutor Explanations:
                  </div>
                  <p className="text-gray-700 dark:text-gray-300 font-sans">
                    {activePrep.quizQuestions[currentQuestionIdx].explanation}
                  </p>
                  
                  <button
                    onClick={handleNextQuestion}
                    className="mt-3 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl inline-flex items-center gap-1 text-[10px] uppercase font-mono cursor-pointer"
                  >
                    {currentQuestionIdx + 1 < activePrep.quizQuestions.length ? 'Next Question' : 'Complete Quiz'}
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-8 space-y-5">
              <Award className="w-12 h-12 text-yellow-500 mx-auto fill-yellow-500/10 animate-bounce" />
              <div>
                <h3 className="text-lg font-display font-bold text-gray-900 dark:text-white">Mock Quiz Accomplished!</h3>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Great revision! You have reinforced your core definitions.</p>
              </div>

              <div className="inline-flex gap-6 items-center bg-gray-50 dark:bg-gray-950 px-6 py-4 rounded-2xl border border-gray-100 dark:border-gray-800">
                <div className="text-center">
                  <div className="text-2xl font-display font-extrabold text-blue-600 dark:text-blue-400">
                    {Math.round((score / activePrep.quizQuestions.length) * 100)}%
                  </div>
                  <span className="text-[10px] text-gray-400 uppercase font-mono">Grade Score</span>
                </div>
                <div className="w-px h-8 bg-gray-200 dark:bg-gray-800" />
                <div className="text-center">
                  <div className="text-2xl font-display font-extrabold text-emerald-600 dark:text-emerald-400">
                    +{score * 10}
                  </div>
                  <span className="text-[10px] text-gray-400 uppercase font-mono">Points Earned</span>
                </div>
              </div>

              <div>
                <button
                  onClick={() => setActivePrepId(null)}
                  className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl text-xs transition-colors cursor-pointer"
                >
                  Return to Preparation Profiles
                </button>
              </div>
            </div>
          )}

        </div>
      )}

      {/* 4. ACTIVE PROFILE CARDS LIST */}
      {!activePrepId && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {examPreps.length === 0 ? (
            <div className="col-span-full bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 p-16 text-center rounded-3xl text-gray-400 space-y-2">
              <Clock className="w-12 h-12 mx-auto text-gray-300 dark:text-gray-700" />
              <div>
                <h4 className="font-display font-bold text-sm text-gray-950 dark:text-white">No exams cataloged</h4>
                <p className="text-xs text-gray-500 mt-1">Create an exam profile to unlock automatic countdown tracking and study checklists.</p>
              </div>
            </div>
          ) : (
            examPreps.map(prep => {
              const subject = subjects.find(s => s.id === prep.subjectId);
              const daysLeft = getDaysCountdown(prep.examDate);

              return (
                <div
                  key={prep.id}
                  className="bg-white dark:bg-gray-900 p-5 rounded-3xl border border-gray-100 dark:border-gray-800 shadow-sm space-y-4"
                >
                  {/* Header metadata */}
                  <div className="flex justify-between items-start gap-4">
                    <div className="space-y-1">
                      <span 
                        className="text-[9px] font-mono font-bold uppercase tracking-wider"
                        style={{ color: subject?.color || '#3b82f6' }}
                      >
                        {subject?.name || 'Academic Exam'}
                      </span>
                      <h4 className="text-sm font-bold text-gray-950 dark:text-white leading-tight">
                        Course Finals Examination
                      </h4>
                    </div>

                    <div className="bg-blue-50 dark:bg-blue-950/40 px-3 py-1.5 rounded-xl border border-blue-100/50 dark:border-blue-900/30 text-center shrink-0">
                      <span className="text-[9px] text-blue-500 uppercase font-bold tracking-wider block">Target</span>
                      <span className="text-sm font-display font-extrabold text-blue-600 dark:text-blue-400">{prep.targetGrade}</span>
                    </div>
                  </div>

                  {/* Countdown tracker */}
                  <div className="p-3 bg-gray-50 dark:bg-gray-950 rounded-2xl flex items-center justify-between text-xs border border-gray-100 dark:border-gray-850 font-mono">
                    <span className="flex items-center gap-1.5 text-gray-400">
                      <Clock className="w-4.5 h-4.5" />
                      Countdown:
                    </span>
                    <span className={`font-bold ${daysLeft <= 7 ? 'text-red-500 animate-pulse' : 'text-gray-700 dark:text-gray-300'}`}>
                      {daysLeft > 0 ? `${daysLeft} Days Imminent` : daysLeft === 0 ? '🎯 TODAY' : 'Passed'}
                    </span>
                  </div>

                  {/* Syllabus confidence manager */}
                  <div className="space-y-2">
                    <span className="text-[10px] font-mono font-bold text-gray-400 uppercase tracking-wider block">Topic Confidence Ratings:</span>
                    <div className="space-y-1.5 max-h-[110px] overflow-y-auto pr-1">
                      {prep.topics.map((top, idx) => (
                        <div key={idx} className="flex justify-between items-center text-xs p-2 bg-white dark:bg-gray-950 border border-gray-50 dark:border-gray-850 rounded-xl">
                          <span className="font-medium text-gray-700 dark:text-gray-300 truncate pr-2">{top.name}</span>
                          
                          {/* Rating selector buttons */}
                          <div className="flex gap-1 shrink-0">
                            {(['Low', 'Medium', 'High'] as const).map(lvl => (
                              <button
                                key={lvl}
                                onClick={() => handleConfidenceChange(prep.id, idx, lvl)}
                                className={`text-[9px] px-1.5 py-0.5 rounded font-bold uppercase transition-colors cursor-pointer ${
                                  top.confidence === lvl 
                                    ? lvl === 'High' ? 'bg-emerald-500 text-white' : lvl === 'Medium' ? 'bg-amber-500 text-white' : 'bg-red-500 text-white'
                                    : 'bg-gray-100 dark:bg-gray-800 text-gray-400 hover:bg-gray-200'
                                }`}
                              >
                                {lvl}
                              </button>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Action buttons */}
                  <div className="flex gap-2 pt-2">
                    {prep.quizQuestions.length > 0 ? (
                      <button
                        onClick={() => startQuiz(prep.id)}
                        className="flex-1 py-2.5 text-center bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-xl flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                      >
                        <Play className="w-4 h-4 fill-white" />
                        Launch Mock Quiz ({prep.quizQuestions.length} MCQs)
                      </button>
                    ) : (
                      <button
                        disabled={isGenerating === prep.id}
                        onClick={() => handleGenerateQuizClick(prep.id)}
                        className="flex-1 py-2.5 text-center bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white text-xs font-semibold rounded-xl flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                      >
                        {isGenerating === prep.id ? (
                          <>
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            Drafting Quiz...
                          </>
                        ) : (
                          <>
                            <Sparkles className="w-3.5 h-3.5" />
                            Draft AI Quiz from Notes
                          </>
                        )}
                      </button>
                    )}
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
