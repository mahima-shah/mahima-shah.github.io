(() => {
  // Use project slugs for examples. Empty arrays display plain text.
  const groups = {
    'Programming': {
      Python: ['sweet-creations', 'icu-mortality', 'dog-breed-classification', 'rag-reliability', 'search-engine', 'instagram-clone'],
      'C++': [], JavaScript: ['redpen', 'instagram-clone'], Swift: ['a2b'], SQL: ['sweet-creations', 'search-engine', 'instagram-clone'], 'HTML/CSS': ['instagram-clone']
    },
    'Software Engineering': {
      React: ['legal-lens', 'instagram-clone'], SwiftUI: ['a2b'], PyQt5: ['sweet-creations'], 'Node.js': ['redpen', 'legal-lens'], Flask: ['search-engine', 'instagram-clone'], 'REST APIs': ['search-engine', 'instagram-clone'],
      SQLite: ['sweet-creations', 'a2b', 'search-engine', 'instagram-clone'], Supabase: ['legal-lens'], Git: [], 'Office.js': ['redpen']
    },
    'AI & Data Science': {
      PyTorch: ['dog-breed-classification'], 'scikit-learn': ['icu-mortality'],
      Pandas: ['icu-mortality'], NumPy: ['icu-mortality', 'dog-breed-classification'],
      'Machine Learning': ['icu-mortality', 'dog-breed-classification'],
      RAG: ['rag-reliability'], 'LLM APIs': ['redpen', 'rag-reliability', 'legal-lens'], 'Model Evaluation': ['icu-mortality', 'dog-breed-classification', 'rag-reliability'],
      Matplotlib: ['icu-mortality'], 'Data Visualization': ['creative', 'rag-reliability']
    },
    'Product & UX': {
      Figma: ['a2b', 'a2ventures', 'vibenote'], 'User Research': ['a2ventures', 'a2b'],
      Interviews: ['a2ventures', 'a2b', 'sweet-creations'], Wireframing: ['a2b', 'sweet-creations'],
      Prototyping: ['a2ventures', 'vibenote', 'a2b'], 'Usability Testing': ['a2ventures', 'a2b'],
      'Interaction Design': ['vibenote', 'a2b', 'a2ventures', 'redpen', 'legal-lens'], 'Information Architecture': ['legal-lens']
    },
    'AI Tools & Workflows': {
      ChatGPT: [], Claude: ['redpen', 'rag-reliability'], 'OpenAI Codex': [], 'GitHub Copilot': [], Grok: [],
      'Prompt Engineering': ['redpen', 'rag-reliability'], 'AI-assisted Development': [], 'Agentic Workflows': []
    },
    'Creative Tools': {
      'Adobe Illustrator': ['graphic-design'], Photoshop: ['graphic-design'], InDesign: ['graphic-design'],
      Procreate: ['zines'], CapCut: ['podcasts'], 'Adobe Podcast': ['podcasts'],
      'Snap!': ['creative'], Suno: ['podcasts'], Canva: []
    },
    'Development & Productivity': {
      'VS Code': [], Xcode: [], GitHub: [], 'Jupyter Notebook': [], QGIS: ['a2b'],
      Excel: [], Notion: [], Overleaf: []
    }
  };

  function projectLink(project) {
    const link = document.createElement('a');
    link.href = project.slug + '.html';
    link.textContent = project.title;
    return link;
  }

  const approved = new Map(projects.map(p => [p.slug, p]));
  const list = document.querySelector('#skill-list');
  let active;

  function collapse() {
    if (!active) return;
    active.setAttribute('aria-expanded', 'false');
    document.getElementById(active.getAttribute('aria-controls')).hidden = true;
    active = null;
  }

  Object.entries(groups).forEach(([category, skills], index) => {
    const row = document.createElement('div');
    row.className = 'profile-row';
    const heading = document.createElement('h3');
    heading.textContent = category;
    const items = document.createElement('ul');
    const panel = document.createElement('li');
    panel.className = 'skill-examples';
    panel.id = 'examples-' + index;
    panel.hidden = true;
    for (const [skill, slugs] of Object.entries(skills)) {
      const matches = slugs.map(slug => approved.get(slug)).filter(Boolean);
      const item = document.createElement('li');
      items.append(item);
      if (!matches.length) {
        item.textContent = skill;
        continue;
      }
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = skill;
      button.setAttribute('aria-controls', panel.id);
      button.setAttribute('aria-expanded', 'false');
      item.append(button);
      button.addEventListener('click', () => {
        const toggleOff = active === button;
        collapse();
        if (toggleOff) return;
        active = button;
        button.setAttribute('aria-expanded', 'true');
        const label = document.createElement('strong');
        label.textContent = skill + ' projects';
        panel.replaceChildren(label, ...matches.map(projectLink));
        // Natural Tab order follows the active skill, even when the row wraps.
        item.after(panel);
        panel.hidden = false;
      });
    }
    if (items.querySelector('button')) items.append(panel);
    row.append(heading, items);
    list.append(row);
  });
  list.addEventListener('keydown', event => {
    if (active && event.key === 'Escape') {
      active.focus();
      collapse();
    }
  });
  document.querySelector('#skills').hidden = false;
})();
