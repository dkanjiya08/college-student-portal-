import express, { Request, Response, NextFunction } from 'express';
import path from 'path';
import crypto from 'crypto';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import { DBStore } from './db_store';

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Database
const db = new DBStore();

// Lazy initialize Gemini client to prevent startup crashes if GEMINI_API_KEY is missing
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error('GEMINI_API_KEY environment variable is required. Please set it in Settings > Secrets.');
    }
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

// Simple and robust Cryptographic Auth Token utility (mimics JWT)
const TOKEN_SECRET = process.env.TOKEN_SECRET || 'studysphere_secure_secret_hash_key_123';

function generateToken(email: string): string {
  const payload = {
    email: email.toLowerCase(),
    expires: Date.now() + 7 * 24 * 60 * 60 * 1000 // 7 days
  };
  const payloadStr = JSON.stringify(payload);
  const signature = crypto.createHmac('sha256', TOKEN_SECRET).update(payloadStr).digest('hex');
  return Buffer.from(payloadStr + '.' + signature).toString('base64');
}

function verifyToken(token: string): string | null {
  try {
    const raw = Buffer.from(token, 'base64').toString('utf-8');
    const [payloadStr, signature] = raw.split('.');
    const expectedSignature = crypto.createHmac('sha256', TOKEN_SECRET).update(payloadStr).digest('hex');
    
    if (signature !== expectedSignature) return null;
    
    const payload = JSON.parse(payloadStr);
    if (Date.now() > payload.expires) return null;
    
    return payload.email;
  } catch (e) {
    return null;
  }
}

// Authentication Middleware
interface AuthenticatedRequest extends Request {
  userEmail?: string;
}

function authenticateToken(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access denied. Token missing.' });
  }

  const email = verifyToken(token);
  if (!email) {
    return res.status(403).json({ error: 'Session expired or invalid token.' });
  }

  req.userEmail = email;
  next();
}

// ==========================================
// API ROUTES
// ==========================================

// 1. Auth Endpoint
app.post('/api/auth/register', (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ error: 'Please enter name, email and password' });
  }

  const existing = db.getUserByEmail(email);
  if (existing) {
    return res.status(400).json({ error: 'An account with this email already exists' });
  }

  const passwordHash = crypto.createHash('sha256').update(password).digest('hex');
  const user = db.createUser(email, name, passwordHash);
  const token = generateToken(user.email);

  res.status(201).json({ token, user });
});

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'Please provide email and password' });
  }

  const userRecord = db.getUserByEmail(email);
  if (!userRecord) {
    return res.status(400).json({ error: 'Invalid email or password' });
  }

  const passwordHash = crypto.createHash('sha256').update(password).digest('hex');
  if (userRecord.passwordHash !== passwordHash) {
    return res.status(400).json({ error: 'Invalid email or password' });
  }

  // Strip password hash from profile sent to client
  const { passwordHash: _, ...user } = userRecord;
  const token = generateToken(user.email);

  // Update streak on login
  const updatedUser = db.updateUserPointsAndStreak(user.email, 5); // 5 points login bonus

  res.json({ token, user: updatedUser });
});

app.get('/api/auth/me', authenticateToken, (req: AuthenticatedRequest, res) => {
  const userRecord = db.getUserByEmail(req.userEmail!);
  if (!userRecord) {
    return res.status(404).json({ error: 'User profile not found' });
  }
  const { passwordHash: _, ...user } = userRecord;
  res.json(user);
});

// 2. Profile & Daily Goals
app.get('/api/goals', authenticateToken, (req: AuthenticatedRequest, res) => {
  res.json(db.getDailyGoals(req.userEmail!));
});

app.post('/api/goals', authenticateToken, (req: AuthenticatedRequest, res) => {
  const { title, type } = req.body;
  if (!title) return res.status(400).json({ error: 'Goal title required' });
  const newGoal = db.addDailyGoal(req.userEmail!, title, type || 'custom');
  res.json(newGoal);
});

