import React, { useState } from 'react';
import { Assignment, Subject } from '../types';
import { Calendar, Plus, Clock, AlertTriangle, Trash2, CheckCircle, ChevronDown, CheckSquare, Edit, Folder } from 'lucide-react';
import { motion } from 'motion/react';

interface AssignmentsTabProps {
  assignments: Assignment[];
  subjects: Subject[];
  onAddAssignment: (title: string, subjectId: string, dueDate: string, priority: 'High' | 'Medium' | 'Low', notes: string) => Promise<void>;
  onUpdateAssignment: (id: string, updates: Partial<Assignment>) => Promise<void>;
  onDeleteAssignment: (id: string) => Promise<void>;
}

export default function AssignmentsTab({
  assignments,
  subjects,
  onAddAssignment,
  onUpdateAssignment,
  onDeleteAssignment
}: AssignmentsTabProps) {
  const [isOpenAdd, setIsOpenAdd] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newSubjectId, setNewSubjectId] = useState(subjects[0]?.id || '');
  const [newDueDate, setNewDueDate] = useState('');
  const [newPriority, setNewPriority] = useState<'High' | 'Medium' | 'Low'>('Medium');
  const [newNotes, setNewNotes] = useState('');

  // Filtering / Sorting
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [selectedPriority, setSelectedPriority] = useState<string>('all');

  const filteredAssignments = assignments.filter(asg => {
    const statusMatch = selectedStatus === 'all' || asg.status === selectedStatus;
    const priorityMatch = selectedPriority === 'all' || asg.priority === selectedPriority;
    return statusMatch && priorityMatch;
  });

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newSubjectId || !newDueDate) return;

    await onAddAssignment(newTitle, newSubjectId, newDueDate, newPriority, newNotes);
    
    // Reset forms
    setNewTitle('');
    setNewNotes('');
    setNewDueDate('');
    setNewPriority('Medium');
    setIsOpenAdd(false);
  };

  const handleStatusChange = async (id: string, currentStatus: string) => {
    const nextStatusMap: Record<string, 'Pending' | 'In Progress' | 'Completed'> = {
      'Pending': 'In Progress',
      'In Progress': 'Completed',
      'Completed': 'Pending'
    };
    const nextStatus = nextStatusMap[currentStatus] || 'Pending';
    await onUpdateAssignment(id, { status: nextStatus });
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'High': return 'text-red-600 bg-red-50 dark:bg-red-950/40 dark:text-red-400 border-red-100 dark:border-red-900/30';
      case 'Medium': return 'text-amber-600 bg-amber-50 dark:bg-amber-950/40 dark:text-amber-400 border-amber-100 dark:border-amber-900/30';
      default: return 'text-blue-600 bg-blue-50 dark:bg-blue-950/40 dark:text-blue-400 border-blue-100 dark:border-blue-900/30';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Completed': return 'bg-emerald-500 text-white';
      case 'In Progress': return 'bg-blue-500 text-white';
      default: return 'bg-gray-200 dark:bg-gray-800 text-gray-500 dark:text-gray-400';
    }
  };

  return (
    <div className="space-y-6 font-sans">
      
      {/* 1. FILTER CONTROLS & ADD FORM BUTTON */}
      <div className="bg-white dark:bg-gray-900 p-5 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-wrap gap-3">
          {/* Status selector */}
          <div className="flex items-center gap-1.5 text-xs bg-gray-50 dark:bg-gray-950 px-3 py-1.5 rounded-xl border border-gray-100 dark:border-gray-800">
            <span className="text-gray-400 font-semibold uppercase text-[10px]">Status:</span>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="bg-transparent focus:outline-none dark:text-white font-medium"
            >
              <option value="all">All States</option>
              <option value="Pending">Pending</option>
              <option value="In Progress">In Progress</option>
              <option value="Completed">Completed</option>
            </select>
          </div>

          {/* Priority selector */}
          <div className="flex items-center gap-1.5 text-xs bg-gray-50 dark:bg-gray-950 px-3 py-1.5 rounded-xl border border-gray-100 dark:border-gray-800">
            <span className="text-gray-400 font-semibold uppercase text-[10px]">Priority:</span>
            <select
              value={selectedPriority}
              onChange={(e) => setSelectedPriority(e.target.value)}
              className="bg-transparent focus:outline-none dark:text-white font-medium"
            >
              <option value="all">All Priorities</option>
              <option value="High">High Only</option>
              <option value="Medium">Medium Only</option>
              <option value="Low">Low Only</option>
            </select>
          </div>
        </div>

        <button
          onClick={() => setIsOpenAdd(!isOpenAdd)}
          className="px-4 py-2.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
        >
          <Plus className="w-4.5 h-4.5" />
          Add Assignment Tracker
        </button>
      </div>

      {/* 2. SLIDE-OUT ADD ASSIGNMENT DRAWER */}
      {isOpenAdd && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          className="bg-white dark:bg-gray-900 rounded-2xl p-6 border border-blue-100 dark:border-blue-900 shadow-sm space-y-4"
        >
          <div className="flex justify-between items-center border-b border-gray-100 dark:border-gray-800 pb-2">
            <h3 className="font-display font-bold text-sm text-gray-900 dark:text-white flex items-center gap-2">
              <CheckSquare className="w-4.5 h-4.5 text-blue-500" />
              Add Assignment Deliverable
            </h3>
            <button onClick={() => setIsOpenAdd(false)} className="text-xs text-gray-400 hover:text-gray-600 font-semibold">Cancel</button>
          </div>

          <form onSubmit={handleAddSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="space-y-1">
              <label className="font-semibold text-gray-500">Assignment Title</label>
              <input
                type="text"
                required
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="e.g., HW3: Algorithms Balancing Rotations"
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
              <label className="font-semibold text-gray-500">Due Deadline Date</label>
              <input
                type="date"
                required
                value={newDueDate}
                onChange={(e) => setNewDueDate(e.target.value)}
                className="w-full p-2.5 bg-gray-50 dark:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-500 dark:text-white"
              />
            </div>

            <div className="space-y-1">
              <label className="font-semibold text-gray-500">Task Priority</label>
              <select
                value={newPriority}
                onChange={(e: any) => setNewPriority(e.target.value)}
                className="w-full p-2.5 bg-gray-50 dark:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-500 dark:text-white"
              >
                <option value="High">🔴 High Priority (Due Soon)</option>
                <option value="Medium">🟡 Medium Priority (Weekly Track)</option>
                <option value="Low">🔵 Low Priority (Flexible Outline)</option>
              </select>
            </div>

            <div className="md:col-span-2 space-y-1">
              <label className="font-semibold text-gray-500">Scope Notes / Deliverables Checklist</label>
              <textarea
                rows={2}
                value={newNotes}
                onChange={(e) => setNewNotes(e.target.value)}
                placeholder="Include key details, textbook page metrics, professor guidelines..."
                className="w-full p-2.5 bg-gray-50 dark:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-500 dark:text-white"
              />
            </div>

            <button
              type="submit"
              className="md:col-span-2 py-3 text-center text-white bg-blue-600 hover:bg-blue-700 font-semibold rounded-xl transition-colors cursor-pointer"
            >
              Add Project to Board
            </button>
          </form>
        </motion.div>
      )}

      {/* 3. TASK CARDS GRID LAYOUT */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredAssignments.length === 0 ? (
          <div className="col-span-full bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 p-16 text-center rounded-2xl text-gray-400">
            <CheckSquare className="w-12 h-12 mx-auto mb-2 text-gray-300 dark:text-gray-700" />
            No assignments match your criteria. Add one to start tracking your due dates!
          </div>
        ) : (
          filteredAssignments.map(asg => {
            const subject = subjects.find(s => s.id === asg.subjectId);
            return (
              <div
                key={asg.id}
                className="bg-white dark:bg-gray-900 rounded-2xl p-5 border border-gray-100 dark:border-gray-800 shadow-sm flex flex-col justify-between gap-4 hover:shadow-md transition-all"
              >
                {/* Header info */}
                <div className="space-y-2">
                  <div className="flex justify-between items-start gap-2">
                    <span 
                      className="text-[9px] font-mono uppercase font-bold tracking-wider truncate max-w-[150px]"
                      style={{ color: subject?.color || '#3b82f6' }}
                    >
                      {subject?.name || 'General Class'}
                    </span>
                    <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${getPriorityColor(asg.priority)}`}>
                      {asg.priority}
                    </span>
                  </div>

                  <h4 className="text-sm font-bold text-gray-950 dark:text-white line-clamp-2 leading-snug">
                    {asg.title}
                  </h4>

                  {asg.notes && (
                    <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-2 leading-relaxed bg-gray-50 dark:bg-gray-950/30 p-2 rounded-lg font-sans">
                      {asg.notes}
                    </p>
                  )}
                </div>

                {/* Slider / Status & Actions */}
                <div className="space-y-4 pt-2 border-t border-gray-50 dark:border-gray-850/50">
                  {/* Slider Progress */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between items-center text-[10px] font-mono text-gray-400">
                      <span>Task Progress</span>
                      <span className="font-bold text-gray-700 dark:text-gray-300">{asg.progress}%</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      step="10"
                      value={asg.progress}
                      onChange={(e) => onUpdateAssignment(asg.id, { progress: parseInt(e.target.value) })}
                      className="w-full h-1.5 bg-gray-100 dark:bg-gray-800 rounded-lg appearance-none cursor-pointer accent-blue-500 focus:outline-none"
                    />
                  </div>

                  {/* Actions & Deadline */}
                  <div className="flex items-center justify-between text-xs font-mono">
                    <div className="flex items-center gap-1 text-gray-400">
                      <Clock className="w-3.5 h-3.5 text-gray-400" />
                      <span className="text-[10px]">{asg.dueDate}</span>
                    </div>

                    <div className="flex items-center gap-2">
                      {/* Cycle Status Badge clicker */}
                      <button
                        onClick={() => handleStatusChange(asg.id, asg.status)}
                        className={`px-2.5 py-1 rounded-full text-[10px] font-semibold transition-colors flex items-center gap-1 hover:opacity-90 cursor-pointer ${getStatusColor(asg.status)}`}
                      >
                        {asg.status === 'Completed' && <CheckCircle className="w-3 h-3 fill-white stroke-emerald-500" />}
                        {asg.status}
                      </button>

                      {/* Delete */}
                      <button
                        onClick={() => onDeleteAssignment(asg.id)}
                        className="p-1.5 text-gray-300 hover:text-red-500 dark:text-gray-700 dark:hover:text-red-400 transition-colors cursor-pointer"
                        title="Delete Assignment"
                      >
                        <Trash2 className="w-4.5 h-4.5" />
                      </button>
                    </div>
                  </div>
                </div>

              </div>
            );
          })
        )}
      </div>

    </div>
  );
}
