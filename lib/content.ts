/**
 * Single source of truth for all portfolio content.
 * The website and the printed PDF both render from this file, so the two stay identical.
 *
 * Inline citations are written as {{n}} or {{n,m}} and rendered as numbered superscripts
 * that link to the reference list. Markers are ignored by the word / sentence counters.
 */

export const profile = {
  name: "Jovanic Machen",
  title: "Computer Science Student & Aspiring Quantitative Researcher",
  institution: "Santa Fe College",
  program: "Associate in Arts, Computer Science Transfer Pathway",
  location: "Tampa, Florida",
  github: "https://github.com/JovanicMachen",
  // Fill these in to show them in the hero and on the résumé. Empty values are not rendered.
  email: "",
  linkedin: "https://www.linkedin.com/in/jovanic-machen-157779307/",
  affiliations: [
    "NASA Community College Aerospace Scholars",
    "Santa Fe College Honors Program",
    "Phi Theta Kappa Honor Society",
    "TRIO STEM3S",
  ],
  standing: [
    { value: "4.0", label: "GPA" },
    { value: "Dean’s List", label: "Spring and Fall 2026" },
  ],
};

/** Every page of the site, in reading order. `primary` pages appear directly in the top bar. */
export const pages = [
  { href: "/about", label: "About", n: "01", blurb: "Executive summary", primary: true },
  { href: "/skills", label: "Skills", n: "02", blurb: "Ten technical and professional skills", primary: false },
  { href: "/projects", label: "Projects", n: "03", blurb: "Three featured projects and research", primary: true },
  { href: "/lab", label: "Lab", n: "04", blurb: "Lorenz system, airfoil flow, recursion", primary: true },
  { href: "/education", label: "Education", n: "05", blurb: "Coursework, programs, hackathons", primary: false },
  { href: "/career", label: "Career Pathway", n: "06", blurb: "NASA career alignment and plan", primary: false },
  { href: "/resume", label: "Résumé", n: "07", blurb: "One-page professional résumé", primary: true },
  { href: "/references", label: "References", n: "08", blurb: "Numbered sources and citations", primary: false },
];

/* ───────────────────────── 01 · Executive summary (≤ 250 words) ───────────────────────── */

export const summary: string[] = [
  "I am a computer science student at Santa Fe College with a long-term goal of becoming a quantitative researcher. I am interested in the mathematics behind computational models and how software can help researchers investigate problems involving real-world data. My interest in environmental health led me to develop a Python application that estimates allergy risk using weather and air-quality measurements. I also had the opportunity to participate in international research with Shayam Ahmad and other researchers, studying childhood stunting through a dataset of 119,507 Indonesian children.{{3}}",
  "My academic preparation includes algebra, computer concepts, and programming at Santa Fe College, alongside Harvard’s CS50P,{{9}} Stanford’s Code in Place,{{10}} and CodePath’s Technical Interview Prep.{{11}} Participating in hackathons at Columbia University, the University of Florida, and Princeton University has given me experience developing software within time constraints and working with people from different technical backgrounds.",
  "Through NCAS,{{12}} I became interested in NASA’s Earth science research and the computational work conducted at Ames Research Center.{{2}} Learning about NASA’s Inductive Monitoring System{{4}} encouraged me to pursue further studies in probability through Stanford’s CS109 course. I intend to continue studying computer science and mathematics while pursuing research and software engineering opportunities involving scientific data, computational modeling, and the development of reliable software.",
];

/* ───────────────────────── 02 · Skills (exactly 10) ───────────────────────── */

export type Skill = { name: string; evidence: string; nasa: string };

