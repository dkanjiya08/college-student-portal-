import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import {
  UserProfile,
  Subject,
  StudyMaterial,
  Assignment,
  StudyPlan,
  ExamPrep,
  CalendarEvent,
  ForumPost,
  ForumReply,
  StudyGroup,
  DailyGoal,
  AnalyticsTrend,
  ChatMessage
} from './src/types';

interface DatabaseSchema {
  users: Record<string, UserProfile & { passwordHash: string }>;
  subjects: Record<string, Subject[]>; // Keyed by userEmail
  materials: Record<string, StudyMaterial[]>; // Keyed by userEmail
  assignments: Record<string, Assignment[]>; // Keyed by userEmail
  planner: Record<string, StudyPlan[]>; // Keyed by userEmail
  examPrep: Record<string, ExamPrep[]>; // Keyed by userEmail
  events: Record<string, CalendarEvent[]>; // Keyed by userEmail
  forumPosts: ForumPost[];
  studyGroups: StudyGroup[];
  dailyGoals: Record<string, DailyGoal[]>; // Keyed by userEmail
  analyticsTrends: Record<string, AnalyticsTrend[]>; // Keyed by userEmail
  chatHistory: Record<string, ChatMessage[]>; // Keyed by userEmail
}

const DB_PATH = path.join(process.cwd(), 'db.json');

// Mock content for materials seed
const ALGORITHMS_NOTE = `Introduction to Big O Notation and Algorithm Analysis.
Algorithms can be analyzed for time complexity and space complexity. 
Key growth rates:
1. O(1) - Constant time
2. O(log n) - Logarithmic time (e.g., Binary Search)
3. O(n) - Linear time (e.g., Single loop traversal)
4. O(n log n) - Linearithmic time (e.g., Merge Sort, Quick Sort)
5. O(n^2) - Quadratic time (e.g., Bubble Sort, Insertion Sort)

Sorting Algorithms Overview:
- Merge Sort: Divide and conquer strategy. Split list in half, recursively sort, then merge. Worst-case and best-case are O(n log n). Space complexity O(n).
- Quick Sort: Pivot selection, partition array. Average complexity O(n log n), worst-case O(n^2). Memory efficient O(log n) stack space.`;

const INTERNET_TECH_NOTE = `How Web Browsers and Servers Communicate over HTTP/HTTPS:
HTTP (Hypertext Transfer Protocol) is an application-layer protocol for transmitting hypermedia documents. It follows a classical Client-Server model.

Key Concepts:
- TCP/IP Handshake: Establish a secure connection via three-way handshake (SYN, SYN-ACK, ACK).
- DNS Lookup: Resolves human-readable domain names (e.g., google.com) to IP addresses.
- HTTP Request Methods: GET (retrieve data), POST (submit content), PUT (replace data), DELETE (remove data).
- HTTP Status Codes: 200 OK (Success), 301 Moved Permanently (Redirect), 400 Bad Request, 401 Unauthorized, 404 Not Found, 500 Internal Server Error.`;

