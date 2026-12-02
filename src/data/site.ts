import { CalendarDays, Code2, GraduationCap, Megaphone, Palette, Users, type LucideIcon } from "lucide-react";

/* ------------------------------------------------------------------ */
/* Departments                                                         */
/* ------------------------------------------------------------------ */

export type Department = {
  slug: string;
  number: string;
  name: string;
  prefix: string;
  tagline: string;
  summary: string;
  description: string;
  image: string;
  accent: string;
  icon: LucideIcon;
  head: string;
  coHead: string;
  responsibilities: string[];
  activities: { title: string; text: string }[];
  skills: string[];
};

export const departments: Department[] = [
  {
    slug: "technical",
    number: "01",
    name: "Technical",
    prefix: "TECH",
    tagline: "Build useful things. Solve real problems.",
    summary: "Web development, AI, and hands-on technical learning.",
    description:
      "The Technical department turns curiosity into working software. Members learn modern web development, explore AI and cloud tools, and ship small, useful projects for the campus community — always with mentors and teammates beside them.",
    image: "images/dept-technical.webp",
    accent: "#2f7bff",
    icon: Code2,
    head: "Omar Hassan",
    coHead: "Hana Khaled",
    responsibilities: [
      "Run beginner-friendly coding workshops and study circles",
      "Build and maintain club tools, including this website",
      "Mentor project squads from idea to first release",
      "Support other departments with technical know-how",
    ],
    activities: [
      { title: "Build Nights", text: "Evening sprints where small teams build, break and fix things together." },
      { title: "Starter workshops", text: "Hands-on sessions on web, Git, cloud and AI fundamentals." },
      { title: "Project squads", text: "Cross-team builds that solve real campus problems." },
    ],
    skills: ["Web development", "Git & GitHub", "Cloud basics", "AI tools", "Problem solving"],
  },
  {
    slug: "creative-media",
    number: "02",
    name: "Creative & Media",
    prefix: "CRM",
    tagline: "Make ideas impossible to ignore.",
    summary: "Design, storytelling, and content that connects.",
    description:
      "Creative & Media gives the club its voice and look. From posters and motion graphics to photography and storytelling, members learn to communicate ideas clearly and beautifully — and see their work reach the whole campus.",
    image: "images/dept-creative.webp",
    accent: "#a855f7",
    icon: Palette,
    head: "Rana Yasser",
    coHead: "Seif Ashraf",
    responsibilities: [
      "Design visuals for events, campaigns and announcements",
      "Capture photo and video stories with participant consent",
      "Maintain the club's brand assets and templates",
      "Write clear, friendly content for every channel",
    ],
    activities: [
      { title: "Design critiques", text: "Friendly feedback sessions that sharpen every poster and post." },
      { title: "Story studio", text: "Photo walks, short-form video and editing practice." },
      { title: "Brand lab", text: "Keep the MCC NUSC identity consistent and fresh." },
    ],
    skills: ["Visual design", "Photography", "Video editing", "Copywriting", "Brand systems"],
  },
  {
    slug: "people-operations",
    number: "03",
    name: "People & Operations",
    prefix: "OPS",
    tagline: "Help our community do its best work.",
    summary: "Member experience, team support, and club operations.",
    description:
      "People & Operations keeps the club running smoothly and makes every member feel at home. The team owns onboarding, recognition, internal processes and the small details that turn a group of students into a community.",
    image: "images/dept-operations.webp",
    accent: "#14b8a6",
    icon: Users,
    head: "Laila Samir",
    coHead: "Dina Magdy",
    responsibilities: [
      "Welcome and onboard new members each term",
      "Coordinate schedules, resources and internal processes",
      "Gather member feedback and improve the experience",
      "Support leadership handover between academic years",
    ],
    activities: [
      { title: "Onboarding circles", text: "Small-group welcomes that pair newcomers with buddies." },
      { title: "Member check-ins", text: "Regular pulse checks that keep workload healthy." },
      { title: "Ops playbooks", text: "Simple templates that make club work repeatable." },
    ],
    skills: ["Facilitation", "Planning", "Empathy", "Process design", "Team support"],
  },
  {
    slug: "events",
    number: "04",
    name: "Events",
    prefix: "EVT",
    tagline: "Bring people and ideas together.",
    summary: "Thoughtful experiences, workshops, and campus activities.",
    description:
      "The Events department designs the moments people remember — workshops, talks, Build Nights and community days. Members learn to plan, budget, host and measure experiences that feel effortless for everyone who attends.",
    image: "images/dept-events.webp",
    accent: "#f59e0b",
    icon: CalendarDays,
    head: "Mostafa Kamal",
    coHead: "Yara Essam",
    responsibilities: [
      "Plan the club's calendar of workshops and talks",
      "Coordinate venues, volunteers and run-of-show",
      "Manage registrations, attendance and feedback",
      "Report on every event to help the next one shine",
    ],
    activities: [
      { title: "Event sprints", text: "From idea to run-of-show in clear, shared steps." },
      { title: "Host training", text: "Practice confident, welcoming facilitation on stage." },
      { title: "Community days", text: "Large gatherings that connect the whole campus." },
    ],
    skills: ["Event planning", "Logistics", "Hosting", "Budgeting", "Feedback analysis"],
  },
  {
    slug: "public-relations",
    number: "05",
    name: "Public Relations",
    prefix: "PR",
    tagline: "Open doors to new possibilities.",
    summary: "Community connections, outreach, and collaboration.",
    description:
      "Public Relations connects MCC NUSC with students, faculty, speakers and partner communities. Members practise professional communication, build relationships and represent the club with care and integrity.",
    image: "images/dept-pr.webp",
    accent: "#06b6d4",
    icon: Megaphone,
    head: "Ahmed Tarek",
    coHead: "Habiba Nasser",
    responsibilities: [
      "Invite and brief speakers, mentors and guests",
      "Build relationships with student communities",
      "Manage the club's official communication channels",
      "Make sure public wording is accurate and approved",
    ],
    activities: [
      { title: "Speaker outreach", text: "Find, invite and host inspiring guests." },
      { title: "Community bridges", text: "Collaborate with other student groups on shared goals." },
      { title: "Comms desk", text: "Answer messages and keep our channels helpful." },
    ],
    skills: ["Communication", "Networking", "Public speaking", "Writing", "Negotiation"],
  },
  {
    slug: "learning-development",
    number: "06",
    name: "Learning & Development",
    prefix: "LND",
    tagline: "Create space for everyone to grow.",
    summary: "Peer-led learning, practical sessions, and shared resources.",
    description:
      "Learning & Development makes growth a shared habit. The team designs peer-led study paths, soft-skills sessions and a living library of resources so every member — technical or not — keeps levelling up.",
    image: "images/dept-learning.webp",
    accent: "#22c55e",
    icon: GraduationCap,
    head: "Salma Mostafa",
    coHead: "Farah Adel",
    responsibilities: [
      "Design peer-led learning paths for each term",
      "Run soft-skills sessions like public speaking and teamwork",
      "Curate a shared library of guides and resources",
      "Help members set and track personal learning goals",
    ],
    activities: [
      { title: "Study circles", text: "Small groups that learn a topic together over a few weeks." },
      { title: "Skills labs", text: "Practical sessions on speaking, writing and teamwork." },
      { title: "Resource library", text: "Guides and templates created by members, for members." },
    ],
    skills: ["Teaching", "Curriculum design", "Mentoring", "Public speaking", "Coaching"],
  },
];

