const projects = [
  {
    "slug": "a2b",
    "filters": [
      "Engineering",
      "AI & Data",
      "Product Design"
    ],
    "summary": "Door-to-door navigation across campus.",
    "cover": {
      "layout": "screens",
      "before": "assets/projects/a2b/a2b-app-search.png",
      "after": "assets/projects/a2b/a2b-app-navigate.png"
    },
    "title": "A2B",
    "category": "Product & Systems",
    "description": "An iOS app that guides students between classrooms using connected indoor and outdoor routes, accessibility preferences and weather-aware route ranking.",
    "selectedTags": [
      "SwiftUI",
      "Graph Routing",
      "SQLite"
    ],
    "tags": [
      "iOS",
      "Graph Routing",
      "Embedded AI",
      "User Research"
    ],
    "image": "assets/projects/a2b/a2b-hero-screenshot.png",
    "selected": true,
    "featureOrder": 1
  },
  {
    "slug": "redpen",
    "filters": [
      "Engineering",
      "AI & Data"
    ],
    "summary": "Legal drafting tools for Word.",
    "cover": {
      "layout": "window"
    },
    "title": "Redpen",
    "category": "Full Stack Engineering",
    "description": "A Word add-in bringing AI-powered review, rewriting, simplification, and templating into a lawyer's live document, built around an independent suggested-changes engine that separates \"the AI thinks this should change\" from \"the document changes.\"",
    "tags": [
      "Office.js",
      "Node.js",
      "Claude API",
      "Express"
    ],
    "image": "assets/projects/redpen/redpen-review-findings-list.png",
    "selected": true,
    "featureOrder": 2
  },
  {
    "slug": "sweet-creations",
    "title": "Sweet Creations Bakery POS",
    "filters": [
      "Engineering",
      "Product Design"
    ],
    "summary": "A custom point-of-sale system built for a bakery.",
    "tags": [
      "Python",
      "PyQt5",
      "SQLite"
    ],
    "cover": {
      "layout": "bakery",
      "images": [
        "assets/projects/sweet-creations/billing.webp",
        "assets/projects/sweet-creations/inventory.webp",
        "assets/projects/sweet-creations/receipt.webp"
      ]
    }
  },
  {
    "slug": "rag-reliability",
    "title": "RAG Reliability",
    "filters": [
      "AI & Data",
      "Engineering"
    ],
    "summary": "Investigating uncertainty and reliability in AI-generated responses.",
    "tags": [
      "Python",
      "Claude API",
      "ChromaDB",
      "Sentence Transformers"
    ],
    "cover": {
      "layout": "artwork",
      "images": [
        "assets/projects/rag-reliability/clusters.svg"
      ]
    }
  },
  {
    "slug": "legal-lens",
    "title": "Legal Lens",
    "filters": [
      "Engineering",
      "Product Design"
    ],
    "summary": "AI-powered legal news discovery and summarization",
    "tags": [
      "React",
      "Supabase",
      "Gemini API"
    ],
    "cover": {
      "layout": "news",
      "images": [
        "assets/projects/legal-lens/home.webp",
        "assets/projects/legal-lens/reader.webp"
      ]
    }
  },
  {
    "slug": "a2ventures",
    "filters": [
      "Product Design"
    ],
    "summary": "A new Ann Arbor spot each week.",
    "cover": {
      "layout": "explore",
      "images": [
        "assets/projects/a2ventures/board-8.webp",
        "assets/projects/a2ventures/23.webp"
      ]
    },
    "title": "A2Ventures",
    "category": "UX Research & Design",
    "description": "A user-tested Figma prototype pairing a weekly Ann Arbor destination with rewards for visiting.",
    "tags": [
      "UX Research",
      "Figma",
      "Mobile Design"
    ]
  },
  {
    "slug": "search-engine",
    "filters": [
      "Engineering"
    ],
    "summary": "Search across 28,000 Wikipedia pages.",
    "cover": {
      "layout": "wordmark",
      "mark": "28K+",
      "caption": "Wikipedia pages",
      "tone": "search"
    },
    "title": "Search Engine",
    "category": "Systems Engineering",
    "description": "Explore a University of Michigan search engine project using MapReduce, a segmented inverted index, tf-idf and PageRank to search Wikipedia.",
    "tags": [
      "Python",
      "MapReduce",
      "Flask",
      "REST API"
    ]
  },
  {
    "slug": "vibenote",
    "filters": [
      "Product Design"
    ],
    "summary": "Add a personal note to a song from your watch.",
    "cover": {
      "layout": "artwork"
    },
    "image": "assets/projects/vibenote/cover.webp",
    "title": "VibeNote",
    "category": "Interaction Design",
    "description": "A Figma prototype for sharing a song with a short note or reacting to its album art on a smartwatch.",
    "tags": [
      "Interaction Design",
      "Figma",
      "Smartwatch UI"
    ]
  },
  {
    "slug": "icu-mortality",
    "filters": [
      "AI & Data"
    ],
    "summary": "Comparing ICU mortality models and choosing a decision threshold.",
    "cover": {
      "layout": "figure"
    },
    "image": "assets/projects/icu-mortality/outcomes.svg",
    "title": "ICU Mortality Prediction",
    "category": "Machine Learning",
    "description": "I compared models for in-hospital mortality and tuned a separate classifier for mortality within 30 days of discharge.",
    "tags": [
      "Python",
      "scikit-learn",
      "Feature Engineering",
      "Kernel Methods"
    ],
    "selected": true,
    "featureOrder": 3
  },
  {
    "slug": "dog-breed-classification",
    "filters": [
      "AI & Data"
    ],
    "summary": "Learning to distinguish Collies from Golden Retrievers.",
    "cover": {
      "layout": "figure",
      "tone": "dogs"
    },
    "image": "assets/projects/dog-breed-classification/transfer.svg",
    "title": "Dog Breed Classification",
    "category": "Machine Learning",
    "description": "I compared a baseline CNN, supervised transfer, a Vision Transformer and my own deeper CNN, focusing on the gap between validation and test scores.",
    "tags": [
      "PyTorch",
      "CNNs",
      "Transfer Learning",
      "Vision Transformers"
    ]
  },
  {
    "slug": "instagram-clone",
    "filters": [
      "Engineering"
    ],
    "summary": "A photo feed with likes and comments.",
    "cover": {
      "layout": "symbol",
      "caption": "Insta485",
      "tone": "photo"
    },
    "image": "assets/projects/instagram-clone/camera.svg",
    "title": "Instagram Clone",
    "category": "Full Stack Engineering",
    "description": "Explore Insta485, a University of Michigan photo-sharing project built with React, Flask, SQLite and a REST API for posts, likes and comments.",
    "tags": [
      "React",
      "Flask",
      "REST API",
      "AWS"
    ]
  },
  {
    "slug": "creative",
    "summary": "Eight experiments in geometry, sound and play.",
    "cover": {
      "layout": "artwork"
    },
    "title": "Computing for the Arts",
    "category": "Creative Computing",
    "description": "Eight individual projects in Snap!, from drawing with loops and filtering photographs to turning coffee scores into constellations and sound into a changing self-portrait.",
    "tags": [
      "Snap!",
      "Generative Art",
      "Interactive",
      "Sound Design"
    ],
    "creative": true,
    "image": "assets/creative/computing-for-arts/exhibition.webp"
  },
  {
    "slug": "zines",
    "featureTags": [
      "Procreate",
      "Editorial Design",
      "Zine Making"
    ],
    "summary": "Three handmade zines to flip through.",
    "cover": {
      "layout": "print",
      "before": "assets/creative/zines/monsoon1.jpg",
      "after": "assets/creative/zines/locked1.jpg"
    },
    "title": "Zines",
    "category": "Zine Making",
    "description": "Three handmade publications exploring everyday life in Somewhere in Between, escape rooms in Locked In and family memories in A Monsoon Wedding.",
    "tags": [
      "Zine Making",
      "Illustration",
      "Editorial",
      "Storytelling"
    ],
    "creative": true,
    "image": "assets/creative/zines/perzine1.jpg",
    "selected": true,
    "featureOrder": 4
  },
  {
    "slug": "graphic-design",
    "summary": "Nine studies in illustration, typography, collage and visual identity.",
    "cover": {
      "layout": "spread",
      "size": "wide",
      "images": [
        "assets/creative/graphic-design/graphic-shell.jpg",
        "assets/creative/graphic-design/team.webp",
        "assets/creative/graphic-design/home3.webp",
        "assets/creative/graphic-design/panda.webp"
      ]
    },
    "title": "Graphic Design",
    "category": "Graphic Design",
    "description": "Nine projects exploring Illustrator, InDesign, and Photoshop: a robot illustration, hand-built typography, a brand identity, an information poster about Mumbai, an editorial spread, a seashell portrait, a travel site mockup, a social impact poster, and a hand-drawn animation.",
    "tags": [
      "Illustrator",
      "InDesign",
      "Photoshop"
    ],
    "creative": true
  },
  {
    "slug": "podcasts",
    "title": "Podcasts",
    "summary": "Stories and explorations told through audio.",
    "tags": [
      "Writing",
      "Audio Production",
      "Storytelling"
    ],
    "creative": true,
    "cover": {
      "layout": "records",
      "images": [
        "assets/creative/podcasts/serial.webp",
        "assets/creative/podcasts/episode2.webp",
        "assets/creative/podcasts/episode3.webp"
      ]
    }
  },
  {
    "slug": "personal-prints",
    "title": "Personal Prints",
    "summary": "Album-inspired artwork, portraits and personal memories reimagined as posters.",
    "tags": [
      "Digital Art",
      "Photo Editing",
      "Poster Design"
    ],
    "creative": true,
    "cover": {
      "layout": "type",
      "tone": "butter",
      "caption": "In progress"
    },
    "prints": [],
    "inProgress": true
  }
];