app.post('/api/goals/:id/toggle', authenticateToken, (req: AuthenticatedRequest, res) => {
  try {
    const goals = db.toggleDailyGoal(req.userEmail!, req.params.id);
    const user = db.getUserByEmail(req.userEmail!);
    const { passwordHash: _, ...safeUser } = user!;
    res.json({ goals, user: safeUser });
  } catch (err: any) {
    res.status(404).json({ error: err.message });
  }
});

// 3. Subjects
app.get('/api/subjects', authenticateToken, (req: AuthenticatedRequest, res) => {
  res.json(db.getSubjects(req.userEmail!));
});

app.post('/api/subjects', authenticateToken, (req: AuthenticatedRequest, res) => {
  const { name, color, targetHours } = req.body;
  if (!name) return res.status(400).json({ error: 'Subject name required' });
  const subject = db.addSubject(req.userEmail!, name, color || '#3b82f6', targetHours || 15);
  res.status(201).json(subject);
});

// 4. Study Materials & AI Summarization
app.get('/api/materials', authenticateToken, (req: AuthenticatedRequest, res) => {
  res.json(db.getMaterials(req.userEmail!));
});

app.post('/api/materials', authenticateToken, (req: AuthenticatedRequest, res) => {
  const { title, subjectId, type, content, tags } = req.body;
  if (!title || !subjectId || !content) {
    return res.status(400).json({ error: 'Please enter a title, select a subject, and input note content' });
  }

  const material = db.addMaterial(req.userEmail!, {
    title,
    subjectId,
    type: type || 'note',
    content,
    tags: tags || [],
    fileSize: `${(content.length / 1024).toFixed(1)} KB`
  });

  res.status(201).json({ material, user: db.getUserByEmail(req.userEmail!) });
});