export const skills: Skill[] = [
  {
    name: "Python Programming",
    evidence: "Developed through Harvard CS50P,{{9}} Stanford Code in Place,{{10}} COP2000, and independent software projects.",
    nasa: "Scientific software and automated data processing.",
  },
  {
    name: "Algorithms and Data Structures",
    evidence: "Practiced through CodePath Technical Interview Prep{{11}} and programming coursework.",
    nasa: "Efficient processing of large scientific datasets.",
  },
  {
    name: "API Integration and JSON",
    evidence: "Used Open-Meteo, OpenAI, and Yahoo Finance APIs in independent projects.",
    nasa: "Retrieving and processing environmental observations and scientific information.{{2}}",
  },
  {
    name: "Software Testing and Debugging",
    evidence: "Experience using pytest, error handling, and debugging Python applications.",
    nasa: "Developing dependable scientific and aerospace software.",
  },
  {
    name: "Data Analysis",
    evidence: "Experience working with environmental measurements and historical financial data.",
    nasa: "Earth observations, environmental monitoring, and scientific research.{{1,2}}",
  },
  {
    name: "Mathematical Reasoning",
    evidence: "Developed through intermediate algebra, college algebra, and independent mathematics studies.",
    nasa: "Foundations for numerical methods, simulation, and predictive modeling.",
  },
  {
    name: "Version Control",
    evidence: "Experience using Git and GitHub for software development.",
    nasa: "Collaborative and reproducible software development.",
  },
  {
    name: "Scientific Research",
    evidence: "Research collaboration on childhood stunting forecasting and exposure to machine learning and explainable artificial intelligence.{{3}}",
    nasa: "Computational research and scientific model evaluation.",
  },
  {
    name: "Technical Communication",
    evidence: "Developed through College Composition I and II, research collaboration, and project presentations.",
    nasa: "Documenting research methods and communicating technical findings.",
  },
  {
    name: "Leadership and Teamwork",
    evidence: "Developed through DivHacks, SwampHacks, HackPrinceton, and Columbia Engineering’s Start Me Up Bootcamp.",
    nasa: "Collaboration within multidisciplinary engineering and research teams.",
  },
];

/* ───────────────────────── 03 · Featured projects (max 3; ≤ 4 sentences each) ───────────────────────── */

export type Project = {
  id: string;
  index: string;
  title: string;
  category: string;
  role?: string;
  technologies: string[];
  description: string;
  nasa: string;
  refs: number[];
  repo?: { label: string; href: string };
  details: { label: string; items: string[] }[];
};