function getInitialDB(): DatabaseSchema {
  return {
    users: {
      'test@example.com': {
        id: 'user_1',
        name: 'Alex Mercer',
        email: 'test@example.com',
        passwordHash: crypto.createHash('sha256').update('password123').digest('hex'),
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
        streakDays: 5,
        totalPoints: 340,
        badges: ['Daily Explorer', 'Quiz Master', 'Study Warrior'],
        level: 2,
        xp: 120,
        academicScore: 82,
        lastActiveDate: new Date().toISOString().split('T')[0]
      }
    },
    subjects: {
      'test@example.com': [
        { id: 'subj_1', name: 'CS 301: Data Structures & Algorithms', color: '#3b82f6', targetHours: 30, completedHours: 14 },
        { id: 'subj_2', name: 'CS 310: Web Development Foundations', color: '#10b981', targetHours: 25, completedHours: 18 },
        { id: 'subj_3', name: 'MATH 240: Linear Algebra', color: '#ec4899', targetHours: 20, completedHours: 8 },
        { id: 'subj_4', name: 'CS 320: Database Management Systems', color: '#f59e0b', targetHours: 24, completedHours: 12 }
      ]
    },
    materials: {
      'test@example.com': [
        {
          id: 'mat_1',
          title: 'Big O Cheat Sheet & Sorting Guide',
          subjectId: 'subj_1',
          type: 'note',
          content: ALGORITHMS_NOTE,
          summary: 'A reference sheet summarizing algorithm analysis metrics and common sorting complexities like Merge Sort (O(n log n)) and Quick Sort (O(n log n) average, O(n^2) worst case).',
          keyPoints: [
            'Big O represents the upper bound runtime complexity of an algorithm.',
            'O(log n) is logarithmic and highly efficient, seen in binary searches.',
            'Merge Sort operates consistently in O(n log n) but demands O(n) temporary space.',
            'Quick Sort is highly popular due to low memory overhead but has an O(n^2) worst-case threat.'
          ],
          tags: ['Big-O', 'Sorting', 'CS301'],
          dateAdded: '2026-07-10',
          fileSize: '4.5 KB'
        },
        {
          id: 'mat_2',
          title: 'HTTP Protocol and Browser Mechanics',
          subjectId: 'subj_2',
          type: 'note',
          content: INTERNET_TECH_NOTE,
          summary: 'An architectural overview of the classical client-server model, HTTP methods, DNS resolution procedures, and status code systems.',
          keyPoints: [
            'HTTP stands for Hypertext Transfer Protocol and is stateless by design.',
            'TCP/IP requires a 3-way handshake (SYN, SYN-ACK, ACK) before routing assets.',
            '4xx statuses represent client failures while 5xx statuses denote server errors.'
          ],
          tags: ['Web-Basics', 'HTTP', 'CS310'],
          dateAdded: '2026-07-12',
          fileSize: '3.1 KB'
        }
      ]
    },
    assignments: {
      'test@example.com': [
        {
          id: 'asg_1',
          title: 'Implement Red-Black Tree Balancing',
          subjectId: 'subj_1',
          dueDate: '2026-07-21',
          priority: 'High',
          status: 'In Progress',
          progress: 60,
          notes: 'Write unit tests to verify double-red conflicts are correctly resolved via rotations.'
        },
        {
          id: 'asg_2',
          title: 'Responsive Portfolio Page Layout',
          subjectId: 'subj_2',
          dueDate: '2026-07-25',
          priority: 'Medium',
          status: 'Pending',
          progress: 0,
          notes: 'Use Tailwind CSS breakpoints. Optimize image loading speeds.'
        },
        {
          id: 'asg_3',
          title: 'Eigenspaces and Diagonalization Problem Set',
          subjectId: 'subj_3',
          dueDate: '2026-07-19',
          priority: 'High',
          status: 'Completed',
          progress: 100,
          notes: 'Submit scanned PDF via student portal.'
        }
      ]
    },
    planner: {
      'test@example.com': [
        {
          id: 'plan_1',
          subjectId: 'subj_1',
          title: 'Deep Dive: Tree Rotations',
          date: '2026-07-18',
          time: '14:00',
          durationMinutes: 60,
          completed: false,
          topic: 'Red-Black tree rotations and recoloring logic.',
          recommendationReason: 'Prep for upcoming assignment deadline on July 21st.'
        },
        {
          id: 'plan_2',
          subjectId: 'subj_2',
          title: 'HTML & CSS Review',
          date: '2026-07-18',
          time: '16:30',
          durationMinutes: 45,
          completed: false,
          topic: 'CSS Flexbox and Grid layouts.',
          recommendationReason: 'Build foundational confidence before launching Portfolio project.'
        }
      ]
    },
    examPrep: {
      'test@example.com': [
        {
          id: 'prep_1',
          subjectId: 'subj_1',
          examDate: '2026-07-28',
          targetGrade: 'A',
          topics: [
            { name: 'Big O Complexity Bounds', confidence: 'High' },
            { name: 'Self-Balancing Trees (AVL, Red-Black)', confidence: 'Low' },
            { name: 'Graph Traversals (DFS, BFS)', confidence: 'Medium' }
          ],
          quizQuestions: [
            {
              id: 'q_1',
              question: 'What is the worst-case time complexity of Quick Sort?',
              options: ['O(n)', 'O(n log n)', 'O(n^2)', 'O(log n)'],
              correctAnswer: 2,
              explanation: 'In the absolute worst case, where pivot selection splits the array highly unevenly (e.g., sorted array with first element pivot), Quick Sort performs in O(n^2).'
            },
            {
              id: 'q_2',
              question: 'Which tree structure guarantees a height of O(log n)?',
              options: ['Binary Search Tree', 'Red-Black Tree', 'Splay Tree', 'Heap'],
              correctAnswer: 1,
              explanation: 'A Red-Black tree is a self-balancing binary search tree that guarantees logarithmic height, ensuring O(log n) search, insertion, and deletions.'
            }
          ],
          isCompleted: false
        }
      ]
    },
    events: {
      'test@example.com': [
        {
          id: 'evt_1',
          title: 'Linear Algebra Problem Set Due',
          type: 'assignment',
          date: '2026-07-19',
          time: '11:59 PM',
          subjectId: 'subj_3',
          description: 'Upload scans before midnight.'
        },
        {
          id: 'evt_2',
          title: 'CS 301 Balancing Assignment',
          type: 'assignment',
          date: '2026-07-21',
          time: '04:00 PM',
          subjectId: 'subj_1',
          description: 'Submit balance code and output graphs.'
        },
        {
          id: 'evt_3',
          title: 'Midterm Review study session',
          type: 'study-session',
          date: '2026-07-20',
          time: '02:00 PM',
          durationMinutes: 120,
          subjectId: 'subj_1',
          description: 'Meet in Group Study Room 4 to go over tree questions.'
        }
      ]
    },
    forumPosts: [
      {
        id: 'post_1',
        title: 'Simplifying Eigenspace Calculations?',
        content: 'Hey everyone, I am preparing for the Linear Algebra quiz and keep messing up the characteristic equation calculations for 3x3 matrices. Does anyone have a trick or shortcut to keep from making algebra errors?',
        authorName: 'Sarah Jenkins',
        authorAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
        timestamp: '2026-07-16T10:30:00.000Z',
        likes: 4,
        likedBy: [],
        tags: ['Linear-Algebra', 'Calculus', 'ExamPrep'],
        replies: [
          {
            id: 'rep_1',
            content: 'Always double-check the diagonal multiplication! Also, if the matrix is upper or lower triangular, the eigenvalues are simply the diagonal entries. It saves a ton of calculation.',
            authorName: 'John Doe',
            authorAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
            timestamp: '2026-07-16T11:15:00.000Z'
          }
        ]
      },
      {
        id: 'post_2',
        title: 'Helpful Resource for Red-Black Tree Rotations',
        content: 'I found this interactive website that lets you visualize rotations step-by-step. It really helped me understand how left and right rotations maintain balance. Link: visualgo.net/en/bst',
        authorName: 'Alex Mercer',
        authorAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
        timestamp: '2026-07-15T15:20:00.000Z',
        likes: 12,
        likedBy: ['test@example.com'],
        tags: ['CS301', 'Data-Structures', 'Visuals'],
        replies: [
          {
            id: 'rep_2',
            content: 'Wow this is incredibly helpful! Thanks for sharing, saved me a bunch of hours!',
            authorName: 'Sarah Jenkins',
            authorAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
            timestamp: '2026-07-15T16:05:00.000Z'
          }
        ]
      }
    ],
    studyGroups: [
      { id: 'grp_1', name: 'CS 301: Deep Learners', subject: 'CS 301 Algorithms', membersCount: 14, activeVideoCall: true, description: 'Bi-weekly study group covering tree rotations, graphs, and dynamic programming algorithms.' },
      { id: 'grp_2', name: 'Web Dev Frontenders', subject: 'CS 310 Web Foundations', membersCount: 8, activeVideoCall: false, description: 'Collaborative project brainstorming, UI/UX feedback, and code sharing.' },
      { id: 'grp_3', name: 'Linear Algebra Warriors', subject: 'MATH 240 Algebra', membersCount: 19, activeVideoCall: false, description: 'Problem set review, eigenvalue practice, and general exam preparation.' }
    ],
    dailyGoals: {
      'test@example.com': [
        { id: 'goal_1', title: 'Study for 2 hours', completed: true, type: 'hours' },
        { id: 'goal_2', title: 'Update balancing assignment progress', completed: false, type: 'assignment' },
        { id: 'goal_3', title: 'Review 1 Big O sorting note', completed: true, type: 'revision' }
      ]
    },
    analyticsTrends: {
      'test@example.com': [
        { date: '2026-07-11', hoursStudied: 2.5, tasksCompleted: 1, productivityScore: 70 },
        { date: '2026-07-12', hoursStudied: 4.0, tasksCompleted: 3, productivityScore: 85 },
        { date: '2026-07-13', hoursStudied: 1.5, tasksCompleted: 0, productivityScore: 50 },
        { date: '2026-07-14', hoursStudied: 3.5, tasksCompleted: 2, productivityScore: 80 },
        { date: '2026-07-15', hoursStudied: 5.0, tasksCompleted: 4, productivityScore: 95 },
        { date: '2026-07-16', hoursStudied: 3.0, tasksCompleted: 2, productivityScore: 78 },
        { date: '2026-07-17', hoursStudied: 2.0, tasksCompleted: 1, productivityScore: 82 }
      ]
    },
    chatHistory: {
      'test@example.com': [
        { id: 'ch_1', sender: 'ai', content: 'Hi! I am your StudySphere Academic Assistant. I can help you summarize study notes, generate flashcards, create custom quizzes, or explain complex syllabus topics. What subject are we focusing on today?', timestamp: new Date().toISOString() }
      ]
    }
  };
}

