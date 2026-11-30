// Everything the page says lives here. Facts come from the résumé and the public repos.
export const profile = {
  name: 'Sourav Kumar',
  role: 'Software Developer at Karios',
  city: 'Bengaluru',
  email: '77sauravkumar@gmail.com',
  resume: '/Sourav_Kumar_Resume.pdf',
  whatsapp: '917764875287',
  github: 'https://github.com/77sauravkr',
  linkedin: 'https://www.linkedin.com/in/souravkrr/',
  leetcode: 'https://leetcode.com/u/0_saurav_/',
  tuf: 'https://takeuforward.org/profile/_sourav',
  gfg: 'https://www.geeksforgeeks.org/profile/77sauravihi',
  code360: 'https://www.naukri.com/code360/profile/souravkr',
  steigen: 'https://docs.google.com/document/d/1Nussw_PmKWFu8R4pOlMpKWn6BClB5dgi/edit',
}

export const numbers = [
  { value: '450+', label: 'DSA problems solved' },
  { value: '40+', label: 'form field types my extension detects' },
  { value: '7', label: 'job portals it reads' },
]

// Read from the public profiles. Update the numbers and this date together.
export const statsAsOf = 'December 2026'

export const leetcode = {
  handle: '0_saurav_',
  solved: 179,
  levels: [
    { name: 'Easy', count: 74 },
    { name: 'Medium', count: 95 },
    { name: 'Hard', count: 10 },
  ],
  topics: [
    ['Array', 102], ['String', 51], ['Two Pointers', 38], ['Hash Table', 37],
    ['Sorting', 25], ['Stack', 23], ['Math', 22], ['Binary Search', 21],
  ] as [string, number][],
  note: 'Mostly C++ · longest streak 41 days · 50 Days Badge 2024',
}

export const github = {
  handle: '77sauravkr',
  contributions: 156,
  repos: 11,
  // Share of code by bytes in my own repositories, leaving out one with a committed virtual environment.
  languages: [
    ['JavaScript', 43.9], ['CSS', 23.3], ['TypeScript', 21.5], ['EJS', 8], ['Other', 3.3],
  ] as [string, number][],
}

export type Snapshot = {
  tag: string
  period: string
  title: string
  place: string
  points: string[]
  added: string[]
}

export const snapshots: Snapshot[] = [
  {
    tag: '2019',
    period: 'May 2019 to May 2021',
    title: '10th and 12th',
    place: 'Kendriya Vidyalaya, Gaya',
    points: ['School in Gaya, Bihar, before moving to Bengaluru for engineering.'],
    added: [],
  },
  {
    tag: '2021',
    period: 'Dec 2021 to May 2025',
    title: 'B.E. in Information Science',
    place: 'Acharya Institute of Technology, Bengaluru',
    points: [
      'Data structures, algorithms, OOP, DBMS and operating systems.',
      'Runner-up at STEIGEN (Shark Tank Acharya) for an idea and its business case.',
    ],
    added: ['C/C++', 'Java', 'Python', 'DSA', 'OOP', 'DBMS', 'Operating Systems'],
  },
  {
    tag: '2025',
    period: 'Nov 2025 to Apr 2026',
    title: 'System Engineer',
    place: 'Infosys, Mysore',
    points: [
      'Built an inventory management system with Java, SQL and HSQL, and delivered it after testing.',
      'Wrote the CRUD operations and the Java to database integration.',
    ],
    added: ['SQL', 'HSQL', 'Testing'],
  },
  {
    tag: '2026',
    period: 'Jul 2026 to now',
    title: 'Software Developer',
    place: 'Karios, Bengaluru',
    points: [
      'Cloud storage features in Go, React and Node.js: volumes, snapshots, storage pools and NFS.',
      'Built and tested iSCSI and Ceph RBD block storage support, with performance testing.',
      'Automated and integration tests, plus nightly builds in CI/CD.',
      'Moved legacy CloudStack calls to Karios REST APIs, which made tests more reliable.',
    ],
    added: ['Go', 'React', 'Node.js', 'REST APIs', 'Ceph RBD', 'iSCSI', 'NFS', 'CI/CD'],
  },
]

export type Link = { label: string; href: string }

export type Project = {
  name: string
  line: string
  detail: string
  stack: string[]
  links: Link[]
  status: string
  image: { src: string; alt: string }
}