export const projects: Project[] = [
  {
    id: "environmental-health",
    index: "01",
    title: "Environmental Health Intelligence",
    category: "Environmental Science / Software Engineering",
    technologies: ["Python", "Open-Meteo API", "OpenAI API", "pytest", "JSON"],
    description:
      "My interest in allergies led me to build a Python application that combines weather and air-quality measurements into an environmental health report for a selected city. The application retrieves temperature, humidity, PM2.5, PM10, and ozone measurements through Open-Meteo to calculate an estimated allergy risk score. I integrated the OpenAI API to help handle city-name inputs and generate personalized recommendations. I also wrote unit tests with pytest to check the behavior of the application.",
    nasa:
      "NASA’s TEMPO mission measures atmospheric pollution across North America,{{1}} while NASA Earthdata provides access to environmental observations used in scientific research.{{2}} My project explores how environmental measurements can be processed into information that people can understand. I would like to investigate how satellite observations could improve future versions of this application. The existing application provides estimated environmental risk and has not been clinically validated.",
    refs: [1, 2],
    details: [
      { label: "Measured inputs", items: ["Temperature", "Relative humidity", "PM2.5", "PM10", "Ozone (O₃)"] },
      {
        label: "Software structure",
        items: [
          "API retrieval of weather and air-quality observations (JSON)",
          "Risk-score calculation from the retrieved measurements",
          "OpenAI-assisted city-name handling and recommendations",
          "Unit tests written with pytest",
        ],
      },
      { label: "Limitations", items: ["Estimated risk only; not clinically validated", "Not a medical device or diagnostic tool"] },
    ],
  },
  {
    id: "stunting-research",
    index: "02",
    title: "Early Childhood Stunting Research",
    category: "Computational Research / Machine Learning",
    role: "Coauthor and corresponding author",
    technologies: ["Python", "Machine learning", "Explainable AI", "Digital growth twins", "Intervention simulation"],
    description:
      "After participating in Stanford’s Code in Place, Shayam Ahmad invited me to contribute to an international research project investigating childhood stunting. Our research used a dataset of 119,507 Indonesian children to explore early risk forecasting through machine learning and explainable artificial intelligence. The research incorporated digital growth twins and simulated interventions to investigate possible future outcomes. I am listed as a coauthor and corresponding author of the research manuscript.{{3}}",
    nasa:
      "The computational methods explored in our research connect to NASA’s work in machine learning, predictive modeling, and scientific decision support. NASA’s Inductive Monitoring System is one example of how patterns in data can help researchers identify unusual behavior.{{4}} Both areas require careful interpretation of model results and an understanding of uncertainty. Our study’s simulated outcomes require further clinical validation before they can be interpreted as real-world effects.",
    refs: [3, 4],
    repo: { label: "github.com/shayamahmad/stunting", href: "https://github.com/shayamahmad/stunting" },
    details: [
      {
        label: "Manuscript",
        items: [
          "Early Stunting Risk Forecasting and Decision Support Using Explainable Artificial Intelligence, Digital Twins, and Intervention Simulation",
          "Status: research manuscript (not described here as peer-reviewed or formally published)",
        ],
      },
      { label: "Research collaborators", items: ["Izzah Zainab", "Shayam Ahmad", "Tooba Akram", "Nehdia Rizvi", "Jovanic Machen"] },
      {
        label: "Institutions represented",
        items: [
          "Santa Fe College, United States",
          "C. V. Raman Global University, India",
          "National University of Sciences and Technology, Pakistan",
        ],
      },
      {
        label: "Reported metrics",
        items: [
          "119,507 children represented in the dataset, aged 0–60 months",
          "14,629 currently non-stunted children identified by the framework as having elevated modeled future risk",
          "Growth forecasting mean absolute error: 1.59 cm",
          "Growth forecasting R²: 0.72",
        ],
      },
      {
        label: "Contribution note",
        items: ["Collaborative work: components were developed by the research team, not independently by one author."],
      },
    ],
  },
  {
    id: "indoorability",
    index: "03",
    title: "indoorability",
    category: "Accessibility / Mobile Software",
    technologies: ["Swift", "SwiftUI", "ARKit", "LiDAR", "MapKit", "OCR"],
    description:
      "indoorability is an iOS app I built to help blind and visually impaired people find their way through indoor spaces. The app maps rooms and hallways with ARKit and LiDAR and reads text in the surroundings with OCR. It uses Google Places and MapKit for place search, and the interface includes accessibility controls throughout.",
    nasa:
      "Guiding someone through a space they cannot see depends on turning raw sensor measurements into a reliable map, a problem shared with robotics and remote sensing. Working with LiDAR depth data and computer vision gave me experience processing instrument data into information a person can act on. This connects to my interest in scientific software that interprets measurements from sensors. I would like to evaluate the app with blind and low-vision users to measure how well its guidance works.",
    refs: [],
    repo: { label: "github.com/JovanicMachen/indoorability", href: "https://github.com/JovanicMachen/indoorability" },
    details: [
      {
        label: "Features",
        items: [
          "Indoor mapping with ARKit and LiDAR",
          "Text recognition (OCR) in the surroundings",
          "Place search with Google Places and MapKit",
          "Accessibility controls throughout the interface",
        ],
      },
      { label: "Platform", items: ["Swift and SwiftUI", "iOS 17 or later"] },
    ],
  },
];

/** Type guard: full write-up (with NASA alignment) vs. short entry. */
export const isFullProject = (p: Project | MoreProject): p is Project => "nasa" in p;

export type MoreProject = {
  id: string;
  index: string;
  title: string;
  category: string;
  technologies: string[];
  description: string;
  points: string[];
  repo: { label: string; href: string };
  live?: { label: string; href: string };
};

/**
 * Additional projects shown below the featured three, each with its own page.
 * Kept separate from `projects` so the portfolio stays within the NCAS maximum of three featured experiences.
 */
