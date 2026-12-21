/* site data, shared by every page */
const ROLE_META = {
  research: {label:'Research Analyst',            phrase:'research analyst',          cls:'dot-research', desc:['Literature Review','Multi-source Research','Fact Verification','Research Documentation']},
  analyst:  {label:'Data & Statistical Analysis', phrase:'data analyst',              cls:'dot-analyst',  desc:['Hypothesis Testing','A/B Testing','Forecasting','SQL','Power BI']},
  ai:       {label:'AI Research & Evaluation',    phrase:'AI research &amp; evaluation analyst', cls:'dot-ai', desc:['LLM Evaluation','RAG Evaluation','Factual Grounding','Prompt Evaluation']}
};
const SKILLS = [
  ['Primary/Secondary Research',['research']],['Literature Review',['research']],['Multi-source Research',['research']],
  ['Fact Verification',['research','ai']],['Technical Research',['research','ai']],['Documentation',['research','analyst','ai']],
  ['Hypothesis & A/B Testing',['analyst','research']],['Forecasting',['analyst','research']],['Python · SQL',['analyst','research','ai']],
  ['Excel · Power BI · Tableau',['analyst']],
  ['LLM / RAG Evaluation',['ai']],['Prompt Evaluation',['ai']],['LangChain · LlamaIndex',['ai']],['GPT · Gemini · Groq · Cohere',['ai']]
];
const STACK = [
  ['python','Python'],['pandas','Pandas'],['numpy','NumPy'],['jupyter','Jupyter'],['googlecolab','Colab'],
  ['mysql','MySQL'],['postgresql','PostgreSQL'],['plotly','Plotly'],['scikitlearn','scikit-learn'],
  ['tensorflow','TensorFlow'],['langchain','LangChain'],['huggingface','Hugging Face'],
  ['kaggle','Kaggle'],['github','GitHub']
];
const EXP = {
  research:[
    'Researched and <b>cross-referenced technical, clinical and regulatory sources</b> behind healthcare knowledge systems.',
    'Documented <b>discrepancies</b> between sources and system outputs, noting what could and couldn\u2019t be confirmed.',
    'Validated <b>800+ enterprise automation workflows</b> built on n8n, recording logic errors, edge cases and their causes.',
    'Turned automation requirements from other teams into <b>working, documented workflows</b>.'
  ],
  analyst:[
    'Validated <b>800+ enterprise automation workflows</b> built on n8n, catching logic errors, edge cases and <b>data inconsistencies</b> before deployment.',
    'Built <b>KPI reporting</b> to measure LLM application performance for stakeholders.',
    'Translated system behaviour into <b>clear findings</b> for the product team.',
    'Audited RAG retrieval quality and documented <b>data-quality issues</b>.'
  ],
  ai:[
    'Built and validated <b>RAG pipelines</b> with LangChain, LlamaIndex and Pinecone, improving retrieval accuracy for enterprise knowledge-base queries.',
    'Validated <b>model outputs against source documents</b> instead of accepting them at face value, flagging unsupported claims.',
    'Developed and tested AI application components with <b>Flask and AWS</b>, connecting LLM outputs to downstream business systems.',
    'Validated <b>800+ n8n automation workflows</b> before deployment, refining prompts for reliability.'
  ]
};
const PROJECTS = [
 {
  "slug": "google-merch-funnel",
  "short": "Merch Funnel",
  "emoji": "🛒",
  "primary": "analyst",
  "roles": [
   "analyst",
   "research"
  ],
  "title": "Google Merch Store: Funnel, Channel & Retention",
  "category": "Product Analytics",
  "stat": "1 in 2",
  "statcap": "shoppers who start checkout never finish"
 },
 {
  "slug": "zepto-teardown",
  "short": "Zepto",
  "emoji": "🧾",
  "primary": "analyst",
  "roles": [
   "analyst",
   "research"
  ],
  "title": "Zepto Product Teardown: Why Small Orders Struggle at Checkout",
  "category": "Product Teardown",
  "stat": "₹119 → ₹167",
  "statcap": "the same small basket, before and after fees"
 },
 {
  "slug": "zomato-ai-analyst",
  "short": "Zomato AI",
  "emoji": "🍽️",
  "primary": "ai",
  "roles": [
   "ai",
   "analyst"
  ],
  "title": "Zomato AI Analyst: Plain-English Questions to SQL",
  "category": "AI Analytics Tool",
  "stat": "37, not 15",
  "statcap": "what testing caught in the AI’s own summary"
 },
 {
  "slug": "orma",
  "short": "Orma",
  "emoji": "📞",
  "primary": "research",
  "roles": [
   "research",
   "ai"
  ],
  "title": "Orma: A Voice-First Medicine Record for Elders",
  "category": "Voice Product",
  "stat": "Top 500",
  "statcap": "finalist, India Runs on Voice Grand Finale"
 },
 {
  "slug": "ev-air-quality",
  "short": "EV & Air",
  "emoji": "⚡",
  "primary": "research",
  "roles": [
   "research",
   "analyst"
  ],
  "title": "EV Adoption & Air Quality Analysis",
  "category": "Research & Forecasting",
  "stat": "3",
  "statcap": "policy scenarios forecast"
 },
 {
  "slug": "ab-testing",
  "short": "A/B Test",
  "emoji": "📊",
  "primary": "analyst",
  "roles": [
   "analyst",
   "research"
  ],
  "title": "A/B Testing for Conversion Optimization",
  "category": "Experimentation",
  "stat": "A / B",
  "statcap": "two-proportion z-test on conversion"
 },
 {
  "slug": "parkinsons-handwriting",
  "short": "Parkinson’s",
  "emoji": "🧠",
  "primary": "ai",
  "roles": [
   "ai",
   "research",
   "analyst"
  ],
  "title": "Handwriting-Based Parkinson’s Detection",
  "category": "ML Research",
  "stat": "97.47%",
  "statcap": "accuracy · AUC 0.989"
 }
];
function roleRank(p,role){ if(p.primary===role) return 0; if(p.roles.includes(role)) return 1+p.roles.indexOf(role)*0.1; return 5; }
window.MKDATA={ROLE_META,SKILLS,STACK,EXP,PROJECTS,roleRank};