export const projects: Project[] = [
  {
    name: 'LocoMan',
    line: 'A travel guide you can type or talk to.',
    detail:
      'AI replies that stream in, photo questions, day by day trip plans on a map, shared expenses and offline trips. Installs on Android.',
    stack: ['React', 'TypeScript', 'Node.js', 'MongoDB', 'Gemini'],
    status: 'Live',
    links: [
      { label: 'Open the app', href: 'https://locoman-client.vercel.app' },
      { label: 'Watch the demo', href: 'https://locoman-client.vercel.app/demo' },
      { label: 'Android APK', href: 'https://github.com/77sauravkr/locoMan-client/releases/download/android/LocoMan.apk' },
      { label: 'Client code', href: 'https://github.com/77sauravkr/locoMan-client' },
      { label: 'Server code', href: 'https://github.com/77sauravkr/Locoman-server' },
    ],
    image: { src: '/shots/locoman.jpg', alt: 'A two day Jaipur trip plan in LocoMan' },
  },
  {
    name: 'Auto Job Resume Tailor',
    image: { src: '/shots/extension.jpg', alt: 'The extension side panel with a sample job' },
    line: 'Fill a job form once, not forty times.',
    detail:
      'A Chrome extension that autofills applications, reads the job description and builds a one page résumé for it. Three AI providers with automatic fallback.',
    stack: ['JavaScript', 'Chrome MV3', 'Gemini', 'Groq'],
    status: 'Install from ZIP',
    links: [
      { label: 'Download ZIP', href: 'https://github.com/77sauravkr/Resume_Tailor_Extension/archive/refs/heads/main.zip' },
      { label: 'Install steps', href: 'https://github.com/77sauravkr/Resume_Tailor_Extension#install' },
      { label: 'Code', href: 'https://github.com/77sauravkr/Resume_Tailor_Extension' },
    ],
  },
  {
    name: 'Drowsiness Detection',
    image: { src: '/shots/drowsiness.svg', alt: 'Diagram: open eye and shut eye landmark points' },
    line: 'It speaks up when your eyes stay shut.',
    detail:
      'Watches eye and mouth movement through the webcam and raises a voice alert. First written in Python with dlib; the live version runs entirely in your browser.',
    stack: ['Python', 'OpenCV', 'dlib', 'MediaPipe'],
    status: 'Live',
    links: [
      { label: 'Try it with your camera', href: '/drowsiness' },
      { label: 'Python code', href: 'https://github.com/77sauravkr/Drowsiness-and-Yawn-Detection-with-voice-alert' },
    ],
  },
  {
    name: 'Weather Dashboard',
    image: { src: '/shots/weather.jpg', alt: 'Bengaluru forecast in the weather dashboard' },
    line: 'The screen changes with the sky.',
    detail: 'A seven day forecast with a temperature graph, served over GraphQL, with a theme that follows the weather.',
    stack: ['React', 'GraphQL', 'Open-Meteo'],
    status: 'Live',
    links: [{ label: 'Open the app', href: 'https://graphql-weather-ai-dashboard.vercel.app' }],
  },
  {
    name: 'Bakery Management',
    image: { src: '/shots/bakery.jpg', alt: 'Home page of the bakery website' },
    line: 'A shop counter, a cart and an admin desk.',
    detail: 'A DBMS course project with server rendered pages, a cart and admin management.',
    stack: ['Node.js', 'Express', 'EJS'],
    status: 'Code only',
    links: [{ label: 'Code', href: 'https://github.com/77sauravkr/DBMS_bakery_management' }],
  },
]

export const skills = [
  { group: 'Languages', items: ['Go', 'JavaScript', 'TypeScript', 'Java', 'Python', 'C/C++'] },
  { group: 'Web', items: ['React', 'Node.js', 'Express', 'REST APIs', 'JWT', 'HTML', 'CSS'] },
  { group: 'Data', items: ['MongoDB', 'MySQL', 'HSQL'] },
  { group: 'Storage and cloud', items: ['Ceph RBD', 'iSCSI', 'NFS', 'CloudStack', 'CI/CD'] },
  { group: 'Testing and tools', items: ['Unit', 'Integration', 'Automation', 'Performance', 'Postman', 'Git'] },
]
