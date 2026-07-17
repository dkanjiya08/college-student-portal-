import React, { useState, useEffect } from 'react';
import { UserProfile, Subject, StudyMaterial, Assignment, StudyPlan, ExamPrep, CalendarEvent, ForumPost, StudyGroup, DailyGoal, ChatMessage, AnalyticsTrend, RewardItem } from './types';
import DashboardTab from './components/DashboardTab';
import MaterialsTab from './components/MaterialsTab';
import AssignmentsTab from './components/AssignmentsTab';
import PlannerTab from './components/PlannerTab';
import ExamPrepTab from './components/ExamPrepTab';
import CalendarTab from './components/CalendarTab';
import AssistantTab from './components/AssistantTab';
import CollabTab from './components/CollabTab';
import GameTab from './components/GameTab';
import AnalyticsTab from './components/AnalyticsTab';
import TechDocs from './components/TechDocs';
import { 
  Sparkles, BookOpen, CheckSquare, Calendar, Users, Award, 
  TrendingUp, LogOut, Flame, Moon, Sun, MessageSquare, Menu, X, Notebook, Plus, Clock, Key, AlertCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// Hardcoded Mock Rewards list for the store
const MOCK_REWARDS: RewardItem[] = [
  { id: 'rew_1', title: 'Free Campus Cafe Latte', description: 'Enjoy a rich espresso latte on us at the student union cafe.', pointsCost: 150, category: 'food' },
  { id: 'rew_2', title: 'Library Reserve Seat Priority', description: 'Reserve a quiet study desk with premium monitors for 4 hours.', pointsCost: 300, category: 'campus' },
  { id: 'rew_3', title: 'Late Submission 24hr Extension', description: 'Apply a one-time 24-hour extension coupon to any non-exam project.', pointsCost: 500, category: 'academic' },
  { id: 'rew_4', title: 'StudySphere Scholar Hoodie', description: 'Get a limited edition academic tech fleece customized with your avatar.', pointsCost: 1200, category: 'merch' }
];

export default function App() {
  // Auth state
  const [token, setToken] = useState<string | null>(localStorage.getItem('token'));
  const [user, setUser] = useState<UserProfile | null>(null);
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authName, setAuthName] = useState('');
  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);

  // Layout navigation state
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);

  // Core Data sets
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [materials, setMaterials] = useState<StudyMaterial[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [goals, setGoals] = useState<DailyGoal[]>([]);
  const [planner, setPlanner] = useState<StudyPlan[]>([]);
  const [examPreps, setExamPreps] = useState<ExamPrep[]>([]);
  const [calendarEvents, setCalendarEvents] = useState<CalendarEvent[]>([]);
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [forumPosts, setForumPosts] = useState<ForumPost[]>([]);
  const [studyGroups, setStudyGroups] = useState<StudyGroup[]>([]);
  const [analyticsTrends, setAnalyticsTrends] = useState<AnalyticsTrend[]>([]);
  
  // Custom dialog logging states
  const [isStudyLogOpen, setIsStudyLogOpen] = useState(false);
  const [logSubjectId, setLogSubjectId] = useState('');
  const [logHours, setLogHours] = useState('');

  // Course subjects adding states
  const [isAddSubjOpen, setIsAddSubjOpen] = useState(false);
  const [newSubjName, setNewSubjName] = useState('');
  const [newSubjColor, setNewSubjColor] = useState('#3b82f6');
  const [newSubjTargetHours, setNewSubjTargetHours] = useState('15');

  const [leaderboard, setLeaderboard] = useState<any[]>([]);

  // 1. Fetch data Helper with Bearer authorization
  const fetchWithAuth = async (url: string, options: RequestInit = {}) => {
    const headers = {
      'Content-Type': 'application/json',
      ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
      ...options.headers,
    };
    const res = await fetch(url, { ...options, headers });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      throw new Error(data.error || `HTTP ${res.status}`);
    }
    return res.json();
  };

  // 2. Fetch all modules on token changes
  useEffect(() => {
    if (!token) {
      setUser(null);
      return;
    }

    const loadAllData = async () => {
      try {
        const userProfile = await fetchWithAuth('/api/auth/me');
        setUser(userProfile);

        // Fetch remaining datasets in parallel
        const [
          subjData, matData, asgData, goalData, planData, examData, evtData, chatData, forumData, groupData, trendData
        ] = await Promise.all([
          fetchWithAuth('/api/subjects'),
          fetchWithAuth('/api/materials'),
          fetchWithAuth('/api/assignments'),
          fetchWithAuth('/api/goals'),
          fetchWithAuth('/api/planner'),
          fetchWithAuth('/api/exam-prep'),
          fetchWithAuth('/api/events'),
          fetchWithAuth('/api/ai/chat'),
          fetchWithAuth('/api/collab/forum'),
          fetchWithAuth('/api/collab/groups'),
          fetchWithAuth('/api/analytics')
        ]);

        setSubjects(subjData);
        setMaterials(matData);
        setAssignments(asgData);
        setGoals(goalData);
        setPlanner(planData);
        setExamPreps(examData);
        setCalendarEvents(evtData);
        setChatHistory(chatData);
        setForumPosts(forumData);
        setStudyGroups(groupData);
        setAnalyticsTrends(trendData);

        if (subjData.length > 0) {
          setLogSubjectId(subjData[0].id);
        }

        // Generate simulated competitive leaderboard
        setLeaderboard([
          { rank: 1, name: 'Alice CS Master', points: 2150, level: 8, avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150' },
          { rank: 2, name: 'Bob Algorithm Dev', points: 1840, level: 7, avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150' },
          { rank: 3, name: userProfile.name, points: userProfile.totalPoints, level: userProfile.level, avatar: userProfile.avatar },
          { rank: 4, name: 'Charlie Calculus', points: 850, level: 4, avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150' },
          { rank: 5, name: 'Diana Web Dev', points: 640, level: 3, avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150' }
        ].sort((a, b) => b.points - a.points).map((item, idx) => ({ ...item, rank: idx + 1 })));

      } catch (err: any) {
        console.error('Boot loading failed:', err);
        // Clear expired tokens gracefully
        handleLogout();
      }
    };

    loadAllData();
  }, [token]);

  // Maintain leaderboard score updates based on user score
  useEffect(() => {
    if (!user) return;
    setLeaderboard(prev => prev.map(item => {
      if (item.name === user.name) {
        return { ...item, points: user.totalPoints, level: user.level };
      }
      return item;
    }).sort((a,b) => b.points - a.points).map((it, i) => ({ ...it, rank: i+1 })));
  }, [user?.totalPoints, user?.level]);

  // Dark Mode toggles
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  // Auth Submit
  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthLoading(true);

    try {
      if (isRegisterMode) {
        if (!authName || !authEmail || !authPassword) {
          throw new Error('All fields are required.');
        }
        const data = await fetch('/api/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name: authName, email: authEmail, password: authPassword })
        }).then(async r => {
          if (!r.ok) {
            const body = await r.json().catch(() => ({}));
            throw new Error(body.error || 'Registration failed');
          }
          return r.json();
        });

        localStorage.setItem('token', data.token);
        setToken(data.token);
      } else {
        if (!authEmail || !authPassword) {
          throw new Error('Please fill in email and password.');
        }
        const data = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: authEmail, password: authPassword })
        }).then(async r => {
          if (!r.ok) {
            const body = await r.json().catch(() => ({}));
            throw new Error(body.error || 'Login failed');
          }
          return r.json();
        });

        localStorage.setItem('token', data.token);
        setToken(data.token);
      }
    } catch (err: any) {
      setAuthError(err.message);
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
    setActiveTab('dashboard');
  };

  // 1. smart dashboard goals toggles
  const handleToggleGoal = async (id: string) => {
    try {
      const data = await fetchWithAuth(`/api/goals/${id}/toggle`, { method: 'POST' });
      setGoals(data.goals);
      setUser(data.user);
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddGoal = async (title: string, type: 'hours' | 'assignment' | 'revision' | 'custom') => {
    try {
      const newGoal = await fetchWithAuth('/api/goals', {
        method: 'POST',
        body: JSON.stringify({ title, type })
      });
      setGoals(prev => [...prev, newGoal]);
    } catch (err) {
      console.error(err);
    }
  };

  // 2. study materials uploads
  const handleAddMaterial = async (title: string, subjectId: string, content: string, tags: string[]) => {
    try {
      const data = await fetchWithAuth('/api/materials', {
        method: 'POST',
        body: JSON.stringify({ title, subjectId, content, tags, type: 'note' })
      });
      setMaterials(prev => [...prev, data.material]);
      setUser(data.user);
    } catch (err) {
      console.error(err);
    }
  };

  const handleTriggerAiAnalyze = async (id: string) => {
    try {
      const data = await fetchWithAuth(`/api/materials/${id}/ai-analyze`, { method: 'POST' });
      setMaterials(prev => prev.map(m => m.id === id ? data.material : m));
      setUser(data.user);
    } catch (err) {
      console.error(err);
    }
  };

  // 3. assignment workloads
  const handleAddAssignment = async (title: string, subjectId: string, dueDate: string, priority: 'High' | 'Medium' | 'Low', notes: string) => {
    try {
      const data = await fetchWithAuth('/api/assignments', {
        method: 'POST',
        body: JSON.stringify({ title, subjectId, dueDate, priority, notes })
      });
      setAssignments(prev => [...prev, data.assignment]);
      setUser(data.user);
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateAssignment = async (id: string, updates: Partial<Assignment>) => {
    try {
      const data = await fetchWithAuth(`/api/assignments/${id}`, {
        method: 'PUT',
        body: JSON.stringify(updates)
      });
      setAssignments(prev => prev.map(a => a.id === id ? data.assignment : a));
      setUser(data.user);
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteAssignment = async (id: string) => {
    try {
      await fetchWithAuth(`/api/assignments/${id}`, { method: 'DELETE' });
      setAssignments(prev => prev.filter(a => a.id !== id));
    } catch (err) {
      console.error(err);
    }
  };

  // 4. AI Study Planner
  const handleGeneratePlanner = async () => {
    try {
      const data = await fetchWithAuth('/api/planner/generate', { method: 'POST' });
      setPlanner(data.planner);
      setUser(data.user);
      // Fetch calendar events too since study slots were added!
      const evts = await fetchWithAuth('/api/events');
      setCalendarEvents(evts);
    } catch (err) {
      console.error(err);
    }
  };

  const handleTogglePlan = async (id: string) => {
    // Simply visual complete block toggle in database or mock points increase
    setPlanner(prev => prev.map(p => p.id === id ? { ...p, completed: !p.completed } : p));
    if (user) {
      setUser({ ...user, totalPoints: user.totalPoints + 15 });
    }
  };

  // 5. Exam Preparations Hub
  const handleAddExamPrep = async (subjectId: string, examDate: string, targetGrade: string, topics: any[]) => {
    try {
      const data = await fetchWithAuth('/api/exam-prep', {
        method: 'POST',
        body: JSON.stringify({ subjectId, examDate, targetGrade, topics })
      });
      setExamPreps(prev => [...prev, data]);
    } catch (err) {
      console.error(err);
    }
  };

  const handleGenerateQuiz = async (prepId: string) => {
    try {
      const data = await fetchWithAuth(`/api/exam-prep/${prepId}/generate-quiz`, { method: 'POST' });
      setExamPreps(prev => prev.map(p => p.id === prepId ? data.examPrep : p));
      setUser(data.user);
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateExamPrep = async (id: string, updates: Partial<ExamPrep>) => {
    // Simple mock confidence tracker save since it is locally computed
    setExamPreps(prev => prev.map(p => p.id === id ? { ...p, ...updates } : p));
  };

  // 6. Interactive calendar
  const handleAddCalendarEvent = async (title: string, type: 'exam' | 'assignment' | 'study-session' | 'other', date: string, time: string, subjectId?: string, description?: string) => {
    try {
      const evt = await fetchWithAuth('/api/events', {
        method: 'POST',
        body: JSON.stringify({ title, type, date, time, subjectId, description })
      });
      setCalendarEvents(prev => [...prev, evt]);
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteCalendarEvent = async (id: string) => {
    try {
      await fetchWithAuth(`/api/events/${id}`, { method: 'DELETE' });
      setCalendarEvents(prev => prev.filter(e => e.id !== id));
    } catch (err) {
      console.error(err);
    }
  };

  // 7. AI Chatbot
  const handleSendChatMessage = async (msg: string) => {
    try {
      const data = await fetchWithAuth('/api/ai/chat', {
        method: 'POST',
        body: JSON.stringify({ message: msg })
      });
      setChatHistory(prev => [...prev, ...data.chat]);
      setUser(data.user);
    } catch (err) {
      console.error(err);
    }
  };

  // 8. Collaboration Forums
  const handleAddForumPost = async (title: string, content: string, tags: string[]) => {
    try {
      const data = await fetchWithAuth('/api/collab/forum', {
        method: 'POST',
        body: JSON.stringify({ title, content, tags })
      });
      setForumPosts(prev => [data.post, ...prev]);
      setUser(data.user);
    } catch (err) {
      console.error(err);
    }
  };

  const handleReplyPost = async (postId: string, content: string) => {
    try {
      const data = await fetchWithAuth(`/api/collab/forum/${postId}/reply`, {
        method: 'POST',
        body: JSON.stringify({ content })
      });
      // Refresh forum posts list
      const forumData = await fetchWithAuth('/api/collab/forum');
      setForumPosts(forumData);
      setUser(data.user);
    } catch (err) {
      console.error(err);
    }
  };

  const handleLikePost = async (postId: string) => {
    try {
      const updatedPost = await fetchWithAuth(`/api/collab/forum/${postId}/like`, { method: 'POST' });
      setForumPosts(prev => prev.map(p => p.id === postId ? updatedPost : p));
    } catch (err) {
      console.error(err);
    }
  };

  // 9. Gamification rewards
  const handleRedeemReward = async (id: string) => {
    // Simply subtract from state locally to simulate coupon code buys
    const reward = MOCK_REWARDS.find(r => r.id === id);
    if (reward && user) {
      setUser({ ...user, totalPoints: Math.max(0, user.totalPoints - reward.pointsCost) });
    }
  };

  // 10. Study logs logging
  const handleLogStudySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!logSubjectId || !logHours) return;

    try {
      const data = await fetchWithAuth('/api/analytics/log-study', {
        method: 'POST',
        body: JSON.stringify({ subjectId: logSubjectId, hours: parseFloat(logHours) })
      });
      setSubjects(data.subjects);
      setUser(data.user);
      setAnalyticsTrends(data.trends);

      setLogHours('');
      setIsStudyLogOpen(false);
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddSubjectSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubjName.trim() || !newSubjTargetHours) return;

    try {
      const data = await fetchWithAuth('/api/subjects', {
        method: 'POST',
        body: JSON.stringify({
          name: newSubjName,
          color: newSubjColor,
          targetHours: parseFloat(newSubjTargetHours)
        })
      });
      setSubjects(prev => [...prev, data]);
      setLogSubjectId(data.id);
      
      setNewSubjName('');
      setIsAddSubjOpen(false);
    } catch (err) {
      console.error(err);
    }
  };

  // RENDER TABS DISPATCHER
  const renderActiveTab = () => {
    if (!user) return null;
    switch (activeTab) {
      case 'dashboard':
        return (
          <DashboardTab
            user={user}
            assignments={assignments}
            goals={goals}
            events={calendarEvents}
            subjects={subjects}
            onToggleGoal={handleToggleGoal}
            onAddGoal={handleAddGoal}
            onNavigateToTab={(tab) => setActiveTab(tab)}
          />
        );
      case 'materials':
        return (
          <MaterialsTab
            materials={materials}
            subjects={subjects}
            onAddMaterial={handleAddMaterial}
            onTriggerAiAnalyze={handleTriggerAiAnalyze}
          />
        );
      case 'assignments':
        return (
          <AssignmentsTab
            assignments={assignments}
            subjects={subjects}
            onAddAssignment={handleAddAssignment}
            onUpdateAssignment={handleUpdateAssignment}
            onDeleteAssignment={handleDeleteAssignment}
          />
        );
      case 'planner':
        return (
          <PlannerTab
            planner={planner}
            subjects={subjects}
            onGeneratePlanner={handleGeneratePlanner}
            onTogglePlan={handleTogglePlan}
          />
        );
      case 'exam-prep':
        return (
          <ExamPrepTab
            examPreps={examPreps}
            subjects={subjects}
            onAddExamPrep={handleAddExamPrep}
            onGenerateQuiz={handleGenerateQuiz}
            onUpdateExamPrep={handleUpdateExamPrep}
            userPoints={user.totalPoints}
          />
        );
      case 'calendar':
        return (
          <CalendarTab
            events={calendarEvents}
            subjects={subjects}
            onAddEvent={handleAddCalendarEvent}
            onDeleteEvent={handleDeleteCalendarEvent}
          />
        );
      case 'chat':
        return (
          <AssistantTab
            chatHistory={chatHistory}
            user={user}
            onSendChatMessage={handleSendChatMessage}
          />
        );
      case 'collab':
        return (
          <CollabTab
            posts={forumPosts}
            groups={studyGroups}
            userEmail={user.email}
            onAddPost={handleAddForumPost}
            onReplyPost={handleReplyPost}
            onLikePost={handleLikePost}
          />
        );
      case 'rewards':
        return (
          <GameTab
            user={user}
            rewards={MOCK_REWARDS}
            leaderboard={leaderboard}
            onRedeemReward={handleRedeemReward}
          />
        );
      case 'analytics':
        return (
          <AnalyticsTab
            subjects={subjects}
            assignments={assignments}
            trends={analyticsTrends}
            user={user}
          />
        );
      case 'tech-docs':
        return <TechDocs />;
      default:
        return <div>Tab not found</div>;
    }
  };

  // NAVIGATION ITEMS SIDEBAR
  const menuItems = [
    { id: 'dashboard', label: 'Smart Dashboard', icon: <Sparkles className="w-4.5 h-4.5" /> },
    { id: 'materials', label: 'Study Materials', icon: <BookOpen className="w-4.5 h-4.5" /> },
    { id: 'assignments', label: 'Assignment Tracker', icon: <CheckSquare className="w-4.5 h-4.5" /> },
    { id: 'planner', label: 'AI Study Planner', icon: <Notebook className="w-4.5 h-4.5" /> },
    { id: 'exam-prep', label: 'Exam Prep Hub', icon: <Award className="w-4.5 h-4.5" /> },
    { id: 'calendar', label: 'Academic Calendar', icon: <Calendar className="w-4.5 h-4.5" /> },
    { id: 'chat', label: 'AI Tutor Chat', icon: <MessageSquare className="w-4.5 h-4.5" /> },
    { id: 'collab', label: 'Student Forums', icon: <Users className="w-4.5 h-4.5" /> },
    { id: 'rewards', label: 'Rewards Hub', icon: <Flame className="w-4.5 h-4.5" /> },
    { id: 'analytics', label: 'Productivity Stats', icon: <TrendingUp className="w-4.5 h-4.5" /> },
    { id: 'tech-docs', label: 'Architecture Specs', icon: <Key className="w-4.5 h-4.5" /> }
  ];

  // 3. UNAUTHENTICATED ENTRANCE SCREEN
  if (!user) {
    return (
      <div className="min-h-screen bg-slate-550/50 bg-gradient-to-tr from-slate-50 via-blue-50/20 to-slate-100 flex flex-col justify-between p-6 dark:bg-gray-950 font-sans transition-colors duration-350">
        
        {/* Top welcome navigation header */}
        <div className="max-w-6xl w-full mx-auto flex justify-between items-center py-4">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-2xl bg-blue-600 flex items-center justify-center text-white shadow-md">
              <Sparkles className="w-5 h-5 fill-white" />
            </div>
            <span className="font-display font-extrabold text-xl tracking-tight text-gray-900 dark:text-white">StudySphere</span>
          </div>

          <button
            onClick={() => setIsDarkMode(!isDarkMode)}
            className="p-2.5 bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-xl text-gray-500 cursor-pointer shadow-sm"
          >
            {isDarkMode ? <Sun className="w-4.5 h-4.5" /> : <Moon className="w-4.5 h-4.5" />}
          </button>
        </div>

        {/* Central Auth Board */}
        <div className="max-w-md w-full mx-auto my-12 bg-white dark:bg-gray-900 p-8 rounded-3xl border border-gray-100 dark:border-gray-850 shadow-sm space-y-6">
          <div className="text-center space-y-1.5">
            <h2 className="text-2xl font-display font-extrabold tracking-tight text-gray-950 dark:text-white">
              {isRegisterMode ? 'Unlocking StudySphere' : 'Welcome back Scholar'}
            </h2>
            <p className="text-xs text-gray-400">
              {isRegisterMode ? 'Register your profile to orchestrate lectures & goals' : 'Login to resume peer lessons and score reward milestones'}
            </p>
          </div>

          <form onSubmit={handleAuthSubmit} className="space-y-4 text-xs">
            {isRegisterMode && (
              <div className="space-y-1">
                <label className="font-semibold text-gray-500">Student Name</label>
                <input
                  type="text"
                  required
                  value={authName}
                  onChange={(e) => setAuthName(e.target.value)}
                  placeholder="e.g., Alex Johnson"
                  className="w-full p-3 bg-gray-50 dark:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 dark:text-white"
                />
              </div>
            )}

            <div className="space-y-1">
              <label className="font-semibold text-gray-500">Academic Email</label>
              <input
                type="email"
                required
                value={authEmail}
                onChange={(e) => setAuthEmail(e.target.value)}
                placeholder="e.g., student@university.edu"
                className="w-full p-3 bg-gray-50 dark:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 dark:text-white"
              />
            </div>

            <div className="space-y-1">
              <label className="font-semibold text-gray-500">Passcode Key</label>
              <input
                type="password"
                required
                value={authPassword}
                onChange={(e) => setAuthPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full p-3 bg-gray-50 dark:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 dark:text-white"
              />
            </div>

            {authError && (
              <div className="p-3.5 bg-red-50/50 dark:bg-red-950/25 border border-red-200/50 dark:border-red-900/30 text-red-600 dark:text-red-400 font-medium rounded-xl leading-relaxed flex items-start gap-1.5">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{authError}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={authLoading}
              className="w-full py-3.5 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-semibold rounded-xl text-center transition-colors cursor-pointer"
            >
              {authLoading ? 'Signing in...' : isRegisterMode ? 'Formulate Account' : 'Authenticate Scholar Session'}
            </button>
          </form>

          {/* Toggle register vs login */}
          <div className="text-center pt-2">
            <button
              onClick={() => {
                setIsRegisterMode(!isRegisterMode);
                setAuthError(null);
              }}
              className="text-xs text-blue-600 dark:text-blue-400 hover:underline font-semibold cursor-pointer"
            >
              {isRegisterMode ? 'Already have an academic profile? Login' : 'Create a fresh college study account'}
            </button>
          </div>
        </div>

        {/* Footer info specs */}
        <div className="text-center text-[10px] text-gray-400 font-mono tracking-wide py-4">
          StudySphere Academic Full-Stack Environment • Built with React 19 & Gemini AI
        </div>
      </div>
    );
  }

  // 4. AUTHENTICATED WORKSPACE SHELL
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-gray-950 text-gray-800 dark:text-gray-100 font-sans flex flex-col md:flex-row transition-colors duration-250">
      
      {/* A. LEFT SIDEBAR MENU (Desktop) */}
      <aside className="hidden md:flex flex-col justify-between w-64 bg-white dark:bg-gray-900 border-r border-gray-150 dark:border-gray-850 p-5 shrink-0">
        <div className="space-y-6">
          {/* Title Branding */}
          <div className="flex items-center gap-2">
            <div className="w-8.5 h-8.5 rounded-xl bg-blue-600 flex items-center justify-center text-white">
              <Sparkles className="w-4.5 h-4.5 fill-white" />
            </div>
            <div>
              <span className="font-display font-extrabold text-md tracking-tight block">StudySphere</span>
              <span className="text-[9px] text-gray-400 font-mono block">Academic Companion</span>
            </div>
          </div>

          {/* Menu items */}
          <nav className="space-y-1">
            {menuItems.map(item => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 text-xs font-semibold rounded-xl transition-all cursor-pointer ${
                    isActive 
                      ? 'bg-blue-50/50 dark:bg-blue-950/30 text-blue-600 dark:text-blue-400 font-bold border-l-2 border-blue-500 pl-2' 
                      : 'text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-950 hover:text-gray-700'
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Actions */}
        <div className="space-y-3 pt-5 border-t border-gray-100 dark:border-gray-850">
          <div className="flex gap-2">
            <button
              onClick={() => setIsStudyLogOpen(true)}
              className="flex-1 py-2 text-center text-[10px] font-bold bg-blue-600 hover:bg-blue-700 text-white rounded-lg flex items-center justify-center gap-1 transition-colors cursor-pointer"
            >
              <Clock className="w-3.5 h-3.5" /> Log Study
            </button>
            <button
              onClick={() => setIsAddSubjOpen(true)}
              className="px-2 py-2 text-center bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 text-gray-600 dark:text-gray-300 rounded-lg transition-colors cursor-pointer"
              title="Add Subject Class"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>

          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-xl transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            Logout Account
          </button>
        </div>
      </aside>

      {/* B. MOBILE HEADER MENU BAR */}
      <header className="md:hidden bg-white dark:bg-gray-900 border-b border-gray-150 dark:border-gray-850 p-4 flex justify-between items-center shrink-0">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 bg-blue-600 rounded-lg flex items-center justify-center text-white">
            <Sparkles className="w-4 h-4 fill-white" />
          </div>
          <span className="font-display font-extrabold text-sm tracking-tight text-gray-950 dark:text-white">StudySphere</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsDarkMode(!isDarkMode)}
            className="p-1.5 hover:bg-gray-100 rounded text-gray-400"
          >
            {isDarkMode ? <Sun className="w-4.5 h-4.5" /> : <Moon className="w-4.5 h-4.5" />}
          </button>
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="p-1.5 hover:bg-gray-100 rounded text-gray-400"
          >
            {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </header>

      {/* Mobile Menu dropdown overlay drawer */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-850 p-4 space-y-4 text-xs font-medium"
          >
            <div className="grid grid-cols-2 gap-2">
              {menuItems.map(item => (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveTab(item.id);
                    setIsMobileMenuOpen(false);
                  }}
                  className={`flex items-center gap-2 p-2.5 rounded-xl border ${
                    activeTab === item.id 
                      ? 'bg-blue-50 border-blue-200 text-blue-600 font-bold' 
                      : 'border-transparent text-gray-500 hover:bg-gray-50'
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              ))}
            </div>

            <div className="flex gap-2 border-t border-gray-50 pt-3">
              <button
                onClick={() => {
                  setIsStudyLogOpen(true);
                  setIsMobileMenuOpen(false);
                }}
                className="flex-1 py-2 bg-blue-600 text-white rounded-xl text-center font-bold"
              >
                Log Hours Study
              </button>
              <button
                onClick={() => {
                  handleLogout();
                  setIsMobileMenuOpen(false);
                }}
                className="flex-1 py-2 bg-red-50 text-red-500 rounded-xl text-center font-bold"
              >
                Logout Account
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* C. MAIN WORKSPACE */}
      <main className="flex-1 flex flex-col min-w-0">
        
        {/* Top Header Information bar (Desktop) */}
        <div className="hidden md:flex justify-between items-center bg-white dark:bg-gray-900 px-6 py-4.5 border-b border-gray-150 dark:border-gray-850 shrink-0">
          <div className="flex items-center gap-1.5 text-xs text-gray-400 font-mono font-bold uppercase tracking-wider">
            <span>Course Workspace</span>
            <span>/</span>
            <span className="text-blue-500">{activeTab.replace('-', ' ')}</span>
          </div>

          <div className="flex items-center gap-4">
            {/* Quick Darkmode button */}
            <button
              onClick={() => setIsDarkMode(!isDarkMode)}
              className="p-2 border border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-950 text-gray-500 dark:text-gray-400 rounded-xl cursor-pointer"
              title="Toggle Dark Mode Theme"
            >
              {isDarkMode ? <Sun className="w-4.5 h-4.5" /> : <Moon className="w-4.5 h-4.5" />}
            </button>

            {/* Profile widget */}
            <div className="flex items-center gap-3">
              <div className="text-right">
                <div className="text-xs font-bold text-gray-900 dark:text-white leading-tight">{user.name}</div>
                <span className="text-[10px] text-gray-400 font-mono font-bold uppercase">Lvl {user.level} Scholar</span>
              </div>
              <img src={user.avatar} alt="Avatar" referrerPolicy="no-referrer" className="w-8.5 h-8.5 rounded-full border border-gray-100 shadow-sm" />
            </div>
          </div>
        </div>

        {/* Dynamic Inner Tab body */}
        <div className="flex-1 p-5 overflow-y-auto max-h-[calc(100vh-70px)]">
          {renderActiveTab()}
        </div>
      </main>

      {/* D. DIALOG MODAL: LOG STUDY HOURS */}
      {isStudyLogOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <motion.div
            initial={{ scale: 0.95 }}
            animate={{ scale: 1 }}
            className="bg-white dark:bg-gray-900 rounded-3xl p-6 border border-gray-100 dark:border-gray-800 shadow-xl max-w-sm w-full space-y-4"
          >
            <div className="flex justify-between items-center border-b border-gray-50 dark:border-gray-850 pb-2">
              <h3 className="font-display font-extrabold text-md text-gray-950 dark:text-white flex items-center gap-1.5">
                <Clock className="w-5 h-5 text-blue-500" />
                Log Daily Study Hours
              </h3>
              <button onClick={() => setIsStudyLogOpen(false)} className="text-gray-400 hover:text-gray-600 text-xs font-semibold">✕</button>
            </div>

            <form onSubmit={handleLogStudySubmit} className="space-y-4 text-xs">
              <div className="space-y-1">
                <label className="font-semibold text-gray-500">Select Subject Class</label>
                <select
                  value={logSubjectId}
                  onChange={(e) => setLogSubjectId(e.target.value)}
                  className="w-full p-2.5 bg-gray-50 dark:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-500 dark:text-white"
                >
                  {subjects.map(s => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-gray-500">Hours Studied</label>
                <input
                  type="number"
                  required
                  step="0.5"
                  min="0.5"
                  max="12"
                  value={logHours}
                  onChange={(e) => setLogHours(e.target.value)}
                  placeholder="e.g., 2.5"
                  className="w-full p-2.5 bg-gray-50 dark:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-500 dark:text-white"
                />
              </div>

              <div className="p-3 bg-blue-50/40 dark:bg-blue-950/20 rounded-xl text-[11px] leading-relaxed text-blue-700 dark:text-blue-400">
                ⭐ logging hours awards <span className="font-bold">15 reward points per hour</span> towards custom vouchers in the rewards shop!
              </div>

              <button
                type="submit"
                className="w-full py-2.5 text-center text-white bg-blue-600 hover:bg-blue-700 font-semibold rounded-xl transition-all cursor-pointer"
              >
                Log Study Hours
              </button>
            </form>
          </motion.div>
        </div>
      )}

      {/* E. DIALOG MODAL: ADD SUBJECT CLASS */}
      {isAddSubjOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <motion.div
            initial={{ scale: 0.95 }}
            animate={{ scale: 1 }}
            className="bg-white dark:bg-gray-900 rounded-3xl p-6 border border-gray-100 dark:border-gray-800 shadow-xl max-w-sm w-full space-y-4"
          >
            <div className="flex justify-between items-center border-b border-gray-50 dark:border-gray-850 pb-2">
              <h3 className="font-display font-extrabold text-md text-gray-950 dark:text-white flex items-center gap-1.5">
                <BookOpen className="w-5 h-5 text-blue-500" />
                Register Course Subject
              </h3>
              <button onClick={() => setIsAddSubjOpen(false)} className="text-gray-400 hover:text-gray-600 text-xs font-semibold">✕</button>
            </div>

            <form onSubmit={handleAddSubjectSubmit} className="space-y-4 text-xs">
              <div className="space-y-1">
                <label className="font-semibold text-gray-500">Course / Subject Name</label>
                <input
                  type="text"
                  required
                  value={newSubjName}
                  onChange={(e) => setNewSubjName(e.target.value)}
                  placeholder="e.g., CS 301: Advanced Databases"
                  className="w-full p-2.5 bg-gray-50 dark:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-500 dark:text-white font-medium"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label className="font-semibold text-gray-500">Theme Color</label>
                  <input
                    type="color"
                    required
                    value={newSubjColor}
                    onChange={(e) => setNewSubjColor(e.target.value)}
                    className="w-full h-10 p-1 bg-gray-50 dark:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded-xl focus:outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-gray-500">Target Semester Hours</label>
                  <input
                    type="number"
                    required
                    value={newSubjTargetHours}
                    onChange={(e) => setNewSubjTargetHours(e.target.value)}
                    className="w-full p-2.5 bg-gray-50 dark:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded-xl focus:outline-none dark:text-white"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 text-center text-white bg-blue-600 hover:bg-blue-700 font-semibold rounded-xl transition-all cursor-pointer"
              >
                Register Course
              </button>
            </form>
          </motion.div>
        </div>
      )}

    </div>
  );
}