export const departmentBySlug = (slug?: string | null) => departments.find((department) => department.slug === slug);

/* ------------------------------------------------------------------ */
/* Events                                                              */
/* ------------------------------------------------------------------ */

export type EventCategory = "Workshop" | "Community" | "Tech talk";
export type EventStatus = "Draft" | "Published" | "Completed" | "Cancelled";

export type ClubEvent = {
  slug: string;
  title: string;
  summary: string;
  description: string;
  category: EventCategory;
  department: string;
  date: string;
  start: string;
  end: string;
  mode: "On campus" | "Online";
  venue: string;
  eligibility: string;
  capacity: number;
  registered: number;
  attended?: number;
  image: string;
  status: EventStatus;
  featured?: boolean;
  agenda: { time: string; title: string }[];
};

export const seedEvents: ClubEvent[] = [
  {
    slug: "build-your-first-web-app",
    title: "Build your first web app",
    summary: "Start with an idea. Leave with something you built.",
    description:
      "An approachable, hands-on session for curious beginners. In three hours you'll go from a blank folder to a small, live web app — with mentors from the Technical department guiding every step. Bring a laptop and your curiosity; we'll handle the rest.",
    category: "Workshop",
    department: "technical",
    date: "2026-12-06",
    start: "11:00",
    end: "14:00",
    mode: "On campus",
    venue: "On campus · Venue to be confirmed",
    eligibility: "Open to all NUSC students. No prior coding experience needed — just bring a laptop.",
    capacity: 60,
    registered: 42,
    image: "assets/632fc.webp",
    status: "Published",
    featured: true,
    agenda: [
      { time: "11:00", title: "Welcome & setup check" },
      { time: "11:20", title: "HTML & CSS in 40 minutes" },
      { time: "12:10", title: "Add interactivity with JavaScript" },
      { time: "13:15", title: "Publish your app & show-and-tell" },
    ],
  },
  {
    slug: "meet-the-departments",
    title: "Meet the departments",
    summary: "Find the team that feels like your kind of people.",
    description:
      "Six departments, one afternoon. Walk between friendly booths, try mini challenges from every team and talk to current members about what a normal week looks like. It's the easiest way to discover where you fit.",
    category: "Community",
    department: "people-operations",
    date: "2026-12-12",
    start: "12:00",
    end: "14:00",
    mode: "On campus",
    venue: "On campus · Main courtyard",
    eligibility: "Open to every NUSC student — members and non-members alike.",
    capacity: 150,
    registered: 87,
    image: "assets/37156.webp",
    status: "Published",
    agenda: [
      { time: "12:00", title: "Doors open & welcome" },
      { time: "12:15", title: "Department booths & mini challenges" },
      { time: "13:30", title: "Q&A with the leadership team" },
    ],
  },
  {
    slug: "a-first-look-at-cloud-and-ai",
    title: "A first look at cloud & AI",
    summary: "Big ideas, made approachable.",
    description:
      "What actually happens when you ask an AI model a question? Where does an app live once it's deployed? This online talk explains the building blocks of cloud and AI in plain language, followed by live demos and an open Q&A.",
    category: "Tech talk",
    department: "technical",
    date: "2026-12-19",
    start: "18:00",
    end: "19:30",
    mode: "Online",
    venue: "Online · Link shared after registration",
    eligibility: "Open to all students. Recommended for beginners curious about cloud and AI.",
    capacity: 300,
    registered: 164,
    image: "images/dept-events.webp",
    status: "Published",
    agenda: [
      { time: "18:00", title: "Cloud in ten minutes" },
      { time: "18:20", title: "How AI models answer questions" },
      { time: "18:50", title: "Live demos" },
      { time: "19:10", title: "Open Q&A" },
    ],
  },
  {
    slug: "design-for-everyday-problems",
    title: "Design for everyday problems",
    summary: "Learn to see, sketch and solve like a designer.",
    description:
      "A practical introduction to design thinking. Observe a real campus problem, sketch ideas in teams and turn the best one into a quick prototype. No design background needed — just a willingness to try.",
    category: "Workshop",
    department: "creative-media",
    date: "2027-01-09",
    start: "11:00",
    end: "13:30",
    mode: "On campus",
    venue: "On campus · Creative studio",
    eligibility: "Open to all NUSC students. Seats are limited for hands-on work.",
    capacity: 40,
    registered: 18,
    image: "images/dept-creative.webp",
    status: "Published",
    agenda: [
      { time: "11:00", title: "Observe: spot the everyday problem" },
      { time: "11:40", title: "Sketch: ideas in teams" },
      { time: "12:40", title: "Prototype & share" },
    ],
  },
  {
    slug: "public-speaking-lab",
    title: "Public speaking lab",
    summary: "Find your voice in a room that has your back.",
    description:
      "A supportive lab where you practise short talks, receive kind and specific feedback, and leave with techniques you can use in presentations, interviews and beyond.",
    category: "Workshop",
    department: "learning-development",
    date: "2027-01-16",
    start: "13:00",
    end: "15:00",
    mode: "On campus",
    venue: "On campus · Seminar room",
    eligibility: "Open to all students. Small group of 30 for personal feedback.",
    capacity: 30,
    registered: 9,
    image: "images/dept-learning.webp",
    status: "Published",
    agenda: [
      { time: "13:00", title: "Warm-ups that calm nerves" },
      { time: "13:30", title: "Two-minute talks & feedback" },
      { time: "14:30", title: "Your personal speaking plan" },
    ],
  },
  {
    slug: "build-night-mini-hackathon",
    title: "Build Night: mini hackathon",
    summary: "One evening, small teams, real prototypes.",
    description:
      "Our first Build Night brought students from every department together to prototype ideas for campus life. Teams pitched, built and demoed in a single evening.",
    category: "Community",
    department: "technical",
    date: "2026-11-14",
    start: "17:00",
    end: "22:00",
    mode: "On campus",
    venue: "On campus · Innovation lab",
    eligibility: "Open to members.",
    capacity: 70,
    registered: 70,
    attended: 64,
    image: "images/hero-hackathon.webp",
    status: "Completed",
    agenda: [],
  },
  {
    slug: "intro-to-git-and-github",
    title: "Intro to Git & GitHub",
    summary: "Version control without the fear.",
    description: "A beginner workshop on commits, branches and pull requests — the habits every builder needs.",
    category: "Workshop",
    department: "technical",
    date: "2026-11-02",
    start: "12:00",
    end: "14:00",
    mode: "On campus",
    venue: "On campus · Computer lab",
    eligibility: "Open to all students.",
    capacity: 50,
    registered: 50,
    attended: 48,
    image: "images/dept-technical.webp",
    status: "Completed",
    agenda: [],
  },
  {
    slug: "welcome-day-2026",
    title: "Welcome Day 2026",
    summary: "The first hello of a new chapter.",
    description: "Students met the founding team, explored the departments and signed up for their first activities.",
    category: "Community",
    department: "events",
    date: "2026-10-12",
    start: "11:00",
    end: "15:00",
    mode: "On campus",
    venue: "On campus · Main courtyard",
    eligibility: "Open to all students.",
    capacity: 200,
    registered: 196,
    attended: 180,
    image: "images/dept-pr.webp",
    status: "Completed",
    agenda: [],
  },
];

