import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import {
  Briefcase,
  Sliders,
  Radio,
  Building2,
  CheckCircle2,
  Clock,
  AlertTriangle,
  ShieldCheck,
  Lock,
  Unlock,
  Upload,
  Play,
  RefreshCw,
  Search,
  Copy,
  Check,
  Edit3,
  RotateCcw,
  X,
  ChevronRight,
  ExternalLink,
  Bell,
  FileText,
  Send,
  Activity,
  Layers,
  MapPin,
  Globe,
  Plus,
  Trash2,
  Download,
  Terminal,
  User,
  ArrowRight,
  Ban,
  Info,
  Zap,
  Code2,
} from 'lucide-react';

// ============================================================================
// CONSTANTS & INITIAL SEED DATA (put your name · v1.1 Sandbox Dataset)
// ============================================================================

const STORAGE_KEY = 'job_command_center_v1';

const CURRENCIES = ['EUR', 'USD', 'GBP', 'CHF'];
const SENIORITY_OPTIONS = ['Internship', 'Entry', 'Mid', 'Senior', 'Lead/Staff', 'Manager', 'Director/VP'];
const SECTOR_OPTIONS = [
  'Finance',
  'Investment',
  'Risk/Control',
  'Asset Management',
  'Banking',
  'Tech/AI',
  'Data',
  'Consulting',
];
const WORK_MODES = ['Remote', 'Hybrid', 'On-site'];
const EMPLOYMENT_TYPES = ['Full-time', 'Contract'];
const RECENCY_OPTIONS = [
  { label: 'Last 24 hours', hours: 24 },
  { label: 'Last 3 days', hours: 72 },
  { label: 'Last 7 days', hours: 168 },
  { label: 'Last 14 days', hours: 336 },
];
const CITY_OPTIONS = [
  'Amsterdam, NL',
  'Rotterdam, NL',
  'Utrecht, NL',
  'London, UK',
  'Zurich, CH',
  'Frankfurt, DE',
  'New York, US',
  'San Francisco, US',
  'Remote (EU)',
  'Remote (Global)',
];

// Realistic Master CV for put your name (fully editable & replaceable via file upload)
const DEFAULT_MASTER_CV = {
  fullName: 'put your name',
  headline: 'put your title',
  location: 'put your location',
  summary: 'put your title',
  // Locked fields are verified programmatically after every generation
  lockedFields: {
    employers: ['put your company', 'put your company', 'put your company'],
    officialTitles: [
      'put your title',
      'put your title',
      'put your title',
    ],
    dates: ['put your dates', 'put your dates', 'put your dates'],
    degrees: ['put your education', 'put your education'],
    certifications: ['put your certification', 'put your certification'],
    metrics: [
      'put your achievement',
      'put your achievement',
      'put your achievement',
      'put your achievement',
      'put your achievement',
      'put your achievement',
    ],
  },
  experience: [
    {
      id: 'exp-1',
      employer: 'put your company',
      officialTitle: 'put your title',
      dates: 'put your dates',
      location: 'put your location',
      bullets: [
        {
          id: 'b1',
          heading: 'put your achievement',
          text: 'put your achievement',
          tags: ['put your skill'],
        },
        {
          id: 'b2',
          heading: 'put your achievement',
          text: 'put your achievement',
          tags: ['put your skill'],
        },
        {
          id: 'b3',
          heading: 'put your achievement',
          text: 'put your achievement',
          tags: ['put your skill'],
        },
      ],
    },
    {
      id: 'exp-2',
      employer: 'put your company',
      officialTitle: 'put your title',
      dates: 'put your dates',
      location: 'put your location',
      bullets: [
        {
          id: 'b4',
          heading: 'put your achievement',
          text: 'put your achievement',
          tags: ['put your skill'],
        },
        {
          id: 'b5',
          heading: 'put your achievement',
          text: 'put your achievement',
          tags: ['put your skill'],
        },
      ],
    },
    {
      id: 'exp-3',
      employer: 'put your company',
      officialTitle: 'put your title',
      dates: 'put your dates',
      location: 'put your location',
      bullets: [
        {
          id: 'b6',
          heading: 'put your achievement',
          text: 'put your achievement',
          tags: ['put your skill'],
        },
      ],
    },
  ],
  skills: ['put your skill'],
  narrative: 'put your summary',
};

const DEFAULT_FILTERS = {
  locations: ['Amsterdam, NL', 'London, UK', 'Zurich, CH', 'Remote (EU)', 'Remote (Global)'],
  minSalary: 0, // put your expected salary
  currency: 'EUR',
  seniorities: ['Senior', 'Lead/Staff', 'Manager'],
  sectors: ['Finance', 'Investment', 'Risk/Control', 'Asset Management', 'Banking', 'Tech/AI', 'Data'],
  customTags: ['LLM Governance', 'FinTech'],
  workModes: ['Remote', 'Hybrid'],
  employmentTypes: ['Full-time'],
  recencyHours: 168,
  requiredKeywords: ['Python'],
  excludedKeywords: ['Unpaid', 'PHP', 'Cold Calling'],
  matchThreshold: 75,
};

const DEFAULT_TAILORING_RULES = {
  resumeLockedSections: [
    'Employer names & legal entity spellings',
    'Official job titles held',
    'Employment dates & durations',
    'Degrees, universities & graduation years',
    'Certifications (put your certification)',
    'All numeric metrics (put your achievement)',
  ],
  resumeEditableSections: [
    'Executive Summary (foreground top posting overlaps in first 2 lines)',
    'Past-role bullet headings (mirror posting terminology where truthful)',
    'Bullet ordering within each role (highest relevance first)',
    'Core Skills ordering & grouping',
  ],
  coverLetterStatic: {
    openingPositioning: 'put your title',
    closingSignoff: 'put your achievement\n\nKind regards,\nput your name',
  },
  coverLetterDynamicRules: [
    'Name the exact company, team context, and target role title in paragraph 1.',
    'Map each top requirement in the posting to concrete CV evidence with metrics.',
    'Keep strictly under one page (target 240–320 words, zero clichés).',
  ],
  customSkillHooks: [
    {
      id: 'hook-1',
      name: 'Quantify Every Claim',
      enabled: true,
      instruction: 'Lead with concrete metrics (put your achievement) whenever referencing past outcomes; never use generic adjectives like "passionate" or "synergy".',
    },
    {
      id: 'hook-2',
      name: 'European Regulatory Precision',
      enabled: true,
      instruction: 'put your achievement',
    },
    {
      id: 'hook-3',
      name: 'Concise Executive Tone',
      enabled: true,
      instruction: 'Keep sentences under 22 words. Active verbs only. Zero filler.',
    },
  ],
};

const DEFAULT_APPLICATION_PROFILE = {
  fullName: 'put your name',
  email: 'put your email',
  phone: 'put your phone',
  city: 'put your location',
  linkedinUrl: 'put your linkedin',
  portfolioUrl: 'put your github',
  workAuthorization: 'put your work authorization',
  visaStatus: 'put your visa status',
  noticePeriod: 'put your notice period',
  earliestStartDate: 'put your start date',
  salaryByCurrency: {
    EUR: 'put your expected salary',
    USD: 'put your expected salary',
    GBP: 'put your expected salary',
    CHF: 'put your expected salary',
  },
  languages: 'put your languages',
  standardAnswers: {
    whyRole: 'put your answer',
    relocation: 'put your location',
    remotePreference: 'put your remote preference',
    diversityOptIn: 'put your answer',
  },
};

// Target Companies (Major Finance & Big Tech / Enterprise)
const TARGET_COMPANIES = [
  {
    id: 'co-blackrock',
    name: 'BlackRock',
    category: 'Finance',
    subsector: 'Asset Management',
    ats: 'Workday',
    hq: 'London / New York',
    careersUrl: 'https://careers.blackrock.com',
    lastSynced: '4m ago',
  },
  {
    id: 'co-adyen',
    name: 'Adyen',
    category: 'Finance',
    subsector: 'FinTech / Payments',
    ats: 'Greenhouse',
    hq: 'Amsterdam, NL',
    careersUrl: 'https://careers.adyen.com',
    lastSynced: '4m ago',
  },
  {
    id: 'co-jpmorgan',
    name: 'J.P. Morgan',
    category: 'Finance',
    subsector: 'Investment Banking',
    ats: 'Workday',
    hq: 'London / New York',
    careersUrl: 'https://jpmc.fa.oraclecloud.com',
    lastSynced: '9m ago',
  },
  {
    id: 'co-goldman',
    name: 'Goldman Sachs',
    category: 'Finance',
    subsector: 'Investment Banking',
    ats: 'Custom Portal',
    hq: 'London / New York',
    careersUrl: 'https://higher.gs.com',
    lastSynced: '11m ago',
  },
  {
    id: 'co-ubs',
    name: 'UBS',
    category: 'Finance',
    subsector: 'Wealth & Asset Mgmt',
    ats: 'SmartRecruiters',
    hq: 'Zurich, CH',
    careersUrl: 'https://jobs.ubs.com',
    lastSynced: '6m ago',
  },
  {
    id: 'co-janestreet',
    name: 'Jane Street',
    category: 'Finance',
    subsector: 'Quantitative Trading',
    ats: 'Greenhouse',
    hq: 'London / Amsterdam',
    careersUrl: 'https://janestreet.com/join-jane-street',
    lastSynced: '5m ago',
  },
  {
    id: 'co-stripe',
    name: 'Stripe',
    category: 'Big Tech',
    subsector: 'Financial Infrastructure',
    ats: 'Greenhouse',
    hq: 'Dublin / Amsterdam / Remote',
    careersUrl: 'https://stripe.com/jobs',
    lastSynced: '3m ago',
  },
  {
    id: 'co-anthropic',
    name: 'Anthropic',
    category: 'Big Tech',
    subsector: 'Frontier AI',
    ats: 'Ashby',
    hq: 'London / San Francisco',
    careersUrl: 'https://anthropic.com/careers',
    lastSynced: '3m ago',
  },
  {
    id: 'co-google',
    name: 'Google',
    category: 'Big Tech',
    subsector: 'Cloud & AI',
    ats: 'Custom Portal',
    hq: 'Amsterdam / Zurich / London',
    careersUrl: 'https://careers.google.com',
    lastSynced: '7m ago',
  },
  {
    id: 'co-nvidia',
    name: 'NVIDIA',
    category: 'Big Tech',
    subsector: 'AI Systems',
    ats: 'Workday',
    hq: 'Amsterdam / Remote (EU)',
    careersUrl: 'https://nvidia.wd5.myworkdayjobs.com',
    lastSynced: '8m ago',
  },
  {
    id: 'co-asml',
    name: 'ASML',
    category: 'Big Tech',
    subsector: 'Enterprise DeepTech',
    ats: 'Workday',
    hq: 'Veldhoven / Amsterdam, NL',
    careersUrl: 'https://asml.com/en/careers',
    lastSynced: '10m ago',
  },
  {
    id: 'co-microsoft',
    name: 'Microsoft',
    category: 'Big Tech',
    subsector: 'Enterprise AI & Cloud',
    ats: 'Custom Portal',
    hq: 'Amsterdam / Remote (EU)',
    careersUrl: 'https://careers.microsoft.com',
    lastSynced: '12m ago',
  },
];