app.post('/api/materials/:id/ai-analyze', authenticateToken, async (req: AuthenticatedRequest, res) => {
  const email = req.userEmail!;
  const materialId = req.params.id;

  const materials = db.getMaterials(email);
  const material = materials.find(m => m.id === materialId);
  if (!material) return res.status(404).json({ error: 'Study material not found' });

  try {
    const ai = getGeminiClient();
    const prompt = `
      You are an elite academic assistant. Analyze the study notes below. 
      Deliver a highly informative 2-3 sentence overview summary, and a list of 3-5 critical, highly actionable key takeaways or study facts extracted from the notes.
      Notes Title: "${material.title}"
      Notes Content: 
      "${material.content}"

      Return a JSON object matching this schema exactly:
      {
        "summary": "Short 2-3 sentence overview explaining what these notes are about.",
        "keyPoints": [
          "Fact or critical formula 1",
          "Fact or critical formula 2",
          "Fact or critical formula 3"
        ]
      }
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING },
            keyPoints: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            }
          },
          required: ['summary', 'keyPoints']
        }
      }
    });

    const resultText = response.text;
    if (!resultText) {
      throw new Error('No text response from Gemini');
    }

    const aiAnalysis = JSON.parse(resultText.trim());
    const updated = db.updateMaterial(email, materialId, {
      summary: aiAnalysis.summary,
      keyPoints: aiAnalysis.keyPoints
    });

    db.updateUserPointsAndStreak(email, 25); // Bonus points for running AI analysis!
    const { passwordHash: _, ...safeUser } = db.getUserByEmail(email)!;

    res.json({ material: updated, user: safeUser });
  } catch (err: any) {
    console.error('Gemini material summary failed:', err);
    // Graceful fallback description if GEMINI API fails or is not setup
    const fallbackSummary = `These study notes summarize "${material.title}". (AI Summarizer local fallback: Content contains ${material.content.split(' ').length} words detailing topics of ${material.tags.join(', ') || 'general interest'}).`;
    const fallbackPoints = [
      'Key focus centers around subjects mentioned in the note text.',
      'Includes vital formulas or parameters inputted by the student.',
      'Review these guidelines daily to reinforce retention.'
    ];

    const updated = db.updateMaterial(email, materialId, {
      summary: fallbackSummary,
      keyPoints: fallbackPoints
    });
    res.json({ 
      material: updated, 
      warning: 'Using offline fallback. Error: ' + err.message,
      user: db.getUserByEmail(email)
    });
  }
});

// 5. Assignments Tracker
app.get('/api/assignments', authenticateToken, (req: AuthenticatedRequest, res) => {
  res.json(db.getAssignments(req.userEmail!));
});

app.post('/api/assignments', authenticateToken, (req: AuthenticatedRequest, res) => {
  const { title, subjectId, dueDate, priority, notes } = req.body;
  if (!title || !subjectId || !dueDate) {
    return res.status(400).json({ error: 'Please enter assignment title, subject, and due date' });
  }

  const asg = db.addAssignment(req.userEmail!, {
    title,
    subjectId,
    dueDate,
    priority: priority || 'Medium',
    status: 'Pending',
    notes: notes || ''
  });

  res.status(201).json({ assignment: asg, user: db.getUserByEmail(req.userEmail!) });
});

app.put('/api/assignments/:id', authenticateToken, (req: AuthenticatedRequest, res) => {
  try {
    const updated = db.updateAssignment(req.userEmail!, req.params.id, req.body);
    const { passwordHash: _, ...safeUser } = db.getUserByEmail(req.userEmail!)!;
    res.json({ assignment: updated, user: safeUser });
  } catch (err: any) {
    res.status(404).json({ error: err.message });
  }
});

app.delete('/api/assignments/:id', authenticateToken, (req: AuthenticatedRequest, res) => {
  db.deleteAssignment(req.userEmail!, req.params.id);
  res.json({ success: true });
});

// 6. Calendar Events
app.get('/api/events', authenticateToken, (req: AuthenticatedRequest, res) => {
  res.json(db.getCalendarEvents(req.userEmail!));
});

app.post('/api/events', authenticateToken, (req: AuthenticatedRequest, res) => {
  const { title, type, date, time, subjectId, description, durationMinutes } = req.body;
  if (!title || !date || !time) {
    return res.status(400).json({ error: 'Please enter event title, date, and time' });
  }

  const evt = db.addCalendarEvent(req.userEmail!, {
    title,
    type: type || 'study-session',
    date,
    time,
    subjectId,
    description: description || '',
    durationMinutes: durationMinutes ? parseInt(durationMinutes) : undefined
  });

  res.status(201).json(evt);
});

app.delete('/api/events/:id', authenticateToken, (req: AuthenticatedRequest, res) => {
  db.deleteCalendarEvent(req.userEmail!, req.params.id);
  res.json({ success: true });
});

// 7. AI Study Planner (Schedules allocation)
app.get('/api/planner', authenticateToken, (req: AuthenticatedRequest, res) => {
  res.json(db.getPlanner(req.userEmail!));
});

app.post('/api/planner/generate', authenticateToken, async (req: AuthenticatedRequest, res) => {
  const email = req.userEmail!;
  const assignments = db.getAssignments(email);
  const subjects = db.getSubjects(email);
  const prepProfiles = db.getExamPreps(email);

  try {
    const ai = getGeminiClient();
    const prompt = `
      You are an expert student planner. Generate a highly customized, personalized, and hyper-efficient study plan schedule for the next 3 days.
      Allocate specific hour blocks of study time based on upcoming assignments, exams, and weak subject confidences.
      
      Available Subjects:
      ${JSON.stringify(subjects.map(s => ({ id: s.id, name: s.name, completedHours: s.completedHours, targetHours: s.targetHours })))}
      
      Upcoming Assignments/Projects:
      ${JSON.stringify(assignments.map(a => ({ title: a.title, dueDate: a.dueDate, priority: a.priority, status: a.status })))}
      
      Active Exam Preparations:
      ${JSON.stringify(prepProfiles.map(p => ({ examDate: p.examDate, targetGrade: p.targetGrade, topics: p.topics })))}
      
      Generate exactly 4 distinct study slots spread over the next 3 days (starting tomorrow).
      Return a JSON array containing objects matching this schema precisely:
      [
        {
          "subjectId": "Id of the subject matching the available subjects",
          "title": "Study Block Title (e.g. Focus on Rotations or Review Linear Equations)",
          "date": "YYYY-MM-DD (Choose a date within next 3 days)",
          "time": "HH:MM format",
          "durationMinutes": 45, or 60, or 90,
          "completed": false,
          "topic": "Syllabus topic to focus on in detail",
          "recommendationReason": "Brief explanation of why the AI generated this slot (e.g., 'To prepare for algorithms assignment due soon' or 'Strengthen confidence in database schemas')"
        }
      ]
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              subjectId: { type: Type.STRING },
              title: { type: Type.STRING },
              date: { type: Type.STRING },
              time: { type: Type.STRING },
              durationMinutes: { type: Type.INTEGER },
              completed: { type: Type.BOOLEAN },
              topic: { type: Type.STRING },
              recommendationReason: { type: Type.STRING }
            },
            required: ['subjectId', 'title', 'date', 'time', 'durationMinutes', 'completed', 'topic', 'recommendationReason']
          }
        }
      }
    });

    const parsedPlans = JSON.parse(response.text.trim());
    db.setPlanner(email, parsedPlans);
    
    // Register study slots to calendar events as well!
    for (const plan of parsedPlans) {
      db.addCalendarEvent(email, {
        title: `AI Session: ${plan.title}`,
        type: 'study-session',
        date: plan.date,
        time: plan.time,
        durationMinutes: plan.durationMinutes,
        subjectId: plan.subjectId,
        description: `Focus on ${plan.topic}. Reason: ${plan.recommendationReason}`
      });
    }

    db.updateUserPointsAndStreak(email, 30); // 30 points for generating schedule!
    res.json({ planner: parsedPlans, user: db.getUserByEmail(email) });
  } catch (err: any) {
    console.error('AI Study Planner failed, building offline fallback:', err);
    // Offline fallback planner
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);
    const dayAfter = new Date(today);
    dayAfter.setDate(today.getDate() + 2);

    const defaultSubjectId = subjects[0]?.id || 'subj_1';
    const fallbackPlans = [
      {
        id: 'plan_fallback_1',
        subjectId: defaultSubjectId,
        title: 'Primary Notes Review Block',
        date: tomorrow.toISOString().split('T')[0],
        time: '14:00',
        durationMinutes: 60,
        completed: false,
        topic: 'Review Core Fundamentals and Formulas',
        recommendationReason: 'Preps your foundation and triggers recall (Offline Scheduler Fallback)'
      },
      {
        id: 'plan_fallback_2',
        subjectId: subjects[1]?.id || defaultSubjectId,
        title: 'Assignment Prep Study Block',
        date: dayAfter.toISOString().split('T')[0],
        time: '10:00',
        durationMinutes: 90,
        completed: false,
        topic: 'Problem Solving Drill',
        recommendationReason: 'Targeted block to address highest priority open items'
      }
    ];

    db.setPlanner(email, fallbackPlans);
    res.json({ 
      planner: fallbackPlans, 
      warning: 'Using offline fallback. Error: ' + err.message,
      user: db.getUserByEmail(email)
    });
  }
});