export const eventStart = (event: ClubEvent) => new Date(`${event.date}T${event.start}:00`);

export const upcomingEvents = (events: ClubEvent[]) =>
  events.filter((event) => event.status === "Published").sort((a, b) => eventStart(a).getTime() - eventStart(b).getTime());

export const pastEvents = (events: ClubEvent[]) =>
  events.filter((event) => event.status === "Completed").sort((a, b) => eventStart(b).getTime() - eventStart(a).getTime());

/* ------------------------------------------------------------------ */
/* Projects, news and people                                           */
/* ------------------------------------------------------------------ */

export type Project = {
  slug: string;
  title: string;
  label: string;
  category: "Product & technology" | "Community";
  status: "Concept" | "In progress" | "Pilot";
  summary: string;
  outcomes: string[];
  team: string[];
  tint: string;
  visual: 0 | 1 | 2 | 3;
};

export const projects: Project[] = [
  {
    slug: "campus-companion",
    title: "Campus companion",
    label: "PRODUCT DESIGN + DEVELOPMENT",
    category: "Product & technology",
    status: "In progress",
    summary: "A student-built concept for discovering campus resources, useful spaces, and community activities.",
    outcomes: ["Mapped 40+ study spaces and services", "Interactive prototype tested with 25 students", "Accessibility review in progress"],
    team: ["Technical", "Creative & Media"],
    tint: "bg-tint-1",
    visual: 0,
  },
  {
    slug: "learning-shared",
    title: "Learning, shared",
    label: "KNOWLEDGE + COMMUNITY",
    category: "Community",
    status: "Pilot",
    summary: "Peer-created guides and practical resources designed to make learning more accessible.",
    outcomes: ["12 beginner guides written by members", "Reviewed by peer mentors before publishing", "Pilot running with first-year students"],
    team: ["Learning & Development", "Technical"],
    tint: "bg-tint-2",
    visual: 1,
  },
  {
    slug: "connected-campus",
    title: "A more connected campus",
    label: "COMMUNITY + OPERATIONS",
    category: "Community",
    status: "Concept",
    summary: "A collaborative event toolkit that helps student teams plan thoughtful campus experiences.",
    outcomes: ["Run-of-show and volunteer templates", "Post-event feedback checklist", "Shared with partner student groups"],
    team: ["Events", "People & Operations"],
    tint: "bg-tint-3",
    visual: 2,
  },
  {
    slug: "event-check-in",
    title: "Event check-in kit",
    label: "PRODUCT + EVENTS",
    category: "Product & technology",
    status: "Concept",
    summary: "A lightweight QR check-in concept that makes attendance quick, private and easy to report.",
    outcomes: ["Paper prototype tested at Build Night", "Privacy-first data plan drafted", "Planned for a later release"],
    team: ["Technical", "Events"],
    tint: "bg-tint-1",
    visual: 3,
  },
];