export const moreProjects: (Project | MoreProject)[] = [
  {
    id: "quant-trader",
    index: "04",
    title: "Quant Trader",
    category: "Quantitative Research / Software Engineering",
    technologies: ["Python", "Yahoo Finance API"],
    description:
      "Quant Trader is a Python backtester I developed to evaluate a moving-average trading strategy using historical market data from Yahoo Finance. I organized market data retrieval, trading logic, and portfolio tracking into separate software components. Building the project gave me experience turning a mathematical trading idea into a program that could be tested against historical observations. The project was featured by Stanford's Code in Place from Professor Chris Piech.",
    nasa:
      "Backtesting shares computational principles with scientific simulations, where researchers evaluate how a model behaves under defined conditions. Developing modular software and examining historical data are relevant skills for NASA’s scientific computing workforce.{{5,6}} I want to build on this experience by learning more about statistical validation, numerical methods, and uncertainty in computational models.",
    refs: [5, 6],
    repo: {
      label: "github.com/JovanicMachen/quant-trader-backtester",
      href: "https://github.com/JovanicMachen/quant-trader-backtester",
    },
    details: [
      {
        label: "Modules",
        items: [
          "stock_data.py: market data retrieval (yfinance)",
          "strategy.py: moving-average trading logic",
          "portfolio.py: position and portfolio tracking",
          "main.py: runs the backtest and the buy-and-hold comparison",
        ],
      },
      {
        label: "Decision rule",
        items: [
          "Buy when the current price is above the moving average and no shares are held",
          "Sell when the current price is below the moving average and shares are held",
          "Compared against a buy-and-hold baseline; the moving-average length is user-selected",
        ],
      },
      { label: "Limitations", items: ["Educational backtest only; it has not generated investment profits and was not used by NASA."] },
    ],
  },
  {
    id: "campus-connect",
    index: "05",
    title: "Campus-Connect",
    category: "Hackathon / Web",
    technologies: ["Web", "Vercel"],
    description: "DivHacks hackathon project.",
    points: ["Built at DivHacks, Columbia University"],
    repo: { label: "github.com/JovanicMachen/Campus-Connect", href: "https://github.com/JovanicMachen/Campus-Connect" },

  },
];

/* ───────────────────────── 05 · Education ───────────────────────── */

/** All completed at Santa Fe College (CGS2100 and EVR1001C by transfer). */
export const coursework: { code: string; name: string }[] = [
  { code: "MAC1105", name: "College Algebra" },
  { code: "COP2000", name: "Introduction to Programming" },
  { code: "CGS1060", name: "Computer Concepts" },
  { code: "CGS2100", name: "Computer Information Technology and Literacy" },
  { code: "EVR1001C", name: "Introduction to Environmental Science" },
  { code: "ENC1101", name: "College Composition I" },
  { code: "ENC1102", name: "College Composition II" },
];

export const campusActivities = ["Santa Fe College Honors Program", "Phi Theta Kappa (all Edge courses completed)", "Mathematics Club", "TRIO STEM3S"];

/** Programs and experience, newest first. */
export const experience: { org: string; role: string; dates: string; points: string[]; ref?: number }[] = [
  {
    org: "Columbia Engineering",
    role: "Start Me Up, Software Engineer",
    dates: "Jul to Aug 2026",
    points: [
      "Built DealFlow’s software systems and core product workflows from customer requirements.",
      "Analyzed feedback from 100+ prospective customers using the NSF I-Corps method.",
    ],
  },
  {
    org: "Stanford University",
    role: "Community College Outreach Program (CCOP)",
    dates: "Jul to Aug 2026",
    points: ["Worked with two Stanford mentors and explored university research labs."],
  },
  {
    org: "Stanford University",
    role: "Code in Place",
    dates: "Apr to Jun 2026",
    points: [
      "Selected from about 66,000 applicants; completed the CS106A-based Python curriculum.",
      "Python trading backtester featured by Code in Place from Professor Chris Piech.",
    ],
    ref: 10,
  },
  {
    org: "Ascendia Systems AI",
    role: "Founder",
    dates: "Dec 2024 to Apr 2026",
    points: ["Built AI automation for service businesses with a five-person team, using n8n, Python, REST APIs, and JSON."],
  },
  {
    org: "CodePath",
    role: "Technical Interview Prep",
    dates: "Sep to Nov 2025",
    points: ["Solved 80+ problems across a 10-week curriculum covering graphs, trees, and dynamic programming."],
    ref: 11,
  },
];

/** Shorter courses and programs, listed without detail. */
export const programs: { org: string; name: string; ref?: number }[] = [
  { org: "NASA", name: "NCAS Student Challenge", ref: 12 },
  { org: "Harvard University", name: "CS50P, Introduction to Programming with Python", ref: 9 },
  { org: "Stanford University", name: "CS109, Probability for Computer Scientists (independent study)" },
  { org: "Amazon Web Services", name: "AWS Cloud Quest" },
];