// 8. Exam Prep Quiz Generation from materials
app.get('/api/exam-prep', authenticateToken, (req: AuthenticatedRequest, res) => {
  res.json(db.getExamPreps(req.userEmail!));
});

app.post('/api/exam-prep', authenticateToken, (req: AuthenticatedRequest, res) => {
  const { subjectId, examDate, targetGrade, topics } = req.body;
  if (!subjectId || !examDate) {
    return res.status(400).json({ error: 'Please enter a subject and exam date' });
  }

  const prep = db.addExamPrep(req.userEmail!, {
    subjectId,
    examDate,
    targetGrade: targetGrade || 'A',
    topics: topics || []
  });

  res.status(201).json(prep);
});

app.post('/api/exam-prep/:id/generate-quiz', authenticateToken, async (req: AuthenticatedRequest, res) => {
  const email = req.userEmail!;
  const prepId = req.params.id;

  const preps = db.getExamPreps(email);
  const prep = preps.find(p => p.id === prepId);
  if (!prep) return res.status(404).json({ error: 'Exam prep profile not found' });

  // Gather study material notes content for context
  const materials = db.getMaterials(email).filter(m => m.subjectId === prep.subjectId);
  const combinedNotesText = materials.map(m => m.content).join('\n\n') || 'Default fallback: focus on algorithmic rotations, big o notation bounds, HTTP methods, and client-server request/response statuses.';

  try {
    const ai = getGeminiClient();
    const prompt = `
      You are an expert exam quiz architect. Based on the study notes provided below, generate a 3-question multiple choice revision quiz to help a college student study.
      Each question must have exactly 4 choices, one correct index (0 to 3), and a highly informative, educational explanation detailing why that choice is correct.
      
      Study Notes Text context:
      "${combinedNotesText.substring(0, 3000)}" // limit context size

      Return a JSON array of questions matching this schema precisely:
      [
        {
          "question": "Clear academic multiple-choice question.",
          "options": ["Option A text", "Option B text", "Option C text", "Option D text"],
          "correctAnswer": 2, // Index of correct option (0-3)
          "explanation": "Brief explanation detailing why the correct option is true, and why others are false."
        }
      ]
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              question: { type: Type.STRING },
              options: {
                type: Type.ARRAY,
                items: { type: Type.STRING }
              },
              correctAnswer: { type: Type.INTEGER },
              explanation: { type: Type.STRING }
            },
            required: ['question', 'options', 'correctAnswer', 'explanation']
          }
        }
      }
    });

    const parsedQuestions = JSON.parse(response.text.trim());
    const updated = db.updateExamPrep(email, prepId, {
      quizQuestions: parsedQuestions
    });

    db.updateUserPointsAndStreak(email, 20); // Award quiz generation points
    res.json({ examPrep: updated, user: db.getUserByEmail(email) });
  } catch (err: any) {
    console.error('Quiz generation failed, building offline fallback:', err);
    // Offline fallback questions
    const fallbackQuestions = [
      {
        id: 'q_fb_1',
        question: 'Which metric best measures the scaling behaviour of an algorithm relative to input size?',
        options: ['Physical clock milliseconds', 'Line count of codebase', 'Asymptotic Big O bounds', 'CPU frequency registers'],
        correctAnswer: 2,
        explanation: 'Big O bounds represent the asymptotic performance limits of execution speed and memory scaling, irrespective of underlying device frequencies.'
      },
      {
        id: 'q_fb_2',
        question: 'In the client-server HTTP request model, what does the 401 status represent?',
        options: ['Page has been permanently shifted', 'The client is unauthorized to view resources', 'Critical backend server crash occurred', 'Incoming request has timed out'],
        correctAnswer: 1,
        explanation: 'The 401 Unauthorized client-error indicates that the request lacks authentication or has provided invalid credentials.'
      }
    ];

    const updated = db.updateExamPrep(email, prepId, {
      quizQuestions: fallbackQuestions
    });
    res.json({ 
      examPrep: updated, 
      warning: 'Using offline fallback. Error: ' + err.message,
      user: db.getUserByEmail(email) 
    });
  }
});

// 9. AI Tutor Chatbot assistant
app.get('/api/ai/chat', authenticateToken, (req: AuthenticatedRequest, res) => {
  res.json(db.getChatHistory(req.userEmail!));
});

app.post('/api/ai/chat', authenticateToken, async (req: AuthenticatedRequest, res) => {
  const email = req.userEmail!;
  const { message } = req.body;

  if (!message) return res.status(400).json({ error: 'Please enter a message' });

  // Store user message
  const userMsg = db.addChatMessage(email, { sender: 'user', content: message });
  const history = db.getChatHistory(email);

  try {
    const ai = getGeminiClient();
    
    // Format simple prompt representing recent chat history for model context
    const contextPrompt = `
      You are "StudySphere AI", a hyper-intelligent, friendly, and highly encouraging academic chatbot tutor and student coach.
      A college student is talking to you. Solve their homework doubts, explain difficult syllabus concepts in simple, intuitive terms, generate summaries or flashcards if requested, and recommend study structures.
      Be structured, using clear headings, bold texts, or clean formatting. Keep answers insightful and concise.

      Student Name: "${db.getUserByEmail(email)?.name || 'Student'}"
      
      Recent Chat Conversation:
      ${history.slice(-6).map(m => `${m.sender === 'user' ? 'Student' : 'StudySphere AI'}: ${m.content}`).join('\n')}
      
      StudySphere AI response:
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: contextPrompt
    });

    const replyText = response.text || 'I am ready to help with your exams!';
    const aiMsg = db.addChatMessage(email, { sender: 'ai', content: replyText });
    
    db.updateUserPointsAndStreak(email, 5); // 5 points for using AI Tutor chat
    const { passwordHash: _, ...safeUser } = db.getUserByEmail(email)!;

    res.json({ chat: [userMsg, aiMsg], user: safeUser });
  } catch (err: any) {
    console.error('AI Chat failed, fallback active:', err);
    const fallbackText = `I am currently operating in offline study assistant mode. Your questions are highly valuable!

Let's break down: "${message}"

Here is a quick learning framework:
1. **Divide & Conquer**: Break this study problem down into three smaller modules.
2. **First Principles**: Address the foundational theory first, then apply details.
3. **Feynman Technique**: Explain this concept in plain terms as if tutoring a freshman.

*StudySphere AI Offline Support. Please check that GEMINI_API_KEY is configured correctly to unlock real-time expert answers.*`;

    const aiMsg = db.addChatMessage(email, { sender: 'ai', content: fallbackText });
    res.json({ 
      chat: [userMsg, aiMsg], 
      warning: 'Operating offline. Check secret configuration. ' + err.message,
      user: db.getUserByEmail(email)
    });
  }
});