export type NewsPost = {
  slug: string;
  title: string;
  category: "Club update" | "Community" | "Learning" | "Announcement";
  excerpt: string;
  author: string;
  date: string;
  readTime: number;
  cover: string;
  body: string[];
};

export const news: NewsPost[] = [
  {
    slug: "a-new-chapter-of-learning-together",
    title: "A new chapter of learning together",
    category: "Club update",
    excerpt: "A community built around curiosity, collaboration, and making the most of your campus experience.",
    author: "MCC NUSC Editorial",
    date: "2026-11-28",
    readTime: 4,
    cover: "assets/37156.webp",
    body: [
      "Every community starts with a simple question: what if we learned this together? This term, MCC NUSC is answering that question at a bigger scale than ever, with six departments, a growing calendar of workshops and a member community that keeps surprising us.",
      "Our focus is practical. We want every student to leave a session having built, designed, organised or explained something real — and to feel more confident trying the next thing.",
      "That's why this term brings starter workshops for beginners, Build Nights for those who want to experiment, and peer-led study circles for anyone who wants steady, supported progress.",
      "Whether you're a first-year student exploring your interests or a final-year student ready to lead, there's a place for you here. Come say hello at our next event.",
    ],
  },
  {
    slug: "small-teams-meaningful-beginnings",
    title: "Small teams. Meaningful beginnings.",
    category: "Community",
    excerpt: "Why the best ideas often start with a conversation.",
    author: "Laila Samir",
    date: "2026-11-28",
    readTime: 3,
    cover: "images/dept-operations.webp",
    body: [
      "The most useful projects we've seen this year didn't begin with a plan. They began with three or four students talking about something that annoyed them on campus.",
      "Small teams move quickly, listen closely and share ownership. That's why our project squads stay intentionally small, with members from different departments.",
      "If you have a half-formed idea, bring it. Someone here is probably thinking about the same problem.",
    ],
  },
  {
    slug: "make-room-for-your-first-attempt",
    title: "Make room for your first attempt.",
    category: "Learning",
    excerpt: "You don't need to know everything to start building.",
    author: "Salma Mostafa",
    date: "2026-11-28",
    readTime: 3,
    cover: "images/dept-learning.webp",
    body: [
      "First attempts are supposed to be imperfect. The goal of a first workshop isn't mastery — it's momentum.",
      "Our learning sessions are designed so that mistakes are expected, questions are welcome and progress is celebrated.",
      "Pick one session this month and give yourself permission to be a beginner.",
    ],
  },
  {
    slug: "recruitment-is-open",
    title: "Recruitment is open for the 2026 / 2027 term",
    category: "Announcement",
    excerpt: "Applications for all six departments are open until 15 December.",
    author: "People & Operations",
    date: "2026-11-20",
    readTime: 2,
    cover: "images/dept-pr.webp",
    body: [
      "We're welcoming new members across Technical, Creative & Media, People & Operations, Events, Public Relations, and Learning & Development.",
      "Applying takes about five minutes. You'll receive an application reference number right away, and our recruitment team will contact you about next steps.",
      "Accepted members receive a separate account invitation. Applying does not create dashboard access.",
    ],
  },
  {
    slug: "inside-our-first-build-night",
    title: "Inside our first Build Night",
    category: "Community",
    excerpt: "64 students, 11 teams and one very long evening of building.",
    author: "Omar Hassan",
    date: "2026-11-16",
    readTime: 4,
    cover: "images/hero-hackathon.webp",
    body: [
      "Build Night started as an experiment: what happens if we give small, mixed teams one evening to prototype an idea for campus life?",
      "The answer: a lot of laughter, some brilliant prototypes and plenty of lessons. Teams built study-space finders, event reminders and a peer-tutoring matchmaker.",
      "Photos in this story are shared with the consent of the participants pictured.",
    ],
  },
];