// Initial Job Pool (Realistic European/Global Finance & Big-Tech roles)
const INITIAL_JOBS = [
  {
    id: 'LI-904812',
    canonicalUrl: 'https://boards.greenhouse.io/adyen/jobs/904812',
    source: 'LinkedIn Alert + Greenhouse API',
    companyId: 'co-adyen',
    company: 'Adyen',
    companyCategory: 'Finance',
    ats: 'Greenhouse',
    title: 'Lead Risk Data Scientist — AI & Credit Controls',
    location: 'Amsterdam, NL',
    workMode: 'Hybrid',
    employmentType: 'Full-time',
    seniority: 'Lead/Staff',
    sector: 'Risk/Control',
    secondarySectors: ['Finance', 'Tech/AI', 'Data'],
    salaryMin: 135000,
    salaryMax: 165000,
    currency: 'EUR',
    postedHoursAgo: 3,
    recruiterName: 'Sanne van Dijk',
    recruiterTitle: 'Lead Technical Recruiter, Risk & Data at Adyen',
    description:
      'Lead credit risk modeling and automated AI risk controls across Adyen’s global merchant portfolio. Build production Python and SQL pipelines, govern machine learning and LLM risk-review workflows, and partner directly with Compliance, Treasury, and Engineering leadership.',
    requirements: [
      'Python',
      'SQL',
      'Credit Risk',
      'Quantitative Risk',
      'AI/LLM Systems',
      'Model Risk',
      'Risk Governance',
      'Stakeholder Management',
      'Data Pipelines',
      'Kafka',
    ],
    extraQuestions: [
      {
        id: 'q-adyen-1',
        question: 'Briefly describe a production risk or AI control system you led in a regulated environment.',
        answer: '',
      },
    ],
  },
  {
    id: 'LI-904799',
    canonicalUrl: 'https://boards.greenhouse.io/stripe/jobs/904799',
    source: 'Greenhouse ATS Feed',
    companyId: 'co-stripe',
    company: 'Stripe',
    companyCategory: 'Big Tech',
    ats: 'Greenhouse',
    title: 'Staff Quantitative Risk & AI Governance Manager',
    location: 'Remote (EU)',
    workMode: 'Remote',
    employmentType: 'Full-time',
    seniority: 'Lead/Staff',
    sector: 'Tech/AI',
    secondarySectors: ['Finance', 'Risk/Control', 'Data'],
    salaryMin: 155000,
    salaryMax: 190000,
    currency: 'EUR',
    postedHoursAgo: 6,
    recruiterName: 'Liam O’Connor',
    recruiterTitle: 'Staff Recruiter, Financial Risk at Stripe',
    description:
      'Own quantitative credit and liquidity risk frameworks alongside LLM-powered underwriting governance across EMEA. Write clean Python and SQL, validate stress-testing models, and report directly to EMEA Risk Leadership.',
    requirements: [
      'Python',
      'SQL',
      'Quantitative Risk',
      'AI/LLM Systems',
      'Regulatory Compliance',
      'Credit Risk',
      'Data Pipelines',
      'Machine Learning',
      'Risk Governance',
      'Stakeholder Management',
    ],
    extraQuestions: [
      {
        id: 'q-stripe-1',
        question: 'What is your experience balancing model velocity with European financial regulatory rigor?',
        answer: '',
      },
    ],
  },
  {
    id: 'LI-904751',
    canonicalUrl: 'https://blackrock.wd1.myworkdayjobs.com/en-US/BlackRock_Professional/job/904751',
    source: 'Workday Public Feed',
    companyId: 'co-blackrock',
    company: 'BlackRock',
    companyCategory: 'Finance',
    ats: 'Workday',
    title: 'VP — Quantitative Portfolio Risk & Aladdin AI Analytics',
    location: 'London, UK',
    workMode: 'Hybrid',
    employmentType: 'Full-time',
    seniority: 'Manager',
    sector: 'Asset Management',
    secondarySectors: ['Investment', 'Risk/Control', 'Tech/AI'],
    salaryMin: 140000,
    salaryMax: 175000,
    currency: 'GBP',
    postedHoursAgo: 11,
    recruiterName: 'Charlotte Hayes',
    recruiterTitle: 'VP Talent Acquisition, Risk & Quantitative Analysis at BlackRock',
    description:
      'Drive multi-asset VaR, factor attribution, liquidity stress testing, and AI-assisted portfolio risk insights within Aladdin. Collaborate with portfolio managers and quantitative engineers using Python, SQL, and Snowflake.',
    requirements: [
      'Python',
      'SQL',
      'Portfolio Analytics',
      'VaR',
      'Market Risk',
      'Snowflake',
      'AI/LLM Systems',
      'Financial Modeling',
      'Stakeholder Management',
      'C++',
    ],
    extraQuestions: [],
  },
  {
    id: 'LI-904710',
    canonicalUrl: 'https://jobs.ashbyhq.com/anthropic/904710',
    source: 'Ashby Public Feed',
    companyId: 'co-anthropic',
    company: 'Anthropic',
    companyCategory: 'Big Tech',
    ats: 'Ashby',
    title: 'Applied AI Solutions Architect — Financial Services & Risk',
    location: 'London, UK',
    workMode: 'Hybrid',
    employmentType: 'Full-time',
    seniority: 'Senior',
    sector: 'Tech/AI',
    secondarySectors: ['Finance', 'Banking', 'Consulting'],
    salaryMin: 160000,
    salaryMax: 210000,
    currency: 'GBP',
    postedHoursAgo: 14,
    recruiterName: 'Maya Patel',
    recruiterTitle: 'Technical Recruiting, Applied AI at Anthropic',
    description:
      'Partner with Tier-1 European banks and asset managers to deploy safe, auditable LLM workflows for risk governance, regulatory reporting, and quantitative research. Strong Python proficiency and deep institutional finance credibility required.',
    requirements: [
      'Python',
      'AI/LLM Systems',
      'Regulatory Compliance',
      'Risk Governance',
      'Stakeholder Management',
      'Quantitative Risk',
      'Model Risk',
      'TypeScript',
    ],
    extraQuestions: [
      {
        id: 'q-anth-1',
        question: 'Share an example where you designed human-in-the-loop safeguards for an AI workflow.',
        answer: '',
      },
    ],
  },
  {
    id: 'LI-904688',
    canonicalUrl: 'https://jobs.ubs.com/TGnewUI/Search/Home/Home/904688',
    source: 'SmartRecruiters Feed',
    companyId: 'co-ubs',
    company: 'UBS',
    companyCategory: 'Finance',
    ats: 'SmartRecruiters',
    title: 'Director — Model Risk Governance & AI Validation',
    location: 'Zurich, CH',
    workMode: 'Hybrid',
    employmentType: 'Full-time',
    seniority: 'Manager',
    sector: 'Banking',
    secondarySectors: ['Risk/Control', 'Asset Management', 'Tech/AI'],
    salaryMin: 165000,
    salaryMax: 205000,
    currency: 'CHF',
    postedHoursAgo: 19,
    recruiterName: 'Lukas Meier',
    recruiterTitle: 'Executive Recruiter, Group Risk Control at UBS',
    description:
      'Lead independent validation of Basel IV credit models, market risk VaR engines, and generative AI risk tooling across Group Risk Control. Requires hands-on Python, SQL, regulatory compliance expertise, and executive stakeholder alignment.',
    requirements: [
      'Python',
      'SQL',
      'Model Risk',
      'Basel IV',
      'IFRS 9',
      'VaR',
      'AI/LLM Systems',
      'Regulatory Compliance',
      'Risk Governance',
    ],
    extraQuestions: [],
  },
  {
    id: 'LI-904620',
    canonicalUrl: 'https://boards.greenhouse.io/janestreet/jobs/904620',
    source: 'Greenhouse ATS Feed',
    companyId: 'co-janestreet',
    company: 'Jane Street',
    companyCategory: 'Finance',
    ats: 'Greenhouse',
    title: 'Senior Quantitative Risk Engineer — Automated Trading Controls',
    location: 'Amsterdam, NL',
    workMode: 'Hybrid',
    employmentType: 'Full-time',
    seniority: 'Senior',
    sector: 'Investment',
    secondarySectors: ['Risk/Control', 'Finance', 'Data'],
    salaryMin: 180000,
    salaryMax: 240000,
    currency: 'EUR',
    postedHoursAgo: 28,
    recruiterName: 'Devon Brooks',
    recruiterTitle: 'Quantitative Recruiting at Jane Street',
    description:
      'Design low-latency risk limits, scenario stress engines, and real-time portfolio margin analytics in Amsterdam. Collaborate with traders and systems engineers using Python, OCaml, and SQL.',
    requirements: [
      'Python',
      'SQL',
      'Market Risk',
      'Portfolio Analytics',
      'Quantitative Risk',
      'OCaml',
      'Low-Latency Systems',
      'VaR',
    ],
    extraQuestions: [],
  },
  {
    id: 'LI-904590',
    canonicalUrl: 'https://careers.google.com/jobs/results/904590',
    source: 'LinkedIn Alert Feed',
    companyId: 'co-google',
    company: 'Google',
    companyCategory: 'Big Tech',
    ats: 'Custom Portal',
    title: 'Senior Cloud AI Specialist — Financial Services',
    location: 'Amsterdam, NL',
    workMode: 'Hybrid',
    employmentType: 'Full-time',
    seniority: 'Senior',
    sector: 'Tech/AI',
    secondarySectors: ['Data', 'Banking'],
    salaryMin: 125000,
    salaryMax: 155000,
    currency: 'EUR',
    postedHoursAgo: 36,
    recruiterName: 'Elena Rossi',
    recruiterTitle: 'Cloud Recruiting EMEA at Google',
    description:
      'Work with Benelux banking CTOs and Chief Risk Officers to design Vertex AI pipelines, BigQuery analytics platforms, and compliant AI architectures. Strong Python, SQL, and financial sector fluency needed.',
    requirements: [
      'Python',
      'SQL',
      'AI/LLM Systems',
      'Data Pipelines',
      'Regulatory Compliance',
      'BigQuery',
      'Kubernetes',
      'GCP',
    ],
    extraQuestions: [],
  },
  {
    id: 'LI-904540',
    canonicalUrl: 'https://jpmc.fa.oraclecloud.com/jobs/904540',
    source: 'Workday / Oracle Feed',
    companyId: 'co-jpmorgan',
    company: 'J.P. Morgan',
    companyCategory: 'Finance',
    ats: 'Workday',
    title: 'Senior Quantitative Associate — Credit Portfolio Analytics',
    location: 'London, UK',
    workMode: 'On-site',
    employmentType: 'Full-time',
    seniority: 'Senior',
    sector: 'Banking',
    secondarySectors: ['Investment', 'Risk/Control'],
    salaryMin: 130000,
    salaryMax: 160000,
    currency: 'GBP',
    postedHoursAgo: 42,
    recruiterName: 'Oliver Grant',
    recruiterTitle: 'CIB Quant Recruiting at J.P. Morgan',
    description:
      'Develop IFRS 9 and stress-testing models for corporate investment bank credit portfolios. Strong Python, SQL, and credit risk background.',
    requirements: ['Python', 'SQL', 'Credit Risk', 'IFRS 9', 'Basel IV', 'Financial Modeling'],
    extraQuestions: [],
  },
  {
    id: 'LI-904501',
    canonicalUrl: 'https://nvidia.wd5.myworkdayjobs.com/jobs/904501',
    source: 'Workday Public Feed',
    companyId: 'co-nvidia',
    company: 'NVIDIA',
    companyCategory: 'Big Tech',
    ats: 'Workday',
    title: 'Senior Solutions Architect — Financial AI & Simulation',
    location: 'Remote (EU)',
    workMode: 'Remote',
    employmentType: 'Full-time',
    seniority: 'Senior',
    sector: 'Tech/AI',
    secondarySectors: ['Finance', 'Data'],
    salaryMin: 140000,
    salaryMax: 175000,
    currency: 'EUR',
    postedHoursAgo: 51,
    recruiterName: 'Jonas Weber',
    recruiterTitle: 'EMEA AI Recruiting at NVIDIA',
    description:
      'Accelerate Monte Carlo risk simulations and GPU-accelerated LLM inference for European banks and hedge funds using Python, CUDA, and Triton.',
    requirements: ['Python', 'CUDA', 'C++', 'PyTorch', 'Distributed GPU Systems', 'Quantitative Risk', 'Machine Learning'],
    extraQuestions: [],
  },
  {
    id: 'LI-904470',
    canonicalUrl: 'https://asml.com/en/careers/904470',
    source: 'Workday Public Feed',
    companyId: 'co-asml',
    company: 'ASML',
    companyCategory: 'Big Tech',
    ats: 'Workday',
    title: 'Senior Data Platform Engineer — Supply Chain Telemetry',
    location: 'Amsterdam, NL',
    workMode: 'Hybrid',
    employmentType: 'Full-time',
    seniority: 'Senior',
    sector: 'Data',
    secondarySectors: ['Tech/AI'],
    salaryMin: 112000,
    salaryMax: 128000,
    currency: 'EUR',
    postedHoursAgo: 62,
    recruiterName: 'Bram Vermeer',
    recruiterTitle: 'Tech Recruiter at ASML',
    description:
      'Build Spark, Databricks, and Airflow pipelines for high-volume manufacturing sensor telemetry. Experience in semiconductor supply chains preferred.',
    requirements: ['Python', 'SQL', 'Airflow', 'Spark', 'Databricks', 'Terraform', 'Scala', 'Semiconductor Domain'],
    extraQuestions: [],
  },
  {
    id: 'LI-904412',
    canonicalUrl: 'https://higher.gs.com/roles/904412',
    source: 'Company Careers API',
    companyId: 'co-goldman',
    company: 'Goldman Sachs',
    companyCategory: 'Finance',
    ats: 'Custom Portal',
    title: 'VP — Quantitative Strats & Risk Automation',
    location: 'London, UK',
    workMode: 'Hybrid',
    employmentType: 'Full-time',
    seniority: 'Lead/Staff',
    sector: 'Investment',
    secondarySectors: ['Banking', 'Risk/Control', 'Tech/AI'],
    salaryMin: 155000,
    salaryMax: 195000,
    currency: 'GBP',
    postedHoursAgo: 22,
    recruiterName: 'Hannah Sterling',
    recruiterTitle: 'Engineering & Strats Recruiting at Goldman Sachs',
    description:
      'Lead automated risk analytics, multi-asset portfolio stress testing, and AI-enabled control workflows for Global Banking & Markets using Python and SQL.',
    requirements: [
      'Python',
      'SQL',
      'Quantitative Risk',
      'Portfolio Analytics',
      'Market Risk',
      'AI/LLM Systems',
      'Data Pipelines',
      'Stakeholder Management',
    ],
    extraQuestions: [],
  },
  {
    id: 'LI-904380',
    canonicalUrl: 'https://careers.microsoft.com/us/en/job/904380',
    source: 'LinkedIn Alert Feed',
    companyId: 'co-microsoft',
    company: 'Microsoft',
    companyCategory: 'Big Tech',
    ats: 'Custom Portal',
    title: 'Senior PHP & Legacy Web Integration Consultant',
    location: 'Amsterdam, NL',
    workMode: 'Hybrid',
    employmentType: 'Full-time',
    seniority: 'Senior',
    sector: 'Consulting',
    secondarySectors: ['Tech/AI'],
    salaryMin: 92000,
    salaryMax: 105000,
    currency: 'EUR',
    postedHoursAgo: 9,
    recruiterName: 'Tom de Vries',
    recruiterTitle: 'Recruiter at Microsoft',
    description: 'Migrate legacy PHP portals and WordPress sites to Azure App Services with basic Python scripts.',
    requirements: ['PHP', 'Python', 'Azure', 'WordPress'],
    extraQuestions: [],
  },
];

// Reserve pool discovered when user clicks "Run Now" or polling interval ticks
const INCOMING_POLL_POOL = [
  {
    id: 'LI-905104',
    canonicalUrl: 'https://boards.greenhouse.io/adyen/jobs/905104',
    source: 'LinkedIn Live Poll (15m)',
    companyId: 'co-adyen',
    company: 'Adyen',
    companyCategory: 'Finance',
    ats: 'Greenhouse',
    title: 'Principal Risk Automation & LLM Control Architect',
    location: 'Amsterdam, NL',
    workMode: 'Hybrid',
    employmentType: 'Full-time',
    seniority: 'Lead/Staff',
    sector: 'Risk/Control',
    secondarySectors: ['Finance', 'Tech/AI'],
    salaryMin: 150000,
    salaryMax: 180000,
    currency: 'EUR',
    postedHoursAgo: 1,
    recruiterName: 'Sanne van Dijk',
    recruiterTitle: 'Lead Technical Recruiter, Risk & Data at Adyen',
    description:
      'Architect real-time credit risk automation, Basel-aligned control validation, and human-in-the-loop AI workflows in Python and SQL across global acquiring volumes.',
    requirements: [
      'Python',
      'SQL',
      'Quantitative Risk',
      'AI/LLM Systems',
      'Risk Governance',
      'Credit Risk',
      'Basel IV',
      'Data Pipelines',
      'Stakeholder Management',
    ],
    extraQuestions: [
      {
        id: 'q-adyen-new',
        question: 'How do you enforce auditability and zero hallucination in financial AI systems?',
        answer: '',
      },
    ],
  },
  {
    id: 'LI-905109',
    canonicalUrl: 'https://boards.greenhouse.io/stripe/jobs/905109',
    source: 'LinkedIn Live Poll (15m)',
    companyId: 'co-stripe',
    company: 'Stripe',
    companyCategory: 'Big Tech',
    ats: 'Greenhouse',
    title: 'Risk Intelligence Lead — European Banking & Treasury',
    location: 'Remote (EU)',
    workMode: 'Remote',
    employmentType: 'Full-time',
    seniority: 'Manager',
    sector: 'Banking',
    secondarySectors: ['Finance', 'Risk/Control', 'Data'],
    salaryMin: 145000,
    salaryMax: 175000,
    currency: 'EUR',
    postedHoursAgo: 1,
    recruiterName: 'Liam O’Connor',
    recruiterTitle: 'Staff Recruiter, Financial Risk at Stripe',
    description:
      'Lead treasury liquidity monitoring, regulatory compliance analytics, and Snowflake/Airflow risk data pipelines for Stripe’s European banking partnerships.',
    requirements: [
      'Python',
      'SQL',
      'Snowflake',
      'Airflow',
      'Regulatory Compliance',
      'Credit Risk',
      'Market Risk',
      'Stakeholder Management',
    ],
    extraQuestions: [],
  },
  {
    id: 'LI-905118',
    canonicalUrl: 'https://careers.google.com/jobs/results/905118',
    source: 'LinkedIn Live Poll (15m)',
    companyId: 'co-google',
    company: 'Google',
    companyCategory: 'Big Tech',
    ats: 'Custom Portal',
    title: 'Data Visualization Analyst — Retail Ads',
    location: 'Amsterdam, NL',
    workMode: 'Hybrid',
    employmentType: 'Full-time',
    seniority: 'Senior',
    sector: 'Data',
    secondarySectors: ['Tech/AI'],
    salaryMin: 115000,
    salaryMax: 130000,
    currency: 'EUR',
    postedHoursAgo: 2,
    recruiterName: 'Elena Rossi',
    recruiterTitle: 'Recruiting EMEA at Google',
    description:
      'Build Looker Studio retail advertising dashboards using SQL, Python, and Google Ads attribution modeling.',
    requirements: ['Python', 'SQL', 'Looker Studio', 'Google Ads', 'Retail Attribution', 'Marketing Mix'],
    extraQuestions: [],
  },
];

// Currency normalization helper for salary floor comparisons (approximate FX to EUR)
const FX_TO_EUR = { EUR: 1, USD: 0.92, GBP: 1.18, CHF: 1.06 };
function convertCurrency(amount, from, to) {
  const inEur = amount * (FX_TO_EUR[from] || 1);
  return Math.round(inEur / (FX_TO_EUR[to] || 1));
}

function formatMoney(amount, currency) {
  const sym = currency === 'EUR' ? '€' : currency === 'GBP' ? '£' : currency === 'CHF' ? 'CHF ' : '$';
  return `${sym}${Math.round(amount / 1000)}k`;
}