const listing = document.querySelector('[data-list]');
const collection = listing?.dataset.list;

function galleryCard(project) {
  const link = document.createElement('a');
  link.href = project.slug + '.html';
  link.className = 'gallery-card';

  const frame = document.createElement('div');
  frame.className = 'gallery-cover';
  frame.setAttribute('aria-hidden', 'true');
  const artwork = document.createElement('div');
  artwork.className = 'gallery-artwork';
  frame.append(artwork);
  // Audio and video collections can use their cover art here and play on the linked page.
  const cover = project.cover || { layout: project.creative ? 'artwork' : 'window' };
  if (collection === 'creative' && cover.size) link.dataset.size = cover.size;
  frame.dataset.layout = cover.layout;
  if (cover.tone) frame.dataset.tone = cover.tone;
  if (cover.layout === 'wordmark' || cover.layout === 'type') {
    const mark = document.createElement('span');
    mark.textContent = cover.mark || project.title;
    artwork.append(mark);
  } else {
    const images = cover.images || [cover.before, project.image, cover.after].filter(Boolean);
    for (const src of images) {
      const image = document.createElement('img');
      image.src = src;
      image.alt = '';
      image.loading = 'lazy';
      artwork.append(image);
    }
  }
  if (cover.caption) {
    const caption = document.createElement('small');
    caption.textContent = cover.caption;
    artwork.append(caption);
  }
  const name = document.createElement(collection === 'selected' ? 'h3' : 'h2');
  name.textContent = project.title;
  if (project.inProgress || project.draft) name.setAttribute('aria-label', project.title + ' — in progress');
  const summary = document.createElement('p');
  summary.textContent = project.summary || project.category;
  const skills = document.createElement('small');
  const selectedTags = collection === 'selected' && project.selectedTags;
  skills.textContent = (selectedTags || project.featureTags || project.tags.slice(0, 3)).join(' · ');
  link.append(frame, name, summary, skills);
  return link;
}