export type Leader = { name: string; role: string; image: string; bio: string };

export const leaders: Leader[] = [
  { name: "Nour Ahmed", role: "President", image: "images/team/nour-ahmed.webp", bio: "Leads the club's direction and makes sure every voice is heard." },
  { name: "Youssef Adel", role: "Vice President", image: "images/team/youssef-adel.webp", bio: "Coordinates work across departments and keeps momentum high." },
  { name: "Omar Hassan", role: "Head · Technical", image: "images/team/omar-hassan.webp", bio: "Turns ideas into working builds and mentors new developers." },
  { name: "Rana Yasser", role: "Head · Creative & Media", image: "images/team/rana-yasser.webp", bio: "Shapes how the club looks, sounds and tells its stories." },
  { name: "Laila Samir", role: "Head · People & Operations", image: "images/team/laila-samir.webp", bio: "Makes onboarding warm and club operations effortless." },
  { name: "Salma Mostafa", role: "Head · Learning & Development", image: "images/team/salma-mostafa.webp", bio: "Designs learning paths that help every member grow." },
];

export const milestones = [
  { when: "Spring 2026", title: "An idea between classmates", text: "A few students wanted a place to learn together beyond lectures." },
  { when: "Summer 2026", title: "The founding team forms", text: "Volunteers from different faculties shape the club's mission and values." },
  { when: "Oct 2026", title: "Welcome Day", text: "Our first public gathering welcomes 180 curious students." },
  { when: "Nov 2026", title: "Six departments launch", text: "Technical, Creative & Media, People & Operations, Events, PR and L&D open their doors." },
  { when: "Dec 2026", title: "First public workshop", text: "“Build your first web app” opens registration to the whole campus." },
];

