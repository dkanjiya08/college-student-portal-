export interface UserProfile {
  id: string;
  name: string;
  email: string;
  avatar: string;
  streakDays: number;
  totalPoints: number;
  badges: string[];
  level: number;
  xp: number; // Experience points within the current level
  lastActiveDate?: string;
  academicScore: number; // 0 to 100 representing dynamic productivity score
}

export interface RewardItem {
  id: string;
  title: string;
  description: string;
  pointsCost: number;
  category: string;
}

export interface Subject {
  id: string;
  name: string;
  color: string;
  targetHours: number;
  completedHours: number;
}

export interface StudyMaterial {
  id: string;
  title: string;
  subjectId: string;
  type: 'note' | 'pdf' | 'image' | 'link' | 'video';
  content: string;
  summary?: string;
  keyPoints?: string[];
  tags: string[];
  dateAdded: string;
  fileSize?: string;
  fileUrl?: string;
}

export interface Assignment {
  id: string;
  title: string;
  subjectId: string;
  dueDate: string;
  priority: 'High' | 'Medium' | 'Low';
  status: 'Pending' | 'In Progress' | 'Completed';
  progress: number; // 0 to 100
  notes?: string;
}

export interface StudyPlan {
  id: string;
  subjectId: string;
  title: string;
  date: string;
  time: string;
  durationMinutes: number;
  completed: boolean;
  topic: string;
  recommendationReason?: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctAnswer: number; // Index 0-3
  explanation: string;
}

export interface ExamPrep {
  id: string;
  subjectId: string;
  examDate: string;
  targetGrade: string;
  topics: { name: string; confidence: 'High' | 'Medium' | 'Low' }[];
  quizQuestions: QuizQuestion[];
  isCompleted: boolean;
}

export interface CalendarEvent {
  id: string;
  title: string;
  type: 'exam' | 'assignment' | 'study-session' | 'other';
  date: string; // YYYY-MM-DD
  time: string;
  durationMinutes?: number;
  subjectId?: string;
  description?: string;
}

export interface ForumReply {
  id: string;
  content: string;
  authorName: string;
  authorAvatar: string;
  timestamp: string;
}

export interface ForumPost {
  id: string;
  title: string;
  content: string;
  authorName: string;
  authorAvatar: string;
  timestamp: string;
  replies: ForumReply[];
  likes: number;
  likedBy: string[]; // List of userEmails who liked it
  tags: string[];
}

export interface StudyGroup {
  id: string;
  name: string;
  subject: string;
  membersCount: number;
  activeVideoCall: boolean;
  description: string;
}

export interface DailyGoal {
  id: string;
  title: string;
  completed: boolean;
  type: 'hours' | 'assignment' | 'revision' | 'custom';
}

export interface AnalyticsTrend {
  date: string; // YYYY-MM-DD
  hoursStudied: number;
  tasksCompleted: number;
  productivityScore: number;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  content: string;
  timestamp: string;
}