export class DBStore {
  private data: DatabaseSchema;

  constructor() {
    this.data = this.load();
  }

  private load(): DatabaseSchema {
    try {
      if (fs.existsSync(DB_PATH)) {
        const fileContent = fs.readFileSync(DB_PATH, 'utf-8');
        return JSON.parse(fileContent);
      }
    } catch (e) {
      console.error('Failed to parse database, resetting...', e);
    }
    const initial = getInitialDB();
    this.save(initial);
    return initial;
  }

  private save(dataToSave?: DatabaseSchema): void {
    try {
      fs.writeFileSync(DB_PATH, JSON.stringify(dataToSave || this.data, null, 2), 'utf-8');
    } catch (e) {
      console.error('Failed to write database file', e);
    }
  }

  public getData(): DatabaseSchema {
    return this.data;
  }

  public getUserByEmail(email: string) {
    return this.data.users[email.toLowerCase()];
  }

  public createUser(email: string, name: string, passwordHash: string): UserProfile {
    const formattedEmail = email.toLowerCase();
    const newUser: UserProfile = {
      id: 'user_' + Math.random().toString(36).substr(2, 9),
      name,
      email: formattedEmail,
      avatar: `https://api.dicebear.com/7.x/adventurer/svg?seed=${encodeURIComponent(name)}`,
      streakDays: 1,
      totalPoints: 50, // Register bonus
      badges: ['Early Bird'],
      level: 1,
      xp: 0,
      academicScore: 70,
      lastActiveDate: new Date().toISOString().split('T')[0]
    };

    this.data.users[formattedEmail] = {
      ...newUser,
      passwordHash
    };

    // Initialize collections for user
    this.data.subjects[formattedEmail] = [
      { id: 'subj_' + Math.random().toString(36).substr(2, 9), name: 'General Studies', color: '#10b981', targetHours: 10, completedHours: 0 }
    ];
    this.data.materials[formattedEmail] = [];
    this.data.assignments[formattedEmail] = [];
    this.data.planner[formattedEmail] = [];
    this.data.examPrep[formattedEmail] = [];
    this.data.events[formattedEmail] = [];
    this.data.dailyGoals[formattedEmail] = [
      { id: 'goal_init_1', title: 'Log 1 hour of study', completed: false, type: 'hours' },
      { id: 'goal_init_2', title: 'Add a study note', completed: false, type: 'revision' }
    ];
    this.data.analyticsTrends[formattedEmail] = [
      { date: new Date().toISOString().split('T')[0], hoursStudied: 0, tasksCompleted: 0, productivityScore: 70 }
    ];
    this.data.chatHistory[formattedEmail] = [
      { id: 'ch_init', sender: 'ai', content: `Hello ${name}! Welcome to StudySphere. I am your academic AI assistant. Upload your class notes or files, and let's turn them into summaries, practice flashcards, and personalized quizzes!`, timestamp: new Date().toISOString() }
    ];

    this.save();
    return newUser;
  }