export const values = [
  { title: "Curiosity", text: "We ask good questions and stay open to new ideas." },
  { title: "Collaboration", text: "We build together across skills, faculties and backgrounds." },
  { title: "Respect", text: "We create a space where everyone feels safe to try." },
  { title: "Shared ownership", text: "We take responsibility for the community we're building." },
];

export const testimonials = [
  { quote: "I came to one workshop to see what it was like. Two months later I'm mentoring first-years.", name: "Aya M.", role: "Member · Technical" },
  { quote: "Creative & Media gave me real projects, real feedback, and a team that actually cares about the details.", name: "Jana A.", role: "Member · Creative & Media" },
  { quote: "Planning Welcome Day taught me more about teamwork than any course I've taken.", name: "Mahmoud S.", role: "Volunteer · Events" },
];

export const stats = [
  { value: 148, suffix: "+", label: "Active members" },
  { value: 6, suffix: "", label: "Departments" },
  { value: 3, suffix: "", label: "Upcoming events" },
  { value: 100, suffix: "%", label: "Student-led" },
];

export const topics = [
  "Web development",
  "Artificial intelligence",
  "Cloud computing",
  "UI / UX design",
  "Storytelling",
  "Public speaking",
  "Open source",
  "Event production",
  "Leadership",
];

// Replace with the club's official profile URLs once approved.
export const socials = [
  { label: "Instagram", href: "https://www.instagram.com/" },
  { label: "LinkedIn", href: "https://www.linkedin.com/" },
  { label: "Facebook", href: "https://www.facebook.com/" },
];