function formatAge(hours) {
  if (hours < 1) return 'Just now';
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

function formatTimeStamp(date = new Date()) {
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

// ============================================================================
// HARD FILTER ENGINE (Runs BEFORE any scoring or LLM tokens)
// ============================================================================

function evaluateHardFilters(job, filters) {
  const reasons = [];

  // 1. Location / Remote check
  if (filters.locations.length > 0) {
    const locMatch =
      filters.locations.includes(job.location) ||
      (job.workMode === 'Remote' &&
        filters.locations.some((l) => l.toLowerCase().includes('remote')));
    if (!locMatch) reasons.push(`Location (${job.location}) outside active cities`);
  }

  // 2. Compensation floor check (normalized to filter currency)
  const jobMaxInFilterCurr = convertCurrency(job.salaryMax, job.currency, filters.currency);
  if (jobMaxInFilterCurr < filters.minSalary) {
    reasons.push(
      `Comp ceiling (${formatMoney(jobMaxInFilterCurr, filters.currency)}) below ${formatMoney(
        filters.minSalary,
        filters.currency
      )} floor`
    );
  }

  // 3. Seniority check
  if (filters.seniorities.length > 0 && !filters.seniorities.includes(job.seniority)) {
    reasons.push(`Seniority (${job.seniority}) filtered out`);
  }

  // 4. Sector check
  if (filters.sectors.length > 0) {
    const jobSectors = [job.sector, ...(job.secondarySectors || [])];
    const hasSector = jobSectors.some((s) => filters.sectors.includes(s));
    if (!hasSector) reasons.push(`Sector (${job.sector}) not selected`);
  }

  // 5. Work mode check
  if (filters.workModes.length > 0 && !filters.workModes.includes(job.workMode)) {
    reasons.push(`Work mode (${job.workMode}) excluded`);
  }

  // 6. Employment type check
  if (filters.employmentTypes.length > 0 && !filters.employmentTypes.includes(job.employmentType)) {
    reasons.push(`Employment type (${job.employmentType}) excluded`);
  }

  // 7. Recency window check
  if (job.postedHoursAgo > filters.recencyHours) {
    reasons.push(`Posted ${formatAge(job.postedHoursAgo)} (older than ${filters.recencyHours}h window)`);
  }

  // 8. Required & Excluded keywords
  const haystack = `${job.title} ${job.description} ${(job.requirements || []).join(' ')}`.toLowerCase();
  for (const req of filters.requiredKeywords) {
    if (req.trim() && !haystack.includes(req.trim().toLowerCase())) {
      reasons.push(`Missing required keyword "${req}"`);
    }
  }
  for (const exc of filters.excludedKeywords) {
    if (exc.trim() && haystack.includes(exc.trim().toLowerCase())) {
      reasons.push(`Contains excluded keyword "${exc}"`);
    }
  }

  return {
    passed: reasons.length === 0,
    reasons,
  };
}

// ============================================================================
// WEIGHTED RUBRIC MATCH SCORING ENGINE (§5: 35 / 20 / 15 / 15 / 15)
// ============================================================================

function computeMatchScore(job, masterCv, filters) {
  const cvText = [
    masterCv.headline,
    masterCv.summary,
    masterCv.narrative,
    masterCv.skills.join(' '),
    ...masterCv.experience.flatMap((e) => [
      e.officialTitle,
      ...e.bullets.map((b) => `${b.heading} ${b.text} ${(b.tags || []).join(' ')}`),
    ]),
  ]
    .join(' ')
    .toLowerCase();

  const matchedKeywords = [];
  const missingKeywords = [];

  (job.requirements || []).forEach((req) => {
    const token = req.toLowerCase();
    // Match full phrase or strong token intersection
    const direct = cvText.includes(token);
    const partial =
      !direct &&
      token.split(/[\s/]+/).filter((w) => w.length > 2).length > 1 &&
      token
        .split(/[\s/]+/)
        .filter((w) => w.length > 2)
        .every((w) => cvText.includes(w));
    if (direct || partial) {
      matchedKeywords.push(req);
    } else {
      missingKeywords.push(req);
    }
  });

  // 1. Skills & Keyword Overlap (35%)
  const reqCount = Math.max(1, (job.requirements || []).length);
  const skillsRatio = matchedKeywords.length / reqCount;
  const skillsScore = Math.round(skillsRatio * 35);

  // 2. Role & Title Fit (20%)
  const titleWords = ['quantitative', 'risk', 'ai', 'lead', 'analytics', 'governance', 'portfolio', 'credit', 'model', 'automation', 'control', 'staff', 'vp', 'director', 'data'];
  const lowerTitle = job.title.toLowerCase();
  const titleHits = titleWords.filter((w) => lowerTitle.includes(w)).length;
  const roleScore = Math.min(20, Math.round((Math.min(titleHits, 4) / 4) * 20));

  // 3. Seniority Fit (15%)
  const idealSeniorities = ['Senior', 'Lead/Staff', 'Manager'];
  const seniorityScore = idealSeniorities.includes(job.seniority)
    ? 15
    : filters.seniorities.includes(job.seniority)
    ? 11
    : 6;

  // 4. Sector & Domain Fit (15%)
  const coreDomains = ['Finance', 'Risk/Control', 'Asset Management', 'Banking', 'Tech/AI', 'Investment'];
  const jobSectors = [job.sector, ...(job.secondarySectors || [])];
  const domainHits = jobSectors.filter((s) => coreDomains.includes(s)).length;
  const sectorScore = Math.min(15, domainHits >= 2 ? 15 : domainHits === 1 ? 11 : 6);

  // 5. Location, Work Mode & Comp Fit (15%)
  let locCompScore = 0;
  if (job.location.includes('Amsterdam') || job.workMode === 'Remote') locCompScore += 8;
  else if (job.location.includes('London') || job.location.includes('Zurich')) locCompScore += 6;
  else locCompScore += 4;
  const normSalary = convertCurrency(job.salaryMax, job.currency, filters.currency);
  if (normSalary >= filters.minSalary * 1.25) locCompScore += 7;
  else if (normSalary >= filters.minSalary) locCompScore += 5;
  else locCompScore += 2;
  locCompScore = Math.min(15, locCompScore);

  const total = Math.min(100, Math.max(0, skillsScore + roleScore + seniorityScore + sectorScore + locCompScore));

  // Tags & Rationale
  const roleFitTag = total >= 82 ? 'Strong Role Fit' : total >= 70 ? 'Solid Role Fit' : 'Partial Fit';
  const compTag =
    normSalary >= filters.minSalary * 1.25 ? 'Comp Above Target' : 'Comp Aligned';
  const locTag = job.workMode === 'Remote' ? 'Remote Aligned' : `${job.location.split(',')[0]} ${job.workMode}`;

  const rationale =
    missingKeywords.length === 0
      ? `Full alignment on ${matchedKeywords.slice(0, 3).join(', ')} with strong ${job.sector} domain & ${job.seniority} fit.`
      : `Strong match on ${matchedKeywords.slice(0, 3).join(', ') || 'core domain'}; flagged gaps: ${missingKeywords
          .slice(0, 2)
          .join(', ')}.`;

  return {
    total,
    breakdown: [
      { label: 'Skills & Keywords', weight: 35, score: skillsScore },
      { label: 'Role & Title Fit', weight: 20, score: roleScore },
      { label: 'Seniority Fit', weight: 15, score: seniorityScore },
      { label: 'Sector & Domain', weight: 15, score: sectorScore },
      { label: 'Location & Comp', weight: 15, score: locCompScore },
    ],
    matchedKeywords,
    missingKeywords,
    tags: [roleFitTag, job.sector, locTag, compTag],
    rationale,
  };
}

// ============================================================================
// CONSTRAINED TAILORING PIPELINE & TRUTHFULNESS AUDITOR (§7 & §8)
// ============================================================================

function generateTailoredPack(job, scoreData, masterCv, rules) {
  const topMatched = scoreData.matchedKeywords.slice(0, 5);
  const topThree = topMatched.slice(0, 3).join(', ') || 'put your skill';
  const activeHooks = (rules.customSkillHooks || []).filter((h) => h.enabled);
  const useEuRegPrecision = activeHooks.some((h) => h.name.toLowerCase().includes('regulatory'));

  // 1. Tailored Summary (foregrounds strongest overlaps in first 2 lines without inventing facts)
  const tailoredSummary = `${masterCv.headline} targeting ${job.company}'s ${job.title} mandate — bringing put your experience of direct delivery in ${topThree}. Proven record across put your company building put your achievement.${
    useEuRegPrecision ? ' put your achievement.' : ''
  }`;

  // 2. Past-role bullets: reorder by overlap with posting & mirror heading terminology truthfully
  const reqLower = (job.requirements || []).map((r) => r.toLowerCase());
  const tailoredExperience = masterCv.experience.map((role) => {
    const scoredBullets = role.bullets.map((b) => {
      const bText = `${b.heading} ${b.text} ${(b.tags || []).join(' ')}`.toLowerCase();
      const hits = reqLower.filter((r) => bText.includes(r.split(' ')[0])).length;
      // Truthful heading adaptation only when bullet truly supports that term
      let adaptedHeading = b.heading;
      if (hits > 0 && job.sector === 'Tech/AI' && b.id === 'b2') {
        adaptedHeading = 'put your achievement';
      } else if (hits > 0 && job.title.toLowerCase().includes('credit') && b.id === 'b1') {
        adaptedHeading = 'put your achievement';
      } else if (hits > 0 && job.sector === 'Asset Management' && b.id === 'b4') {
        adaptedHeading = 'put your achievement';
      }
      return {
        ...b,
        originalHeading: b.heading,
        adaptedHeading,
        relevanceHits: hits,
      };
    });

    // Sort bullets inside each role so highest-relevance appear first
    scoredBullets.sort((a, b) => b.relevanceHits - a.relevanceHits);

    return {
      // LOCKED fields copied strictly verbatim from Master CV
      id: role.id,
      employer: role.employer,
      officialTitle: role.officialTitle,
      dates: role.dates,
      location: role.location,
      bullets: scoredBullets,
    };
  });

  // 3. Truthfulness Audit (§8: Verify every locked field verbatim against Master CV)
  const auditChecks = [];
  masterCv.lockedFields.employers.forEach((emp) => {
    const found = tailoredExperience.some((e) => e.employer === emp);
    auditChecks.push({ field: `Employer: ${emp}`, passed: found });
  });
  masterCv.lockedFields.officialTitles.forEach((title) => {
    const found = tailoredExperience.some((e) => e.officialTitle === title);
    auditChecks.push({ field: `Title: ${title}`, passed: found });
  });
  masterCv.lockedFields.dates.forEach((d) => {
    const found = tailoredExperience.some((e) => e.dates === d);
    auditChecks.push({ field: `Dates: ${d}`, passed: found });
  });
  const combinedTailoredText =
    tailoredSummary +
    ' ' +
    tailoredExperience.map((e) => e.bullets.map((b) => b.text).join(' ')).join(' ');
  const keyMetricsVerified = ['put your achievement'].every((m) => combinedTailoredText.includes(m));
  auditChecks.push({ field: 'Core Metrics (put your achievement) unaltered', passed: keyMetricsVerified });

  const truthfulnessPassed = auditChecks.every((c) => c.passed);

  // 4. Tailored Cover Letter (Static + Dynamic sections, <1 page, concrete evidence)
  const coverLetter = `Dear ${job.company} Hiring Team,

I am writing to apply for the ${job.title} role at ${job.company} (${job.location}). ${rules.coverLetterStatic.openingPositioning}

Your focus on ${topThree} maps directly to my current scope at put your company, where put your achievement.

Previously at put your company, put your achievement.

${rules.coverLetterStatic.closingSignoff}`;

  // 5. Short LinkedIn HR Outreach Note (Strictly <= 300 characters)
  const recruiterFirst = (job.recruiterName || 'Hiring Team').split(' ')[0];
  let hrNote = `Hi ${recruiterFirst}, I applied for ${job.title} at ${job.company}. With put your experience in ${topMatched
    .slice(0, 2)
    .join(' & ')} at put your company (put your achievement), I'd love to connect briefly.`;
  if (hrNote.length > 298) {
    hrNote = `Hi ${recruiterFirst}, I applied for ${job.title} at ${job.company}. put your experience leading ${
      topMatched[0] || 'put your skill'
    } at put your company (put your achievement). Would appreciate connecting.`;
  }
  hrNote = hrNote.slice(0, 300);

  // 6. Draft answers for any unmapped form questions (§10)
  const draftedExtraQuestions = (job.extraQuestions || []).map((q) => ({
    ...q,
    answer:
      q.answer ||
      `At put your company, put your achievement.`,
  }));

  return {
    generatedAt: new Date().toISOString(),
    tailoredSummary,
    tailoredExperience,
    coverLetter,
    hrNote,
    draftedExtraQuestions,
    truthfulnessPassed,
    auditChecks,
    gapsFlagged: scoreData.missingKeywords,
  };
}

// ============================================================================
// MAIN APPLICATION COMPONENT
// ============================================================================

export default function App() {
  // Navigation & UI state
  const [activeStep, setActiveStep] = useState(2); // 1: Filters & Rules, 2: Live Feed, 3: Target Companies, 4: Review & Apply
  const [showActivityDrawer, setShowActivityDrawer] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showBlueprintModal, setShowBlueprintModal] = useState(false);
  const [toast, setToast] = useState(null);

  // Persistent domain state (loaded safely from localStorage)
  const loadSavedState = () => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      return JSON.parse(raw);
    } catch {
      return null;
    }
  };

  const saved = useMemo(() => loadSavedState(), []);

  const [filters, setFilters] = useState(saved?.filters || DEFAULT_FILTERS);
  const [masterCv, setMasterCv] = useState(saved?.masterCv || DEFAULT_MASTER_CV);
  const [tailoringRules, setTailoringRules] = useState(saved?.tailoringRules || DEFAULT_TAILORING_RULES);
  const [appProfile, setAppProfile] = useState(saved?.appProfile || DEFAULT_APPLICATION_PROFILE);
  const [jobs, setJobs] = useState(saved?.jobs || INITIAL_JOBS);
  const [jobStatuses, setJobStatuses] = useState(saved?.jobStatuses || {});
  const [tailoredPacks, setTailoredPacks] = useState(saved?.tailoredPacks || {});
  const [pollPoolIndex, setPollPoolIndex] = useState(saved?.pollPoolIndex || 0);

  // Worker & Polling Cadence State (§4)
  const [pollIntervalMin, setPollIntervalMin] = useState(saved?.pollIntervalMin || 15);
  const [secondsUntilPoll, setSecondsUntilPoll] = useState((saved?.pollIntervalMin || 15) * 60);
  const [isPolling, setIsPolling] = useState(false);
  const [simulateRateLimit, setSimulateRateLimit] = useState(false);
  const [backoffSeconds, setBackoffSeconds] = useState(0);
  const [pollLogs, setPollLogs] = useState(
    saved?.pollLogs || [
      {
        id: 'log-init-1',
        time: '01:08:12',
        source: 'LinkedIn Alert + ATS Feeds (Greenhouse, Workday, Ashby)',
        fetched: 14,
        deduplicated: 2,
        hardDropped: 2,
        newMatches: 6,
        status: 'OK',
      },
    ]
  );

  // Activity Log (§11)
  const [activityLog, setActivityLog] = useState(
    saved?.activityLog || [
      {
        id: 'act-1',
        time: '01:08:14',
        action: 'System initialized · Master CV loaded (put your name)',
        detail: '12 roles ingested, deduplicated by Job ID & canonical URL.',
        type: 'system',
      },
      {
        id: 'act-2',
        time: '01:08:15',
        action: 'Threshold Gate (≥75%) triggered Tailoring Pipeline',
        detail: 'Drafted tailored resumes, cover letters & ≤300-char HR notes for top matches.',
        type: 'tailor',
      },
    ]
  );

  // Notifications
  const [notifications, setNotifications] = useState([]);

  // Local view states
  const [selectedFeedJobId, setSelectedFeedJobId] = useState(null);
  const [feedFilterMode, setFeedFilterMode] = useState('all'); // 'all' | 'above' | 'below' | 'dropped'
  const [feedSearch, setFeedSearch] = useState('');
  const [companyCategoryFilter, setCompanyCategoryFilter] = useState('All'); // 'All' | 'Finance' | 'Big Tech'
  const [selectedCompanyId, setSelectedCompanyId] = useState('co-adyen');
  const [refreshingCompanyId, setRefreshingCompanyId] = useState(null);
  const [selectedReviewJobId, setSelectedReviewJobId] = useState(null);
  const [copiedKey, setCopiedKey] = useState(null);
  const [filtersSubTab, setFiltersSubTab] = useState('search'); // 'search' | 'rules' | 'profile'
  const [newReqKw, setNewReqKw] = useState('');
  const [newExcKw, setNewExcKw] = useState('');
  const [newHookName, setNewHookName] = useState('');
  const [newHookText, setNewHookText] = useState('');
  const [resumeDiffMode, setResumeDiffMode] = useState('diff'); // 'diff' | 'clean'

  // One-Minute Apply State (§10)
  const [applySession, setApplySession] = useState(null);
  // { jobId, startedAt, elapsedMs, stageIndex, pausedForGate, gateReason, completed, confirmationId }
  const applyTimerRef = useRef(null);

  // Toast helper
  const showToast = useCallback((message, tone = 'info') => {
    setToast({ message, tone, id: Date.now() });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3600);
    return () => clearTimeout(t);
  }, [toast]);

  // Activity Logger
  const addActivity = useCallback((action, detail, type = 'info') => {
    setActivityLog((prev) => [
      { id: `act-${Date.now()}-${Math.random()}`, time: formatTimeStamp(), action, detail, type },
      ...prev.slice(0, 79),
    ]);
  }, []);

  // Evaluate ALL jobs dynamically whenever filters or Master CV change
  const evaluatedJobs = useMemo(() => {
    return jobs
      .map((job) => {
        const hardFilter = evaluateHardFilters(job, filters);
        // §3: Drop any job that fails a hard filter. Do NOT score it or spend tokens on it.
        if (!hardFilter.passed) {
          return {
            ...job,
            hardFilter,
            scoreData: null,
            aboveThreshold: false,
            tokensSpent: 0,
            currentStatus: jobStatuses[job.id]?.status || 'Filtered Out',
            statusHistory: jobStatuses[job.id]?.history || [],
            applyDurationMs: jobStatuses[job.id]?.applyDurationMs || null,
            workflowStep: 2,
          };
        }
        const scoreData = computeMatchScore(job, masterCv, filters);
        const aboveThreshold = scoreData.total >= filters.matchThreshold;
        const savedStatus = jobStatuses[job.id]?.status;
        const hasDraft = Boolean(tailoredPacks[job.id]);

        let derivedStatus = savedStatus;
        if (!derivedStatus) {
          if (aboveThreshold && hasDraft) derivedStatus = 'Ready for Review';
          else if (aboveThreshold) derivedStatus = `Matched ${scoreData.total}%`;
          else derivedStatus = 'Below threshold';
        }

        const workflowStep =
          derivedStatus === 'Applied' ||
          derivedStatus === 'Approved' ||
          derivedStatus === 'Ready for Review' ||
          derivedStatus === 'Drafted'
            ? 4
            : 2;

        return {
          ...job,
          hardFilter,
          scoreData,
          aboveThreshold,
          tokensSpent: aboveThreshold && hasDraft ? 1850 : 320,
          currentStatus: derivedStatus,
          statusHistory: jobStatuses[job.id]?.history || [
            { status: 'Discovered', time: formatAge(job.postedHoursAgo) },
            { status: `Matched ${scoreData.total}%`, time: 'Scored' },
          ],
          applyDurationMs: jobStatuses[job.id]?.applyDurationMs || null,
          workflowStep,
        };
      })
      .sort((a, b) => {
        // §2 UX Principle: Rank by match score, NOT by pay!
        const sa = a.scoreData ? a.scoreData.total : -1;
        const sb = b.scoreData ? b.scoreData.total : -1;
        return sb - sa;
      });
  }, [jobs, filters, masterCv, jobStatuses, tailoredPacks]);

  // Auto-tailor jobs above threshold that don't yet have a tailored pack (§6 & §7)
  useEffect(() => {
    const toTailor = evaluatedJobs.filter(
      (j) =>
        j.hardFilter.passed &&
        j.aboveThreshold &&
        !tailoredPacks[j.id] &&
        j.currentStatus !== 'Dismissed'
    );
    if (toTailor.length === 0) return;

    const newPacks = {};
    const newStatuses = {};
    const newNotifs = [];

    toTailor.forEach((j) => {
      const pack = generateTailoredPack(j, j.scoreData, masterCv, tailoringRules);
      newPacks[j.id] = pack;
      const ts = formatTimeStamp();
      newStatuses[j.id] = {
        status: 'Ready for Review',
        history: [
          { status: 'Discovered', time: formatAge(j.postedHoursAgo) },
          { status: `Matched ${j.scoreData.total}%`, time: ts },
          { status: 'Drafted', time: ts },
          { status: 'Notified', time: ts },
        ],
      };
      newNotifs.push({
        id: `notif-${j.id}-${Date.now()}`,
        jobId: j.id,
        title: j.title,
        company: j.company,
        score: j.scoreData.total,
        time: ts,
        read: false,
      });
    });

    setTailoredPacks((prev) => ({ ...prev, ...newPacks }));
    setJobStatuses((prev) => ({ ...prev, ...newStatuses }));
    setNotifications((prev) => {
      const existingIds = new Set(prev.map((n) => n.jobId));
      const uniqueNew = newNotifs.filter((n) => !existingIds.has(n.jobId));
      return [...uniqueNew, ...prev].slice(0, 20);
    });
  }, [evaluatedJobs, tailoredPacks, masterCv, tailoringRules]);

  // Ensure a default selected job in Review Queue
  const reviewQueueJobs = useMemo(() => {
    return evaluatedJobs.filter(
      (j) =>
        tailoredPacks[j.id] ||
        ['Ready for Review', 'Approved', 'Applied', 'Dismissed'].includes(j.currentStatus)
    );
  }, [evaluatedJobs, tailoredPacks]);

  useEffect(() => {
    if (!selectedReviewJobId && reviewQueueJobs.length > 0) {
      const firstReady = reviewQueueJobs.find((j) => j.currentStatus === 'Ready for Review') || reviewQueueJobs[0];
      setSelectedReviewJobId(firstReady.id);
    }
  }, [reviewQueueJobs, selectedReviewJobId]);

  // Persist to localStorage
  useEffect(() => {
    try {
      const payload = {
        filters,
        masterCv,
        tailoringRules,
        appProfile,
        jobs,
        jobStatuses,
        tailoredPacks,
        pollPoolIndex,
        pollIntervalMin,
        pollLogs,
        activityLog,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota issues safely
    }
  }, [
    filters,
    masterCv,
    tailoringRules,
    appProfile,
    jobs,
    jobStatuses,
    tailoredPacks,
    pollPoolIndex,
    pollIntervalMin,
    pollLogs,
    activityLog,
  ]);

  // Live counters (§2 jobcamp.io UX pattern: openings, companies, cities, remote roles)
  const liveCounters = useMemo(() => {
    const activeJobs = evaluatedJobs.filter((j) => j.hardFilter.passed);
    const uniqueCompanies = new Set(activeJobs.map((j) => j.company));
    const uniqueCities = new Set(activeJobs.map((j) => j.location));
    const remoteCount = activeJobs.filter((j) => j.workMode === 'Remote').length;
    const readyCount = reviewQueueJobs.filter((j) => j.currentStatus === 'Ready for Review').length;
    const appliedCount = reviewQueueJobs.filter((j) => j.currentStatus === 'Applied').length;
    return {
      openings: activeJobs.length,
      totalIngested: evaluatedJobs.length,
      companies: uniqueCompanies.size,
      cities: uniqueCities.size,
      remote: remoteCount,
      ready: readyCount,
      applied: appliedCount,
    };
  }, [evaluatedJobs, reviewQueueJobs]);

  // Polling Worker Countdown & Exponential Backoff (§4)
  const runPollCycle = useCallback(
    (manual = false) => {
      if (isPolling) return;
      setIsPolling(true);

      setTimeout(() => {
        if (simulateRateLimit) {
          const nextBackoff = backoffSeconds === 0 ? 15 : Math.min(240, backoffSeconds * 2);
          setBackoffSeconds(nextBackoff);
          setPollLogs((prev) => [
            {
              id: `log-${Date.now()}`,
              time: formatTimeStamp(),
              source: 'LinkedIn API / Job Alerts',
              fetched: 0,
              deduplicated: 0,
              hardDropped: 0,
              newMatches: 0,
              status: `429 Rate Limit · Backoff ${nextBackoff}s`,
            },
            ...prev.slice(0, 14),
          ]);
          addActivity(
            'Polling paused — HTTP 429 Rate Limit',
            `Applied exponential backoff (${nextBackoff}s). No source hammering.`,
            'warning'
          );
          showToast(`Rate limit detected — backing off ${nextBackoff}s cleanly`, 'warning');
          setIsPolling(false);
          setSecondsUntilPoll(nextBackoff);
          return;
        }

        // Normal poll run: deduplicate by ID & canonicalUrl
        setBackoffSeconds(0);
        const existingIds = new Set(jobs.map((j) => j.id));
        const existingUrls = new Set(jobs.map((j) => j.canonicalUrl));

        let newlyAdded = [];
        let dedupCount = 3; // Simulated duplicate hits already seen in feed
        if (pollPoolIndex < INCOMING_POLL_POOL.length) {
          const candidate = INCOMING_POLL_POOL[pollPoolIndex];
          if (!existingIds.has(candidate.id) && !existingUrls.has(candidate.canonicalUrl)) {
            newlyAdded = [candidate];
            setJobs((prev) => [candidate, ...prev]);
            setPollPoolIndex((i) => i + 1);
          } else {
            dedupCount += 1;
          }
        }

        const passedCount = newlyAdded.filter((j) => evaluateHardFilters(j, filters).passed).length;
        const droppedCount = newlyAdded.length - passedCount;

        setPollLogs((prev) => [
          {
            id: `log-${Date.now()}`,
            time: formatTimeStamp(),
            source: manual ? 'Manual Sync (LinkedIn + ATS)' : `Scheduled ${pollIntervalMin}m Sync`,
            fetched: newlyAdded.length + dedupCount,
            deduplicated: dedupCount,
            hardDropped: droppedCount,
            newMatches: passedCount,
            status: 'OK',
          },
          ...prev.slice(0, 14),
        ]);

        if (newlyAdded.length > 0) {
          addActivity(
            `Poll discovered ${newlyAdded.length} new role (${newlyAdded[0].company})`,
            `Deduplicated ${dedupCount} existing postings. Hard-filtered before scoring.`,
            'sync'
          );
          showToast(`New role discovered: ${newlyAdded[0].title} at ${newlyAdded[0].company}`, 'success');
        } else {
          addActivity(
            'Poll completed — 0 new unique postings',
            `Deduplicated ${dedupCount} already-tracked roles by Job ID & canonical URL.`,
            'sync'
          );
          showToast(`Sync complete · ${dedupCount} duplicates skipped`, 'info');
        }

        setIsPolling(false);
        setSecondsUntilPoll(pollIntervalMin * 60);
      }, 650);
    },
    [isPolling, simulateRateLimit, backoffSeconds, jobs, pollPoolIndex, filters, pollIntervalMin, addActivity, showToast]
  );

  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsUntilPoll((prev) => {
        if (prev <= 1) {
          runPollCycle(false);
          return pollIntervalMin * 60;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [pollIntervalMin, runPollCycle]);

  const formatCountdown = (sec) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  // ============================================================================
  // MASTER CV FILE UPLOAD HANDLER ("One resume in, ranked shortlist out")
  // ============================================================================
  const handleResumeUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const content = String(reader.result || '').trim();
      if (!content) {
        showToast('Uploaded file was empty', 'warning');
        return;
      }
      // Extract skills that match known tokens or add parsed text into summary/narrative
      const extractedSummary = content.slice(0, 460).replace(/\s+/g, ' ');
      setMasterCv((prev) => ({
        ...prev,
        summary: extractedSummary,
        narrative: content.slice(0, 900),
      }));
      // Clear cached packs so they regenerate truthfully against the new CV
      setTailoredPacks({});
      addActivity('Master CV updated from upload', `Loaded "${file.name}" (${content.length} chars). Re-scoring all jobs.`, 'system');
      showToast(`Master CV "${file.name}" loaded — shortlist re-ranked`, 'success');
    };
    reader.readAsText(file);
  };

  // ============================================================================
  // MANUAL TAILORING / REGENERATION / STATUS TRANSITIONS
  // ============================================================================
  const forceTailorJob = (job) => {
    const scoreData = job.scoreData || computeMatchScore(job, masterCv, filters);
    const pack = generateTailoredPack(job, scoreData, masterCv, tailoringRules);
    const ts = formatTimeStamp();
    setTailoredPacks((prev) => ({ ...prev, [job.id]: pack }));
    setJobStatuses((prev) => ({
      ...prev,
      [job.id]: {
        status: 'Ready for Review',
        history: [
          ...(prev[job.id]?.history || [{ status: 'Discovered', time: formatAge(job.postedHoursAgo) }]),
          { status: 'Drafted', time: ts },
          { status: 'Notified', time: ts },
        ],
      },
    }));
    setSelectedReviewJobId(job.id);
    setActiveStep(4);
    addActivity(`Tailoring pack generated for ${job.company}`, `${job.title} · Truthfulness audit: ${pack.truthfulnessPassed ? 'PASSED' : 'FLAGGED'}`, 'tailor');
    showToast(`Tailored pack ready for ${job.company}`, 'success');
  };

  const updateJobStatus = (job, newStatus, extraMeta = {}) => {
    const ts = formatTimeStamp();
    setJobStatuses((prev) => ({
      ...prev,
      [job.id]: {
        ...(prev[job.id] || {}),
        ...extraMeta,
        status: newStatus,
        history: [...(prev[job.id]?.history || []), { status: newStatus, time: ts }],
      },
    }));
    addActivity(`Status → ${newStatus}`, `${job.title} at ${job.company}`, newStatus === 'Applied' ? 'success' : 'info');
  };

  const handleCopy = (key, text) => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    setCopiedKey(key);
    showToast('Copied to clipboard', 'info');
    setTimeout(() => setCopiedKey(null), 1600);
  };

  // Export clean printable PDF / Document artifact for Resume or Cover Letter
  const exportDocumentArtifact = (filename, title, bodyText) => {
    try {
      const blob = new Blob([`${title}\n${'='.repeat(title.length)}\n\n${bodyText}`], {
        type: 'text/plain;charset=utf-8',
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      showToast(`Exported ${filename}`, 'success');
    } catch {
      showToast('Export failed in browser sandbox', 'warning');
    }
  };

  // ============================================================================
  // ONE-MINUTE APPLY ENGINE (§10: <60s from single approval to submitted)
  // ============================================================================
  const APPLY_STAGES = [
    'Verifying locked CV fields (0 hallucinations)',
    'Generating tailored Resume & Cover Letter PDFs',
    'Detecting ATS & loading Application Profile',
    'Pre-filling form fields & attaching documents',
    'Submitting application & sending ≤300-char HR note',
  ];

  const startOneMinuteApply = (job) => {
    if (!job || applySession?.jobId === job.id) return;
    const pack = tailoredPacks[job.id];
    if (!pack?.truthfulnessPassed) {
      showToast('Truthfulness check must pass before applying', 'warning');
      return;
    }

    updateJobStatus(job, 'Approved');
    const startedAt = Date.now();
    const needsHumanGate = job.ats === 'Workday' || job.ats === 'Custom Portal';

    setApplySession({
      jobId: job.id,
      company: job.company,
      title: job.title,
      ats: job.ats,
      startedAt,
      elapsedMs: 0,
      stageIndex: 0,
      pausedForGate: false,
      gateReason: needsHumanGate
        ? `${job.ats} requires put your name's legal declaration & login/CAPTCHA verification. Agent paused — never guessing.`
        : null,
      completed: false,
      confirmationId: null,
    });

    if (applyTimerRef.current) clearInterval(applyTimerRef.current);
    applyTimerRef.current = setInterval(() => {
      setApplySession((prev) => {
        if (!prev || prev.completed) return prev;
        return { ...prev, elapsedMs: Date.now() - prev.startedAt };
      });
    }, 80);

    // Progress through automated steps
    const stepDelay = 650;
    [1, 2, 3].forEach((idx) => {
      setTimeout(() => {
        setApplySession((prev) => {
          if (!prev || prev.jobId !== job.id || prev.completed) return prev;
          if (idx === 3 && needsHumanGate) {
            return { ...prev, stageIndex: 3, pausedForGate: true };
          }
          return { ...prev, stageIndex: idx };
        });
      }, idx * stepDelay);
    });

    // If official API ATS (Greenhouse / Ashby / SmartRecruiters), complete automatically under 60s
    if (!needsHumanGate) {
      setTimeout(() => {
        finishOneMinuteApply(job, startedAt);
      }, 4 * stepDelay + 450);
    } else {
      addActivity(
        `One-Minute Apply paused at ${job.ats} gate`,
        `Waiting for put your name to confirm login/legal declaration for ${job.company}.`,
        'warning'
      );
    }
  };

  const finishOneMinuteApply = (job, startedAtOverride = null) => {
    if (applyTimerRef.current) clearInterval(applyTimerRef.current);
    const confirmationId = `APP-${job.ats.slice(0, 3).toUpperCase()}-${Math.floor(100000 + Math.random() * 900000)}`;
    setApplySession((prev) => {
      const start = startedAtOverride || prev?.startedAt || Date.now() - 3200;
      const finalMs = Date.now() - start;
      updateJobStatus(job, 'Applied', { applyDurationMs: finalMs, confirmationId });
      addActivity(
        `Applied to ${job.company} in ${(finalMs / 1000).toFixed(1)}s`,
        `${job.title} via ${job.ats} (${confirmationId}) · HR note queued via permitted channel.`,
        'success'
      );
      showToast(`Applied to ${job.company} in ${(finalMs / 1000).toFixed(1)}s (<60s target)`, 'success');
      return {
        ...(prev || { jobId: job.id, company: job.company, title: job.title, ats: job.ats }),
        stageIndex: 4,
        pausedForGate: false,
        completed: true,
        elapsedMs: finalMs,
        confirmationId,
      };
    });
  };

  useEffect(() => {
    return () => {
      if (applyTimerRef.current) clearInterval(applyTimerRef.current);
    };
  }, []);

  // Reset sandbox
  const resetDemoData = () => {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {}
    setFilters(DEFAULT_FILTERS);
    setMasterCv(DEFAULT_MASTER_CV);
    setTailoringRules(DEFAULT_TAILORING_RULES);
    setAppProfile(DEFAULT_APPLICATION_PROFILE);
    setJobs(INITIAL_JOBS);
    setJobStatuses({});
    setTailoredPacks({});
    setPollPoolIndex(0);
    setApplySession(null);
    showToast('Sandbox reset to clean defaults', 'info');
  };

  // Filtered feed list
  const visibleFeedJobs = useMemo(() => {
    return evaluatedJobs.filter((j) => {
      if (feedFilterMode === 'above' && !(j.hardFilter.passed && j.aboveThreshold)) return false;
      if (feedFilterMode === 'below' && !(j.hardFilter.passed && !j.aboveThreshold)) return false;
      if (feedFilterMode === 'dropped' && j.hardFilter.passed) return false;
      if (feedSearch.trim()) {
        const q = feedSearch.toLowerCase();
        const hit =
          j.title.toLowerCase().includes(q) ||
          j.company.toLowerCase().includes(q) ||
          j.location.toLowerCase().includes(q) ||
          j.sector.toLowerCase().includes(q);
        if (!hit) return false;
      }
      return true;
    });
  }, [evaluatedJobs, feedFilterMode, feedSearch]);

  const selectedReviewJob = useMemo(
    () => reviewQueueJobs.find((j) => j.id === selectedReviewJobId) || reviewQueueJobs[0] || null,
    [reviewQueueJobs, selectedReviewJobId]
  );

  const selectedFeedJob = useMemo(
    () => evaluatedJobs.find((j) => j.id === selectedFeedJobId) || null,
    [evaluatedJobs, selectedFeedJobId]
  );

  const unreadNotifCount = notifications.filter((n) => !n.read).length;

  // ============================================================================
  // RENDER HELPERS
  // ============================================================================
  const getScoreBadgeClass = (score, threshold) => {
    if (score >= threshold + 10) return 'bg-blue-600 text-white border-blue-600';
    if (score >= threshold) return 'bg-blue-50 text-blue-700 border-blue-200';
    return 'bg-slate-100 text-slate-600 border-slate-200';
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Applied':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'Approved':
        return 'bg-blue-600 text-white border-blue-600';
      case 'Ready for Review':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'Below threshold':
        return 'bg-slate-100 text-slate-600 border-slate-200';
      case 'Filtered Out':
        return 'bg-rose-50 text-rose-700 border-rose-200';
      case 'Dismissed':
        return 'bg-slate-100 text-slate-400 border-slate-200 line-through';
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  const STEPS = [
    { num: 1, title: 'Filters & Rules', subtitle: 'Criteria, CV & Profile', icon: Sliders },
    { num: 2, title: 'Live Feed & Matches', subtitle: `${liveCounters.openings} active · ${pollIntervalMin}m poll`, icon: Radio },
    { num: 3, title: 'Target Companies', subtitle: `${TARGET_COMPANIES.length} Finance & Tech`, icon: Building2 },
    { num: 4, title: 'Review & Apply Queue', subtitle: `${liveCounters.ready} ready · <60s apply`, icon: CheckCircle2 },
  ];

  // ============================================================================
  // JSX LAYOUT
  // ============================================================================
  return (
    <div className="min-h-screen bg-[#FAFAFB] text-slate-900 font-sans antialiased selection:bg-blue-100 selection:text-blue-900">
      {/* TOP BAR: Private Single-User Command Center Header */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center font-bold text-sm shrink-0">
              CV
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="text-sm font-semibold tracking-tight text-slate-900 truncate">
                  put your name · Job Command Center
                </h1>
                <span className="hidden md:inline-flex items-center px-1.5 py-0.5 text-[10px] font-medium bg-slate-100 text-slate-600 rounded border border-slate-200">
                  Private v1.1
                </span>
              </div>
              <p className="text-[11px] text-slate-500 hidden sm:block truncate">
                One resume in, ranked shortlist out · Truthfulness-locked · Single-approval &lt;60s apply
              </p>
            </div>
          </div>

          {/* Live Counters (jobcamp.io minimal counter strip) */}
          <div className="hidden xl:flex items-center gap-5 text-xs border-x border-slate-200 px-5">
            <div>
              <span className="font-semibold tabular-nums text-slate-900">{liveCounters.openings}</span>{' '}
              <span className="text-slate-500">openings</span>
            </div>
            <div>
              <span className="font-semibold tabular-nums text-slate-900">{liveCounters.companies}</span>{' '}
              <span className="text-slate-500">companies</span>
            </div>
            <div>
              <span className="font-semibold tabular-nums text-slate-900">{liveCounters.cities}</span>{' '}
              <span className="text-slate-500">cities</span>
            </div>
            <div>
              <span className="font-semibold tabular-nums text-blue-600">{liveCounters.remote}</span>{' '}
              <span className="text-slate-500">remote</span>
            </div>
          </div>

          {/* Right Controls */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              onClick={() => setShowBlueprintModal(true)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-md transition"
              title="System Architecture, Safeguards & Setup Guide"
            >
              <Code2 className="w-3.5 h-3.5 text-blue-600" />
              <span className="hidden sm:inline">Architecture</span>
            </button>

            <button
              onClick={() => setShowActivityDrawer(true)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-md transition"
            >
              <Activity className="w-3.5 h-3.5 text-slate-500" />
              <span className="hidden md:inline">Log</span>
              <span className="text-[11px] tabular-nums text-slate-500">({activityLog.length})</span>
            </button>

            {/* Notifications Dropdown Trigger */}
            <div className="relative">
              <button
                onClick={() => {
                  setShowNotifications((v) => !v);
                  setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
                }}
                className="relative p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-md border border-slate-200 transition"
                aria-label="Notifications"
              >
                <Bell className="w-4 h-4" />
                {unreadNotifCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-blue-600 text-white text-[10px] font-semibold flex items-center justify-center tabular-nums">
                    {unreadNotifCount}
                  </span>
                )}
              </button>

              {showNotifications && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white border border-slate-200 rounded-lg shadow-lg z-40 overflow-hidden">
                  <div className="px-3.5 py-2.5 border-b border-slate-100 flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-900">Ready for Review Alerts</span>
                    <button
                      onClick={() => setShowNotifications(false)}
                      className="text-slate-400 hover:text-slate-700"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
                    {notifications.length === 0 ? (
                      <p className="p-4 text-xs text-slate-500 text-center">No new notifications yet.</p>
                    ) : (
                      notifications.map((n) => (
                        <div
                          key={n.id}
                          className="p-3 hover:bg-slate-50 flex items-center justify-between gap-2"
                        >
                          <div className="min-w-0">
                            <p className="text-xs font-medium text-slate-900 truncate">{n.title}</p>
                            <p className="text-[11px] text-slate-500">
                              {n.company} · <span className="font-semibold text-blue-600">{n.score}% match</span> ·{' '}
                              {n.time}
                            </p>
                          </div>
                          <button
                            onClick={() => {
                              setSelectedReviewJobId(n.jobId);
                              setActiveStep(4);
                              setShowNotifications(false);
                            }}
                            className="shrink-0 px-2.5 py-1 text-[11px] font-medium text-blue-600 bg-blue-50 hover:bg-blue-100 rounded border border-blue-200"
                          >
                            Review
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* 4-STEP WORKFLOW STEPPER (jobcamp.io-inspired structured flow) */}
        <div className="border-t border-slate-100 bg-white">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6">
            <nav className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-slate-100">
              {STEPS.map((step) => {
                const Icon = step.icon;
                const isActive = activeStep === step.num;
                return (
                  <button
                    key={step.num}
                    onClick={() => setActiveStep(step.num)}
                    className={`flex items-center gap-3 px-3 py-2.5 text-left transition relative ${
                      isActive ? 'bg-blue-50/60' : 'hover:bg-slate-50'
                    }`}
                  >
                    <span
                      className={`w-6 h-6 rounded-full text-xs font-semibold flex items-center justify-center shrink-0 tabular-nums ${
                        isActive
                          ? 'bg-blue-600 text-white'
                          : 'bg-slate-100 text-slate-600 border border-slate-200'
                      }`}
                    >
                      {step.num}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <Icon className={`w-3.5 h-3.5 shrink-0 ${isActive ? 'text-blue-600' : 'text-slate-400'}`} />
                        <span
                          className={`text-xs font-semibold truncate ${
                            isActive ? 'text-blue-700' : 'text-slate-800'
                          }`}
                        >
                          {step.title}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 truncate">{step.subtitle}</p>
                    </div>
                    {isActive && (
                      <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600" />
                    )}
                  </button>
                );
              })}
            </nav>
          </div>
        </div>
      </header>

      {/* MOBILE LIVE COUNTERS BAR */}
      <div className="xl:hidden bg-white border-b border-slate-200 px-4 py-2 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-4">
          <span>
            <strong className="tabular-nums">{liveCounters.openings}</strong>{' '}
            <span className="text-slate-500">openings</span>
          </span>
          <span>
            <strong className="tabular-nums">{liveCounters.companies}</strong>{' '}
            <span className="text-slate-500">companies</span>
          </span>
          <span>
            <strong className="tabular-nums">{liveCounters.cities}</strong>{' '}
            <span className="text-slate-500">cities</span>
          </span>
          <span>
            <strong className="tabular-nums text-blue-600">{liveCounters.remote}</strong>{' '}
            <span className="text-slate-500">remote</span>
          </span>
        </div>
        <span className="text-[11px] text-slate-500 tabular-nums">
          Threshold ≥{filters.matchThreshold}% · Applied: {liveCounters.applied}
        </span>
      </div>

      {/* MAIN CONTENT AREA */}
      <main className="max-w-[1440px] mx-auto px-4 sm:px-6 py-5">
        {/* ====================================================================
            STEP 1: FILTERS, AI MUTATION RULES & ONE-MINUTE APPLY PROFILE
           ==================================================================== */}
        {activeStep === 1 && (
          <div className="space-y-5">
            {/* Step 1 Header & Sub-tabs */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 bg-white border border-slate-200 rounded-lg p-4">
              <div>
                <h2 className="text-base font-semibold text-slate-900">
                  Step 1 · Filters, Tailoring Rules & One-Minute Apply Profile
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Hard filters execute before any LLM scoring call. Locked CV fields are strictly verified on every draft.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <div className="inline-flex bg-slate-100 p-0.5 rounded-md border border-slate-200">
                  {[
                    { id: 'search', label: 'Hard Search Filters' },
                    { id: 'rules', label: 'CV & Cover Letter Rules' },
                    { id: 'profile', label: '1-Min Apply Profile' },
                  ].map((t) => (
                    <button
                      key={t.id}
                      onClick={() => setFiltersSubTab(t.id)}
                      className={`px-3 py-1.5 text-xs font-medium rounded transition ${
                        filtersSubTab === t.id
                          ? 'bg-white text-blue-700 shadow-sm'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
                <button
                  onClick={resetDemoData}
                  className="px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 border border-slate-200 rounded-md bg-white"
                >
                  Reset Defaults
                </button>
                <button
                  onClick={() => setActiveStep(2)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-md transition"
                >
                  View Ranked Feed <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* SUB-TAB 1A: HARD SEARCH FILTERS */}
            {filtersSubTab === 'search' && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                {/* Left & Center: Hard Filter Controls */}
                <div className="lg:col-span-2 bg-white border border-slate-200 rounded-lg p-5 space-y-5">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <div className="flex items-center gap-2">
                      <Sliders className="w-4 h-4 text-blue-600" />
                      <h3 className="text-sm font-semibold text-slate-900">Hard Pre-Scoring Filters</h3>
                    </div>
                    <span className="text-[11px] font-medium text-slate-500">
                      0 LLM tokens spent on rejected roles
                    </span>
                  </div>

                  {/* Locations multi-select */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-2">
                      Countries, Cities & Remote Scope
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      {CITY_OPTIONS.map((city) => {
                        const active = filters.locations.includes(city);
                        return (
                          <button
                            key={city}
                            onClick={() =>
                              setFilters((prev) => ({
                                ...prev,
                                locations: active
                                  ? prev.locations.filter((c) => c !== city)
                                  : [...prev.locations, city],
                              }))
                            }
                            className={`px-2.5 py-1 text-xs rounded-md border transition ${
                              active
                                ? 'bg-blue-600 text-white border-blue-600 font-medium'
                                : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
                            }`}
                          >
                            {city}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Compensation Floor + Currency + Recency */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Comp / Salary Floor
                      </label>
                      <div className="flex">
                        <select
                          value={filters.currency}
                          onChange={(e) => setFilters((p) => ({ ...p, currency: e.target.value }))}
                          className="px-2.5 py-2 text-xs font-medium bg-slate-50 border border-r-0 border-slate-200 rounded-l-md focus:outline-none focus:border-blue-500"
                        >
                          {CURRENCIES.map((c) => (
                            <option key={c} value={c}>
                              {c}
                            </option>
                          ))}
                        </select>
                        <input
                          type="number"
                          step="5000"
                          value={filters.minSalary}
                          onChange={(e) =>
                            setFilters((p) => ({ ...p, minSalary: Math.max(0, Number(e.target.value)) }))
                          }
                          className="w-full px-3 py-2 text-xs tabular-nums border border-slate-200 rounded-r-md focus:outline-none focus:border-blue-500"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Posting Recency Window
                      </label>
                      <select
                        value={filters.recencyHours}
                        onChange={(e) => setFilters((p) => ({ ...p, recencyHours: Number(e.target.value) }))}
                        className="w-full px-3 py-2 text-xs border border-slate-200 rounded-md bg-white focus:outline-none focus:border-blue-500"
                      >
                        {RECENCY_OPTIONS.map((r) => (
                          <option key={r.hours} value={r.hours}>
                            {r.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Match Threshold Gate: <span className="text-blue-600 tabular-nums">{filters.matchThreshold}%</span>
                      </label>
                      <input
                        type="range"
                        min={65}
                        max={90}
                        step={1}
                        value={filters.matchThreshold}
                        onChange={(e) => setFilters((p) => ({ ...p, matchThreshold: Number(e.target.value) }))}
                        className="w-full accent-blue-600 mt-1.5"
                      />
                      <div className="flex justify-between text-[10px] text-slate-400 tabular-nums">
                        <span>65%</span>
                        <span>75% default</span>
                        <span>90%</span>
                      </div>
                    </div>
                  </div>

                  {/* Seniority Level */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-2">
                      Seniority Levels
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      {SENIORITY_OPTIONS.map((sen) => {
                        const active = filters.seniorities.includes(sen);
                        return (
                          <button
                            key={sen}
                            onClick={() =>
                              setFilters((p) => ({
                                ...p,
                                seniorities: active
                                  ? p.seniorities.filter((s) => s !== sen)
                                  : [...p.seniorities, sen],
                              }))
                            }
                            className={`px-2.5 py-1 text-xs rounded-md border transition ${
                              active
                                ? 'bg-blue-600 text-white border-blue-600 font-medium'
                                : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
                            }`}
                          >
                            {sen}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Sector / Category Tags */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-2">
                      Sector & Domain Categories
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      {SECTOR_OPTIONS.map((sec) => {
                        const active = filters.sectors.includes(sec);
                        return (
                          <button
                            key={sec}
                            onClick={() =>
                              setFilters((p) => ({
                                ...p,
                                sectors: active
                                  ? p.sectors.filter((s) => s !== sec)
                                  : [...p.sectors, sec],
                              }))
                            }
                            className={`px-2.5 py-1 text-xs rounded-md border transition ${
                              active
                                ? 'bg-blue-600 text-white border-blue-600 font-medium'
                                : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
                            }`}
                          >
                            {sec}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Work Mode & Employment Type */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-2">Work Mode</label>
                      <div className="flex flex-wrap gap-1.5">
                        {WORK_MODES.map((wm) => {
                          const active = filters.workModes.includes(wm);
                          return (
                            <button
                              key={wm}
                              onClick={() =>
                                setFilters((p) => ({
                                  ...p,
                                  workModes: active
                                    ? p.workModes.filter((x) => x !== wm)
                                    : [...p.workModes, wm],
                                }))
                              }
                              className={`px-2.5 py-1 text-xs rounded-md border transition ${
                                active
                                  ? 'bg-blue-600 text-white border-blue-600 font-medium'
                                  : 'bg-white text-slate-600 border-slate-200'
                              }`}
                            >
                              {wm}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-2">
                        Employment Type
                      </label>
                      <div className="flex flex-wrap gap-1.5">
                        {EMPLOYMENT_TYPES.map((et) => {
                          const active = filters.employmentTypes.includes(et);
                          return (
                            <button
                              key={et}
                              onClick={() =>
                                setFilters((p) => ({
                                  ...p,
                                  employmentTypes: active
                                    ? p.employmentTypes.filter((x) => x !== et)
                                    : [...p.employmentTypes, et],
                                }))
                              }
                              className={`px-2.5 py-1 text-xs rounded-md border transition ${
                                active
                                  ? 'bg-blue-600 text-white border-blue-600 font-medium'
                                  : 'bg-white text-slate-600 border-slate-200'
                              }`}
                            >
                              {et}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Required vs Excluded Keywords */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Required Keywords (ALL must appear)
                      </label>
                      <div className="flex gap-1.5 mb-2">
                        <input
                          type="text"
                          value={newReqKw}
                          onChange={(e) => setNewReqKw(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' && newReqKw.trim()) {
                              setFilters((p) => ({
                                ...p,
                                requiredKeywords: [...new Set([...p.requiredKeywords, newReqKw.trim()])],
                              }));
                              setNewReqKw('');
                            }
                          }}
                          placeholder="Add required term (e.g. SQL)"
                          className="flex-1 px-2.5 py-1.5 text-xs border border-slate-200 rounded-md focus:outline-none focus:border-blue-500"
                        />
                        <button
                          onClick={() => {
                            if (!newReqKw.trim()) return;
                            setFilters((p) => ({
                              ...p,
                              requiredKeywords: [...new Set([...p.requiredKeywords, newReqKw.trim()])],
                            }));
                            setNewReqKw('');
                          }}
                          className="px-2.5 py-1.5 text-xs font-medium bg-slate-900 text-white rounded-md hover:bg-slate-800"
                        >
                          Add
                        </button>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {filters.requiredKeywords.map((kw) => (
                          <span
                            key={kw}
                            className="inline-flex items-center gap-1 px-2 py-0.5 text-xs bg-blue-50 text-blue-700 border border-blue-200 rounded"
                          >
                            {kw}
                            <button
                              onClick={() =>
                                setFilters((p) => ({
                                  ...p,
                                  requiredKeywords: p.requiredKeywords.filter((k) => k !== kw),
                                }))
                              }
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </span>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Excluded Keywords (ANY rejects job)
                      </label>
                      <div className="flex gap-1.5 mb-2">
                        <input
                          type="text"
                          value={newExcKw}
                          onChange={(e) => setNewExcKw(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' && newExcKw.trim()) {
                              setFilters((p) => ({
                                ...p,
                                excludedKeywords: [...new Set([...p.excludedKeywords, newExcKw.trim()])],
                              }));
                              setNewExcKw('');
                            }
                          }}
                          placeholder="Add excluded term (e.g. PHP)"
                          className="flex-1 px-2.5 py-1.5 text-xs border border-slate-200 rounded-md focus:outline-none focus:border-blue-500"
                        />
                        <button
                          onClick={() => {
                            if (!newExcKw.trim()) return;
                            setFilters((p) => ({
                              ...p,
                              excludedKeywords: [...new Set([...p.excludedKeywords, newExcKw.trim()])],
                            }));
                            setNewExcKw('');
                          }}
                          className="px-2.5 py-1.5 text-xs font-medium bg-slate-900 text-white rounded-md hover:bg-slate-800"
                        >
                          Add
                        </button>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {filters.excludedKeywords.map((kw) => (
                          <span
                            key={kw}
                            className="inline-flex items-center gap-1 px-2 py-0.5 text-xs bg-rose-50 text-rose-700 border border-rose-200 rounded"
                          >
                            {kw}
                            <button
                              onClick={() =>
                                setFilters((p) => ({
                                  ...p,
                                  excludedKeywords: p.excludedKeywords.filter((k) => k !== kw),
                                }))
                              }
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right Column: One-Resume Onboarding & Weighted Rubric Summary */}
                <div className="space-y-4">
                  {/* One-Resume-In Upload Card (jobcamp.io pattern) */}
                  <div className="bg-white border border-slate-200 rounded-lg p-5">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="text-sm font-semibold text-slate-900 flex items-center gap-1.5">
                        <FileText className="w-4 h-4 text-blue-600" />
                        Master Resume (Source of Truth)
                      </h3>
                      <span className="text-[11px] font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded">
                        Loaded
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mb-3">
                      Uploading a resume is the entire onboarding. Scores and truthful diffs update immediately.
                    </p>
                    <label className="flex flex-col items-center justify-center border border-dashed border-slate-300 hover:border-blue-500 rounded-lg p-4 cursor-pointer bg-slate-50/70 transition">
                      <Upload className="w-5 h-5 text-blue-600 mb-1.5" />
                      <span className="text-xs font-medium text-slate-700">
                        Upload updated CV (.txt, .md, .json)
                      </span>
                      <span className="text-[11px] text-slate-400 mt-0.5">
                        Active: {masterCv.fullName} · {masterCv.skills.length} skills indexed
                      </span>
                      <input
                        type="file"
                        accept=".txt,.md,.json"
                        onChange={handleResumeUpload}
                        className="hidden"
                      />
                    </label>
                    <div className="mt-3 pt-3 border-t border-slate-100 text-xs">
                      <p className="font-medium text-slate-700 mb-1">Active Master Summary:</p>
                      <textarea
                        rows={4}
                        value={masterCv.summary}
                        onChange={(e) => {
                          setMasterCv((p) => ({ ...p, summary: e.target.value }));
                          setTailoredPacks({});
                        }}
                        className="w-full text-xs text-slate-700 border border-slate-200 rounded-md p-2 focus:outline-none focus:border-blue-500"
                      />
                    </div>
                  </div>

                  {/* Scoring Rubric Card (§5) */}
                  <div className="bg-white border border-slate-200 rounded-lg p-5">
                    <h3 className="text-sm font-semibold text-slate-900 mb-2">
                      Weighted Match Scoring Rubric
                    </h3>
                    <p className="text-xs text-slate-500 mb-3">
                      Jobs passing hard filters are scored 0–100%. Only roles ≥{' '}
                      <strong className="text-blue-600">{filters.matchThreshold}%</strong> enter the Tailoring Pipeline.
                    </p>
                    <div className="space-y-2">
                      {[
                        { name: 'Skills & Keyword Overlap', weight: '35%' },
                        { name: 'Role & Title Fit', weight: '20%' },
                        { name: 'Seniority Fit', weight: '15%' },
                        { name: 'Sector & Domain Fit', weight: '15%' },
                        { name: 'Location, Work Mode & Comp', weight: '15%' },
                      ].map((r) => (
                        <div key={r.name} className="flex items-center justify-between text-xs">
                          <span className="text-slate-600">{r.name}</span>
                          <span className="font-semibold tabular-nums text-slate-900 bg-slate-100 px-2 py-0.5 rounded">
                            {r.weight}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* SUB-TAB 1B: RESUME & COVER LETTER MUTATION RULES + CUSTOM PROMPT HOOKS */}
            {filtersSubTab === 'rules' && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                {/* Resume Locked vs Editable */}
                <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <h3 className="text-sm font-semibold text-slate-900">
                      Resume Truthfulness Boundaries
                    </h3>
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded">
                      <ShieldCheck className="w-3.5 h-3.5" /> Auto-Verified Post-Draft
                    </span>
                  </div>

                  <div>
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-800 mb-2">
                      <Lock className="w-3.5 h-3.5 text-rose-600" />
                      Locked Sections (Strictly Unchanged / Never Fabricated)
                    </div>
                    <ul className="space-y-1.5">
                      {tailoringRules.resumeLockedSections.map((item, idx) => (
                        <li
                          key={idx}
                          className="flex items-center gap-2 text-xs text-slate-700 bg-rose-50/50 border border-rose-100 rounded px-2.5 py-1.5"
                        >
                          <Lock className="w-3 h-3 text-rose-500 shrink-0" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-800 mb-2">
                      <Unlock className="w-3.5 h-3.5 text-blue-600" />
                      Editable Sections (Constrained Keyword Alignment)
                    </div>
                    <ul className="space-y-1.5">
                      {tailoringRules.resumeEditableSections.map((item, idx) => (
                        <li
                          key={idx}
                          className="flex items-center gap-2 text-xs text-slate-700 bg-blue-50/50 border border-blue-100 rounded px-2.5 py-1.5"
                        >
                          <Unlock className="w-3 h-3 text-blue-600 shrink-0" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="pt-2 border-t border-slate-100">
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Career Narrative / Background Context (Used for truthful framing)
                    </label>
                    <textarea
                      rows={3}
                      value={masterCv.narrative}
                      onChange={(e) => {
                        setMasterCv((p) => ({ ...p, narrative: e.target.value }));
                        setTailoredPacks({});
                      }}
                      className="w-full text-xs text-slate-700 border border-slate-200 rounded-md p-2.5 focus:outline-none focus:border-blue-500"
                    />
                  </div>
                </div>

                {/* Cover Letter Static vs Dynamic + Custom Skill Hooks */}
                <div className="space-y-5">
                  <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-3">
                    <h3 className="text-sm font-semibold text-slate-900 border-b border-slate-100 pb-2.5">
                      Cover Letter: Static vs. Dynamic Sections
                    </h3>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        <Lock className="w-3 h-3 inline mr-1 text-slate-500" />
                        Static Core Positioning Statement
                      </label>
                      <textarea
                        rows={2}
                        value={tailoringRules.coverLetterStatic.openingPositioning}
                        onChange={(e) => {
                          setTailoringRules((p) => ({
                            ...p,
                            coverLetterStatic: { ...p.coverLetterStatic, openingPositioning: e.target.value },
                          }));
                          setTailoredPacks({});
                        }}
                        className="w-full text-xs text-slate-700 border border-slate-200 rounded-md p-2 focus:outline-none focus:border-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        <Lock className="w-3 h-3 inline mr-1 text-slate-500" />
                        Static Closing & Signature
                      </label>
                      <textarea
                        rows={3}
                        value={tailoringRules.coverLetterStatic.closingSignoff}
                        onChange={(e) => {
                          setTailoringRules((p) => ({
                            ...p,
                            coverLetterStatic: { ...p.coverLetterStatic, closingSignoff: e.target.value },
                          }));
                          setTailoredPacks({});
                        }}
                        className="w-full text-xs text-slate-700 border border-slate-200 rounded-md p-2 focus:outline-none focus:border-blue-500"
                      />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-slate-700 mb-1">
                        <Unlock className="w-3 h-3 inline mr-1 text-blue-600" />
                        Dynamic Adaptation Rules
                      </p>
                      <ul className="list-disc pl-4 space-y-1 text-xs text-slate-600">
                        {tailoringRules.coverLetterDynamicRules.map((r, i) => (
                          <li key={i}>{r}</li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Custom Skill / Prompt Hooks Slot */}
                  <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-3">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-semibold text-slate-900">
                        Custom Skill / Prompt Hooks
                      </h3>
                      <span className="text-[11px] text-slate-500">Modular instruction slots</span>
                    </div>

                    <div className="space-y-2">
                      {tailoringRules.customSkillHooks.map((hook) => (
                        <div
                          key={hook.id}
                          className={`p-2.5 rounded-md border text-xs flex items-start justify-between gap-3 ${
                            hook.enabled ? 'bg-blue-50/40 border-blue-200' : 'bg-slate-50 border-slate-200 opacity-70'
                          }`}
                        >
                          <div className="flex items-start gap-2">
                            <input
                              type="checkbox"
                              checked={hook.enabled}
                              onChange={() => {
                                setTailoringRules((p) => ({
                                  ...p,
                                  customSkillHooks: p.customSkillHooks.map((h) =>
                                    h.id === hook.id ? { ...h, enabled: !h.enabled } : h
                                  ),
                                }));
                                setTailoredPacks({});
                              }}
                              className="mt-0.5 accent-blue-600"
                            />
                            <div>
                              <p className="font-semibold text-slate-800">{hook.name}</p>
                              <p className="text-slate-600 mt-0.5">{hook.instruction}</p>
                            </div>
                          </div>
                          <button
                            onClick={() =>
                              setTailoringRules((p) => ({
                                ...p,
                                customSkillHooks: p.customSkillHooks.filter((h) => h.id !== hook.id),
                              }))
                            }
                            className="text-slate-400 hover:text-rose-600 p-1"
                            title="Delete skill hook"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>

                    {/* Add New Skill Hook */}
                    <div className="pt-2 border-t border-slate-100 space-y-2">
                      <p className="text-[11px] font-semibold text-slate-600 uppercase tracking-wide">
                        Add New Skill Rule Slot
                      </p>
                      <input
                        type="text"
                        value={newHookName}
                        onChange={(e) => setNewHookName(e.target.value)}
                        placeholder="Rule name (e.g. Quant Trading Terminology)"
                        className="w-full px-2.5 py-1.5 text-xs border border-slate-200 rounded-md focus:outline-none focus:border-blue-500"
                      />
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={newHookText}
                          onChange={(e) => setNewHookText(e.target.value)}
                          placeholder="Instruction enforced by the tailoring agent..."
                          className="flex-1 px-2.5 py-1.5 text-xs border border-slate-200 rounded-md focus:outline-none focus:border-blue-500"
                        />
                        <button
                          onClick={() => {
                            if (!newHookName.trim() || !newHookText.trim()) return;
                            setTailoringRules((p) => ({
                              ...p,
                              customSkillHooks: [
                                ...p.customSkillHooks,
                                {
                                  id: `hook-${Date.now()}`,
                                  name: newHookName.trim(),
                                  instruction: newHookText.trim(),
                                  enabled: true,
                                },
                              ],
                            }));
                            setNewHookName('');
                            setNewHookText('');
                            setTailoredPacks({});
                            showToast('Custom skill hook added & active', 'success');
                          }}
                          className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium bg-blue-600 text-white rounded-md hover:bg-blue-700"
                        >
                          <Plus className="w-3.5 h-3.5" /> Add
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* SUB-TAB 1C: ONE-MINUTE APPLY PROFILE (§10) */}
            {filtersSubTab === 'profile' && (
              <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
                      <Zap className="w-4 h-4 text-blue-600" />
                      Application Profile (Fill Once → Reuse for &lt;60s Apply)
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Pre-fills Greenhouse, Lever, Ashby, Workday, and SmartRecruiters forms automatically after your single approval.
                    </p>
                  </div>
                  <span className="text-[11px] font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded">
                    Saved locally · Zero manual retyping
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {[
                    { key: 'fullName', label: 'Full Name' },
                    { key: 'email', label: 'Email Address' },
                    { key: 'phone', label: 'Phone Number' },
                    { key: 'city', label: 'City & Country' },
                    { key: 'linkedinUrl', label: 'LinkedIn Profile URL' },
                    { key: 'portfolioUrl', label: 'GitHub / Portfolio URL' },
                    { key: 'workAuthorization', label: 'Work Authorization' },
                    { key: 'visaStatus', label: 'Visa / Sponsorship Status' },
                    { key: 'noticePeriod', label: 'Notice Period' },
                    { key: 'earliestStartDate', label: 'Earliest Start Date' },
                    { key: 'languages', label: 'Languages' },
                  ].map((field) => (
                    <div key={field.key}>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        {field.label}
                      </label>
                      <input
                        type="text"
                        value={appProfile[field.key]}
                        onChange={(e) =>
                          setAppProfile((p) => ({ ...p, [field.key]: e.target.value }))
                        }
                        className="w-full px-2.5 py-1.5 text-xs border border-slate-200 rounded-md focus:outline-none focus:border-blue-500"
                      />
                    </div>
                  ))}
                </div>

                {/* Salary expectations per currency */}
                <div className="pt-3 border-t border-slate-100">
                  <label className="block text-xs font-semibold text-slate-700 mb-2">
                    Target Base / Total Comp Expectations (Per Currency)
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {CURRENCIES.map((curr) => (
                      <div key={curr} className="flex items-center border border-slate-200 rounded-md overflow-hidden">
                        <span className="px-2.5 py-1.5 text-xs font-semibold bg-slate-50 text-slate-600 border-r border-slate-200">
                          {curr}
                        </span>
                        <input
                          type="text"
                          value={appProfile.salaryByCurrency[curr]}
                          onChange={(e) =>
                            setAppProfile((p) => ({
                              ...p,
                              salaryByCurrency: { ...p.salaryByCurrency, [curr]: e.target.value },
                            }))
                          }
                          className="w-full px-2.5 py-1.5 text-xs tabular-nums focus:outline-none"
                        />
                      </div>
                    ))}
                  </div>
                </div>

                {/* Standard Form Answers */}
                <div className="pt-3 border-t border-slate-100 grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Standard Answer · Why this role / domain
                    </label>
                    <textarea
                      rows={2}
                      value={appProfile.standardAnswers.whyRole}
                      onChange={(e) =>
                        setAppProfile((p) => ({
                          ...p,
                          standardAnswers: { ...p.standardAnswers, whyRole: e.target.value },
                        }))
                      }
                      className="w-full p-2 text-xs border border-slate-200 rounded-md focus:outline-none focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Standard Answer · Relocation & Remote Preference
                    </label>
                    <textarea
                      rows={2}
                      value={appProfile.standardAnswers.relocation}
                      onChange={(e) =>
                        setAppProfile((p) => ({
                          ...p,
                          standardAnswers: { ...p.standardAnswers, relocation: e.target.value },
                        }))
                      }
                      className="w-full p-2 text-xs border border-slate-200 rounded-md focus:outline-none focus:border-blue-500"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ====================================================================
            STEP 2: CONTINUOUS LINKEDIN MONITOR & RANKED MATCHES
           ==================================================================== */}
        {activeStep === 2 && (
          <div className="space-y-4">
            {/* Polling Worker Control Strip (§4) */}
            <div className="bg-white border border-slate-200 rounded-lg p-3.5 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-2">
                  <span
                    className={`w-2 h-2 rounded-full ${
                      backoffSeconds > 0
                        ? 'bg-amber-500'
                        : isPolling
                        ? 'bg-blue-600 animate-ping'
                        : 'bg-emerald-500'
                    }`}
                  />
                  <span className="text-xs font-semibold text-slate-900">
                    {backoffSeconds > 0
                      ? `Backoff Active (${backoffSeconds}s)`
                      : isPolling
                      ? 'Polling LinkedIn & ATS Feeds...'
                      : 'Monitor Active'}
                  </span>
                </div>

                <span className="text-xs text-slate-500 tabular-nums border-l border-slate-200 pl-3">
                  Next poll: <strong className="text-slate-800">{formatCountdown(secondsUntilPoll)}</strong>
                </span>

                <div className="inline-flex items-center rounded-md border border-slate-200 bg-slate-50 p-0.5 text-xs">
                  {[15, 30].map((min) => (
                    <button
                      key={min}
                      onClick={() => {
                        setPollIntervalMin(min);
                        setSecondsUntilPoll(min * 60);
                        showToast(`Polling cadence set to every ${min} minutes`, 'info');
                      }}
                      className={`px-2 py-1 rounded font-medium transition ${
                        pollIntervalMin === min
                          ? 'bg-white text-blue-700 shadow-sm'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      Every {min}m
                    </button>
                  ))}
                </div>

                <label className="inline-flex items-center gap-1.5 text-[11px] text-slate-600 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={simulateRateLimit}
                    onChange={(e) => setSimulateRateLimit(e.target.checked)}
                    className="accent-amber-600"
                  />
                  Test 429 backoff
                </label>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] text-slate-500 hidden sm:inline">
                  Last run: {pollLogs[0]?.time || '—'} · Dedup by Job ID &amp; URL
                </span>
                <button
                  onClick={() => runPollCycle(true)}
                  disabled={isPolling}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-60 rounded-md transition"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isPolling ? 'animate-spin' : ''}`} />
                  Run Now
                </button>
              </div>
            </div>

            {/* Filter Strip & Search */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1.5">
                {[
                  { id: 'all', label: `All (${evaluatedJobs.length})` },
                  {
                    id: 'above',
                    label: `≥${filters.matchThreshold}% Matches (${
                      evaluatedJobs.filter((j) => j.hardFilter.passed && j.aboveThreshold).length
                    })`,
                  },
                  {
                    id: 'below',
                    label: `Below Threshold (${
                      evaluatedJobs.filter((j) => j.hardFilter.passed && !j.aboveThreshold).length
                    })`,
                  },
                  {
                    id: 'dropped',
                    label: `Hard-Filtered Out (${
                      evaluatedJobs.filter((j) => !j.hardFilter.passed).length
                    })`,
                  },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setFeedFilterMode(tab.id)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md border transition ${
                      feedFilterMode === tab.id
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="relative w-full sm:w-64">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={feedSearch}
                  onChange={(e) => setFeedSearch(e.target.value)}
                  placeholder="Filter title, company, city..."
                  className="w-full pl-8 pr-3 py-1.5 text-xs bg-white border border-slate-200 rounded-md focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>

            {/* Dense, Minimal jobcamp.io-style Ranked Table (Sorted by Match Score, NOT Pay) */}
            <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                      <th className="py-2.5 px-3.5 w-20">Match</th>
                      <th className="py-2.5 px-3">Role &amp; Company</th>
                      <th className="py-2.5 px-3">Location</th>
                      <th className="py-2.5 px-3">Comp</th>
                      <th className="py-2.5 px-3">Tags &amp; Step</th>
                      <th className="py-2.5 px-3">Age</th>
                      <th className="py-2.5 px-3">Status</th>
                      <th className="py-2.5 px-3.5 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {visibleFeedJobs.map((job) => {
                      const isSelected = selectedFeedJobId === job.id;
                      return (
                        <React.Fragment key={job.id}>
                          <tr
                            onClick={() => setSelectedFeedJobId(isSelected ? null : job.id)}
                            className={`cursor-pointer transition ${
                              isSelected
                                ? 'bg-blue-50/40'
                                : !job.hardFilter.passed
                                ? 'bg-slate-50/40 text-slate-400 hover:bg-slate-50'
                                : 'hover:bg-slate-50/80'
                            }`}
                          >
                            {/* Match Score Badge */}
                            <td className="py-2.5 px-3.5 align-middle">
                              {job.hardFilter.passed && job.scoreData ? (
                                <span
                                  className={`inline-flex items-center justify-center w-12 py-1 rounded text-xs font-bold tabular-nums border ${getScoreBadgeClass(
                                    job.scoreData.total,
                                    filters.matchThreshold
                                  )}`}
                                >
                                  {job.scoreData.total}%
                                </span>
                              ) : (
                                <span
                                  className="inline-flex items-center justify-center w-12 py-1 rounded text-[11px] font-medium bg-rose-50 text-rose-600 border border-rose-200"
                                  title="Dropped by hard filters (0 tokens)"
                                >
                                  Drop
                                </span>
                              )}
                            </td>

                            {/* Title & Company */}
                            <td className="py-2.5 px-3 align-middle">
                              <div className="font-semibold text-slate-900 leading-snug">{job.title}</div>
                              <div className="text-[11px] text-slate-500 flex items-center gap-1.5 mt-0.5">
                                <span className="font-medium text-slate-700">{job.company}</span>
                                <span>·</span>
                                <span>{job.ats}</span>
                                <span>·</span>
                                <span className="tabular-nums text-slate-400">{job.id}</span>
                              </div>
                            </td>

                            {/* Location & Work Mode */}
                            <td className="py-2.5 px-3 align-middle whitespace-nowrap">
                              <div className="text-slate-700">{job.location}</div>
                              <div className="text-[11px] text-slate-400">{job.workMode}</div>
                            </td>

                            {/* Comp */}
                            <td className="py-2.5 px-3 align-middle whitespace-nowrap tabular-nums text-slate-700">
                              {formatMoney(job.salaryMin, job.currency)}–{formatMoney(job.salaryMax, job.currency)}
                            </td>

                            {/* Tags & Step Indicator */}
                            <td className="py-2.5 px-3 align-middle">
                              <div className="flex flex-wrap gap-1 max-w-[230px]">
                                <span className="px-1.5 py-0.5 text-[10px] font-medium rounded bg-slate-100 text-slate-600 border border-slate-200">
                                  Step {job.workflowStep}/4
                                </span>
                                <span className="px-1.5 py-0.5 text-[10px] font-medium rounded bg-slate-100 text-slate-700">
                                  {job.sector}
                                </span>
                                <span className="px-1.5 py-0.5 text-[10px] font-medium rounded bg-slate-100 text-slate-600">
                                  {job.seniority}
                                </span>
                              </div>
                            </td>

                            {/* Age */}
                            <td className="py-2.5 px-3 align-middle whitespace-nowrap text-slate-500 tabular-nums">
                              {formatAge(job.postedHoursAgo)}
                            </td>

                            {/* Status */}
                            <td className="py-2.5 px-3 align-middle whitespace-nowrap">
                              <span
                                className={`inline-flex px-2 py-0.5 text-[11px] font-medium rounded border ${getStatusBadge(
                                  job.currentStatus
                                )}`}
                              >
                                {job.currentStatus}
                              </span>
                            </td>

                            {/* Action */}
                            <td
                              className="py-2.5 px-3.5 align-middle text-right whitespace-nowrap"
                              onClick={(e) => e.stopPropagation()}
                            >
                              {!job.hardFilter.passed ? (
                                <span className="text-[11px] text-slate-400">0 tokens</span>
                              ) : tailoredPacks[job.id] ? (
                                <button
                                  onClick={() => {
                                    setSelectedReviewJobId(job.id);
                                    setActiveStep(4);
                                  }}
                                  className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded transition"
                                >
                                  Review <ChevronRight className="w-3.5 h-3.5" />
                                </button>
                              ) : (
                                <button
                                  onClick={() => forceTailorJob(job)}
                                  className="px-2.5 py-1 text-xs font-medium text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded transition"
                                  title="Override threshold and generate tailored pack"
                                >
                                  Tailor Anyway
                                </button>
                              )}
                            </td>
                          </tr>

                          {/* Expanded Inspector Row: Weighted Breakdown OR Hard Filter Drop Reason */}
                          {isSelected && (
                            <tr className="bg-slate-50/90 border-b border-slate-200">
                              <td colSpan={8} className="p-4">
                                {!job.hardFilter.passed ? (
                                  <div className="flex items-start gap-2.5 text-xs text-rose-700">
                                    <Ban className="w-4 h-4 shrink-0 mt-0.5" />
                                    <div>
                                      <p className="font-semibold">
                                        Rejected by Hard Pre-Filter (Zero LLM Tokens Consumed)
                                      </p>
                                      <ul className="list-disc pl-4 mt-1 space-y-0.5 text-rose-600">
                                        {job.hardFilter.reasons.map((r, i) => (
                                          <li key={i}>{r}</li>
                                        ))}
                                      </ul>
                                    </div>
                                  </div>
                                ) : (
                                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                                    <div>
                                      <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 mb-2">
                                        Weighted Rubric Breakdown ({job.scoreData.total}%)
                                      </p>
                                      <div className="space-y-1.5">
                                        {job.scoreData.breakdown.map((b) => (
                                          <div key={b.label} className="text-xs">
                                            <div className="flex justify-between mb-0.5">
                                              <span className="text-slate-600">{b.label}</span>
                                              <span className="font-semibold tabular-nums text-slate-800">
                                                {b.score}/{b.weight}
                                              </span>
                                            </div>
                                            <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
                                              <div
                                                className="h-full bg-blue-600 rounded-full"
                                                style={{ width: `${(b.score / b.weight) * 100}%` }}
                                              />
                                            </div>
                                          </div>
                                        ))}
                                      </div>
                                    </div>

                                    <div>
                                      <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 mb-2">
                                        Keyword Overlap &amp; Honest Gap Flags
                                      </p>
                                      <div className="mb-2">
                                        <span className="text-[11px] text-slate-500 block mb-1">Matched in Master CV:</span>
                                        <div className="flex flex-wrap gap-1">
                                          {job.scoreData.matchedKeywords.map((kw) => (
                                            <span
                                              key={kw}
                                              className="px-1.5 py-0.5 text-[11px] bg-emerald-50 text-emerald-700 border border-emerald-200 rounded"
                                            >
                                              {kw}
                                            </span>
                                          ))}
                                        </div>
                                      </div>
                                      <div>
                                        <span className="text-[11px] text-slate-500 block mb-1">
                                          Missing (Flagged — Never Fabricated):
                                        </span>
                                        <div className="flex flex-wrap gap-1">
                                          {job.scoreData.missingKeywords.length === 0 ? (
                                            <span className="text-[11px] text-emerald-700">No gaps detected</span>
                                          ) : (
                                            job.scoreData.missingKeywords.map((kw) => (
                                              <span
                                                key={kw}
                                                className="px-1.5 py-0.5 text-[11px] bg-amber-50 text-amber-800 border border-amber-200 rounded"
                                              >
                                                {kw}
                                              </span>
                                            ))
                                          )}
                                        </div>
                                      </div>
                                    </div>

                                    <div className="flex flex-col justify-between">
                                      <div>
                                        <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 mb-1">
                                          One-Line Rationale
                                        </p>
                                        <p className="text-xs text-slate-700 leading-relaxed">
                                          {job.scoreData.rationale}
                                        </p>
                                        <p className="text-[11px] text-slate-500 mt-2">
                                          Source: {job.source} · Recruiter: {job.recruiterName}
                                        </p>
                                      </div>
                                      <div className="mt-3 flex items-center gap-2">
                                        <a
                                          href={job.canonicalUrl}
                                          target="_blank"
                                          rel="noreferrer"
                                          className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:underline"
                                        >
                                          Canonical URL <ExternalLink className="w-3 h-3" />
                                        </a>
                                      </div>
                                    </div>
                                  </div>
                                )}
                              </td>
                            </tr>
                          )}
                        </React.Fragment>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Compact Worker Sync History Table */}
            <div className="bg-white border border-slate-200 rounded-lg p-3.5">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                  <Terminal className="w-3.5 h-3.5 text-slate-400" />
                  Polling Worker Execution Log (Authorized APIs &amp; Public ATS Feeds Only)
                </h3>
                <span className="text-[11px] text-slate-400">Latest {pollLogs.length} runs</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-[11px] text-left">
                  <thead className="text-slate-400 border-b border-slate-100">
                    <tr>
                      <th className="py-1 pr-3">Time</th>
                      <th className="py-1 pr-3">Source</th>
                      <th className="py-1 pr-3">Fetched</th>
                      <th className="py-1 pr-3">Deduped</th>
                      <th className="py-1 pr-3">Hard-Dropped</th>
                      <th className="py-1 pr-3">New Qualified</th>
                      <th className="py-1">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50 tabular-nums text-slate-600">
                    {pollLogs.slice(0, 5).map((log) => (
                      <tr key={log.id}>
                        <td className="py-1.5 pr-3 font-medium text-slate-800">{log.time}</td>
                        <td className="py-1.5 pr-3">{log.source}</td>
                        <td className="py-1.5 pr-3">{log.fetched}</td>
                        <td className="py-1.5 pr-3">{log.deduplicated}</td>
                        <td className="py-1.5 pr-3">{log.hardDropped}</td>
                        <td className="py-1.5 pr-3 font-semibold text-blue-600">{log.newMatches}</td>
                        <td className="py-1.5">
                          <span
                            className={`px-1.5 py-0.5 rounded font-medium ${
                              log.status === 'OK'
                                ? 'bg-emerald-50 text-emerald-700'
                                : 'bg-amber-50 text-amber-700'
                            }`}
                          >
                            {log.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ====================================================================
            STEP 3: TARGET COMPANIES (FINANCE & BIG TECH) & RANKED OPEN ROLES
           ==================================================================== */}
        {activeStep === 3 && (
          <div className="space-y-4">
            <div className="bg-white border border-slate-200 rounded-lg p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold text-slate-900">
                  Step 3 · Curated Finance &amp; Big-Tech Target Companies
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Monitors public ATS feeds (Greenhouse, Ashby, Workday, SmartRecruiters). Click any company to inspect its highest-match open roles.
                </p>
              </div>
              <div className="flex items-center gap-2">
                {['All', 'Finance', 'Big Tech'].map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setCompanyCategoryFilter(cat)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md border transition ${
                      companyCategoryFilter === cat
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              {/* Company Directory Grid */}
              <div className="lg:col-span-5 space-y-2">
                {TARGET_COMPANIES.filter(
                  (c) => companyCategoryFilter === 'All' || c.category === companyCategoryFilter
                ).map((co) => {
                  const companyJobs = evaluatedJobs.filter((j) => j.companyId === co.id);
                  const topScore = companyJobs.reduce(
                    (max, j) => Math.max(max, j.scoreData?.total || 0),
                    0
                  );
                  const isSelected = selectedCompanyId === co.id;
                  return (
                    <button
                      key={co.id}
                      onClick={() => setSelectedCompanyId(co.id)}
                      className={`w-full text-left p-3.5 rounded-lg border transition flex items-center justify-between gap-3 ${
                        isSelected
                          ? 'bg-blue-50/60 border-blue-500 shadow-sm'
                          : 'bg-white border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-semibold text-slate-900">{co.name}</span>
                          <span className="px-1.5 py-0.5 text-[10px] font-medium rounded bg-slate-100 text-slate-600">
                            {co.category}
                          </span>
                          <span className="text-[11px] text-slate-400">{co.ats}</span>
                        </div>
                        <p className="text-xs text-slate-500 mt-0.5 truncate">
                          {co.subsector} · {co.hq} · Synced {co.lastSynced}
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="text-xs font-bold tabular-nums text-blue-600">
                          {topScore > 0 ? `Top ${topScore}%` : '—'}
                        </div>
                        <div className="text-[11px] text-slate-500 tabular-nums">
                          {companyJobs.length} open
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Selected Company Ranked Open Roles Panel */}
              <div className="lg:col-span-7">
                {(() => {
                  const co =
                    TARGET_COMPANIES.find((c) => c.id === selectedCompanyId) || TARGET_COMPANIES[0];
                  const coJobs = evaluatedJobs.filter((j) => j.companyId === co.id);
                  return (
                    <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-4">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="text-base font-semibold text-slate-900">{co.name}</h3>
                            <span className="px-2 py-0.5 text-[11px] font-medium bg-slate-100 text-slate-700 rounded">
                              {co.subsector}
                            </span>
                            <span className="px-2 py-0.5 text-[11px] font-medium bg-blue-50 text-blue-700 border border-blue-100 rounded">
                              ATS: {co.ats}
                            </span>
                          </div>
                          <p className="text-xs text-slate-500 mt-1">
                            {co.hq} · Public Careers Board:{' '}
                            <a
                              href={co.careersUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="text-blue-600 hover:underline"
                            >
                              {co.careersUrl.replace('https://', '')}
                            </a>
                          </p>
                        </div>

                        <button
                          onClick={() => {
                            setRefreshingCompanyId(co.id);
                            setTimeout(() => {
                              setRefreshingCompanyId(null);
                              addActivity(`Refreshed ${co.name} ATS board`, `Checked ${co.ats} feed · ${coJobs.length} active roles ranked.`, 'sync');
                              showToast(`${co.name} (${co.ats}) refreshed — ${coJobs.length} roles ranked`, 'info');
                            }, 550);
                          }}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-md"
                        >
                          <RefreshCw
                            className={`w-3.5 h-3.5 ${refreshingCompanyId === co.id ? 'animate-spin text-blue-600' : ''}`}
                          />
                          Refresh Openings
                        </button>
                      </div>

                      {coJobs.length === 0 ? (
                        <p className="text-xs text-slate-500 py-8 text-center">
                          No open positions indexed yet for {co.name}. Click Refresh Openings to query {co.ats}.
                        </p>
                      ) : (
                        <div className="space-y-3">
                          {coJobs.map((job) => (
                            <div
                              key={job.id}
                              className="border border-slate-200 rounded-lg p-4 hover:border-blue-300 transition"
                            >
                              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                                <div className="min-w-0">
                                  <div className="flex flex-wrap items-center gap-2">
                                    {job.scoreData ? (
                                      <span
                                        className={`px-2 py-0.5 text-xs font-bold tabular-nums rounded border ${getScoreBadgeClass(
                                          job.scoreData.total,
                                          filters.matchThreshold
                                        )}`}
                                      >
                                        {job.scoreData.total}% Match
                                      </span>
                                    ) : (
                                      <span className="px-2 py-0.5 text-[11px] font-medium bg-rose-50 text-rose-700 border border-rose-200 rounded">
                                        Filtered Out
                                      </span>
                                    )}
                                    <h4 className="text-sm font-semibold text-slate-900">{job.title}</h4>
                                  </div>
                                  <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 mt-1.5">
                                    <span className="inline-flex items-center gap-1">
                                      <MapPin className="w-3.5 h-3.5" /> {job.location} ({job.workMode})
                                    </span>
                                    <span className="tabular-nums">
                                      {formatMoney(job.salaryMin, job.currency)}–{formatMoney(job.salaryMax, job.currency)}
                                    </span>
                                    <span>{job.seniority}</span>
                                    <span>Posted {formatAge(job.postedHoursAgo)}</span>
                                  </div>
                                  {job.scoreData && (
                                    <p className="text-xs text-slate-600 mt-2">{job.scoreData.rationale}</p>
                                  )}
                                  {!job.hardFilter.passed && (
                                    <p className="text-xs text-rose-600 mt-2">
                                      Hard filter drop: {job.hardFilter.reasons.join(' · ')}
                                    </p>
                                  )}
                                </div>

                                <div className="shrink-0 flex sm:flex-col items-end gap-2">
                                  {tailoredPacks[job.id] ? (
                                    <button
                                      onClick={() => {
                                        setSelectedReviewJobId(job.id);
                                        setActiveStep(4);
                                      }}
                                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-md"
                                    >
                                      Open Review Card <ArrowRight className="w-3.5 h-3.5" />
                                    </button>
                                  ) : (
                                    <button
                                      onClick={() => forceTailorJob(job)}
                                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-md"
                                    >
                                      Send to Tailoring Queue
                                    </button>
                                  )}
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })()}
              </div>
            </div>
          </div>
        )}

        {/* ====================================================================
            STEP 4: REVIEW, APPROVE & ONE-MINUTE APPLY QUEUE (§9 & §10)
           ==================================================================== */}
        {activeStep === 4 && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Left Sidebar: Queue List */}
            <div className="lg:col-span-4 space-y-3">
              <div className="bg-white border border-slate-200 rounded-lg p-3.5">
                <div className="flex items-center justify-between mb-2">
                  <h2 className="text-sm font-semibold text-slate-900">
                    Review &amp; Apply Queue
                  </h2>
                  <span className="text-[11px] font-medium text-blue-700 bg-blue-50 border border-blue-200 px-2 py-0.5 rounded tabular-nums">
                    {liveCounters.ready} Ready · {liveCounters.applied} Applied
                  </span>
                </div>
                <p className="text-[11px] text-slate-500">
                  Nothing is submitted externally without your single approval click.
                </p>
              </div>

              <div className="space-y-2 max-h-[75vh] overflow-y-auto pr-0.5">
                {reviewQueueJobs.length === 0 ? (
                  <div className="bg-white border border-slate-200 rounded-lg p-6 text-center text-xs text-slate-500">
                    No drafted applications yet. Lower the threshold in Step 1 or select a role from Step 2.
                  </div>
                ) : (
                  reviewQueueJobs.map((job) => {
                    const isSelected = selectedReviewJob?.id === job.id;
                    return (
                      <button
                        key={job.id}
                        onClick={() => setSelectedReviewJobId(job.id)}
                        className={`w-full text-left p-3.5 rounded-lg border transition ${
                          isSelected
                            ? 'bg-blue-50/60 border-blue-500 shadow-sm'
                            : 'bg-white border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <span className="text-xs font-semibold text-slate-900 truncate">
                            {job.company}
                          </span>
                          <div className="flex items-center gap-1.5 shrink-0">
                            {job.scoreData && (
                              <span className="text-xs font-bold tabular-nums text-blue-600">
                                {job.scoreData.total}%
                              </span>
                            )}
                            <span
                              className={`px-1.5 py-0.5 text-[10px] font-medium rounded border ${getStatusBadge(
                                job.currentStatus
                              )}`}
                            >
                              {job.currentStatus}
                            </span>
                          </div>
                        </div>
                        <p className="text-xs font-medium text-slate-700 line-clamp-1">{job.title}</p>
                        <div className="flex items-center justify-between text-[11px] text-slate-400 mt-1.5">
                          <span>
                            {job.location} · {job.ats}
                          </span>
                          {job.applyDurationMs && (
                            <span className="text-emerald-700 font-semibold tabular-nums">
                              {(job.applyDurationMs / 1000).toFixed(1)}s
                            </span>
                          )}
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
            </div>

            {/* Right Main Panel: Single Unified Human-in-the-Loop Review Card */}
            <div className="lg:col-span-8">
              {selectedReviewJob && tailoredPacks[selectedReviewJob.id] ? (
                (() => {
                  const job = selectedReviewJob;
                  const pack = tailoredPacks[job.id];
                  const activeApply = applySession?.jobId === job.id ? applySession : null;
                  const coverWordCount = pack.coverLetter.trim().split(/\s+/).length;
                  const hrCharCount = pack.hrNote.length;

                  return (
                    <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
                      {/* Card Header + Single Approval Gate Controls */}
                      <div className="p-5 border-b border-slate-200 bg-slate-50/60 space-y-4">
                        <div className="flex flex-col md:flex-row md:items-start justify-between gap-3">
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <span
                                className={`px-2 py-0.5 text-xs font-bold tabular-nums rounded border ${getScoreBadgeClass(
                                  job.scoreData?.total || 0,
                                  filters.matchThreshold
                                )}`}
                              >
                                {job.scoreData?.total || 0}% Match
                              </span>
                              <span
                                className={`px-2 py-0.5 text-xs font-medium rounded border ${getStatusBadge(
                                  job.currentStatus
                                )}`}
                              >
                                {job.currentStatus}
                              </span>
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-medium rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                                <ShieldCheck className="w-3.5 h-3.5" />
                                {pack.truthfulnessPassed
                                  ? 'Truthfulness Audit Passed (100% Locked)'
                                  : 'Audit Flagged'}
                              </span>
                            </div>
                            <h3 className="text-lg font-semibold text-slate-900 mt-2">{job.title}</h3>
                            <p className="text-xs text-slate-600 mt-0.5">
                              <strong>{job.company}</strong> · {job.location} ({job.workMode}) ·{' '}
                              {formatMoney(job.salaryMin, job.currency)}–{formatMoney(job.salaryMax, job.currency)} · ATS:{' '}
                              <strong>{job.ats}</strong>
                            </p>
                          </div>

                          <div className="flex flex-wrap items-center gap-2 shrink-0">
                            <button
                              onClick={() => forceTailorJob(job)}
                              className="inline-flex items-center gap-1 px-2.5 py-2 text-xs font-medium text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-md"
                              title="Regenerate using active rules & prompt hooks"
                            >
                              <RotateCcw className="w-3.5 h-3.5" /> Regenerate
                            </button>
                            <button
                              onClick={() => updateJobStatus(job, 'Applied', { manual: true })}
                              className="px-2.5 py-2 text-xs font-medium text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-md"
                            >
                              Mark Applied Manually
                            </button>
                            <button
                              onClick={() => updateJobStatus(job, 'Dismissed')}
                              className="px-2.5 py-2 text-xs font-medium text-rose-600 bg-white hover:bg-rose-50 border border-slate-200 rounded-md"
                            >
                              Dismiss
                            </button>
                            <button
                              onClick={() => startOneMinuteApply(job)}
                              disabled={job.currentStatus === 'Applied' || Boolean(activeApply && !activeApply.completed)}
                              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 disabled:bg-emerald-600 rounded-md shadow-sm transition"
                            >
                              <Zap className="w-3.5 h-3.5" />
                              {job.currentStatus === 'Applied'
                                ? 'Applied ✓'
                                : 'Approve & Apply (<60s)'}
                            </button>
                          </div>
                        </div>

                        {/* Status Timeline Strip */}
                        <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500">
                          {job.statusHistory.map((h, i) => (
                            <React.Fragment key={`${h.status}-${i}`}>
                              <span className="px-2 py-0.5 rounded bg-white border border-slate-200 text-slate-700 font-medium">
                                {h.status} <span className="text-slate-400 font-normal">· {h.time}</span>
                              </span>
                              {i < job.statusHistory.length - 1 && (
                                <ChevronRight className="w-3 h-3 text-slate-300" />
                              )}
                            </React.Fragment>
                          ))}
                        </div>

                        {/* LIVE ONE-MINUTE APPLY EXECUTION CONSOLE (§10) */}
                        {activeApply && (
                          <div className="bg-slate-900 text-slate-100 rounded-lg p-4 space-y-3">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                <Clock className="w-4 h-4 text-blue-400" />
                                <span className="text-xs font-semibold">
                                  One-Minute Apply Pipeline ({activeApply.ats})
                                </span>
                              </div>
                              <div className="flex items-center gap-2">
                                <span
                                  className={`text-sm font-mono font-bold tabular-nums ${
                                    activeApply.elapsedMs < 60000 ? 'text-emerald-400' : 'text-amber-400'
                                  }`}
                                >
                                  {(activeApply.elapsedMs / 1000).toFixed(1)}s / 60.0s
                                </span>
                              </div>
                            </div>

                            <div className="space-y-1.5">
                              {APPLY_STAGES.map((stage, idx) => {
                                const done = activeApply.completed || idx < activeApply.stageIndex;
                                const current = !activeApply.completed && idx === activeApply.stageIndex;
                                return (
                                  <div key={stage} className="flex items-center gap-2 text-xs">
                                    {done ? (
                                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                                    ) : current ? (
                                      <RefreshCw
                                        className={`w-3.5 h-3.5 text-blue-400 shrink-0 ${
                                          activeApply.pausedForGate ? '' : 'animate-spin'
                                        }`}
                                      />
                                    ) : (
                                      <span className="w-3.5 h-3.5 rounded-full border border-slate-600 shrink-0" />
                                    )}
                                    <span
                                      className={
                                        done
                                          ? 'text-slate-200'
                                          : current
                                          ? 'text-blue-300 font-medium'
                                          : 'text-slate-500'
                                      }
                                    >
                                      {stage}
                                    </span>
                                  </div>
                                );
                              })}
                            </div>

                            {/* Human-in-the-Loop Pause Gate for Workday / Login / CAPTCHA */}
                            {activeApply.pausedForGate && (
                              <div className="bg-amber-950/70 border border-amber-500/40 rounded-md p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                <div className="flex items-start gap-2 text-xs text-amber-200">
                                  <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                                  <div>
                                    <p className="font-semibold text-amber-100">
                                      Paused for Human Check — Never Guessing
                                    </p>
                                    <p className="mt-0.5">{activeApply.gateReason}</p>
                                  </div>
                                </div>
                                <button
                                  onClick={() => finishOneMinuteApply(job)}
                                  className="shrink-0 px-3 py-1.5 text-xs font-semibold bg-amber-400 text-slate-950 hover:bg-amber-300 rounded-md"
                                >
                                  Confirm Declaration &amp; Submit
                                </button>
                              </div>
                            )}

                            {activeApply.completed && (
                              <div className="bg-emerald-950/70 border border-emerald-500/40 rounded-md p-3 text-xs text-emerald-200 flex items-center justify-between">
                                <span>
                                  Submitted via {activeApply.ats} · Confirmation{' '}
                                  <strong className="font-mono text-white">
                                    {activeApply.confirmationId}
                                  </strong>{' '}
                                  · LinkedIn HR note queued.
                                </span>
                                <span className="font-semibold text-emerald-300">Under 60s ✓</span>
                              </div>
                            )}
                          </div>
                        )}
                      </div>

                      {/* Card Body: Score + Gaps + Tailored Resume Diff + Cover Letter + HR Note */}
                      <div className="p-5 space-y-6">
                        {/* Section 1: Score Breakdown & Honest Gaps */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-50 border border-slate-200 rounded-lg p-4">
                          <div>
                            <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 mb-2">
                              Match Score Breakdown ({job.scoreData?.total}%)
                            </p>
                            <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs">
                              {job.scoreData?.breakdown.map((b) => (
                                <div key={b.label} className="flex justify-between">
                                  <span className="text-slate-600 truncate pr-2">{b.label}</span>
                                  <span className="font-semibold tabular-nums text-slate-900">
                                    {b.score}/{b.weight}
                                  </span>
                                </div>
                              ))}
                            </div>
                          </div>
                          <div>
                            <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 mb-2">
                              Honest Gap Flags (Omitted, Never Fabricated)
                            </p>
                            {pack.gapsFlagged.length === 0 ? (
                              <p className="text-xs text-emerald-700 font-medium">
                                Zero required skill gaps detected against Master CV.
                              </p>
                            ) : (
                              <div className="flex flex-wrap gap-1.5">
                                {pack.gapsFlagged.map((gap) => (
                                  <span
                                    key={gap}
                                    className="inline-flex items-center gap-1 px-2 py-0.5 text-xs bg-amber-50 text-amber-800 border border-amber-200 rounded"
                                  >
                                    <AlertTriangle className="w-3 h-3" /> {gap}
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Section 2: Tailored Resume Diff vs Master CV */}
                        <div className="space-y-3">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <FileText className="w-4 h-4 text-blue-600" />
                              <h4 className="text-sm font-semibold text-slate-900">
                                1. Tailored Resume (Diff vs. Master CV)
                              </h4>
                            </div>
                            <div className="flex items-center gap-1.5">
                              <div className="inline-flex bg-slate-100 p-0.5 rounded border border-slate-200 text-[11px]">
                                <button
                                  onClick={() => setResumeDiffMode('diff')}
                                  className={`px-2 py-0.5 rounded font-medium ${
                                    resumeDiffMode === 'diff'
                                      ? 'bg-white text-blue-700 shadow-sm'
                                      : 'text-slate-600'
                                  }`}
                                >
                                  Diff View
                                </button>
                                <button
                                  onClick={() => setResumeDiffMode('clean')}
                                  className={`px-2 py-0.5 rounded font-medium ${
                                    resumeDiffMode === 'clean'
                                      ? 'bg-white text-blue-700 shadow-sm'
                                      : 'text-slate-600'
                                  }`}
                                >
                                  Clean Export View
                                </button>
                              </div>
                              <button
                                onClick={() => {
                                  const fullResumeText = `${masterCv.fullName}\n${masterCv.headline}\n\nSUMMARY\n${
                                    pack.tailoredSummary
                                  }\n\nEXPERIENCE\n${pack.tailoredExperience
                                    .map(
                                      (e) =>
                                        `${e.officialTitle} | ${e.employer} (${e.dates})\n${e.bullets
                                          .map((b) => `- ${b.adaptedHeading}: ${b.text}`)
                                          .join('\n')}`
                                    )
                                    .join('\n\n')}`;
                                  handleCopy(`resume-${job.id}`, fullResumeText);
                                }}
                                className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded hover:bg-slate-50"
                              >
                                {copiedKey === `resume-${job.id}` ? (
                                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                                ) : (
                                  <Copy className="w-3.5 h-3.5" />
                                )}
                                Copy
                              </button>
                              <button
                                onClick={() => {
                                  const fullResumeText = `${masterCv.fullName}\n${masterCv.headline}\n\nSUMMARY\n${
                                    pack.tailoredSummary
                                  }\n\nEXPERIENCE\n${pack.tailoredExperience
                                    .map(
                                      (e) =>
                                        `${e.officialTitle} | ${e.employer} (${e.dates})\n${e.bullets
                                          .map((b) => `- ${b.adaptedHeading}: ${b.text}`)
                                          .join('\n')}`
                                    )
                                    .join('\n\n')}`;
                                  exportDocumentArtifact(
                                    `put your name_CV_${job.company.replace(/\s+/g, '_')}.txt`,
                                    `Tailored Resume — ${job.company} (${job.title})`,
                                    fullResumeText
                                  );
                                }}
                                className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded hover:bg-slate-50"
                              >
                                <Download className="w-3.5 h-3.5" /> Export
                              </button>
                            </div>
                          </div>

                          {/* Summary Diff */}
                          <div className="border border-slate-200 rounded-lg overflow-hidden text-xs">
                            <div className="px-3 py-1.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                              <span className="font-semibold text-slate-700">
                                Executive Summary (Editable · Foregrounds Top Overlaps)
                              </span>
                              <span className="text-[11px] text-blue-600 font-medium">Editable Slot</span>
                            </div>
                            {resumeDiffMode === 'diff' && (
                              <div className="p-3 bg-rose-50/40 border-b border-slate-100 text-slate-500">
                                <span className="font-mono text-[10px] font-bold text-rose-600 mr-1.5">
                                  − MASTER:
                                </span>
                                {masterCv.summary}
                              </div>
                            )}
                            <div className={`p-3 ${resumeDiffMode === 'diff' ? 'bg-emerald-50/40' : 'bg-white'}`}>
                              {resumeDiffMode === 'diff' && (
                                <span className="font-mono text-[10px] font-bold text-emerald-700 block mb-1">
                                  + TAILORED (Editable inline):
                                </span>
                              )}
                              <textarea
                                rows={3}
                                value={pack.tailoredSummary}
                                onChange={(e) =>
                                  setTailoredPacks((prev) => ({
                                    ...prev,
                                    [job.id]: { ...prev[job.id], tailoredSummary: e.target.value },
                                  }))
                                }
                                className="w-full text-xs text-slate-800 bg-white/80 border border-slate-200 rounded p-2 focus:outline-none focus:border-blue-500"
                              />
                            </div>
                          </div>

                          {/* Experience Roles (Locked Headers + Adapted/Reordered Bullets) */}
                          <div className="space-y-2.5">
                            {pack.tailoredExperience.map((role) => (
                              <div
                                key={role.id}
                                className="border border-slate-200 rounded-lg p-3.5 space-y-2 text-xs"
                              >
                                <div className="flex flex-wrap items-center justify-between gap-2 pb-1.5 border-b border-slate-100">
                                  <div className="flex items-center gap-1.5">
                                    <Lock className="w-3 h-3 text-slate-400" title="Locked factual header" />
                                    <span className="font-semibold text-slate-900">
                                      {role.officialTitle}
                                    </span>
                                    <span className="text-slate-400">·</span>
                                    <span className="font-medium text-slate-700">{role.employer}</span>
                                  </div>
                                  <span className="text-[11px] text-slate-500 tabular-nums">
                                    {role.dates} · {role.location}
                                  </span>
                                </div>
                                <ul className="space-y-1.5">
                                  {role.bullets.map((b) => {
                                    const headingChanged = b.adaptedHeading !== b.originalHeading;
                                    return (
                                      <li key={b.id} className="leading-relaxed text-slate-700">
                                        <span className="font-semibold text-slate-900">
                                          {headingChanged && resumeDiffMode === 'diff' ? (
                                            <>
                                              <span className="line-through text-rose-500 font-normal mr-1.5">
                                                {b.originalHeading}
                                              </span>
                                              <span className="bg-emerald-100 text-emerald-900 px-1 rounded">
                                                {b.adaptedHeading}
                                              </span>
                                            </>
                                          ) : (
                                            b.adaptedHeading
                                          )}
                                          :
                                        </span>{' '}
                                        {b.text}
                                      </li>
                                    );
                                  })}
                                </ul>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Section 3: Tailored Cover Letter (<1 page) */}
                        <div className="space-y-2">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <Edit3 className="w-4 h-4 text-blue-600" />
                              <h4 className="text-sm font-semibold text-slate-900">
                                2. Tailored Cover Letter
                              </h4>
                              <span
                                className={`text-[11px] font-medium px-2 py-0.5 rounded tabular-nums ${
                                  coverWordCount <= 360
                                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                    : 'bg-amber-50 text-amber-700 border border-amber-200'
                                }`}
                              >
                                {coverWordCount} words · &lt;1 page
                              </span>
                            </div>
                            <div className="flex items-center gap-1.5">
                              <button
                                onClick={() => handleCopy(`cl-${job.id}`, pack.coverLetter)}
                                className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded hover:bg-slate-50"
                              >
                                {copiedKey === `cl-${job.id}` ? (
                                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                                ) : (
                                  <Copy className="w-3.5 h-3.5" />
                                )}
                                Copy
                              </button>
                              <button
                                onClick={() =>
                                  exportDocumentArtifact(
                                    `put your name_CoverLetter_${job.company.replace(/\s+/g, '_')}.txt`,
                                    `Cover Letter — ${job.company} (${job.title})`,
                                    pack.coverLetter
                                  )
                                }
                                className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded hover:bg-slate-50"
                              >
                                <Download className="w-3.5 h-3.5" /> Export
                              </button>
                            </div>
                          </div>

                          <textarea
                            rows={10}
                            value={pack.coverLetter}
                            onChange={(e) =>
                              setTailoredPacks((prev) => ({
                                ...prev,
                                [job.id]: { ...prev[job.id], coverLetter: e.target.value },
                              }))
                            }
                            className="w-full text-xs leading-relaxed text-slate-800 border border-slate-200 rounded-lg p-3.5 focus:outline-none focus:border-blue-500"
                          />
                        </div>

                        {/* Section 4: Short LinkedIn HR Outreach Note (Strictly <=300 chars) */}
                        <div className="space-y-2">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <Send className="w-4 h-4 text-blue-600" />
                              <h4 className="text-sm font-semibold text-slate-900">
                                3. Short LinkedIn HR Outreach Note
                              </h4>
                              <span className="text-xs text-slate-500">
                                To: {job.recruiterName} ({job.recruiterTitle})
                              </span>
                            </div>
                            <div className="flex items-center gap-2">
                              <span
                                className={`text-[11px] font-semibold tabular-nums px-2 py-0.5 rounded border ${
                                  hrCharCount <= 300
                                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                    : 'bg-rose-50 text-rose-700 border-rose-200'
                                }`}
                              >
                                {hrCharCount} / 300 chars
                              </span>
                              <button
                                onClick={() => handleCopy(`hr-${job.id}`, pack.hrNote)}
                                className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded hover:bg-slate-50"
                              >
                                {copiedKey === `hr-${job.id}` ? (
                                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                                ) : (
                                  <Copy className="w-3.5 h-3.5" />
                                )}
                                Copy
                              </button>
                            </div>
                          </div>
                          <textarea
                            rows={3}
                            maxLength={300}
                            value={pack.hrNote}
                            onChange={(e) =>
                              setTailoredPacks((prev) => ({
                                ...prev,
                                [job.id]: { ...prev[job.id], hrNote: e.target.value.slice(0, 300) },
                              }))
                            }
                            className="w-full text-xs leading-relaxed text-slate-800 border border-slate-200 rounded-lg p-3 focus:outline-none focus:border-blue-500"
                          />
                        </div>

                        {/* Section 5: Unmapped Form Questions Pre-Drafted Inside Same Approval Card (§10) */}
                        {pack.draftedExtraQuestions?.length > 0 && (
                          <div className="space-y-2 pt-2 border-t border-slate-100">
                            <h4 className="text-sm font-semibold text-slate-900">
                              4. Custom Portal Questions (Pre-Drafted for Single Check)
                            </h4>
                            {pack.draftedExtraQuestions.map((q, qIdx) => (
                              <div key={q.id} className="bg-slate-50 border border-slate-200 rounded-lg p-3 space-y-1.5">
                                <p className="text-xs font-semibold text-slate-800">{q.question}</p>
                                <textarea
                                  rows={2}
                                  value={q.answer}
                                  onChange={(e) => {
                                    const updated = pack.draftedExtraQuestions.map((item, idx) =>
                                      idx === qIdx ? { ...item, answer: e.target.value } : item
                                    );
                                    setTailoredPacks((prev) => ({
                                      ...prev,
                                      [job.id]: { ...prev[job.id], draftedExtraQuestions: updated },
                                    }));
                                  }}
                                  className="w-full text-xs text-slate-700 bg-white border border-slate-200 rounded p-2 focus:outline-none focus:border-blue-500"
                                />
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })()
              ) : (
                <div className="bg-white border border-slate-200 rounded-lg p-12 text-center">
                  <p className="text-sm font-semibold text-slate-800">Select a drafted application to review</p>
                  <p className="text-xs text-slate-500 mt-1">
                    Every role above {filters.matchThreshold}% match is automatically tailored and audited here.
                  </p>
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      {/* ====================================================================
          SLIDE-OVER DRAWER: ACTIVITY LOG (§11)
         ==================================================================== */}
      {showActivityDrawer && (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/30 backdrop-blur-[1px]">
          <div className="w-full max-w-md bg-white h-full shadow-2xl border-l border-slate-200 flex flex-col">
            <div className="px-4 py-3.5 border-b border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Activity className="w-4 h-4 text-blue-600" />
                <h3 className="text-sm font-semibold text-slate-900">Agent Activity &amp; Audit Log</h3>
              </div>
              <button
                onClick={() => setShowActivityDrawer(false)}
                className="p-1 text-slate-400 hover:text-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto divide-y divide-slate-100 p-4 space-y-2">
              {activityLog.map((entry) => (
                <div key={entry.id} className="pt-2 first:pt-0">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-800">{entry.action}</span>
                    <span className="text-[11px] tabular-nums text-slate-400">{entry.time}</span>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">{entry.detail}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ====================================================================
          MODAL: SYSTEM ARCHITECTURE, DATA FLOW, SAFEGUARDS & SETUP GUIDE
         ==================================================================== */}
      {showBlueprintModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-[1px]">
          <div className="bg-white border border-slate-200 rounded-xl shadow-2xl max-w-4xl w-full max-h-[88vh] flex flex-col overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
              <div>
                <h3 className="text-base font-semibold text-slate-900">
                  System Architecture, Platform Safeguards &amp; Production Setup Guide
                </h3>
                <p className="text-xs text-slate-500">
                  Modular production blueprint separating UI, 15m/30m Polling Worker, Constrained Tailoring Agent, and ATS Executor.
                </p>
              </div>
              <button
                onClick={() => setShowBlueprintModal(false)}
                className="p-1.5 text-slate-400 hover:text-slate-900 rounded-md hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-5 text-xs text-slate-700 leading-relaxed">
              {/* 1. Data Flow */}
              <div>
                <h4 className="text-sm font-semibold text-slate-900 mb-2">
                  1. End-to-End Architecture &amp; Data Flow
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-5 gap-2 text-center">
                  {[
                    { title: '1. Ingestion Worker', desc: '15m/30m cron · LinkedIn Alerts + Greenhouse/Lever/Ashby/Workday feeds' },
                    { title: '2. Dedup & Hard Gate', desc: 'SHA-256(JobID + URL) · Drops comp/city/keyword misses (0 LLM tokens)' },
                    { title: '3. Weighted Scorer', desc: '35% Skills · 20% Role · 15% Seniority · 15% Sector · 15% Loc/Comp' },
                    { title: '4. Tailoring & Audit', desc: '≥75% only · Summary/Bullets/CL/≤300 HR Note + Locked-Field Diff Check' },
                    { title: '5. 1-Min Apply Gate', desc: 'Single approval → PDF export → ATS API / pre-filled portal + pause on CAPTCHA' },
                  ].map((box) => (
                    <div key={box.title} className="bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-left">
                      <p className="font-semibold text-blue-700 text-[11px]">{box.title}</p>
                      <p className="text-[11px] text-slate-600 mt-1">{box.desc}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* 2. Backend / Worker Implementation Pattern */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-slate-50 border border-slate-200 rounded-lg p-3.5 space-y-1.5">
                  <h4 className="font-semibold text-slate-900">2. Scheduler &amp; Token-Saving Worker</h4>
                  <ul className="list-disc pl-4 space-y-1 text-slate-600">
                    <li>
                      <strong>Stack:</strong> Node.js (BullMQ + Redis) or Python (Celery/Temporal) + PostgreSQL (`jobs`, `tailored_packs`, `application_events`).
                    </li>
                    <li>
                      <strong>Deduplication:</strong> Unique index on `(canonical_url, external_job_id)` prevents double-scoring.
                    </li>
                    <li>
                      <strong>Exponential Backoff:</strong> On HTTP 429/5xx, schedule retry at `15s → 30s → 60s → 120s` with jitter.
                    </li>
                    <li>
                      <strong>Notifications:</strong> Webhook dispatcher to Telegram Bot, Slack DM, or Email with `Role · Company · Score · Review URL`.
                    </li>
                  </ul>
                </div>

                <div className="bg-slate-50 border border-slate-200 rounded-lg p-3.5 space-y-1.5">
                  <h4 className="font-semibold text-slate-900">3. Legal &amp; Platform Safeguards</h4>
                  <ul className="list-disc pl-4 space-y-1 text-slate-600">
                    <li>
                      <strong>Zero unauthorized scraping:</strong> Use LinkedIn Job Alert email ingestion (IMAP/Gmail API), official partner APIs, and public ATS JSON feeds (`boards-api.greenhouse.io/v1/boards/:slug/jobs`, Lever, Ashby).
                    </li>
                    <li>
                      <strong>Human-in-the-loop boundary:</strong> External submission never fires without explicit single approval.
                    </li>
                    <li>
                      <strong>Mandatory pause gates:</strong> Login walls, CAPTCHAs, or legal declarations always pause and hand control back to put your name.
                    </li>
                    <li>
                      <strong>Sandbox-first:</strong> Current UI runs 100% locally in browser with persistent `localStorage` so you can validate rules before connecting live webhooks.
                    </li>
                  </ul>
                </div>
              </div>

              {/* 3. Production Wiring Snippet */}
              <div>
                <h4 className="text-sm font-semibold text-slate-900 mb-1.5">
                  4. Wiring Live Polling, LLM Structured Output &amp; Custom Skills
                </h4>
                <pre className="bg-slate-900 text-slate-100 rounded-lg p-3.5 text-[11px] overflow-x-auto font-mono leading-relaxed">
{`// Example: 15-Minute Public ATS + Email Alert Worker (Node / TypeScript)
cron.schedule('*/15 * * * *', async () => {
  const incoming = [
    ...(await fetchGreenhouseBoard('adyen')),
    ...(await fetchGreenhouseBoard('stripe')),
    ...(await fetchAshbyBoard('anthropic')),
    ...(await parseLinkedInAlertEmails()), // User-authorized Gmail/IMAP inbox
  ];

  for (const job of deduplicateByCanonicalUrl(incoming)) {
    if (!passesHardFilters(job, activeFilters)) continue; // 0 LLM tokens spent
    const score = await scoreAgainstRubric(job, masterCV);
    if (score.total < activeFilters.matchThreshold) {
      await db.jobs.upsert({ ...job, status: 'Below threshold', score });
      continue;
    }
    const draft = await runConstrainedTailorAgent(job, masterCV, lockedRules, customHooks);
    assertLockedFieldsMatchVerbatim(draft, masterCV.lockedFields); // Hard truthfulness check
    await db.drafts.save(draft);
    await notifyTelegram(\`\${job.title} @ \${job.company} (\${score.total}%) → \${REVIEW_URL}/\${job.id}\`);
  }
});`}
                </pre>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TOAST NOTIFICATION */}
      {toast && (
        <div className="fixed bottom-4 right-4 z-50 max-w-sm bg-slate-900 text-white px-3.5 py-2.5 rounded-lg shadow-lg border border-slate-700 flex items-center gap-2 text-xs">
          <span
            className={`w-2 h-2 rounded-full shrink-0 ${
              toast.tone === 'success'
                ? 'bg-emerald-400'
                : toast.tone === 'warning'
                ? 'bg-amber-400'
                : 'bg-blue-400'
            }`}
          />
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
}
