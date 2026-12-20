// ============================================================================
// OMID/OS — centralized portfolio data (single source of truth)
// All facts are derived from Omid Erfanmanesh's CV (reference/OErfanmaneshCV.pdf).
// Do not invent facts. If a field is missing, mark it with a TODO comment.
// ============================================================================
(function (root, factory) {
    if (typeof define === 'function' && define.amd) {
        define([], factory);
    } else if (typeof module === 'object' && module.exports) {
        module.exports = factory();
    } else {
        root.OMID_OS = root.OMID_OS || {};
        root.OMID_OS.portfolio = factory();
    }
}(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    const VERSION = '1.1.1';

    const profile = {
        name: 'Omid Erfanmanesh',
        firstName: 'Omid',
        lastName: 'Erfanmanesh',
        title: 'AI Engineer',
        headline: 'AI Engineer • Data Scientist',
        tagline: "Production AI • LLMs • RAG • ML • Data Engineering",
        summary:
            'AI Engineer with 4+ years of experience building and deploying production AI systems ' +
            'across Generative AI, RAG, AI agents, computer vision and data engineering. ' +
            'Experienced in taking AI solutions from proof of concept to production on Azure, ' +
            'with applications spanning engineering knowledge systems, industrial computer vision ' +
            'and modern data platforms. Strong focus on reliable, maintainable AI systems that ' +
            'deliver measurable value in real-world environments.',
        location: 'Milan, Italy',
        residence: 'EU Long-Term Residence Permit (Italy)',
        email: 'o.erfanmanesh@gmail.com',
        phone: '+39 379 110 1911',
        linkedin: {
            handle: 'OmidErfanmanesh',
            url: 'https://www.linkedin.com/in/OmidErfanmanesh'
        },
        github: {
            handle: 'OmidErfanmanesh',
            url: 'https://github.com/OmidErfanmanesh'
        },
        website: 'https://omiderfanmanesh.ir/',
        languages: ['English', 'Persian (Farsi)', 'Italian'],
        // vetted, CV-backed professional labels only
        roles: ['AI Engineer', 'Data Scientist', 'Data Engineer'],
        focusAreas: [
            'Generative AI',
            'RAG',
            'AI agents',
            'Machine learning',
            'Data engineering',
            'Production AI systems'
        ]
    };

    const experience = [
        {
            id: 'brembo',
            company: 'Brembo S.p.A. (contract via Apply S.r.l.)',
            role: 'AI Engineer',
            start: '2026-07',
            end: '2026-11',
            current: false,
            type: 'contract',
            location: 'Italy',
            summary: 'Consolidated industrial image-processing and model-inference pipelines into a reusable data framework on Azure Databricks.',
            responsibilities: [
                'Consolidated three repositories with approximately 90% shared functionality into a single reusable framework for image processing and model inference.',
                'Designed a shared core packaged as a Python wheel, with independent Databricks Asset Bundles and configurations for each project.',
                'Migrated legacy code to the new architecture and resolved existing bugs during migration.',
                'Worked with Apache Spark, Delta Lake, Azure Event Hubs and Unity Catalog within the new framework.'
            ],
            stack: ['Python', 'Azure Databricks', 'Apache Spark', 'Delta Lake', 'Azure Event Hubs', 'Unity Catalog']
        },
        {
            id: 'bosch',
            company: 'VHIT S.p.A. (formerly Bosch Group, now part of Weifu Group)',
            role: 'AI Engineer',
            start: '2022',
            end: '2026-06',
            current: false,
            type: 'fulltime',
            location: 'Italy',
            summary: 'Shipped production AI systems for engineering knowledge and industrial computer vision.',
            responsibilities: [
                'Built an Azure-based RAG assistant used daily by about 50 engineers and operators for machine troubleshooting and training. Improved retrieval using hybrid search, reranking, query rewriting and chunk augmentation; manually validated about 100 answers against 50 PDFs.',
                'Replaced licensed scrap-detection software with a YOLO classifier (99% F1 on the test set, 250–300 images/day, €12,000 savings). Separately used OpenCV and binary masks to detect small cracks on hydraulic pump surfaces.',
                'Automated invoice data entry into Excel with OCR and LLMs; tested about 60 invoices from eight companies, reducing estimated processing time from 30–60 minutes to 5 minutes or less per invoice.',
                'Developed a Claude Sonnet agent for automated unit test generation, pull requests and CI execution with a review and correction loop; tested the workflow on company repositories.',
                'Co-developed a robotic arm with Bosch Rexroth, implementing motion planning, simulation and physical robot control with ROS 2 and MoveIt.'
            ],
            stack: ['Python', 'Azure', 'Azure OpenAI', 'Azure AI Search', 'Claude', 'RAG', 'Hybrid Search', 'YOLO', 'OpenCV', 'OCR', 'CI/CD', 'ROS 2', 'MoveIt']
        },
        {
            id: 'capgemini',
            company: 'Capgemini',
            role: 'Data Scientist (Master’s Thesis & Internship)',
            start: '2021',
            end: '2022',
            current: false,
            type: 'thesis',
            location: 'Italy',
            summary: null,
            responsibilities: [
                'Developed a U-Net model with a MobileNet backbone to identify safe emergency landing areas for drones using semantic segmentation.',
                'Reduced model size and inference latency through pruning and quantization for deployment on NVIDIA Jetson Nano. Used AWS SageMaker for training and data augmentation.'
            ],
            stack: ['Python', 'PyTorch / TensorFlow', 'AWS SageMaker', 'Jetson Nano', 'Pruning', 'Quantization', 'Semantic Segmentation']
        }
    ];

    const education = [
        {
            id: 'polito-msc',
            institution: 'Polytechnic University of Turin',
            degree: 'M.Sc. Data Science and Engineering',
            field: 'Data Science and Engineering',
            start: '2019',
            end: '2022',
            location: 'Turin, Italy'
        },
        {
            id: 'jahrom-bsc',
            institution: 'Jahrom University',
            degree: 'B.Sc. Information Technology Engineering',
            field: 'Information Technology Engineering',
            start: '2013',
            end: '2018',
            location: 'Jahrom, Iran'
        }
    ];

    const certifications = [
        {
            name: 'Azure Data Engineering (DP-203 Preparation)',
            issuer: 'Coursera',
            year: 2023
        }
    ];

    const projects = [
        {
            id: 'applygpt',
            name: 'ApplyGPTBot',
            category: 'AI / LLM / Multi-Agent',
            status: 'Live',
            start: null,
            end: null,
            summary:
                'A Telegram bot that helps international students understand Italian university and scholarship regulations.',
            description:
                'Uses graph-based RAG to capture relationships between regulatory articles, seven microservices and web search as a fallback when document retrieval is unavailable.',
            role: 'Solo builder — full stack',
            responsibilities: [
                'Built a Telegram bot (@ApplyGPTBot) for Italian regional scholarships.',
                'Reached 37 users; built an LLM evaluation suite using DeepEval and LLM-as-a-judge to identify and address retrieval issues in document tables.',
                'Owned the full stack: data ingestion, graph construction, agent orchestration and Telegram interface.'
            ],
            architecture: [
                'Telegram bot frontend',
                'Graph-based knowledge store',
                'Seven microservices',
                'Web search fallback'
            ],
            technologies: ['Python', 'LangChain', 'Graph-based retrieval', 'Multi-agent systems', 'Tavily', 'Telegram Bot API'],
            links: [
                { label: 'Telegram', url: 'https://t.me/ApplyGPTBot' }
            ]
        }
    ];

    const activities = [
        {
            id: 'draft-polito',
            organization: 'DRAFT PoliTO: UAV Student Competition Team',
            institution: 'Polytechnic University of Turin',
            role: 'AI Team Member',
            start: '2021',
            end: '2022',
            description:
                'Developed AI components for UAV autonomy (trajectory planning, obstacle detection, object recognition) using ROS, Gazebo and ArduPilot.',
            responsibilities: [
                'Developed AI components for UAV autonomy (trajectory planning, obstacle detection, and object recognition) using ROS, Gazebo, and ArduPilot.',
                'Worked alongside aerospace, software, and controls teammates to integrate perception and planning modules into simulated and real flight workflows.'
            ]
        }
    ];

    const skills = {
        'GenAI & LLMs': {
            items: [
                'RAG', 'Hybrid Retrieval', 'Reranking', 'Query Rewriting', 'Multi-Agent Systems',
                'LangChain', 'Graph-based Retrieval', 'LLM Evaluation (DeepEval)',
                'GPT-4 family (Azure OpenAI)', 'Claude', 'Cohere embeddings'
            ],
            category: 'ai'
        },
        'ML & Data Science': {
            items: [
                'PyTorch', 'TensorFlow', 'scikit-learn', 'Computer Vision', 'Anomaly Detection', 'Time-Series'
            ],
            category: 'ml'
        },
        'Programming': {
            items: [
                'Python (primary)', 'C++', 'SQL', 'Bash', 'Structured Text (PLC)'
            ],
            category: 'lang'
        },
        'Cloud & Data': {
            items: [
                'Microsoft Azure (App Service, AI Search, OpenAI, Data Factory, Databricks, Synapse, ML)',
                'Apache Spark', 'MySQL', 'MS SQL Server', 'MongoDB'
            ],
            category: 'data'
        },
        'MLOps & DevOps': {
            items: [
                'Docker', 'Git', 'CI/CD', 'Model Versioning', 'Experiment Tracking', 'Model Monitoring'
            ],
            category: 'mlops'
        }
    };

    const links = {
        email: 'mailto:o.erfanmanesh@gmail.com',
        linkedin: 'https://www.linkedin.com/in/OmidErfanmanesh',
        github: 'https://github.com/OmidErfanmanesh',
        cv: '/assets/cv/Omid_Erfanmanesh_CV.pdf',
        telegramBot: 'https://t.me/ApplyGPTBot'
    };

    // Virtual filesystem generated from the data above.
    function buildFileSystem() {
        const fs = {
            '~': {
                type: 'dir',
                children: {
                    'README.md': {
                        type: 'file',
                        content: `# OMID/OS v${VERSION}\n\nWelcome to the personal operating system of Omid Erfanmanesh.\n\nType 'help' to see available commands, or ask anything naturally.\n\nExample: "What kind of AI systems has Omid built?"`
                    },
                    'about.md': {
                        type: 'file',
                        content: `# About\n\n${profile.name}\n${profile.title}\n\n${profile.summary}\n\nLocation: ${profile.location}\nEmail: ${profile.email}\nLinkedIn: ${profile.linkedin.url}\nGitHub: ${profile.github.url}`
                    },
                    'contact.md': {
                        type: 'file',
                        content: `# Contact\n\nEmail: ${profile.email}\nPhone: ${profile.phone}\nLinkedIn: ${profile.linkedin.url}\nGitHub: ${profile.github.url}\nLocation: ${profile.location}`
                    },
                    'education.md': {
                        type: 'file',
                        content: education.map(e =>
                            `# ${e.degree}\n${e.institution}\n${e.start} — ${e.end || 'Present'}\n${e.location}`
                        ).join('\n\n')
                    },
                    'skills': { type: 'dir', children: {} },
                    'experience': { type: 'dir', children: {} },
                    'projects': { type: 'dir', children: {} },
                    'cv.pdf': { type: 'file', content: 'Binary file. Use the "cv" command to download it.', binary: true, url: links.cv },
                    'timeline.md': {
                        type: 'file',
                        content: generateTimelineMarkdown()
                    }
                }
            }
        };

        Object.entries(skills).forEach(([cat, data]) => {
            const slug = cat.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
            fs['~'].children['skills'].children[`${slug}.md`] = {
                type: 'file',
                content: `# ${cat}\n\n${data.items.map(i => `- ${i}`).join('\n')}`
            };
        });

        experience.forEach(exp => {
            const fileName = `${exp.id}.md`;
            fs['~'].children['experience'].children[fileName] = {
                type: 'file',
                content: experienceToMarkdown(exp)
            };
        });

        projects.forEach(p => {
            const fileName = `${p.id}.md`;
            fs['~'].children['projects'].children[fileName] = {
                type: 'file',
                content: projectToMarkdown(p)
            };
        });

        return fs;
    }

    function generateTimelineMarkdown() {
        const events = [];
        education.forEach(e => events.push({ year: e.end || e.start, label: `${e.degree}, ${e.institution}` }));
        experience.forEach(e => events.push({ year: e.end || e.start, label: `${e.role} at ${e.company}` }));
        activities.forEach(a => events.push({ year: a.end || a.start, label: `${a.role} — ${a.organization}` }));
        // sort by year desc
        events.sort((a, b) => String(b.year).localeCompare(String(a.year)));
        return '# Timeline\n\n' + events.map(ev => `## ${ev.year}\n${ev.label}`).join('\n\n');
    }

    function experienceToMarkdown(exp) {
        const lines = [
            `# ${exp.role}`,
            `## ${exp.company}`,
            `${exp.start} — ${exp.end || 'Present'}`,
            '',
            exp.summary,
            '',
            '## Responsibilities',
            ...exp.responsibilities.map(r => `- ${r}`),
            '',
            '## Stack',
            exp.stack.join(' · ')
        ];
        return lines.join('\n');
    }

    function projectToMarkdown(p) {
        const lines = [
            `# ${p.name}`,
            `**${p.category}**`,
            '',
            p.description,
            '',
            '## Role',
            p.role,
            '',
            '## Responsibilities',
            ...p.responsibilities.map(r => `- ${r}`),
            '',
            '## Technologies',
            p.technologies.join(' · '),
            '',
            '## Links',
            ...p.links.map(l => `- ${l.label}: ${l.url}`)
        ];
        return lines.join('\n');
    }

    // Flat text corpus for AI context retrieval (simple keyword search).
    function buildKnowledgeCorpus() {
        const chunks = [];
        chunks.push({
            id: 'profile',
            category: 'profile',
            text: `${profile.name}. ${profile.title}. ${profile.headline}. ${profile.summary}. Location: ${profile.location}. Email: ${profile.email}. LinkedIn: ${profile.linkedin.url}. GitHub: ${profile.github.url}.`
        });
        experience.forEach(exp => {
            chunks.push({
                id: `exp-${exp.id}`,
                category: 'experience',
                text: `${exp.role} at ${exp.company} (${exp.start} — ${exp.end || 'Present'}). ${exp.summary} ${exp.responsibilities.join(' ')} Stack: ${exp.stack.join(', ')}.`
            });
        });
        projects.forEach(p => {
            chunks.push({
                id: `proj-${p.id}`,
                category: 'projects',
                text: `${p.name}: ${p.summary} ${p.description} Role: ${p.role}. ${p.responsibilities.join(' ')} Technologies: ${p.technologies.join(', ')}.`
            });
        });
        Object.entries(skills).forEach(([cat, data]) => {
            chunks.push({
                id: `skill-${cat.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`.replace(/(^-|-$)/g, ''),
                category: 'skills',
                text: `${cat}: ${data.items.join(', ')}.`
            });
        });
        education.forEach(e => {
            chunks.push({
                id: `edu-${e.id}`,
                category: 'education',
                text: `${e.degree} at ${e.institution} (${e.start} — ${e.end || 'Present'}), ${e.location}.`
            });
        });
        activities.forEach(a => {
            chunks.push({
                id: `act-${a.id}`,
                category: 'activities',
                text: `${a.role} at ${a.organization} (${a.start} — ${a.end || 'Present'}). ${a.description}`
            });
        });
        return chunks;
    }

    return {
        VERSION,
        profile,
        experience,
        education,
        certifications,
        projects,
        activities,
        skills,
        links,
        fileSystem: buildFileSystem(),
        knowledgeCorpus: buildKnowledgeCorpus(),
        getExperienceById(id) { return experience.find(e => e.id === id) || null; },
        getProjectById(id) { return projects.find(p => p.id === id) || null; },
        getSkillCategory(name) { return skills[name] || null; }
    };
}));