export const faqs = [
  { q: "Who can join MCC NUSC?", a: "Any student at the National University of Sadat City. Every faculty, every year, every level of experience." },
  { q: "Do I need technical experience?", a: "Not at all. Five of our six departments focus on design, people, events, communication and learning. Technical sessions start from zero too." },
  { q: "Is MCC NUSC an official Microsoft organization?", a: "MCC NUSC is a student community at the National University of Sadat City. It does not represent Microsoft, and any affiliation wording or use of third-party marks requires club approval." },
  { q: "How often do you run events?", a: "Most weeks have at least one workshop, talk or community session. Check the events page for the latest calendar." },
  { q: "What happens after I apply?", a: "You'll receive an application reference immediately. Our recruitment team reviews applications and contacts you about next steps, which may include a short interview." },
];

export const quiz = [
  {
    question: "On a free afternoon, you'd rather…",
    options: [
      { label: "Build or fix something on my laptop", department: "technical" },
      { label: "Design, film or write something", department: "creative-media" },
      { label: "Plan something fun with friends", department: "events" },
      { label: "Teach a friend something new", department: "learning-development" },
    ],
  },
  {
    question: "Friends usually come to you when they need…",
    options: [
      { label: "Someone to get things organized", department: "people-operations" },
      { label: "An introduction to the right person", department: "public-relations" },
      { label: "Help with a tricky problem", department: "technical" },
      { label: "An idea that catches the eye", department: "creative-media" },
    ],
  },
  {
    question: "Which win would make you proudest?",
    options: [
      { label: "A packed room at an event I organized", department: "events" },
      { label: "A partnership that opened new doors", department: "public-relations" },
      { label: "A teammate who grew with my support", department: "people-operations" },
      { label: "A session that made a hard topic click", department: "learning-development" },
    ],
  },
];

export const campaign = { name: "Winter recruitment 2026", opens: "2026-11-20", closes: "2026-12-15" };

export const faculties = [
  "Computers & Artificial Intelligence",
  "Engineering",
  "Commerce",
  "Mass Communication",
  "Pharmacy",
  "Science",
  "Arts",
  "Education",
  "Law",
  "Other",
];

export const studyYears = ["First year", "Second year", "Third year", "Fourth year", "Fifth year +"];