// Sort only the homepage selection, preserving the catalog order elsewhere.
const entries = collection === 'selected'
  ? projects.filter(project => project.selected)
      .sort((a, b) => (a.featureOrder ?? Infinity) - (b.featureOrder ?? Infinity))
  : projects.filter(project => collection === 'all' ? !project.creative : project[collection]);

const cards = entries.map(galleryCard);
listing?.append(...cards);
if (collection === 'all') setupFilters(cards);

function setupFilters(cards) {
  const controls = document.querySelector('.work-filters');
  const status = document.querySelector('.filter-status');
  const categories = ['All', ...new Set(entries.flatMap(project => project.filters))];

  for (const category of categories) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = category;
    button.setAttribute('aria-controls', listing.id);
    button.setAttribute('aria-pressed', category === 'All');
    button.addEventListener('click', () => {
      if (button.getAttribute('aria-pressed') === 'true') return;
      for (const option of controls.children) {
        option.setAttribute('aria-pressed', option === button);
      }
      let count = 0;
      cards.forEach((card, index) => {
        card.hidden = category !== 'All' && !entries[index].filters.includes(category);
        if (!card.hidden) count++;
      });
      status.textContent = count + (count === 1 ? ' project' : ' projects') + ' shown';
    });
    controls.append(button);
  }
}
