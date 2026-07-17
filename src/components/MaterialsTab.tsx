import React, { useState } from 'react';
import { StudyMaterial, Subject } from '../types';
import { Search, Plus, Sparkles, BookOpen, Clock, Tag, FileText, CheckCircle2, ChevronRight, HelpCircle, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface MaterialsTabProps {
  materials: StudyMaterial[];
  subjects: Subject[];
  onAddMaterial: (title: string, subjectId: string, content: string, tags: string[]) => Promise<void>;
  onTriggerAiAnalyze: (id: string) => Promise<void>;
}

export default function MaterialsTab({
  materials,
  subjects,
  onAddMaterial,
  onTriggerAiAnalyze
}: MaterialsTabProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>('all');
  const [selectedTag, setSelectedTag] = useState<string>('all');

  // Add material states
  const [isOpenAdd, setIsOpenAdd] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newSubjectId, setNewSubjectId] = useState(subjects[0]?.id || '');
  const [newContent, setNewContent] = useState('');
  const [newTagsStr, setNewTagsStr] = useState('');

  // Active material full-view details
  const [activeMat, setActiveMat] = useState<StudyMaterial | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState<string | null>(null);

  // Collect all unique tags for filtering
  const allTags = Array.from(new Set(materials.flatMap(m => m.tags)));

  // Filters calculation
  const filteredMaterials = materials.filter(m => {
    const matchesSearch = m.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          m.content.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesSubject = selectedSubjectId === 'all' || m.subjectId === selectedSubjectId;
    const matchesTag = selectedTag === 'all' || m.tags.includes(selectedTag);
    return matchesSearch && matchesSubject && matchesTag;
  });

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newSubjectId || !newContent.trim()) return;

    const parsedTags = newTagsStr
      .split(',')
      .map(t => t.trim())
      .filter(t => t.length > 0);

    await onAddMaterial(newTitle, newSubjectId, newContent, parsedTags);
    
    // Reset states
    setNewTitle('');
    setNewContent('');
    setNewTagsStr('');
    setIsOpenAdd(false);
  };

  const handleAiAnalyzeClick = async (matId: string) => {
    setIsAnalyzing(matId);
    try {
      await onTriggerAiAnalyze(matId);
      // Re-set active material if it is currently in view
      if (activeMat?.id === matId) {
        const refreshed = materials.find(m => m.id === matId);
        if (refreshed) setActiveMat(refreshed);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsAnalyzing(null);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 font-sans">
      
      {/* LEFT 1/3: SUBMISSION & FILTER CONTROLS */}
      <div className="space-y-6">
        {/* Quick Filters */}
        <div className="bg-white dark:bg-gray-900 rounded-2xl p-5 border border-gray-100 dark:border-gray-800 shadow-sm space-y-4">
          <h3 className="font-display font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-blue-500" />
            Study Materials Library
          </h3>

          <div className="space-y-3">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-2.5 w-4.5 h-4.5 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search notes, summaries..."
                className="w-full text-xs pl-9 pr-4 py-2.5 bg-gray-50 dark:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 dark:text-white"
              />
            </div>

            {/* Subject filter dropdown */}
            <div className="space-y-1">
              <label className="text-[10px] font-mono font-bold text-gray-400 uppercase tracking-wide">Course Subject</label>
              <select
                value={selectedSubjectId}
                onChange={(e) => setSelectedSubjectId(e.target.value)}
                className="w-full text-xs bg-gray-50 dark:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:text-white"
              >
                <option value="all">All Subjects ({subjects.length})</option>
                {subjects.map(s => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
            </div>

            {/* Tag filter selector */}
            <div className="space-y-1">
              <label className="text-[10px] font-mono font-bold text-gray-400 uppercase tracking-wide">Resource Tags</label>
              <div className="flex flex-wrap gap-1.5 pt-1">
                <button
                  onClick={() => setSelectedTag('all')}
                  className={`text-[10px] px-2 py-1 rounded-full font-semibold transition-colors ${
                    selectedTag === 'all' 
                      ? 'bg-blue-600 text-white' 
                      : 'bg-gray-50 dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-100'
                  }`}
                >
                  All
                </button>
                {allTags.map(tag => (
                  <button
                    key={tag}
                    onClick={() => setSelectedTag(tag)}
                    className={`text-[10px] px-2 py-1 rounded-full font-semibold transition-colors ${
                      selectedTag === tag 
                        ? 'bg-blue-600 text-white' 
                        : 'bg-gray-50 dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-100'
                    }`}
                  >
                    #{tag}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <button
            onClick={() => setIsOpenAdd(!isOpenAdd)}
            className="w-full py-2.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl flex items-center justify-center gap-1.5 transition-colors"
          >
            <Plus className="w-4 h-4" />
            Upload/Paste New Study Notes
          </button>
        </div>

        {/* Modal-drawer for note uploads */}
        <AnimatePresence>
          {isOpenAdd && (
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 15 }}
              className="bg-white dark:bg-gray-900 rounded-2xl p-5 border border-blue-100 dark:border-blue-900 shadow-sm space-y-4"
            >
              <div className="flex justify-between items-center border-b border-gray-100 dark:border-gray-800 pb-2">
                <h4 className="font-display font-bold text-sm text-gray-900 dark:text-white">New Study Material Notes</h4>
                <button onClick={() => setIsOpenAdd(false)} className="text-gray-400 hover:text-gray-600 text-xs font-semibold">Cancel</button>
              </div>

              <form onSubmit={handleAddSubmit} className="space-y-3.5 text-xs">
                <div className="space-y-1">
                  <label className="font-semibold text-gray-500">Document Title</label>
                  <input
                    type="text"
                    required
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="e.g., Week 3 Lecture: Linear algebra matrices"
                    className="w-full p-2.5 bg-gray-50 dark:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-500 dark:text-white"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-gray-500">Course Subject</label>
                  <select
                    value={newSubjectId}
                    onChange={(e) => setNewSubjectId(e.target.value)}
                    className="w-full p-2.5 bg-gray-50 dark:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-500 dark:text-white"
                  >
                    {subjects.map(s => (
                      <option key={s.id} value={s.id}>{s.name}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-gray-500">Copy/Paste Notes Content</label>
                  <textarea
                    required
                    rows={6}
                    value={newContent}
                    onChange={(e) => setNewContent(e.target.value)}
                    placeholder="Type or paste comprehensive textbook outlines, syllabus reviews, concepts definitions, or general studies notes here..."
                    className="w-full p-2.5 bg-gray-50 dark:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-500 dark:text-white font-mono text-xs leading-relaxed"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-gray-500">Tags (comma-separated)</label>
                  <input
                    type="text"
                    value={newTagsStr}
                    onChange={(e) => setNewTagsStr(e.target.value)}
                    placeholder="e.g., midterm, exam1, math, definitions"
                    className="w-full p-2.5 bg-gray-50 dark:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-500 dark:text-white"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 text-center text-white bg-blue-600 hover:bg-blue-700 font-semibold rounded-xl transition-colors"
                >
                  Save Study Resource
                </button>
              </form>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* MID 1/3: MATERIALS LIST INDEX */}
      <div className="bg-white dark:bg-gray-900 rounded-2xl p-5 border border-gray-100 dark:border-gray-800 shadow-sm space-y-4">
        <h3 className="font-display font-bold text-gray-900 dark:text-white flex items-center justify-between">
          <span>Study Notes ({filteredMaterials.length})</span>
          <span className="text-xs font-mono text-gray-400">Class Outlines</span>
        </h3>

        <div className="space-y-2.5 max-h-[500px] overflow-y-auto pr-1">
          {filteredMaterials.length === 0 ? (
            <div className="text-center py-16 text-gray-400 dark:text-gray-500 text-xs">
              <FileText className="w-10 h-10 mx-auto mb-2 text-gray-300 dark:text-gray-700" />
              No materials match your filters.<br />Paste/upload a note to begin.
            </div>
          ) : (
            filteredMaterials.map(mat => {
              const subject = subjects.find(s => s.id === mat.subjectId);
              const isActive = activeMat?.id === mat.id;
              
              return (
                <div
                  key={mat.id}
                  onClick={() => setActiveMat(mat)}
                  className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
                    isActive 
                      ? 'bg-blue-50/50 dark:bg-blue-950/20 border-blue-400 dark:border-blue-900 shadow-sm' 
                      : 'bg-white dark:bg-gray-950 border-gray-100 dark:border-gray-800 hover:border-gray-200'
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex justify-between items-start gap-2">
                      <span className="text-xs font-bold text-gray-800 dark:text-gray-200 line-clamp-1">{mat.title}</span>
                      {mat.summary ? (
                        <span className="text-[9px] font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-950 px-1.5 py-0.5 rounded-full flex items-center gap-0.5">
                          <CheckCircle2 className="w-2.5 h-2.5" /> AI Ready
                        </span>
                      ) : (
                        <span className="text-[9px] font-bold text-amber-600 bg-amber-50 dark:bg-amber-950 px-1.5 py-0.5 rounded-full flex items-center gap-0.5">
                          Unprocessed
                        </span>
                      )}
                    </div>

                    <div className="flex justify-between items-center text-[10px] text-gray-500 dark:text-gray-400 font-mono">
                      <span className="truncate max-w-[120px]" style={{ color: subject?.color }}>{subject?.name}</span>
                      <span>{mat.fileSize || '1.2 KB'}</span>
                    </div>

                    <div className="flex flex-wrap gap-1.5 pt-1.5">
                      {mat.tags.map(t => (
                        <span key={t} className="text-[9px] font-semibold text-gray-400 dark:text-gray-500">#{t}</span>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* RIGHT 1/3: AI SUMMARY & HIGHLIGHTS DRILLDOWN */}
      <div className="bg-white dark:bg-gray-900 rounded-2xl p-5 border border-gray-100 dark:border-gray-800 shadow-sm">
        {activeMat ? (
          <div className="space-y-5">
            <div className="border-b border-gray-100 dark:border-gray-800 pb-3">
              <span className="text-[10px] font-mono uppercase tracking-widest text-blue-500 font-bold">Document Inspector</span>
              <h3 className="text-lg font-display font-extrabold text-gray-900 dark:text-white mt-1 leading-tight">{activeMat.title}</h3>
              <p className="text-[10px] font-mono text-gray-400 mt-1">Uploaded on {activeMat.dateAdded}</p>
            </div>

            {/* Note text viewer */}
            <div className="space-y-2">
              <label className="text-[10px] font-mono font-bold text-gray-400 uppercase tracking-wider">Raw Text Notes Content</label>
              <div className="p-3 bg-gray-50 dark:bg-gray-950 rounded-xl text-xs text-gray-600 dark:text-gray-400 leading-relaxed font-mono border border-gray-100 dark:border-gray-800 max-h-[140px] overflow-y-auto">
                {activeMat.content}
              </div>
            </div>

            {/* AI Summary Panel */}
            <div className="space-y-4 pt-1">
              {activeMat.summary ? (
                <div className="space-y-4">
                  {/* Summary */}
                  <div className="space-y-2">
                    <label className="text-[10px] font-mono font-bold text-emerald-600 uppercase tracking-wider flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5 fill-emerald-100 dark:fill-none" />
                      AI Executive Summary
                    </label>
                    <div className="p-3.5 bg-emerald-50/40 dark:bg-emerald-950/20 border border-emerald-100/50 dark:border-emerald-900/30 rounded-xl text-xs text-gray-700 dark:text-gray-300 leading-relaxed font-sans">
                      {activeMat.summary}
                    </div>
                  </div>

                  {/* Bullet points extracted */}
                  <div className="space-y-2">
                    <label className="text-[10px] font-mono font-bold text-emerald-600 uppercase tracking-wider">Critical Takeaways</label>
                    <ul className="space-y-2">
                      {activeMat.keyPoints?.map((pt, i) => (
                        <li key={i} className="flex gap-2 text-xs text-gray-600 dark:text-gray-300 font-sans leading-relaxed">
                          <span className="text-emerald-500 font-bold">✓</span>
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ) : (
                <div className="p-6 bg-blue-50/30 dark:bg-blue-950/10 border border-blue-100/40 dark:border-blue-900/30 rounded-2xl text-center space-y-3">
                  <Sparkles className="w-7 h-7 mx-auto text-blue-500" />
                  <div>
                    <h4 className="font-display font-bold text-xs text-gray-900 dark:text-white">Run Gemini AI Summarizer</h4>
                    <p className="text-[10px] text-gray-500 dark:text-gray-400 mt-1 max-w-[200px] mx-auto leading-normal">
                      Automatically generate key summaries and outline critical learning points in 1-click.
                    </p>
                  </div>
                  
                  <button
                    disabled={isAnalyzing !== null}
                    onClick={() => handleAiAnalyzeClick(activeMat.id)}
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    {isAnalyzing === activeMat.id ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        Analyzing...
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-3.5 h-3.5" />
                        Summarize with AI
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="text-center py-24 text-gray-400 dark:text-gray-500 text-xs">
            <HelpCircle className="w-10 h-10 mx-auto mb-2 text-gray-300 dark:text-gray-700" />
            Select a study note on the left to view raw content, analyze terms, or review generated summaries.
          </div>
        )}
      </div>

    </div>
  );
}