export const hackathons: { name: string; host: string; note?: string }[] = [
  { name: "DivHacks", host: "Columbia University", note: "Assembled the team" },
  { name: "SwampHacks", host: "University of Florida", note: "Led a four-person team" },
  { name: "HackPrinceton", host: "Princeton University", note: "Prioritized tasks under time limits" },
  { name: "Code in Place Hackathon", host: "Stanford University" },
  { name: "BCI Build Sprint", host: "Hackathon" },
  { name: "USF Hackathon", host: "University of South Florida" },
];

/* ───────────────────────── 06 · Career pathway ───────────────────────── */

export const careers = [
  { tier: "Primary NASA career interest", role: "Scientific Software Engineer / Software Developer", onet: "Software Developers, 15-1252.00", ref: 5 },
  { tier: "Secondary NASA career interest", role: "Computer and Information Research Scientist", onet: "Computer and Information Research Scientists, 15-1221.00", ref: 6 },
  { tier: "Long-term career goal", role: "Quantitative Researcher", onet: "", ref: undefined },
];

export const researchAreas: { name: string; ref?: number }[] = [
  { name: "Science Mission Directorate" },
  { name: "Research and Technology" },
  { name: "NASA Ames Research Center" },
  { name: "Ames Data Sciences Group" },
  { name: "Goddard Space Flight Center" },
  { name: "Earth science and environmental monitoring", ref: 2 },
  { name: "TEMPO mission", ref: 1 },
  { name: "NASA Earthdata", ref: 2 },
  { name: "Inductive Monitoring System", ref: 4 },
  { name: "Scientific computing and predictive modeling" },
];

export const plan = [
  {
    stage: "Current stage",
    text: "Complete my community college coursework while strengthening my Python and mathematical foundations through independent projects and additional academic programs.",
  },
  {
    stage: "Undergraduate stage",
    text: "Transfer to a four-year university to pursue computer science and mathematics. Develop proficiency in calculus, linear algebra, probability, statistics, algorithms, and scientific computing.",
  },
  {
    stage: "Research and internship stage",
    text: "Pursue NASA OSTEM or Pathways internship opportunities involving software engineering, Earth science data, machine learning, or computational research.{{8}} Seek opportunities to contribute to university research and work under experienced research mentors.",
  },
  {
    stage: "Long-term stage",
    text: "Pursue quantitative research and continue developing mathematical models and software that can be applied to complex research problems. Explore graduate education in mathematics, computer science, or computational science.",
  },
];

/* ───────────────────────── 08 · References ───────────────────────── */

export const references: { n: number; text: string; href: string }[] = [
  { n: 1, text: "NASA Science. TEMPO (Tropospheric Emissions: Monitoring of Pollution) mission.", href: "https://science.nasa.gov/mission/tempo/" },
  { n: 2, text: "NASA Earthdata. Your gateway to NASA Earth observation data.", href: "https://www.earthdata.nasa.gov/" },
  {
    n: 3,
    text: "Zainab, I., Ahmad, S., Akram, T., Rizvi, N., & Machen, J. (2026). Early Stunting Risk Forecasting and Decision Support Using Explainable Artificial Intelligence, Digital Twins, and Intervention Simulation. Research manuscript.",
    href: "https://github.com/shayamahmad/stunting",
  },
  { n: 4, text: "NASA Technology Transfer Program. Inductive Monitoring System.", href: "https://technology.nasa.gov/" },
  { n: 5, text: "O*NET OnLine. Software Developers, 15-1252.00.", href: "https://www.onetonline.org/link/summary/15-1252.00" },
  { n: 6, text: "O*NET OnLine. Computer and Information Research Scientists, 15-1221.00.", href: "https://www.onetonline.org/link/summary/15-1221.00" },
  { n: 7, text: "NASA. Careers at NASA.", href: "https://www.nasa.gov/careers/" },
  { n: 8, text: "NASA. NASA Internship Programs.", href: "https://www.nasa.gov/learning-resources/internship-programs/" },
  { n: 9, text: "Harvard University. CS50’s Introduction to Programming with Python (CS50P).", href: "https://cs50.harvard.edu/python/" },
  { n: 10, text: "Stanford University. Code in Place.", href: "https://codeinplace.stanford.edu/" },
  { n: 11, text: "CodePath. Technical Interview Prep.", href: "https://www.codepath.org/courses/tech-interview-prep" },
  { n: 12, text: "NASA Community College Aerospace Scholars. NCAS Student Challenge Participant Guide, 2026–2027, Modules 1–3 and Career Portfolio Development.", href: "" },
];
