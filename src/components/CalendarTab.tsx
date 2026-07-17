import React, { useState } from 'react';
import { CalendarEvent, Subject } from '../types';
import { Calendar, Clock, Plus, Trash2, Tag, ChevronLeft, ChevronRight, HelpCircle } from 'lucide-react';
import { motion } from 'motion/react';

interface CalendarTabProps {
  events: CalendarEvent[];
  subjects: Subject[];
  onAddEvent: (title: string, type: 'exam' | 'assignment' | 'study-session' | 'other', date: string, time: string, subjectId?: string, description?: string) => Promise<void>;
  onDeleteEvent: (id: string) => Promise<void>;
}

export default function CalendarTab({
  events,
  subjects,
  onAddEvent,
  onDeleteEvent
}: CalendarTabProps) {
  // Use today's date context
  const today = new Date();
  const [currentYear, setCurrentYear] = useState(today.getFullYear());
  const [currentMonth, setCurrentMonth] = useState(today.getMonth()); // 0-11

  // State to add custom event
  const [isOpenAdd, setIsOpenAdd] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newType, setNewType] = useState<'exam' | 'assignment' | 'study-session' | 'other'>('study-session');
  const [newDate, setNewDate] = useState('');
  const [newTime, setNewTime] = useState('');
  const [newSubjId, setNewSubjId] = useState('');
  const [newDesc, setNewDesc] = useState('');

  const monthsList = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  // Simple Month date math
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  const firstDayIndex = new Date(currentYear, currentMonth, 1).getDay(); // Day of week (0-6)

  // Calendar cells builder
  const calendarCells: (number | null)[] = [];
  for (let i = 0; i < firstDayIndex; i++) {
    calendarCells.push(null);
  }
  for (let d = 1; d <= daysInMonth; d++) {
    calendarCells.push(d);
  }

  const handlePrevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear(prev => prev - 1);
    } else {
      setCurrentMonth(prev => prev - 1);
    }
  };

  const handleNextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear(prev => prev + 1);
    } else {
      setCurrentMonth(prev => prev + 1);
    }
  };

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newDate || !newTime) return;

    await onAddEvent(newTitle, newType, newDate, newTime, newSubjId || undefined, newDesc || undefined);
    
    setNewTitle('');
    setNewDate('');
    setNewTime('');
    setNewSubjId('');
    setNewDesc('');
    setIsOpenAdd(false);
  };

  // Helper to filter events on a specific day
  const getEventsForDay = (dayNum: number) => {
    const paddedMonth = String(currentMonth + 1).padStart(2, '0');
    const paddedDay = String(dayNum).padStart(2, '0');
    const dateStr = `${currentYear}-${paddedMonth}-${paddedDay}`;

    return events.filter(evt => evt.date === dateStr);
  };

  const getEventBadgeColor = (type: string) => {
    switch (type) {
      case 'exam': return 'bg-red-500 text-white';
      case 'assignment': return 'bg-purple-500 text-white';
      case 'study-session': return 'bg-blue-500 text-white';
      default: return 'bg-gray-500 text-white';
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 font-sans">
      
      {/* LEFT 2/3: CALENDAR WORKSPACE */}
      <div className="bg-white dark:bg-gray-900 rounded-2xl p-5 border border-gray-100 dark:border-gray-800 shadow-sm space-y-4 lg:col-span-2">
        {/* Month controls */}
        <div className="flex justify-between items-center pb-2">
          <div className="space-y-0.5">
            <h3 className="text-lg font-display font-extrabold text-gray-900 dark:text-white">
              {monthsList[currentMonth]} {currentYear}
            </h3>
            <span className="text-[10px] font-mono text-gray-400 uppercase tracking-wider block">Academic Planner Calendar</span>
          </div>

          <div className="flex items-center gap-1.5 bg-gray-50 dark:bg-gray-950 p-1 rounded-xl border border-gray-100 dark:border-gray-850">
            <button onClick={handlePrevMonth} className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg text-gray-500 transition-colors cursor-pointer">
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button onClick={handleNextMonth} className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg text-gray-500 transition-colors cursor-pointer">
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Calendar Grid */}
        <div className="grid grid-cols-7 gap-1.5 text-center">
          {/* Weekday Labels */}
          {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(w => (
            <div key={w} className="text-[10px] font-mono font-bold uppercase text-gray-400 py-1">{w}</div>
          ))}

          {/* Grid Cells */}
          {calendarCells.map((day, idx) => {
            const dayEvents = day ? getEventsForDay(day) : [];
            const isToday = day && today.getDate() === day && today.getMonth() === currentMonth && today.getFullYear() === currentYear;

            return (
              <div
                key={idx}
                className={`min-h-[75px] rounded-xl p-1.5 border flex flex-col justify-between transition-all ${
                  day 
                    ? isToday 
                      ? 'bg-blue-50/40 dark:bg-blue-950/20 border-blue-400 dark:border-blue-900' 
                      : 'bg-gray-50/50 dark:bg-gray-950/10 border-gray-100 dark:border-gray-850 hover:bg-gray-100/30'
                    : 'bg-transparent border-transparent'
                }`}
              >
                {day ? (
                  <>
                    <span className={`text-[10px] font-bold font-mono self-start ${isToday ? 'text-blue-600 dark:text-blue-400 bg-blue-100 dark:bg-blue-950 px-1.5 py-0.5 rounded-full' : 'text-gray-400'}`}>
                      {day}
                    </span>

                    {/* Events Mini List inside cell */}
                    <div className="space-y-1 mt-1 overflow-hidden">
                      {dayEvents.slice(0, 3).map(evt => (
                        <div
                          key={evt.id}
                          title={`${evt.title} (${evt.time})`}
                          className={`text-[8px] font-bold px-1 py-0.5 rounded truncate tracking-wide font-sans cursor-pointer ${getEventBadgeColor(evt.type)}`}
                        >
                          {evt.title}
                        </div>
                      ))}
                      {dayEvents.length > 3 && (
                        <div className="text-[7px] font-mono text-gray-400 text-center font-bold">+{dayEvents.length - 3} more</div>
                      )}
                    </div>
                  </>
                ) : null}
              </div>
            );
          })}
        </div>
      </div>

      {/* RIGHT 1/3: ADD EVENT & EVENTS INDEX LIST */}
      <div className="space-y-6">
        
        {/* Quick Add Event drawer */}
        <div className="bg-white dark:bg-gray-900 rounded-2xl p-5 border border-gray-100 dark:border-gray-800 shadow-sm space-y-4">
          <button
            onClick={() => setIsOpenAdd(!isOpenAdd)}
            className="w-full py-2.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <Plus className="w-4.5 h-4.5" />
            Schedule Custom Session
          </button>

          {isOpenAdd && (
            <form onSubmit={handleAddSubmit} className="space-y-3 text-xs pt-1 border-t border-gray-50 dark:border-gray-850">
              <div className="space-y-1">
                <label className="font-semibold text-gray-500">Event Title</label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g., Midterm revision study group"
                  className="w-full p-2.5 bg-gray-50 dark:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-500 dark:text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label className="font-semibold text-gray-500">Event Type</label>
                  <select
                    value={newType}
                    onChange={(e: any) => setNewType(e.target.value)}
                    className="w-full p-2.5 bg-gray-50 dark:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-500 dark:text-white"
                  >
                    <option value="study-session">Study Slot</option>
                    <option value="exam">Exam Date</option>
                    <option value="assignment">Deadline</option>
                    <option value="other">Other Activity</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-gray-500">Select Class</label>
                  <select
                    value={newSubjId}
                    onChange={(e) => setNewSubjId(e.target.value)}
                    className="w-full p-2.5 bg-gray-50 dark:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-500 dark:text-white"
                  >
                    <option value="">No Course</option>
                    {subjects.map(s => (
                      <option key={s.id} value={s.id}>{s.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label className="font-semibold text-gray-500">Scheduled Date</label>
                  <input
                    type="date"
                    required
                    value={newDate}
                    onChange={(e) => setNewDate(e.target.value)}
                    className="w-full p-2.5 bg-gray-50 dark:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-500 dark:text-white"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-gray-500">Daily Time</label>
                  <input
                    type="text"
                    required
                    value={newTime}
                    onChange={(e) => setNewTime(e.target.value)}
                    placeholder="e.g., 04:00 PM"
                    className="w-full p-2.5 bg-gray-50 dark:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-500 dark:text-white"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-gray-500">Brief Notes</label>
                <input
                  type="text"
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  placeholder="Goals, locations, or reminders..."
                  className="w-full p-2.5 bg-gray-50 dark:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-500 dark:text-white"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 text-center text-white bg-blue-600 hover:bg-blue-700 font-semibold rounded-xl transition-colors cursor-pointer"
              >
                Register Event
              </button>
            </form>
          )}
        </div>

        {/* Scheduled events index */}
        <div className="bg-white dark:bg-gray-900 rounded-2xl p-5 border border-gray-100 dark:border-gray-800 shadow-sm space-y-4">
          <h3 className="font-display font-bold text-gray-900 dark:text-white flex items-center justify-between">
            <span>Agenda Events ({events.length})</span>
            <span className="text-xs font-mono text-gray-400">Class Timetables</span>
          </h3>

          <div className="space-y-2.5 max-h-[290px] overflow-y-auto pr-1">
            {events.length === 0 ? (
              <div className="text-center py-12 text-gray-400 text-xs">
                No events schedule. Add an exam profile, generate an AI schedule, or add manual sessions.
              </div>
            ) : (
              events.map(evt => {
                const subject = subjects.find(s => s.id === evt.subjectId);
                return (
                  <div
                    key={evt.id}
                    className="p-3 bg-gray-50 dark:bg-gray-950 border border-gray-100 dark:border-gray-850 rounded-xl space-y-2 relative group hover:border-gray-200 transition-colors"
                  >
                    {/* Delete action */}
                    <button
                      onClick={() => onDeleteEvent(evt.id)}
                      className="absolute right-2 top-2 p-1 text-gray-300 hover:text-red-500 dark:text-gray-700 dark:hover:text-red-400 transition-colors cursor-pointer"
                      title="Delete Agenda Item"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>

                    <div className="space-y-1">
                      <div className="flex gap-1.5 items-center">
                        <span className={`w-1.5 h-1.5 rounded-full ${evt.type === 'exam' ? 'bg-red-500' : evt.type === 'assignment' ? 'bg-purple-500' : 'bg-blue-500'}`} />
                        <span className="text-xs font-bold text-gray-800 dark:text-gray-200 line-clamp-1 pr-6">{evt.title}</span>
                      </div>

                      {evt.description && (
                        <p className="text-[11px] text-gray-500 dark:text-gray-400 line-clamp-1 leading-normal font-sans">
                          {evt.description}
                        </p>
                      )}
                    </div>

                    <div className="flex justify-between items-center text-[9px] font-mono text-gray-400 pt-1.5 border-t border-gray-100 dark:border-gray-900">
                      <span className="truncate max-w-[120px]" style={{ color: subject?.color }}>{subject?.name || 'Class Agenda'}</span>
                      <span className="shrink-0">{evt.date} @ {evt.time}</span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

      </div>

    </div>
  );
}
