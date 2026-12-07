import type { JourneyContent } from './types';

export const journeyContent: JourneyContent = {
  eyebrow: '02 · JOURNEY — MILESTONES & EXPERIENCE',
  title: [
    { text: 'From classroom fundamentals to ' },
    { text: 'shipping', highlight: true },
    { text: ' and ' },
    { text: 'leading', highlight: true },
    { text: ' live.' },
  ],
  description:
    'Internships, 24-hour hackathons, live campus platforms I built and ran, and the milestones behind them.',
  filters: [
    { id: 'all', label: 'All' },
    { id: 'hackathons', label: 'Hackathons & Builds' },
    { id: 'leadership', label: 'Leadership' },
    { id: 'internships', label: 'Internships' },
    { id: 'credentials', label: 'Education & Certs' },
  ],
  milestones: [
    {
      id: 'dt-2-pilot-study',
      date: 'SEP 2026',
      category: 'credentials',
      badge: 'SYSTEM DESIGN',
      title: 'DT 2.0 Pilot Study (Batch 2) & SNS Workbench',
      organization: 'SNS Institutions · Design Thinking & Architecture Cohort',
      impact: 'Designed the system on paper before writing production code.',
      summary:
        'Shifted from implementation-first coding to structured problem discovery, user framing, and system architecture mapping before writing production code.',
      highlights: [
        'Mapped problem statements, component boundaries, and end-to-end system flows prior to implementation.',
        'Collaborated inside SNS Workbench to document architecture decisions, peer reviews, and design tradeoffs.',
      ],
      tags: ['System Design', 'Design Thinking', 'SNS Workbench'],
      current: true,
    },
    {
      id: 'oblivion-26-emcee',
      date: 'AUG 28, 2026',
      category: 'leadership',
      badge: 'HOST & EMCEE',
      title: 'OBLIVION’26 — 24-Hour Hackathon Host & Coordinator',
      organization: 'SNS College of Technology · 24-Hour Hackathon',
      impact: 'Anchored a 24-hour hackathon from kickoff to finale.',
      summary:
        'Hosted and anchored a 24-hour hackathon from kickoff to finale—managing stage transitions, live announcements, participant energy, and real-time operational curveballs.',
      highlights: [
        'Kept momentum across a 24-hour build window through stage hosting, live team check-ins, and schedule coordination.',
        'Executed behind-the-scenes logistics alongside co-organizers (Boopathiraj Durai, Saru Mathi, Dharani S, Achyuth V Menon) under HOD Shobana Marudhachalam and faculty coordinators Dr. Vanitha G & Vinodhini Raja.',
      ],
      tags: ['Stage Management', '24h Hackathon Ops', 'Leadership'],
    },
    {
      id: 'lunara-26-cognicore',
      date: 'APR 9, 2026',
      category: 'hackathons',
      badge: 'HACKATHON',
      title: 'LUNARA’26 National Level Technical Symposium Hackathon',
      organization: 'Bannari Amman Institute of Technology · CogniCore',
      impact: 'Built CogniCore: real-time distraction detection, fully on-device.',
      summary:
        'Built CogniCore—an on-device AI focus enforcement and active-recall web application engineered to detect distraction in real time rather than relying on passive timers.',
      highlights: [
        'Implemented browser-based 468-landmark facial and gaze telemetry in WebAssembly (MediaPipe WASM) with instant "TARGET LOST" anti-phone posture alerts.',
        'Built an Active Recall brain-dump evaluator and session behavioral analyzer using Next.js, Tailwind CSS, and Groq Cloud (Llama 3.1).',
      ],
      tags: ['Next.js', 'MediaPipe WASM', 'Groq Llama 3.1', 'Tailwind CSS'],
    },
    {
      id: 'appathon-texperia-2k26',
      date: 'MAR 12, 2026',
      category: 'leadership',
      badge: 'COORDINATOR & DEV',
      title: 'Appathon | TEXPERIA 2K26 — Portal & Event Execution',
      organization: 'SNS College of Technology · 150+ Participants · 13 Colleges',
      impact: 'Ran a live competition portal for 150+ participants from 13 colleges.',
      summary:
        'Developed and operated a custom competition web portal used in real time by 150+ participants from 13 colleges.',
      highlights: [
        'Built team dashboards, dynamic problem-statement unlocking, challenge selection, and a live admin scoring interface.',
        'Engineered an automated countdown-based winner reveal announcing 3rd, 2nd, and 1st place teams dynamically.',
      ],
      tags: ['Next.js', 'Admin Dashboard', 'Real-Time Ops', 'Event Leadership'],
    },
    {
      id: 'debugarena-synapse-2k26',
      date: 'FEB 18, 2026',
      category: 'leadership',
      badge: 'COORDINATOR & DEV',
      title: 'DebugArena — Break the Bug. Beat the Clock.',
      organization: 'Synapse2K26 · SNS College of Technology · 50+ Participants',
      impact: 'Shipped a live Python debugging arena for 50+ participants.',
      summary:
        'Architected, deployed, and coordinated a real-time competitive Python debugging platform for 50+ concurrent participants.',
      highlights: [
        'Built timed debugging rounds with browser visibility anti-cheat controls, live leaderboard tracking, and automated scoring.',
        'Led on-the-floor technical coordination, environment troubleshooting, and competition flow.',
      ],
      tags: ['Python', 'Flask', 'Live Leaderboard', 'Technical Coordination'],
    },
    {
      id: 'brilliant-bharath-2k26',
      date: 'FEB 6–7, 2026',
      category: 'hackathons',
      badge: '24H HACKATHON',
      title: 'Brilliant Bharath Hackathon 2K26 — Brain Graph',
      organization: 'Jansons Institute of Technology & CSIR–SERC · Coimbatore',
      impact: 'Built Brain Graph in 24 hours, a learning platform that adapts to focus.',
      summary:
        'Built Brain Graph in 24 hours after drawing mystery prompt code "4 C,G."—an adaptive learning platform that models learner attention and cognitive state.',
      highlights: [
        'Integrated Gemini 2.5 Flash webcam gaze and posture analysis to detect lost focus alongside a low-cognitive-load ADHD Mode.',
        'Visualized dynamic skill progression and concept dependencies in an interactive Brain Graph knowledge network.',
      ],
      tags: ['Gemini 2.5 Flash', 'Cognitive Sensing', 'Knowledge Graph'],
    },
    {
      id: 'india-ai-impact-buildathon',
      date: 'FEB 2026',
      category: 'hackathons',
      badge: 'BUILDATHON',
      title: 'India AI Impact Buildathon — Agentic Honey-Pot & Voice Defense',
      organization: 'National AI Buildathon · AI Security Track',
      impact: 'Deployed a scam-intelligence API and a deepfake voice detector, live.',
      summary:
        'Built and deployed an automated scam intelligence extraction API alongside a FastAPI deepfake voice detector.',
      highlights: [
        'Engineered multi-turn scam classification and entity extraction workflows using Python, FastAPI, and Gemini 2.5 Flash.',
        'Secured inference endpoints with X-API-Key authentication and deployed live production services on Render.',
      ],
      tags: ['Python', 'FastAPI', 'Gemini 2.5 Flash', 'AI Security'],
    },
    {
      id: 'lamda-web-dev-intern',
      date: 'DEC 2025 – JAN 2026',
      category: 'internships',
      badge: 'INTERNSHIP',
      title: 'Web Development Intern',
      organization: 'Lamda Tech Softics',
      impact: 'Built responsive, component-driven interfaces in Next.js.',
      summary:
        'Built responsive, component-driven web interfaces with clean layout hierarchy, smooth transitions, and mobile-first precision.',
      highlights: [
        'Developed responsive portfolio and web pages using Next.js, React, and Tailwind CSS.',
        'Translated UI specifications into modular, accessible components with consistent spacing and fast load performance.',
      ],
      tags: ['Next.js', 'React', 'Tailwind CSS', 'Frontend Engineering'],
    },
    {
      id: 'iot-flood-early-warning',
      date: 'OCT 2025',
      category: 'hackathons',
      badge: 'SYSTEM BUILD',
      title: 'IoT-Based Flood Monitoring & Early Warning System',
      organization: 'Real-Time Environmental Telemetry & Citizen Reporting',
      impact: 'Turned live ESP32 sensor data into location-specific flood alerts.',
      summary:
        'Engineered a dual-module river and urban drainage monitoring system delivering location-specific flood risk alerts.',
      highlights: [
        'Integrated ESP32 with YF-S201 flow, HC-SR04 ultrasonic, rain, and water-level sensors streaming to a Flask + SQLite REST API.',
        'Built a live monitoring dashboard with LOW / MEDIUM / HIGH risk indicators and a GPS + image citizen verification portal.',
      ],
      tags: ['ESP32', 'Python', 'Flask', 'SQLite', 'IoT Telemetry'],
    },
    {
      id: 'sih-2025-blue-carbon',
      date: 'SEP 24, 2025',
      category: 'hackathons',
      badge: 'SIH25038',
      title: 'Smart India Hackathon — Blockchain-Based Blue Carbon Registry',
      organization: 'Smart India Hackathon 2025 · Team Lead',
      impact: 'Led a team anchoring IoT sensor data into tamper-evident blocks.',
      summary:
        'Built an IoT-and-blockchain environmental data registry anchoring ESP32 sensor telemetry into tamper-evident blocks.',
      highlights: [
        'Streamed temperature, humidity, soil moisture, and CO₂ readings from ESP32 through Flask into Ethereum/Ganache smart contracts.',
        'Developed a read-only verifier dashboard for transaction hash/proof inspection and JSON/CSV audit exports.',
      ],
      tags: ['ESP32', 'Flask', 'Solidity', 'Ethereum', 'Ganache', 'Web3.js'],
    },
    {
      id: 'azure-ai-fundamentals',
      date: 'SEP 2025',
      category: 'credentials',
      badge: 'CERTIFIED',
      title: 'Microsoft Certified: Azure AI Fundamentals',
      organization: 'Microsoft',
      impact: 'Certified in core ML, vision, NLP, and responsible AI.',
      summary:
        'Validated foundational machine learning workflows, computer vision, natural language processing, and responsible AI design principles.',
      tags: ['Azure AI', 'Machine Learning', 'Responsible AI'],
    },
    {
      id: 'lamda-ui-ux-intern',
      date: 'JUL 2025',
      category: 'internships',
      badge: 'INTERNSHIP',
      title: 'UI/UX Design Intern',
      organization: 'Lamda Tech Softics',
      impact: 'Turned user flows into Figma prototypes ready for developer handoff.',
      summary:
        'Designed wireframes, interface layouts, and interactive user flows focused on clarity and developer handoff readiness.',
      highlights: [
        'Created structured wireframes, typography scales, and interactive Figma prototypes for multi-screen web products.',
        'Aligned component states and responsive grids with engineering constraints prior to implementation.',
      ],
      tags: ['Figma', 'Wireframing', 'UI Systems', 'Prototyping'],
    },
    {
      id: 'ideathon-climate-geoengineering',
      date: 'JUN 2025',
      category: 'hackathons',
      badge: 'IDEATHON',
      title: 'Ideathon: "Revealing Science Problems" — Climate Geoengineering',
      organization: 'Technical Ideathon · Co-Presented with Ojashvini Gnana Sekar',
      impact: 'Weighed climate geoengineering efficacy against governance risk.',
      summary:
        'Researched and presented large-scale climate intervention mechanisms, weighing atmospheric efficacy against global governance risks.',
      highlights: [
        'Evaluated Solar Radiation Management (SRM) and Carbon Dioxide Removal (CDR) strategies alongside ethical and practical tradeoffs.',
      ],
      tags: ['Technical Research', 'Problem Framing', 'Public Speaking'],
    },
    {
      id: 'collaborative-dsa-sprint',
      date: 'APR 2025',
      category: 'credentials',
      badge: 'DSA SPRINT',
      title: 'Collaborative DSA & LeetCode Problem-Solving Cohort',
      organization: '2nd Semester · Peer Engineering Initiative',
      impact: 'Sharpened algorithm fluency through peer problem-solving.',
      summary:
        'Practiced algorithmic problem solving in a team setting—comparing edge-case strategies, complexity tradeoffs, and readable code structure.',
      highlights: [
        'Strengthened core fluency in Data Structures, logical decomposition, and time/space optimization.',
      ],
      tags: ['Data Structures', 'Algorithms', 'Clean Code'],
    },
    {
      id: 'be-cse-sns-foundation',
      date: '2024 – 2028',
      category: 'credentials',
      badge: 'EDUCATION',
      title: 'B.E. in Computer Science & Engineering',
      organization: 'SNS College of Technology, Coimbatore · CGPA: 8.83 / 10',
      impact: 'Studying systems, networks, full-stack, and cybersecurity at 8.83 CGPA.',
      summary:
        'Undergraduate Computer Science program focused on systems engineering, computer networks, full-stack development, and cybersecurity.',
      highlights: [
        'Earned IBM Enterprise Design Thinking Co-Creator & Practitioner credential (Sep 2024) and Java Programming Certification with Grade A (Jun 2024).',
      ],
      tags: ['B.E. CSE', '8.83 CGPA', 'IBM Design Thinking', 'Java (Grade A)'],
    },
  ],
};