  public updateUserPointsAndStreak(email: string, pointsEarned: number, logStudiedHours: number = 0): UserProfile {
    const user = this.getUserByEmail(email);
    if (!user) throw new Error('User not found');

    user.totalPoints += pointsEarned;
    
    // Level calculation (e.g. 200 points per level)
    const newLevel = Math.max(1, Math.floor(user.totalPoints / 200) + 1);
    if (newLevel > user.level) {
      user.level = newLevel;
      if (!user.badges.includes('Scholar Level ' + newLevel)) {
        user.badges.push('Scholar Level ' + newLevel);
      }
    }

    // Check achievement badges
    if (user.totalPoints >= 500 && !user.badges.includes('Study Master')) {
      user.badges.push('Study Master');
    }

    // Streak checking
    const today = new Date().toISOString().split('T')[0];
    const lastActive = user.lastActiveDate;
    if (lastActive) {
      const lastDate = new Date(lastActive);
      const currentDate = new Date(today);
      const diffTime = Math.abs(currentDate.getTime() - lastDate.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      
      if (diffDays === 1) {
        user.streakDays += 1;
        if (user.streakDays >= 7 && !user.badges.includes('7-Day Streak')) {
          user.badges.push('7-Day Streak');
        }
      } else if (diffDays > 1) {
        user.streakDays = 1; // reset streak
      }
    } else {
      user.streakDays = 1;
    }
    user.lastActiveDate = today;

    // Log studey hours and update productivity score
    if (logStudiedHours > 0) {
      const trends = this.getAnalyticsTrends(email);
      const trendToday = trends.find(t => t.date === today);
      if (trendToday) {
        trendToday.hoursStudied += logStudiedHours;
        trendToday.productivityScore = Math.min(100, Math.floor(trendToday.productivityScore + logStudiedHours * 5));
      } else {
        trends.push({
          date: today,
          hoursStudied: logStudiedHours,
          tasksCompleted: 0,
          productivityScore: Math.min(100, 70 + Math.floor(logStudiedHours * 5))
        });
      }
      this.recalculateAcademicScore(email);
    }

    this.save();
    return user;
  }

  public recalculateAcademicScore(email: string) {
    const user = this.getUserByEmail(email);
    if (!user) return;

    const materials = this.getMaterials(email).length;
    const assignments = this.getAssignments(email);
    const completedAsg = assignments.filter(a => a.status === 'Completed').length;
    const goals = this.getDailyGoals(email);
    const completedGoals = goals.filter(g => g.completed).length;

    const completionRate = assignments.length > 0 ? (completedAsg / assignments.length) : 1;
    const goalRate = goals.length > 0 ? (completedGoals / goals.length) : 1;

    // Dynamic Academic Score
    const baseScore = 60;
    const asgBonus = Math.floor(completionRate * 20);
    const goalBonus = Math.floor(goalRate * 10);
    const materialBonus = Math.min(10, materials * 2);
    
    user.academicScore = Math.min(100, baseScore + asgBonus + goalBonus + materialBonus);
    this.save();
  }

  // Subjects
  public getSubjects(email: string): Subject[] {
    return this.data.subjects[email.toLowerCase()] || [];
  }

  public addSubject(email: string, name: string, color: string, targetHours: number): Subject {
    const subjects = this.getSubjects(email);
    const newSubj: Subject = {
      id: 'subj_' + Math.random().toString(36).substr(2, 9),
      name,
      color,
      targetHours,
      completedHours: 0
    };
    subjects.push(newSubj);
    this.save();
    return newSubj;
  }

  // Study Materials
  public getMaterials(email: string): StudyMaterial[] {
    return this.data.materials[email.toLowerCase()] || [];
  }

  public addMaterial(email: string, material: Omit<StudyMaterial, 'id' | 'dateAdded'>): StudyMaterial {
    const materials = this.getMaterials(email);
    const newMat: StudyMaterial = {
      ...material,
      id: 'mat_' + Math.random().toString(36).substr(2, 9),
      dateAdded: new Date().toISOString().split('T')[0]
    };
    materials.push(newMat);
    this.updateUserPointsAndStreak(email, 15); // Add material awards 15 pts
    this.recalculateAcademicScore(email);
    this.save();
    return newMat;
  }

  public updateMaterial(email: string, id: string, updates: Partial<StudyMaterial>): StudyMaterial {
    const materials = this.getMaterials(email);
    const idx = materials.findIndex(m => m.id === id);
    if (idx === -1) throw new Error('Material not found');
    materials[idx] = { ...materials[idx], ...updates };
    this.save();
    return materials[idx];
  }

  // Assignments
  public getAssignments(email: string): Assignment[] {
    return this.data.assignments[email.toLowerCase()] || [];
  }

  public addAssignment(email: string, asg: Omit<Assignment, 'id' | 'progress'>): Assignment {
    const assignments = this.getAssignments(email);
    const newAsg: Assignment = {
      ...asg,
      id: 'asg_' + Math.random().toString(36).substr(2, 9),
      progress: asg.status === 'Completed' ? 100 : asg.status === 'In Progress' ? 50 : 0
    };
    assignments.push(newAsg);
    
    // Add assignment to Calendar Events as well!
    this.addCalendarEvent(email, {
      title: `Assignment: ${asg.title}`,
      type: 'assignment',
      date: asg.dueDate,
      time: '11:59 PM',
      subjectId: asg.subjectId,
      description: asg.notes || 'Deadline reminder'
    });

    this.recalculateAcademicScore(email);
    this.save();
    return newAsg;
  }

  public updateAssignment(email: string, id: string, updates: Partial<Assignment>): Assignment {
    const assignments = this.getAssignments(email);
    const idx = assignments.findIndex(a => a.id === id);
    if (idx === -1) throw new Error('Assignment not found');
    
    const wasCompleted = assignments[idx].status === 'Completed';
    const updated = { ...assignments[idx], ...updates };
    
    if (updates.status) {
      updated.progress = updates.status === 'Completed' ? 100 : updates.status === 'In Progress' ? 50 : 0;
    } else if (updates.progress !== undefined) {
      updated.status = updates.progress === 100 ? 'Completed' : updates.progress > 0 ? 'In Progress' : 'Pending';
    }

    assignments[idx] = updated;

    if (updated.status === 'Completed' && !wasCompleted) {
      this.updateUserPointsAndStreak(email, 50); // Completion rewards 50 points!
      // Update analytics task log
      const today = new Date().toISOString().split('T')[0];
      const trends = this.getAnalyticsTrends(email);
      const trendToday = trends.find(t => t.date === today);
      if (trendToday) {
        trendToday.tasksCompleted += 1;
      }
    }

    this.recalculateAcademicScore(email);
    this.save();
    return updated;
  }

  public deleteAssignment(email: string, id: string): void {
    const assignments = this.getAssignments(email);
    const filtered = assignments.filter(a => a.id !== id);
    this.data.assignments[email.toLowerCase()] = filtered;
    this.recalculateAcademicScore(email);
    this.save();
  }

  // Daily Goals
  public getDailyGoals(email: string): DailyGoal[] {
    return this.data.dailyGoals[email.toLowerCase()] || [];
  }

  public toggleDailyGoal(email: string, goalId: string): DailyGoal[] {
    const goals = this.getDailyGoals(email);
    const goal = goals.find(g => g.id === goalId);
    if (goal) {
      goal.completed = !goal.completed;
      if (goal.completed) {
        this.updateUserPointsAndStreak(email, 10); // 10 pts per goal completed
      } else {
        this.updateUserPointsAndStreak(email, -10);
      }
      this.recalculateAcademicScore(email);
    }
    this.save();
    return goals;
  }

  public addDailyGoal(email: string, title: string, type: DailyGoal['type']): DailyGoal {
    const goals = this.getDailyGoals(email);
    const newGoal: DailyGoal = {
      id: 'goal_' + Math.random().toString(36).substr(2, 9),
      title,
      completed: false,
      type
    };
    goals.push(newGoal);
    this.save();
    return newGoal;
  }

  // AI Planner Schedules
  public getPlanner(email: string): StudyPlan[] {
    return this.data.planner[email.toLowerCase()] || [];
  }

  public setPlanner(email: string, plans: StudyPlan[]): void {
    this.data.planner[email.toLowerCase()] = plans;
    this.save();
  }

  // Exam Preparation Hub
  public getExamPreps(email: string): ExamPrep[] {
    return this.data.examPrep[email.toLowerCase()] || [];
  }

  public addExamPrep(email: string, prep: Omit<ExamPrep, 'id' | 'quizQuestions' | 'isCompleted'>): ExamPrep {
    const preps = this.getExamPreps(email);
    const newPrep: ExamPrep = {
      ...prep,
      id: 'prep_' + Math.random().toString(36).substr(2, 9),
      quizQuestions: [],
      isCompleted: false
    };
    preps.push(newPrep);

    // Register exam to calendar
    this.addCalendarEvent(email, {
      title: `EXAM: ${this.getSubjects(email).find(s => s.id === prep.subjectId)?.name || 'Course Exam'}`,
      type: 'exam',
      date: prep.examDate,
      time: '09:00 AM',
      subjectId: prep.subjectId,
      description: `Target Grade Goal: ${prep.targetGrade}`
    });

    this.save();
    return newPrep;
  }

  public updateExamPrep(email: string, id: string, updates: Partial<ExamPrep>): ExamPrep {
    const preps = this.getExamPreps(email);
    const idx = preps.findIndex(p => p.id === id);
    if (idx === -1) throw new Error('Exam prep profile not found');
    preps[idx] = { ...preps[idx], ...updates };
    this.save();
    return preps[idx];
  }

  // Calendar Events
  public getCalendarEvents(email: string): CalendarEvent[] {
    return this.data.events[email.toLowerCase()] || [];
  }

  public addCalendarEvent(email: string, evt: Omit<CalendarEvent, 'id'>): CalendarEvent {
    const events = this.getCalendarEvents(email);
    const newEvt: CalendarEvent = {
      ...evt,
      id: 'evt_' + Math.random().toString(36).substr(2, 9)
    };
    events.push(newEvt);
    this.save();
    return newEvt;
  }

  public deleteCalendarEvent(email: string, id: string): void {
    const events = this.getCalendarEvents(email);
    this.data.events[email.toLowerCase()] = events.filter(e => e.id !== id);
    this.save();
  }

  // Forums and Collaboration
  public getForumPosts(): ForumPost[] {
    return this.data.forumPosts;
  }

  public addForumPost(email: string, title: string, content: string, tags: string[]): ForumPost {
    const user = this.getUserByEmail(email) || { name: 'Anonymous Student', avatar: 'https://api.dicebear.com/7.x/adventurer/svg?seed=anon' };
    const newPost: ForumPost = {
      id: 'post_' + Math.random().toString(36).substr(2, 9),
      title,
      content,
      authorName: user.name,
      authorAvatar: user.avatar,
      timestamp: new Date().toISOString(),
      replies: [],
      likes: 0,
      likedBy: [],
      tags
    };
    this.data.forumPosts.unshift(newPost);
    this.updateUserPointsAndStreak(email, 20); // 20 pts for contributing
    this.save();
    return newPost;
  }

  public replyToForumPost(email: string, postId: string, content: string): ForumReply {
    const post = this.data.forumPosts.find(p => p.id === postId);
    if (!post) throw new Error('Post not found');

    const user = this.getUserByEmail(email) || { name: 'Anonymous Student', avatar: 'https://api.dicebear.com/7.x/adventurer/svg?seed=anon' };
    const newReply: ForumReply = {
      id: 'rep_' + Math.random().toString(36).substr(2, 9),
      content,
      authorName: user.name,
      authorAvatar: user.avatar,
      timestamp: new Date().toISOString()
    };
    post.replies.push(newReply);
    this.updateUserPointsAndStreak(email, 10); // 10 pts for replying
    this.save();
    return newReply;
  }

  public likeForumPost(email: string, postId: string): ForumPost {
    const post = this.data.forumPosts.find(p => p.id === postId);
    if (!post) throw new Error('Post not found');

    const formattedEmail = email.toLowerCase();
    const hasLikedIdx = post.likedBy.indexOf(formattedEmail);

    if (hasLikedIdx === -1) {
      post.likedBy.push(formattedEmail);
      post.likes += 1;
    } else {
      post.likedBy.splice(hasLikedIdx, 1);
      post.likes -= 1;
    }
    this.save();
    return post;
  }

  public getStudyGroups(): StudyGroup[] {
    return this.data.studyGroups;
  }

  // Analytics
  public getAnalyticsTrends(email: string): AnalyticsTrend[] {
    return this.data.analyticsTrends[email.toLowerCase()] || [];
  }

  // AI Chat Messages
  public getChatHistory(email: string): ChatMessage[] {
    return this.data.chatHistory[email.toLowerCase()] || [];
  }

  public addChatMessage(email: string, msg: Omit<ChatMessage, 'id' | 'timestamp'>): ChatMessage {
    const history = this.getChatHistory(email);
    const newMsg: ChatMessage = {
      ...msg,
      id: 'ch_' + Math.random().toString(36).substr(2, 9),
      timestamp: new Date().toISOString()
    };
    history.push(newMsg);
    // limit history size to last 50 messages
    if (history.length > 50) {
      history.shift();
    }
    this.save();
    return newMsg;
  }
}
