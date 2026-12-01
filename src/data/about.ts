
import type { AboutContent } from './types';

export const aboutContent: AboutContent = {
  eyebrow: '01 · ABOUT / ENGINEERING PHILOSOPHY',
  title: [
    { text: 'Software isn’t finished until it ' },
    { text: 'holds', highlight: true },
    { text: ' under ' },
    { text: 'pressure', highlight: true },
    { text: '.' },
  ],
  paragraphs: [
    "I'm Dharshan, a third-year Computer Science Engineering student at SNS College of Technology, Coimbatore. I build **full-stack, IoT, and AI products**, and I think about **trust boundaries, data integrity, and failure modes** from the first commit.",
    "I've anchored **ESP32 sensor data to Solidity smart contracts** and run live competition platforms for **150+ participants**. In everything I ship, I care about clear architecture, verifiable behavior, and explaining my decisions plainly.",
  ],
  pillars: [
    {
      index: '01',
      title: 'First-principles : "Systems"',
      summary:
        'I learn how things really work before I add more tools on top. From sensors to logins to servers, I know **where data comes from and where it can break**.',
    },
    {
      index: '02',
      title: 'Security and integrity by design',
      summary:
        "I build **security in from the first line of code**: checking every input, limiting access, and keeping records that can't be changed quietly. I also **attack my own apps** to find security flaws before anyone else does.",
    },
    {
      index: '03',
      title: 'Build, explain, ship',
      summary:
        'I build working apps, show them to reviewers, and **run them live with real users**. When something breaks, I fix it and make it stronger.',
    },
  ],
  galleryLabel: 'FIELD LOG',
  photos: [
    {
      id: 'blue-carbon-registry',
      src: '/images/about/bg-1.jpg',
      alt: 'Dharshan presenting the Blockchain-Based Blue Carbon Registry ESP32 prototype and live code during SIH25038',
      tag: 'SIH25038 · BLOCKCHAIN',
      title: 'Blockchain-Based Blue Carbon Registry',
      caption:
        'Integrated ESP32 (DHT22 & soil moisture sensors) with a Python Flask backend and Solidity smart contracts on Ethereum/Ganache—complete with a read-only hash verifier dashboard, JSON/CSV exports, and live CLI/Blynk telemetry.',
      context: 'SIH25038 · Prototype Evaluation',
      objectPosition: '62% 35%',
      stack: ['ESP32', 'Python', 'Flask', 'Solidity', 'Ethereum', 'Ganache', 'Web3.js'],
    },
    {
      id: 'flood-monitoring-system',
      src: '/images/about/bg-2.jpg',
      alt: 'Dharshan wiring the IoT-Based Flood Monitoring and Early Warning System hardware alongside a teammate',
      tag: 'IOT · TELEMETRY',
      title: 'IoT-Based Flood Monitoring & Early Warning System',
      caption:
        'Built a multi-sensor ESP32 gateway (YF-S201 flow, HC-SR04 ultrasonic, rain, and water-level sensors) streaming to a Flask + SQLite REST API with LOW/MEDIUM/HIGH risk charts and a GPS citizen reporting portal.',
      context: 'Real-Time Environmental Early Warning',
      objectPosition: '46% 32%',
      stack: ['ESP32', 'Python', 'Flask', 'SQLite', 'JavaScript'],
    },
    {
      id: 'ai-portfolio-web-dev',
      src: '/images/about/bg-3.jpg',
      alt: 'Dharshan presenting web engineering and frontend architecture concepts in front of a projector screen',
      tag: 'WEB · AI',
      title: 'AI-Powered Personal Portfolio & Web Engineering',
      caption:
        'Designed and shipped a responsive Next.js and Tailwind CSS portfolio with Framer Motion interactions and a context-aware Gemini API assistant for exploring projects, skills, and experience.',
      context: 'Frontend Architecture & AI Integration',
      objectPosition: '36% 28%',
      stack: ['Next.js', 'React', 'Tailwind CSS', 'Framer Motion', 'Gemini API'],
    },
    {
      id: 'debugarena-launch',
      src: '/images/about/bg-4.jpg',
      alt: 'Dharshan introducing DebugArena — Break the Bug. Beat the Clock. on the lab projector screen at Synapse2K26',
      tag: 'SYNAPSE2K26 · LEAD',
      title: 'DebugArena — Break the Bug. Beat the Clock.',
      caption:
        'Architected, deployed, and coordinated a real-time competitive debugging web platform for 50+ participants at Synapse2K26—handling live challenge flow, leaderboard tracking, and automated scoring.',
      context: 'Student Coordinator · Synapse2K26',
      objectPosition: '68% 28%',
      stack: ['Event Leadership', 'Full-Stack Web App', 'Real-Time Leaderboard'],
    },
    {
      id: 'debugarena-operations',
      src: '/images/about/bg-5.jpg',
      alt: 'Dharshan assisting a participant at a desktop workstation during the live DebugArena competition',
      tag: 'LIVE OPS',
      title: 'Real-Time Competition Ops & Debugging Support',
      caption:
        'Managed on-the-floor technical coordination, live environment troubleshooting, and real-time competition execution throughout the Synapse2K26 debugging rounds.',
      context: 'DebugArena · Live Floor Management',
      objectPosition: '58% 26%',
      stack: ['Technical Coordination', 'Live Debugging', 'System Ops'],
    },
    {
      id: 'agentic-restaurant-billing',
      src: '/images/about/bg-6.jpg',
      alt: 'Dharshan demonstrating the n8n event-driven restaurant bill automation workflow and automated customer email output',
      tag: 'N8N · AUTOMATION',
      title: 'Agentic AI – Restaurant Bill Automation',
      caption:
        'Orchestrated an event-driven billing pipeline in n8n that triggers digital bill generation upon order completion and delivers itemized invoices directly to customers via email.',
      context: 'Workflow Orchestration & API Integration',
      objectPosition: '64% 30%',
      stack: ['n8n', 'Workflow Automation', 'API Integrations', 'Event-Driven Workflows'],
    },
    {
      id: 'appathon-portal-launch',
      src: '/images/about/bg-7.jpg',
      alt: 'Dharshan on the mic launching the Appathon 2026 custom web portal in front of the NextGen Campus 2026 screen at SNS College of Technology',
      tag: 'TEXPERIA 2K26 · PORTAL',
      title: 'Appathon 2026 Portal Launch & Challenge Unlocking',
      caption:
        'Built and launched the custom Appathon web portal used in real time by 150+ participants across 13 colleges—powering team dashboards, dynamic problem statement unlocking, and the countdown-based 3rd, 2nd, and 1st place winner reveal.',
      context: 'Appathon | TEXPERIA 2K26 – SNS College of Technology',
      objectPosition: '52% 34%',
      stack: ['Web Application Development', 'Real-Time Operations', 'System Management'],
    },
    {
      id: 'appathon-jury-evaluation',
      src: '/images/about/bg-8.jpeg',
      alt: 'Dharshan walking a jury evaluator through the live Appathon admin and scoring workflow on mobile',
      tag: 'ADMIN · EVALUATION',
      title: 'Live Jury Evaluation & Admin Control Interface',
      caption:
        'Walked evaluators through the real-time admin interface managing challenge distribution, participant workflows, evaluation rounds, and live score aggregation across teams.',
      context: 'Appathon | TEXPERIA 2K26 – SNS College of Technology',
      objectPosition: '46% 36%',
      stack: ['Admin Dashboard Design', 'Real-Time Operations', 'Event Coordination'],
    },
    {
      id: 'appathon-team-mentoring',
      src: '/images/about/bg-9.jpeg',
      alt: 'Dharshan mentoring and coordinating a participating team at their table during Appathon 2026',
      tag: 'LEADERSHIP · OPS',
      title: 'Participant Workflow & Floor Coordination',
      caption:
        'Led on-the-floor technical coordination and team guidance for 150+ competitors from 13 colleges, keeping challenge selection, submissions, and live operations running smoothly.',
      context: 'Student Coordinator · TEXPERIA 2K26',
      objectPosition: '56% 28%',
      stack: ['Event Leadership', 'Technical Coordination', 'System Management'],
    },
  ],
};
