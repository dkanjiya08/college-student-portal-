import React from 'react';

export default function TechDocs() {
  return (
    <div className="space-y-8 max-w-5xl mx-auto p-4 text-gray-800 dark:text-gray-100 font-sans">
      <div className="border-b border-gray-200 dark:border-gray-800 pb-5">
        <h2 className="text-3xl font-display font-extrabold text-blue-600 dark:text-blue-400">
          StudySphere Technical Architecture & Specs
        </h2>
        <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
          Comprehensive blueprint, database designs, user routing flows, and deployment mapping.
        </p>
      </div>

      {/* 1. USER FLOW DIAGRAM */}
      <section className="bg-white dark:bg-gray-900 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-800">
        <h3 className="text-xl font-display font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
          <span className="flex items-center justify-center w-6 h-6 rounded-full bg-blue-100 dark:bg-blue-900/40 text-xs text-blue-600 font-bold">1</span>
          System User Flow
        </h3>
        <p className="text-sm text-gray-600 dark:text-gray-300 mb-6">
          The structural pathway of students onboarded to StudySphere, illustrating transitions between authentication, the primary smart dashboard, and specialized modules.
        </p>
        
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 items-center text-center">
          <div className="p-4 bg-gray-50 dark:bg-gray-800/50 rounded-xl border border-gray-100 dark:border-gray-700">
            <div className="text-xs font-mono text-gray-400 uppercase">Entry Point</div>
            <div className="font-semibold text-sm mt-1">StudySphere Landing Page</div>
          </div>
          <div className="hidden md:block text-2xl text-blue-400">➔</div>
          <div className="p-4 bg-blue-50 dark:bg-blue-950/40 rounded-xl border border-blue-100/50 dark:border-blue-900/50">
            <div className="text-xs font-mono text-blue-500 uppercase">Gateway</div>
            <div className="font-semibold text-sm mt-1">Auth Form (JWT Register/Login)</div>
          </div>
          <div className="hidden md:block text-2xl text-blue-400">➔</div>
          <div className="p-4 bg-gray-50 dark:bg-gray-800/50 rounded-xl border border-gray-100 dark:border-gray-700 md:col-span-1">
            <div className="text-xs font-mono text-gray-400 uppercase">Central Hub</div>
            <div className="font-semibold text-sm mt-1">Smart Dashboard Workspace</div>
          </div>
        </div>

        <div className="mt-6 p-4 bg-blue-50/50 dark:bg-blue-950/20 rounded-xl border border-blue-50 dark:border-blue-900/20">
          <div className="font-medium text-xs text-blue-600 dark:text-blue-400 mb-2 uppercase tracking-wide">Workspace Tab Redirection Map:</div>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2 text-xs font-mono">
            <div className="p-2 bg-white dark:bg-gray-900 rounded border border-gray-100 dark:border-gray-800 text-center">🎯 Dashboard</div>
            <div className="p-2 bg-white dark:bg-gray-900 rounded border border-gray-100 dark:border-gray-800 text-center">📚 Materials</div>
            <div className="p-2 bg-white dark:bg-gray-900 rounded border border-gray-100 dark:border-gray-800 text-center">📝 Assignments</div>
            <div className="p-2 bg-white dark:bg-gray-900 rounded border border-gray-100 dark:border-gray-800 text-center">🧠 AI Planner</div>
            <div className="p-2 bg-white dark:bg-gray-900 rounded border border-gray-100 dark:border-gray-800 text-center">🎓 Exam Prep</div>
            <div className="p-2 bg-white dark:bg-gray-900 rounded border border-gray-100 dark:border-gray-800 text-center">📅 Calendar</div>
            <div className="p-2 bg-white dark:bg-gray-900 rounded border border-gray-100 dark:border-gray-800 text-center">💬 AI Tutor</div>
            <div className="p-2 bg-white dark:bg-gray-900 rounded border border-gray-100 dark:border-gray-800 text-center">📊 Stats & Badges</div>
          </div>
        </div>
      </section>

      {/* 2. ER DIAGRAM & SCHEMA */}
      <section className="bg-white dark:bg-gray-900 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-800">
        <h3 className="text-xl font-display font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
          <span className="flex items-center justify-center w-6 h-6 rounded-full bg-blue-100 dark:bg-blue-900/40 text-xs text-blue-600 font-bold">2</span>
          Entity-Relationship Diagram (ERD)
        </h3>
        <p className="text-sm text-gray-600 dark:text-gray-300 mb-6">
          StudySphere relational layout diagram mapping Users, Courses/Subjects, Study Materials, Assignments, Calendar Reminders, Forums, and Gamified Badges.
        </p>

        {/* ERD SVG representation */}
        <div className="p-4 bg-gray-50 dark:bg-gray-950 rounded-xl overflow-x-auto border border-gray-100 dark:border-gray-900 flex justify-center">
          <svg viewBox="0 0 800 420" className="w-full max-w-3xl h-auto" style={{ minWidth: '600px' }}>
            {/* Definitions */}
            <defs>
              <marker id="arrow" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 0 L 10 5 L 0 10 z" fill="#3b82f6" />
              </marker>
              <marker id="crow" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse">
                <path d="M 0 2 L 10 5 L 0 8 M 0 5 L 10 5" fill="none" stroke="#3b82f6" strokeWidth="1.5" />
              </marker>
            </defs>

            {/* Tables / Entities */}
            {/* User Entity */}
            <g transform="translate(40, 110)">
              <rect width="180" height="150" rx="8" fill="#1e3a8a" stroke="#3b82f6" strokeWidth="2" />
              <rect width="180" height="30" rx="8" fill="#3b82f6" />
              <text x="90" y="20" fill="white" fontWeight="bold" textAnchor="middle" fontSize="12" fontFamily="sans-serif">USER (PK: email)</text>
              <text x="10" y="50" fill="#93c5fd" fontSize="10" fontFamily="monospace">email [PK] (String)</text>
              <text x="10" y="70" fill="white" fontSize="10" fontFamily="monospace">name (String)</text>
              <text x="10" y="90" fill="white" fontSize="10" fontFamily="monospace">streakDays (Int)</text>
              <text x="10" y="110" fill="white" fontSize="10" fontFamily="monospace">totalPoints (Int)</text>
              <text x="10" y="130" fill="white" fontSize="10" fontFamily="monospace">academicScore (Int)</text>
            </g>

            {/* Subject/Course Entity */}
            <g transform="translate(310, 110)">
              <rect width="180" height="130" rx="8" fill="#065f46" stroke="#10b981" strokeWidth="2" />
              <rect width="180" height="30" rx="8" fill="#10b981" />
              <text x="90" y="20" fill="white" fontWeight="bold" textAnchor="middle" fontSize="12" fontFamily="sans-serif">SUBJECT (PK: id)</text>
              <text x="10" y="50" fill="#a7f3d0" fontSize="10" fontFamily="monospace">id [PK] (String)</text>
              <text x="10" y="70" fill="#a7f3d0" fontSize="10" fontFamily="monospace">userEmail [FK] (String)</text>
              <text x="10" y="90" fill="white" fontSize="10" fontFamily="monospace">name (String)</text>
              <text x="10" y="110" fill="white" fontSize="10" fontFamily="monospace">targetHours (Int)</text>
            </g>

            {/* Material Entity */}
            <g transform="translate(580, 10)">
              <rect width="180" height="120" rx="8" fill="#78350f" stroke="#f59e0b" strokeWidth="2" />
              <rect width="180" height="30" rx="8" fill="#f59e0b" />
              <text x="90" y="20" fill="white" fontWeight="bold" textAnchor="middle" fontSize="12" fontFamily="sans-serif">STUDY_MATERIAL</text>
              <text x="10" y="50" fill="#fde68a" fontSize="10" fontFamily="monospace">id [PK] (String)</text>
              <text x="10" y="70" fill="#fde68a" fontSize="10" fontFamily="monospace">subjectId [FK] (String)</text>
              <text x="10" y="90" fill="white" fontSize="10" fontFamily="monospace">title (String)</text>
              <text x="10" y="110" fill="white" fontSize="10" fontFamily="monospace">content (Text)</text>
            </g>

            {/* Assignment Entity */}
            <g transform="translate(580, 150)">
              <rect width="180" height="130" rx="8" fill="#581c87" stroke="#8b5cf6" strokeWidth="2" />
              <rect width="180" height="30" rx="8" fill="#8b5cf6" />
              <text x="90" y="20" fill="white" fontWeight="bold" textAnchor="middle" fontSize="12" fontFamily="sans-serif">ASSIGNMENT</text>
              <text x="10" y="50" fill="#ddd6fe" fontSize="10" fontFamily="monospace">id [PK] (String)</text>
              <text x="10" y="70" fill="#ddd6fe" fontSize="10" fontFamily="monospace">subjectId [FK] (String)</text>
              <text x="10" y="90" fill="white" fontSize="10" fontFamily="monospace">dueDate (Date)</text>
              <text x="10" y="110" fill="white" fontSize="10" fontFamily="monospace">priority (String)</text>
              <text x="10" y="125" fill="white" fontSize="10" fontFamily="monospace">status (String)</text>
            </g>

            {/* Relations */}
            {/* User to Subject: 1 to Many */}
            <path d="M 220 180 L 310 180" stroke="#3b82f6" strokeWidth="1.5" markerStart="url(#arrow)" markerEnd="url(#crow)" />
            <text x="265" y="170" fill="#3b82f6" fontSize="9" textAnchor="middle" fontFamily="sans-serif">1 : N</text>

            {/* Subject to Material: 1 to Many */}
            <path d="M 430 110 L 430 70 L 580 70" fill="none" stroke="#10b981" strokeWidth="1.5" markerStart="url(#arrow)" markerEnd="url(#crow)" />
            <text x="490" y="60" fill="#10b981" fontSize="9" textAnchor="middle" fontFamily="sans-serif">1 : N</text>

            {/* Subject to Assignment: 1 to Many */}
            <path d="M 490 200 L 580 200" fill="none" stroke="#10b981" strokeWidth="1.5" markerStart="url(#arrow)" markerEnd="url(#crow)" />
            <text x="535" y="190" fill="#10b981" fontSize="9" textAnchor="middle" fontFamily="sans-serif">1 : N</text>
          </svg>
        </div>
      </section>

      {/* 3. API ENDPOINTS DIRECTORY */}
      <section className="bg-white dark:bg-gray-900 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-800">
        <h3 className="text-xl font-display font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
          <span className="flex items-center justify-center w-6 h-6 rounded-full bg-blue-100 dark:bg-blue-900/40 text-xs text-blue-600 font-bold">3</span>
          Core API Interface Endpoints
        </h3>
        <p className="text-sm text-gray-600 dark:text-gray-300 mb-4">
          All endpoints require a cryptographic Bearer token passed in the Authorization header to ensure robust isolation of user sessions.
        </p>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead>
              <tr className="border-b border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/40 text-gray-500 dark:text-gray-400">
                <th className="p-3">Method</th>
                <th className="p-3">Route Path</th>
                <th className="p-3">Trigger Description</th>
                <th className="p-3">Payload Data Schema</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
              <tr>
                <td className="p-3 text-emerald-600 font-semibold">POST</td>
                <td className="p-3 font-semibold">/api/auth/register</td>
                <td className="p-3 text-gray-500 dark:text-gray-400">Creates student profile, seeds starter subjects & goals</td>
                <td className="p-3 text-blue-500">{"{ name, email, password }"}</td>
              </tr>
              <tr>
                <td className="p-3 text-emerald-600 font-semibold">POST</td>
                <td className="p-3 font-semibold">/api/auth/login</td>
                <td className="p-3 text-gray-500 dark:text-gray-400">Authenticates student, assigns cryptographically secure token</td>
                <td className="p-3 text-blue-500">{"{ email, password }"}</td>
              </tr>
              <tr>
                <td className="p-3 text-emerald-600 font-semibold">POST</td>
                <td className="p-3 font-semibold">/api/materials/:id/ai-analyze</td>
                <td className="p-3 text-gray-500 dark:text-gray-400">Triggers Gemini AI to summarize text and extract key takeaways</td>
                <td className="p-3 text-purple-500">None (Params ID)</td>
              </tr>
              <tr>
                <td className="p-3 text-emerald-600 font-semibold">POST</td>
                <td className="p-3 font-semibold">/api/planner/generate</td>
                <td className="p-3 text-gray-500 dark:text-gray-400">Gemini generates customized 3-day study blocks based on due dates</td>
                <td className="p-3 text-purple-500">None (Scans profile)</td>
              </tr>
              <tr>
                <td className="p-3 text-emerald-600 font-semibold">POST</td>
                <td className="p-3 font-semibold">/api/exam-prep/:id/generate-quiz</td>
                <td className="p-3 text-gray-500 dark:text-gray-400">Generates 3 interactive practice questions directly from notes</td>
                <td className="p-3 text-purple-500">None (Context notes)</td>
              </tr>
              <tr>
                <td className="p-3 text-emerald-600 font-semibold">POST</td>
                <td className="p-3 font-semibold">/api/ai/chat</td>
                <td className="p-3 text-gray-500 dark:text-gray-400">Conversational syllabus tutor chatbot dialogue</td>
                <td className="p-3 text-blue-500">{"{ message }"}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* 4. CODE FOLDER TREE */}
      <section className="bg-white dark:bg-gray-900 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-800">
        <h3 className="text-xl font-display font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
          <span className="flex items-center justify-center w-6 h-6 rounded-full bg-blue-100 dark:bg-blue-900/40 text-xs text-blue-600 font-bold">4</span>
          Modular Folder Structure
        </h3>
        <p className="text-sm text-gray-600 dark:text-gray-300 mb-4">
          To maintain absolute scope discipline and conform to strict build size guidelines, StudySphere utilizes an elegant, modular layout splitting schemas, server backends, and components.
        </p>

        <div className="bg-gray-50 dark:bg-gray-950 p-4 rounded-xl border border-gray-100 dark:border-gray-900">
          <pre className="text-xs font-mono text-gray-700 dark:text-gray-300">
{`StudySphere/
├── package.json               # Builds Vite client + bundles esbuild CommonJS server.cjs
├── tsconfig.json              # Strict TypeScript engine parameters
├── server.ts                  # Main full-stack Express API router & Gemini initialization
├── db_store.ts                # Real-time transaction JSON file database driver
├── db.json                    # Local storage persistent file for database simulation
├── index.html                 # Browser SPA entry template
├── src/
│   ├── main.tsx               # Client bootstrap react setup
│   ├── index.css              # Custom font bindings + custom scrollbar CSS theme
│   ├── types.ts               # Complete TypeScript academic interface models
│   ├── App.tsx                # Master client navigation dashboard controller
│   └── components/
│       ├── TechDocs.tsx       # System schematics & design metrics (This File!)
│       ├── DashboardTab.tsx   # Tab 1: Smart productivity metrics & streaks
│       ├── MaterialsTab.tsx   # Tab 2: Materials uploader & AI summarizer
│       ├── AssignmentsTab.tsx # Tab 3: Priority homework tracker
│       ├── PlannerTab.tsx     # Tab 4: Interactive study blocks schedule
│       ├── ExamPrepTab.tsx    # Tab 5: Confidences & AI MCQ practice quizzes
│       ├── CalendarTab.tsx    # Tab 6: Interactive scheduler and monthly grid
│       ├── AssistantTab.tsx   # Tab 7: Chatbot tutoring dialogue panel
│       ├── CollabTab.tsx      # Tab 8: Discussion forum and voice group channels
│       ├── AnalyticsTab.tsx   # Tab 9: Custom SVG charts & study analytics
│       └── RewardsTab.tsx     # Tab 10: Trophy bento badges and leaderboards`}
          </pre>
        </div>
      </section>

      {/* 5. DEPLOYMENT ARCHITECTURE */}
      <section className="bg-white dark:bg-gray-900 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-800">
        <h3 className="text-xl font-display font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
          <span className="flex items-center justify-center w-6 h-6 rounded-full bg-blue-100 dark:bg-blue-900/40 text-xs text-blue-600 font-bold">5</span>
          Deployment Architecture
        </h3>
        <p className="text-sm text-gray-600 dark:text-gray-300 mb-4">
          StudySphere is engineered for scale, combining secure server-authoritative API routing with modern serverless containers:
        </p>
        <ul className="list-disc pl-5 space-y-2 text-sm text-gray-600 dark:text-gray-300">
          <li><strong>Frontend Edge hosting</strong>: Served statically under Vite build compression, offering ultra-fast page response times.</li>
          <li><strong>Container Containerization (Cloud Run)</strong>: Express server container runs behind a secure Nginx reverse proxy routing traffic solely via port <code>3000</code>.</li>
          <li><strong>Data Security Boundaries</strong>: Crucially, the <code>GEMINI_API_KEY</code> is isolated 100% on the server level, ensuring no sensitive credentials leak to students' web browsers.</li>
        </ul>
      </section>
    </div>
  );
}