// 10. Collaboration Forums & Rooms
app.get('/api/collab/groups', authenticateToken, (req: AuthenticatedRequest, res) => {
  res.json(db.getStudyGroups());
});

app.get('/api/collab/forum', authenticateToken, (req: AuthenticatedRequest, res) => {
  res.json(db.getForumPosts());
});

app.post('/api/collab/forum', authenticateToken, (req: AuthenticatedRequest, res) => {
  const { title, content, tags } = req.body;
  if (!title || !content) {
    return res.status(400).json({ error: 'Please enter post title and content' });
  }
  const post = db.addForumPost(req.userEmail!, title, content, tags || []);
  res.status(201).json({ post, user: db.getUserByEmail(req.userEmail!) });
});

app.post('/api/collab/forum/:id/reply', authenticateToken, (req: AuthenticatedRequest, res) => {
  const { content } = req.body;
  if (!content) return res.status(400).json({ error: 'Reply content cannot be empty' });
  
  try {
    const reply = db.replyToForumPost(req.userEmail!, req.params.id, content);
    res.status(201).json({ reply, user: db.getUserByEmail(req.userEmail!) });
  } catch (err: any) {
    res.status(404).json({ error: err.message });
  }
});

app.post('/api/collab/forum/:id/like', authenticateToken, (req: AuthenticatedRequest, res) => {
  try {
    const post = db.likeForumPost(req.userEmail!, req.params.id);
    res.json(post);
  } catch (err: any) {
    res.status(404).json({ error: err.message });
  }
});

// 11. Analytics & Study Time Tracker
app.get('/api/analytics', authenticateToken, (req: AuthenticatedRequest, res) => {
  res.json(db.getAnalyticsTrends(req.userEmail!));
});

app.post('/api/analytics/log-study', authenticateToken, (req: AuthenticatedRequest, res) => {
  const { subjectId, hours } = req.body;
  if (!subjectId || !hours) {
    return res.status(400).json({ error: 'Please enter subject and study hours' });
  }

  const email = req.userEmail!;
  const hoursNum = parseFloat(hours);

  // Update subject completedHours
  const subjects = db.getSubjects(email);
  const subj = subjects.find(s => s.id === subjectId);
  if (subj) {
    subj.completedHours += hoursNum;
  }

  // Award study points (15 points per study hour logged)
  const pointsAwarded = Math.round(hoursNum * 15);
  const updatedUser = db.updateUserPointsAndStreak(email, pointsAwarded, hoursNum);

  res.json({ subjects, user: updatedUser, trends: db.getAnalyticsTrends(email) });
});

// ==========================================
// VITE OR STATIC FILE SERVING MIDDLEWARE
// ==========================================

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`StudySphere backend running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
