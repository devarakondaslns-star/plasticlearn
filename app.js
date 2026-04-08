/**  --- PLASTILEARN CORE UTILS --- **/

// Data structure available from data.js
const db = plastilearnData;

// State management
let state = {
  theme: localStorage.getItem('theme') || 'light',
  watched: JSON.parse(localStorage.getItem('watched')) || [],
  points: parseInt(localStorage.getItem('points')) || 0,
  bookmarks: JSON.parse(localStorage.getItem('bookmarks')) || []
};

// Update State
function saveState() {
  localStorage.setItem('theme', state.theme);
  localStorage.setItem('watched', JSON.stringify(state.watched));
  localStorage.setItem('points', state.points);
  localStorage.setItem('bookmarks', JSON.stringify(state.bookmarks));
  updateUI();
}

// Utility to convert Youtube URL to Embed
function getYoutubeEmbedUrl(url) {
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
  const match = url.match(regExp);
  return (match && match[2].length === 11) ? `https://www.youtube.com/embed/${match[2]}` : null;
}

/** --- INITIALIZATION --- **/
document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  initSidebar();
  initSearch();
  initRouter();
  
  // Mobile menu handlers
  document.getElementById('mobile-menu-open').addEventListener('click', toggleMobileMenu);
  document.getElementById('mobile-menu-close').addEventListener('click', toggleMobileMenu);
  document.getElementById('sidebar-overlay').addEventListener('click', toggleMobileMenu);
  
  // Theme toggle
  document.getElementById('theme-toggle').addEventListener('click', () => {
    state.theme = state.theme === 'light' ? 'dark' : 'light';
    initTheme();
    saveState();
  });
});

function initTheme() {
  if (state.theme === 'dark') {
    document.body.classList.remove('theme-light');
    document.body.classList.add('theme-dark');
  } else {
    document.body.classList.remove('theme-dark');
    document.body.classList.add('theme-light');
  }
}

function updateUI() {
  document.getElementById('user-points').innerText = `${state.points} pts`;
}

function toggleMobileMenu() {
  document.getElementById('sidebar').classList.toggle('open');
  document.getElementById('sidebar-overlay').classList.toggle('open');
}

/** --- SIDEBAR RENDER --- **/
function initSidebar() {
  const navContainer = document.getElementById('sidebar-nav');
  navContainer.innerHTML = '';
  
  db.categories.forEach(cat => {
    const a = document.createElement('a');
    a.href = `#category/${cat.id}`;
    a.className = 'nav-item';
    a.innerHTML = `<i data-lucide="${cat.icon}"></i> <span>${cat.label}</span>`;
    navContainer.appendChild(a);
  });
  
  const linksContainer = document.getElementById('sidebar-links');
  linksContainer.innerHTML = '';
  db.links.forEach(link => {
    const a = document.createElement('a');
    a.href = `#${link.id}`;
    a.className = 'nav-item';
    a.innerHTML = `<i data-lucide="${link.icon}"></i> <span>${link.label}</span>`;
    linksContainer.appendChild(a);
  });
  
  lucide.createIcons();
}

/** --- SEARCH LOGIC --- **/
function initSearch() {
  const input = document.getElementById('smart-search');
  const dropdown = document.getElementById('search-results');
  
  input.addEventListener('input', (e) => {
    const query = e.target.value.toLowerCase();
    if(query.length < 2) {
      dropdown.classList.add('hidden');
      return;
    }
    
    const results = db.modules.filter(m => m.title.toLowerCase().includes(query) || m.description.toLowerCase().includes(query));
    
    dropdown.innerHTML = '';
    if(results.length > 0) {
      dropdown.classList.remove('hidden');
      results.slice(0, 5).forEach(m => {
        const div = document.createElement('div');
        div.className = 'search-item';
        const icon = m.type === 'video' ? 'video' : 'file-text';
        div.innerHTML = `<i data-lucide="${icon}"></i> <div><strong>${m.title}</strong><br><small>${m.category}</small></div>`;
        div.onclick = () => {
          window.location.hash = m.type === 'video' ? `module/${m.id}` : `article/${m.id}`;
          dropdown.classList.add('hidden');
          input.value = '';
        };
        dropdown.appendChild(div);
      });
      lucide.createIcons();
    } else {
      dropdown.classList.add('hidden');
    }
  });

  document.addEventListener('click', (e) => {
    if(!e.target.closest('.search-bar')) {
      dropdown.classList.add('hidden');
    }
  });
}

/** --- ROUTER --- **/
function initRouter() {
  window.addEventListener('hashchange', handleRoute);
  
  // Initial route
  if (!window.location.hash) {
    window.location.hash = '#home';
  } else {
    handleRoute();
  }
}

function handleRoute() {
  const hash = window.location.hash.slice(1);
  const parts = hash.split('/');
  
  updateSidebarActive(hash);
  updateUI();
  
  const content = document.getElementById('content');
  content.innerHTML = ''; // Clear DOM
  
  window.scrollTo(0, 0);

  if (parts[0] === 'home' || (parts[0] === 'category' && parts[1] === 'intro')) {
    renderHome(content);
  } else if (parts[0] === 'universe' || (parts[0] === 'category' && parts[1] === 'universe')) {
    renderUniverse(content);
  } else if (parts[0] === 'spaces' || (parts[0] === 'category' && parts[1] === 'spaces')) {
    renderSpaces(content);
  } else if (parts[0] === 'build' || (parts[0] === 'category' && parts[1] === 'build')) {
    renderBuild(content);
  } else if (parts[0] === 'collect' || (parts[0] === 'category' && parts[1] === 'collect')) {
    renderCollect(content);
  } else if (parts[0] === 'create' || (parts[0] === 'category' && parts[1] === 'create')) {
    renderCreate(content);
  } else if (parts[0] === 'business' || (parts[0] === 'category' && parts[1] === 'business')) {
    renderBusiness(content);
  } else if (parts[0] === 'category') {
    renderCategory(content, parts[1]);
  } else if (parts[0] === 'module') {
    renderModule(content, parts[1]);
  } else if (parts[0] === 'dashboard') {
    renderDashboard(content);
  } else if (parts[0] === 'article') {
    renderArticleRedirect(parts[1]); // Helper for external articles
  } else if (parts[0] === 'questions') {
    renderQuestions(content);
  } else {
    content.className = 'content-area fade-in';
    content.innerHTML = `<div class="rich-section" style="text-align:center; padding: 64px 24px; margin-top: 40px;"><h2><i data-lucide="wrench"></i> Under Construction</h2><p style="color:var(--text-muted); font-size:1.1rem;">This section is currently being developed. Check back soon!</p></div>`;
  }
  
  lucide.createIcons();
}

function updateSidebarActive(hash) {
  document.querySelectorAll('.sidebar .nav-item').forEach(el => {
    el.classList.remove('active');
    if (el.getAttribute('href') === `#${hash}`) {
      el.classList.add('active');
    }
  });
}

/** --- VIEWS --- **/

function renderCourseCard(module) {
  const isInternal = module.type === 'video' || module.type === 'rich-lesson';
  const tagColorClass = isInternal ? '' : 'article';
  const icon = isInternal ? 'play-circle' : 'external-link';
  const link = isInternal ? `#module/${module.id}` : module.url;
  const target = isInternal ? '' : 'target="_blank"';
  
  // thumbnail fallback
  const thumb = module.thumbnail || 'https://images.unsplash.com/photo-1532996122724-e3c354a0b1bc?auto=format&fit=crop&w=600&q=80';

  return `
    <a href="${link}" ${target} class="course-card">
      <div class="card-img-wrapper">
        <img src="${thumb}" alt="${module.title}" class="card-img">
        ${isInternal ? `<div class="play-overlay"><i data-lucide="play" style="width:24px;height:24px;fill:white"></i></div>` : ''}
      </div>
      <div class="card-content">
        <span class="card-tag ${tagColorClass}">${module.type === 'rich-lesson' ? 'Interactive Lesson' : module.type}</span>
        <h3 class="card-title">${module.title}</h3>
        <p class="card-desc">${module.description}</p>
        <div class="card-footer">
          <span style="display:flex;align-items:center;gap:6px;font-size:0.9rem;font-weight:600;color:var(--primary-color)">
            <i data-lucide="${icon}" style="width:16px;height:16px;"></i>
            ${isInternal ? 'Start Lesson' : 'Read Article'}
          </span>
          ${state.watched.includes(module.id) ? `<i data-lucide="check-circle" style="color:var(--primary-color);"></i>` : ''}
        </div>
      </div>
    </a>
  `;
}

function renderHome(container) {
  container.className = 'content-area fade-in';
  
  let html = `
    <!-- HERO SECTION -->
    <div class="hero">
      <div class="hero-content">
        <h1>Welcome to PlastiLearn – Learn, Build, and Transform Plastic Waste</h1>
        <div style="font-size: 1.25rem; color: var(--text-main); margin-bottom: 24px; font-weight: 500; font-style: italic;">"The place where people meet, share and collaborate to tackle the plastic waste problem."</div>
        <p>PlastiLearn is a modern learning platform designed to teach users everything about plastic — from basics to advanced recycling techniques. It empowers individuals to turn plastic waste into valuable resources through knowledge, tools, and community collaboration.</p>
        <div style="margin-top: 32px; display: flex; gap: 16px; flex-wrap: wrap;">
          <a href="#category/plastic" class="btn btn-primary">Start Learning <i data-lucide="arrow-right"></i></a>
          <a href="#category/plastic" class="btn btn-secondary">Explore Plastic Types</a>
          <a href="https://community.preciousplastic.com/" target="_blank" class="btn btn-secondary">Join Community <i data-lucide="external-link"></i></a>
        </div>
      </div>
    </div>
    
    <div class="rich-lesson-container" style="max-width: 900px; margin: 0 auto; padding-top: 24px;">
      
      <!-- SECTION 1: INTRODUCTION TO PLASTIC -->
      <div class="rich-section">
        <h2>1. Introduction to Plastic</h2>
        <p style="font-size: 1.1rem; color: var(--text-muted); margin-bottom: 16px;">What is plastic, where does it come from, and why is it used everywhere?</p>
        <ul class="rich-list">
          <li>Plastic is derived mainly from <strong>petroleum</strong>.</li>
          <li>It is primarily made of <strong>polymers</strong> (long chains of molecules).</li>
          <li>It is extremely lightweight, highly durable, and incredibly versatile.</li>
          <li>Used everywhere: packaging, electronics, construction, and modern medicine.</li>
        </ul>
        <div class="stats-highlight" style="font-size: 1.2rem; padding: 24px; margin-top: 32px;">
          "Plastic is one of the most widely used materials on Earth due to its flexibility and low cost."
        </div>
      </div>

      <!-- SECTION 2: TYPES OF PLASTIC -->
      <div class="rich-section">
        <h2>2. Categories of Plastic</h2>
        <p style="margin-bottom: 16px;">There are two primary structural categories of plastics you need to know:</p>
        <div style="display: flex; gap: 24px; flex-wrap: wrap;">
          <div style="flex: 1; min-width: 250px; background: rgba(16, 185, 129, 0.05); padding: 24px; border-radius: var(--radius-md); border: 1px solid rgba(16, 185, 129, 0.3);">
            <h4 style="color: var(--primary-color); margin-bottom: 12px; display: flex; align-items: center; gap: 8px;"><i data-lucide="recycle"></i> Thermoplastics</h4>
            <ul class="rich-list" style="margin-bottom:0;">
              <li>Can be melted and reused multiple times</li>
              <li>Highly Recyclable structure</li>
              <li>Examples: PET, HDPE, PP</li>
            </ul>
          </div>
          <div style="flex: 1; min-width: 250px; background: rgba(239, 68, 68, 0.05); padding: 24px; border-radius: var(--radius-md); border: 1px solid rgba(239, 68, 68, 0.3);">
            <h4 style="color: #ef4444; margin-bottom: 12px; display: flex; align-items: center; gap: 8px;"><i data-lucide="x-octagon"></i> Thermosets</h4>
            <ul class="rich-list" style="margin-bottom:0;">
              <li>Cannot be remelted</li>
              <li>Completely Non-recyclable by melting</li>
              <li>Takes on a permanent structure after heating</li>
            </ul>
          </div>
        </div>
      </div>

      <!-- SECTION 3: COMMON PLASTIC TYPES -->
      <div class="rich-section">
        <h2>3. Common Plastic Types</h2>
        <p>Learn to identify plastic types in your daily life. But first, remember this crucial rule:</p>
        
        <div class="warning-banner" style="margin-top: 24px; margin-bottom: 32px;">
          <i data-lucide="alert-triangle"></i>
          <div><h4>Never mix different types of plastic</h4><p style="margin:0;color:var(--text-main);">It permanently reduces material quality and makes recycling completely difficult or impossible.</p></div>
        </div>

        <div class="plastic-types-grid">
          <div class="plastic-type-card">
            <div class="type-header"><span class="type-name">PET (1)</span></div>
            <p><strong>Used in:</strong> Water bottles</p>
            <p style="font-size: 0.9rem; color: var(--text-muted);"><i data-lucide="info" style="width:14px; display:inline; vertical-align:text-bottom;"></i> Transparent and strong</p>
          </div>
          <div class="plastic-type-card">
            <div class="type-header"><span class="type-name">HDPE (2)</span> <span class="safety-badge safe">Safe</span></div>
            <p><strong>Used in:</strong> Milk bottles, containers</p>
            <p style="font-size: 0.9rem; color: var(--text-muted);"><i data-lucide="info" style="width:14px; display:inline; vertical-align:text-bottom;"></i> Safe and easy to recycle</p>
          </div>
          <div class="plastic-type-card">
            <div class="type-header"><span class="type-name">PVC (3)</span> <span class="safety-badge unsafe">Unsafe</span></div>
            <p><strong>Used in:</strong> Pipes</p>
            <p style="font-size: 0.9rem; color: var(--text-muted);"><i data-lucide="alert-circle" style="width:14px; display:inline; vertical-align:text-bottom; color: #b91c1c;"></i> Toxic fumes when heated</p>
          </div>
          <div class="plastic-type-card">
            <div class="type-header"><span class="type-name">LDPE (4)</span></div>
            <p><strong>Used in:</strong> Plastic bags</p>
            <p style="font-size: 0.9rem; color: var(--text-muted);"><i data-lucide="info" style="width:14px; display:inline; vertical-align:text-bottom;"></i> Flexible and soft</p>
          </div>
          <div class="plastic-type-card">
            <div class="type-header"><span class="type-name">PP (5)</span> <span class="safety-badge safe">Best</span></div>
            <p><strong>Used in:</strong> Food containers</p>
            <p style="font-size: 0.9rem; color: var(--text-muted);"><i data-lucide="star" style="width:14px; display:inline; vertical-align:text-bottom;"></i> Best plastic for beginners</p>
          </div>
          <div class="plastic-type-card">
            <div class="type-header"><span class="type-name">PS (6)</span> <span class="safety-badge warning">Warning</span></div>
            <p><strong>Used in:</strong> Cups, foam packaging</p>
            <p style="font-size: 0.9rem; color: var(--text-muted);"><i data-lucide="alert-circle" style="width:14px; display:inline; vertical-align:text-bottom; color: #b45309;"></i> Produces fumes</p>
          </div>
          <div class="plastic-type-card">
            <div class="type-header"><span class="type-name">MIX (7)</span> <span class="safety-badge unsafe">Avoid</span></div>
            <p><strong>Used in:</strong> Any mixed plastics</p>
            <p style="font-size: 0.9rem; color: var(--text-muted);"><i data-lucide="x-circle" style="width:14px; display:inline; vertical-align:text-bottom; color: #b91c1c;"></i> Extremely hard to recycle</p>
          </div>
        </div>
      </div>

      <!-- SECTION 4: WHY PLASTIC IS A PROBLEM -->
      <!-- SECTION 5: WHY RECYCLING MATTERS -->
      <div style="display: flex; gap: 32px; flex-wrap: wrap; margin-bottom: 32px;">
        <div class="rich-section" style="flex: 1; margin-bottom: 0; min-width: 300px;">
          <h2>4. The Problem</h2>
          <ul class="rich-list">
            <li>Takes <strong>500+ years</strong> to decompose</li>
            <li>Globally, <strong>less than 10%</strong> is actually recycled</li>
            <li>Causes massive pollution across oceans and land</li>
            <li>Directly harms wildlife and ecosystems</li>
          </ul>
        </div>
        <div class="rich-section" style="flex: 1; margin-bottom: 0; min-width: 300px;">
          <h2>5. Why Recycling Matters</h2>
          <ul class="rich-list">
            <li>Dramatically reduces plastic pollution</li>
            <li>Saves and conserves raw natural resources</li>
            <li>Creates completely new, sustainable products</li>
            <li>Opens immense new robust business opportunities</li>
          </ul>
        </div>
      </div>

      <!-- VIDEO SECTION -->
      <div class="rich-section" style="text-align: center;">
        <h2>Featured Video Lesson</h2>
        <p style="color: var(--text-muted); font-size: 1.1rem; margin-bottom: 24px;">Learn the fundamentals of plastic and its impact on our world.</p>
        <div class="video-container">
          <iframe src="https://www.youtube.com/embed/V81gqR6q9pI" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope;" allowfullscreen></iframe>
        </div>
      </div>
      
    </div>
  `;
  container.innerHTML = html;
}

function renderCategory(container, catId) {
  container.className = 'content-area fade-in';
  const cat = db.categories.find(c => c.id === catId);
  const modules = db.modules.filter(m => m.category === catId);
  
  let html = `
    <h1 class="section-title" style="font-size: 2.5rem;"><i data-lucide="${cat ? cat.icon : 'folder'}"></i> ${cat ? cat.label : 'Category'}</h1>
    <p style="color:var(--text-muted);margin-bottom:40px;font-size:1.1rem">Explore all resources related to ${cat ? cat.label.toLowerCase() : 'this topic'}.</p>
    
    <div class="courses-grid">
  `;
  
  if(modules.length === 0) {
    html += `<div style="grid-column: 1 / -1; padding: 40px; text-align: center; border: 1px dashed var(--border-color); border-radius: var(--radius-lg); color: var(--text-muted);">No modules found for this category yet.</div>`;
  } else {
    modules.forEach(m => { html += renderCourseCard(m); });
  }
  
  html += `</div>`;
  container.innerHTML = html;
}

function renderModule(container, modId) {
  container.className = 'content-area fade-in';
  const module = db.modules.find(m => m.id === modId);
  
  if(!module) {
    container.innerHTML = `<h1>Module not found</h1>`;
    return;
  }
  
  if (module.type === 'rich-lesson') {
    renderRichLesson(container, module);
    return;
  }

  // Track progress instantly for demo purposes
  if (!state.watched.includes(module.id) && module.type === 'video') {
    state.watched.push(module.id);
    state.points += 50;
    saveState();
  }

  const embedUrl = getYoutubeEmbedUrl(module.url);
  const isBookmarked = state.bookmarks.includes(module.id);
  
  let html = `
    <div class="module-header">
      <a href="#category/${module.category}" style="color:var(--primary-color);font-weight:600;display:flex;align-items:center;gap:6px;margin-bottom:16px">
        <i data-lucide="arrow-left" style="width:16px;"></i> Back to ${module.category}
      </a>
      <h1 style="font-size: 2.5rem;">${module.title}</h1>
      <div class="module-meta">
        <span style="display:flex;align-items:center;gap:6px"><i data-lucide="folder" style="width:16px;"></i> ${module.category}</span>
        <span style="display:flex;align-items:center;gap:6px"><i data-lucide="video" style="width:16px;"></i> Video Lesson</span>
      </div>
    </div>
    
    <div class="video-container">
      <iframe src="${embedUrl}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>
    </div>
    
    <div class="module-description">
      <div style="display:flex;justify-content:space-between;align-items:flex-start">
        <div>
          <h2 style="margin-bottom:16px;font-size:1.5rem">About this lesson</h2>
          <p style="font-size:1.1rem;color:var(--text-muted)">${module.description}</p>
        </div>
        <button onclick="app.toggleBookmark('${module.id}')" class="btn" style="border:1px solid var(--border-color); color: ${isBookmarked ? 'var(--primary-color)' : 'inherit'}">
          <i data-lucide="bookmark" style="${isBookmarked ? 'fill:var(--primary-color)' : ''}"></i> ${isBookmarked ? 'Saved' : 'Save'}
        </button>
      </div>
      
      <div class="module-actions">
        <a href="${module.url}" target="_blank" class="btn btn-secondary"><i data-lucide="youtube"></i> Watch on YouTube</a>
      </div>
    </div>
  `;
  container.innerHTML = html;
}

function renderArticleRedirect(modId) {
  const module = db.modules.find(m => m.id === modId);
  if(module) {
    if (!state.watched.includes(module.id)) {
      state.watched.push(module.id);
      state.points += 25;
      saveState();
    }
    window.location.hash = `category/${module.category}`;
    window.open(module.url, '_blank');
  }
}

function renderRichLesson(container, module) {
  if (!state.watched.includes(module.id)) {
    state.watched.push(module.id);
    state.points += 75; // Rich lessons get more points
    saveState();
  }

  const embedUrl = getYoutubeEmbedUrl(module.url);
  const isBookmarked = state.bookmarks.includes(module.id);
  
  let contentHtml = '';
  
  if (module.id === 'plastic-basics') {
    contentHtml = `
      <div class="rich-section">
        <h2>The Basics of Plastic</h2>
        <div class="subtitle">Let's start from the beginning.</div>
        
        <h3>Introduction</h3>
        <p>Plastic is made from <strong>petroleum</strong>. It is fundamentally made of <strong>polymers</strong> (long chains of molecules) which makes it incredibly durable and widely used in modern society.</p>
        <p>However, because of its chemical structure, it takes hundreds of years to decompose, making it severely harmful to the environment when not managed properly. Alarmingly, <strong>less than 10% is recycled globally</strong>.</p>
        
        <div class="stats-highlight">We produce over 300 million tonnes of plastic every year</div>
        
        <h3>Core Concepts</h3>
        <ul class="rich-list">
          <li><strong>Definition & Origin:</strong> Synthetic polymers derived from petrochemicals.</li>
          <li><strong>Usefulness:</strong> Cheap, lightweight, durable, and highly malleable.</li>
          <li><strong>Environmental Problem:</strong> Non-biodegradable nature leads to immense ocean and land pollution.</li>
          <li><strong>Recycling Importance:</strong> Conserves energy, reduces petroleum use, and stops landfill expansion.</li>
        </ul>
        
        <h3>Plastic Types</h3>
        <p>Not all plastics are the same. They generally fall into two categories:</p>
        <ul class="rich-list">
          <li><strong>Thermoplastics:</strong> Can be melted and reshaped multiple times (Recyclable).</li>
          <li><strong>Thermosets:</strong> Once formed, they cannot be melted again and will just burn (Non-recyclable).</li>
        </ul>
        
        <div class="plastic-types-grid">
          <div class="plastic-type-card">
            <div class="type-header"><span class="type-name">PET (1)</span> <span class="safety-badge safe">Safe</span></div>
            <p><strong>Uses:</strong> Water bottles, food containers.</p>
          </div>
          <div class="plastic-type-card">
            <div class="type-header"><span class="type-name">HDPE (2)</span> <span class="safety-badge safe">Safe</span></div>
            <p><strong>Uses:</strong> Shampoo bottles, milk jugs.</p>
          </div>
          <div class="plastic-type-card">
            <div class="type-header"><span class="type-name">PVC (3)</span> <span class="safety-badge unsafe">Unsafe</span></div>
            <p><strong>Uses:</strong> Pipes, vinyl flooring. Highly toxic to melt.</p>
          </div>
          <div class="plastic-type-card">
            <div class="type-header"><span class="type-name">LDPE (4)</span> <span class="safety-badge safe">Safe</span></div>
            <p><strong>Uses:</strong> Squeezable bottles, bags.</p>
          </div>
          <div class="plastic-type-card">
            <div class="type-header"><span class="type-name">PP (5)</span> <span class="safety-badge safe">Beginner Best</span></div>
            <p><strong>Uses:</strong> Bottle caps, straws. Ideal for DIY recycling.</p>
          </div>
          <div class="plastic-type-card">
            <div class="type-header"><span class="type-name">PS (6)</span> <span class="safety-badge warning">Warning</span></div>
            <p><strong>Uses:</strong> Styrofoam, cutlery. Burns easily.</p>
          </div>
          <div class="plastic-type-card">
            <div class="type-header"><span class="type-name">MIX (7)</span> <span class="safety-badge unsafe">Avoid</span></div>
            <p><strong>Uses:</strong> Miscellaneous layered plastics.</p>
          </div>
        </div>
        
        <div class="warning-banner">
          <i data-lucide="alert-triangle"></i>
          <div><h4>Never mix different types of plastic</h4><p style="margin:0;color:var(--text-main);">Because different plastics melt at different temperatures, mixing them causes poor quality products and can ruin your tools.</p></div>
        </div>

        <h3>Video Lesson: Plastic Introduction</h3>
        <div class="video-container" style="margin-top: 16px;">
          <iframe src="${embedUrl}" allow="accelerometer; autoplay; encrypted-media; gyroscope;" allowfullscreen></iframe>
        </div>
        <p style="text-align: center; color: var(--text-muted); font-size: 0.9rem;">From Precious Plastic: The Basics of Plastic</p>
      </div>
    `;
  } else if (module.id === 'plastic-safety') {
    contentHtml = `
      <div class="rich-section">
        <h2>Safety and Fumes</h2>
        <div class="subtitle">It's important to take this seriously.</div>
        
        <div class="warning-banner" style="border-left-color: #f59e0b; background: rgba(245, 158, 11, 0.1);">
          <i data-lucide="flame" style="color: #f59e0b;"></i>
          <div><h4 style="color: #b45309;">Never burn plastic — only melt it</h4></div>
        </div>
        
        <h3>The Danger of Fumes</h3>
        <p>Burning plastic releases toxic gases that can have severe health impacts over time. These include:</p>
        <ul class="rich-list">
          <li><strong>Cancer</strong></li>
          <li><strong>Lung damage</strong></li>
          <li><strong>Hormonal issues</strong></li>
        </ul>
        <p><strong>Crucial Highlight:</strong> PVC releases <em>dioxins</em> which are extremely toxic, while PS and ABS are notorious for producing high volumes of noxious fumes when heated.</p>

        <h3>VOCs (Volatile Organic Compounds)</h3>
        <p>When plastic melts, it releases fumes known as VOCs. Even if it's not burning, these harmful chemicals escape into the air and can irritate your eyes, lungs, and affect your long-term health.</p>
        
        <h3>Material Safety Breakdown</h3>
        <div style="display: flex; gap: 24px; flex-wrap: wrap; margin-top: 16px;">
          <div style="flex: 1; min-width: 250px; background: rgba(16, 185, 129, 0.05); padding: 24px; border-radius: var(--radius-md); border: 1px solid rgba(16, 185, 129, 0.3);">
            <h4 style="color: var(--primary-color); margin-bottom: 12px; display: flex; align-items: center; gap: 8px;"><i data-lucide="check-circle"></i> Safe Plastics</h4>
            <ul class="rich-list" style="margin-bottom:0;">
              <li><strong>PP (5)</strong> - Very safe, melts easily.</li>
              <li><strong>HDPE (2)</strong> - Reliable for continuous melting.</li>
              <li><strong>LDPE (4)</strong> - Safe, but floppy.</li>
            </ul>
          </div>
          <div style="flex: 1; min-width: 250px; background: rgba(239, 68, 68, 0.05); padding: 24px; border-radius: var(--radius-md); border: 1px solid rgba(239, 68, 68, 0.3);">
            <h4 style="color: #ef4444; margin-bottom: 12px; display: flex; align-items: center; gap: 8px;"><i data-lucide="x-circle"></i> Unsafe Plastics</h4>
            <ul class="rich-list" style="margin-bottom:0;">
              <li><strong>PVC (3)</strong> - Avoid completely. Releases chlorine gas.</li>
              <li><strong>PS (6)</strong> - Limit usage, strong fumes.</li>
              <li><strong>ABS</strong> - High off-gassing, stinks.</li>
            </ul>
          </div>
        </div>

        <h3>Essential Safety Gear & Rules</h3>
        <div class="bullet-cards-grid">
          <div class="bullet-card"><i data-lucide="flame"></i><span>Do not burn plastic</span></div>
          <div class="bullet-card"><i data-lucide="wind"></i><span>Use proper ventilation</span></div>
          <div class="bullet-card"><i data-lucide="thermometer"></i><span>Melt at lowest temp</span></div>
          <div class="bullet-card"><i data-lucide="door-open"></i><span>Work in an open space</span></div>
          <div class="bullet-card"><i data-lucide="x-octagon"></i><span>Do not mix plastics</span></div>
          <div class="bullet-card"><i data-lucide="coffee"></i><span>Take breaks if exposed</span></div>
        </div>

        <h3>Active Protection Systems</h3>
        <p>When working with heated plastics indoors, passive ventilation is not enough. You must actively filter the air:</p>
        <ul class="rich-list">
          <li><strong>Personal Gear:</strong> Always use a half-mask respirator with an <strong>Activated Carbon Filter</strong> (filters harmful gases, must be replaced regularly).</li>
          <li><strong>Ventilation System (LEV):</strong> Local Exhaust Ventilation. This setup uses ducts, an inline fan, and filters to remove toxic air directly from the source.</li>
          <li><strong>Room Exhaust:</strong> Install standard exhaust fans to clear ambient air accumulation.</li>
        </ul>

        <h3>Video Lesson: Safety & Fumes Extraction</h3>
        <div class="video-container" style="margin-top: 16px;">
          <iframe src="${embedUrl}" allow="accelerometer; autoplay; encrypted-media; gyroscope;" allowfullscreen></iframe>
        </div>
        <p style="text-align: center; color: var(--text-muted); font-size: 0.9rem;">Proper Fume Extraction Setup Guide</p>
      </div>
    `;
  }

  container.innerHTML = `
    <div class="module-header">
      <a href="#category/${module.category}" style="color:var(--primary-color);font-weight:600;display:flex;align-items:center;gap:6px;margin-bottom:16px">
        <i data-lucide="arrow-left" style="width:16px;"></i> Back to ${module.category.charAt(0).toUpperCase() + module.category.slice(1)}
      </a>
      <div style="display:flex;justify-content:space-between;align-items:center;">
      <div class="module-meta">
        <span style="display:flex;align-items:center;gap:6px"><i data-lucide="book-open" style="width:16px;"></i> Interactive Lesson</span>
      </div>
      <button onclick="app.toggleBookmark('${module.id}')" class="btn" style="border:1px solid var(--border-color); color: ${isBookmarked ? 'var(--primary-color)' : 'inherit'}">
        <i data-lucide="bookmark" style="${isBookmarked ? 'fill:var(--primary-color)' : ''}"></i> ${isBookmarked ? 'Saved' : 'Save'}
      </button>
      </div>
    </div>
    <div class="rich-lesson-container">
      ${contentHtml}
    </div>
  `;
}

function renderUniverse(container) {
  container.className = 'content-area fade-in';
  
  let html = `
    <div class="universe-page" style="margin-top: -40px; margin-left: -40px; margin-right: -40px; padding-bottom: 40px;">
      <div class="hero" style="background: linear-gradient(135deg, var(--primary-color), var(--secondary-color)); text-align: center; padding: 100px 40px; border-radius: 0; box-shadow: none;">
        <h1 style="font-size: 3.5rem; margin-bottom: 24px;">How the Universe Works</h1>
        <p style="font-size: 1.25rem; max-width: 800px; margin: 0 auto; opacity: 0.9;">Join a global ecosystem where people collaborate on plastic recycling. Different roles and expertise are required to make this work globally!</p>
      </div>

      <div class="rich-lesson-container" style="max-width: 1000px; margin: 0 auto; padding-top: 64px; padding-left: 24px; padding-right: 24px;">

        <!-- Section 1 -->
        <div class="rich-section" style="transition: transform var(--transition-smooth); cursor: default;" onmouseover="this.style.transform='translateY(-4px)'" onmouseout="this.style.transform='translateY(0)'">
          <h2 style="display:flex;align-items:center;gap:12px;"><i data-lucide="globe"></i> Spaces in the Universe</h2>
          <p style="margin-bottom: 32px; color: var(--text-muted); font-size: 1.1rem;">A network of specific roles. Find where you fit in.</p>
          
          <div class="plastic-types-grid" style="grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 24px;">
            <div class="plastic-type-card" style="border-left: 4px solid var(--primary-color);">
              <div class="type-header" style="margin-bottom:12px;"><span class="type-name" style="display:flex;align-items:center;gap:8px;"><i data-lucide="user"></i> Member</span></div>
              <p style="color:var(--text-muted);">Provides plastic & buys recycled products</p>
            </div>
            <div class="plastic-type-card" style="border-left: 4px solid var(--secondary-color);">
              <div class="type-header" style="margin-bottom:12px;"><span class="type-name" style="display:flex;align-items:center;gap:8px;"><i data-lucide="hammer"></i> Workspace</span></div>
              <p style="color:var(--text-muted);">Transforms plastic (Shredder, Extrusion, Sheetpress, Injection, Mix)</p>
            </div>
            <div class="plastic-type-card" style="border-left: 4px solid var(--accent-color);">
              <div class="type-header" style="margin-bottom:12px;"><span class="type-name" style="display:flex;align-items:center;gap:8px;"><i data-lucide="wrench"></i> Machine Shop</span></div>
              <p style="color:var(--text-muted);">Builds machines & moulds for workspaces</p>
            </div>
            <div class="plastic-type-card" style="border-left: 4px solid #8b5cf6;">
              <div class="type-header" style="margin-bottom:12px;"><span class="type-name" style="display:flex;align-items:center;gap:8px;"><i data-lucide="users"></i> Community Point</span></div>
              <p style="color:var(--text-muted);">Connects and grows local network. Only one per region!</p>
            </div>
            <div class="plastic-type-card" style="border-left: 4px solid #ef4444;">
              <div class="type-header" style="margin-bottom:12px;"><span class="type-name" style="display:flex;align-items:center;gap:8px;"><i data-lucide="box"></i> Collection Point</span></div>
              <p style="color:var(--text-muted);">Collects plastic from community. Needs community support.</p>
            </div>
          </div>

          <div class="warning-banner" style="background: rgba(239, 68, 68, 0.05); border-left-color: #ef4444; margin-top: 32px;">
            <i data-lucide="alert-circle" style="color: #ef4444;"></i>
            <div><h4 style="color: #b91c1c;">NOTE: Collection Points</h4><p style="margin:0;color:var(--text-main);">Collection Points are the hardest but most important role and require immense community support to sustain.</p></div>
          </div>

          <h3 style="margin-top: 48px;">Local Space Distribution</h3>
          <p style="font-size:1.05rem; color:var(--text-main);">A thriving ecosystem needs balance. We need many more <strong>Collection Points</strong> to gather plastic and strictly <strong>one Community Point per region</strong> to avoid fragmentation.</p>

          <div style="display:flex; gap: 32px; flex-wrap: wrap; margin-top: 32px;">
            <div style="flex:1; min-width:300px; background: var(--surface-hover); padding: 24px; border-radius: var(--radius-md);">
              <h3 style="margin-top:0;">Start Your Space</h3>
              <ul class="rich-list" style="margin-bottom:0;">
                <li><i data-lucide="check-circle" style="color:var(--primary-color);"></i> <strong>Skills:</strong> Assess if you fit a technical or social role.</li>
                <li><i data-lucide="check-circle" style="color:var(--primary-color);"></i> <strong>Local Needs:</strong> Check the map & connect locally first.</li>
                <li><i data-lucide="check-circle" style="color:var(--primary-color);"></i> <strong>Budget:</strong> Some spaces require high investment.</li>
              </ul>
            </div>
            <div style="flex:1; min-width:300px; background: var(--surface-hover); padding: 24px; border-radius: var(--radius-md);">
              <h3 style="margin-top:0;">Global Ecosystem Perks</h3>
              <ul class="rich-list" style="margin-bottom:0;">
                <li><i data-lucide="zap" style="color:var(--accent-color);"></i> <strong>Collaboration:</strong> Direct connection via Discord.</li>
                <li><i data-lucide="zap" style="color:var(--accent-color);"></i> <strong>Sharing:</strong> Share ideas and learn continuously.</li>
                <li><i data-lucide="zap" style="color:var(--accent-color);"></i> <strong>Access:</strong> Library & Technical Q&A access.</li>
              </ul>
            </div>
          </div>
        </div>

        <!-- Section 2: Style Guides -->
        <div class="rich-section" style="background-color: var(--surface-hover); transition: transform var(--transition-smooth); cursor: default;" onmouseover="this.style.transform='translateY(-4px)'" onmouseout="this.style.transform='translateY(0)'">
          <h2><i data-lucide="palette"></i> Universe Style Guidelines</h2>
          <p style="font-size: 1.1rem; color: var(--text-muted); margin-bottom: 24px; max-width: 700px;">Consistency builds trust. Discover the importance of consistency in our visual identity across all roles, colors, and global collaborations.</p>
          
          <div class="bullet-cards-grid">
            <div class="bullet-card" style="background:var(--surface-color); border:1px solid var(--border-color);"><i data-lucide="eye" style="color:var(--primary-color)"></i><span><strong style="color:var(--text-main); font-size:1.1rem; display:block; margin-bottom:4px;">Visual Identity</strong><span style="color:var(--text-muted); font-size:0.95rem;">A unified banner for a global impact.</span></span></div>
            <div class="bullet-card" style="background:var(--surface-color); border:1px solid var(--border-color);"><i data-lucide="brush" style="color:var(--secondary-color)"></i><span><strong style="color:var(--text-main); font-size:1.1rem; display:block; margin-bottom:4px;">Role-based Colors</strong><span style="color:var(--text-muted); font-size:0.95rem;">Stick to assigned hues to display capabilities instantly.</span></span></div>
            <div class="bullet-card" style="background:var(--surface-color); border:1px solid var(--border-color);"><i data-lucide="network" style="color:var(--accent-color)"></i><span><strong style="color:var(--text-main); font-size:1.1rem; display:block; margin-bottom:4px;">Collaboration Structure</strong><span style="color:var(--text-muted); font-size:0.95rem;">Use unified naming conventions to strengthen networks.</span></span></div>
          </div>
        </div>

        <!-- Section 3: Make Your Logo -->
        <div class="rich-section" style="transition: transform var(--transition-smooth); cursor: default;" onmouseover="this.style.transform='translateY(-4px)'" onmouseout="this.style.transform='translateY(0)'">
          <div style="display:flex; justify-content:space-between; align-items:flex-start; flex-wrap:wrap; gap:32px;">
            <div style="flex: 1; min-width: 300px;">
              <h2><i data-lucide="pen-tool"></i> Make Your Own Logo</h2>
              <p style="font-size: 1.1rem; color:var(--text-muted); margin-bottom: 24px;">Create a strong brand identity tied to the Universe.</p>
              <ul class="rich-list" style="margin-bottom:0;">
                <li style="margin-bottom:16px;"><strong>1. Pick the right color:</strong> Base it exactly on your role.</li>
                <li style="margin-bottom:16px;"><strong>2. Name appropriately:</strong> Keep short. Avoid location names unless you are a Community Point.</li>
                <li style="margin-bottom:0;"><strong>3. Customize carefully:</strong> Only change ONE element (color / background / graphic).</li>
              </ul>
            </div>
            <div style="background:var(--surface-hover); padding: 32px; border-radius:var(--radius-lg); border: 1px solid var(--border-color); text-align:center; min-width: 300px; flex: 0.8;">
              <div style="display:flex;justify-content:center;margin-bottom:16px;">
                <div style="width:64px;height:64px;background:white;border-radius:16px;display:flex;align-items:center;justify-content:center;box-shadow:var(--shadow-sm);">
                  <i data-lucide="figma" style="width:36px;height:36px;color:#f24e1e;"></i>
                </div>
              </div>
              <h3 style="margin-top:0; margin-bottom: 8px;">Design Tools</h3>
              <p style="color:var(--text-muted); font-size:0.95rem; margin-bottom: 24px; line-height: 1.8;">Option 1: Photoshop/Illustrator<br>Option 2: <strong>Figma (Recommended)</strong></p>
              <a href="https://www.figma.com/" target="_blank" class="btn btn-primary" style="width:100%; justify-content:center; font-size:1.05rem;">👉 Create Logo in Figma</a>
            </div>
          </div>
        </div>

        <!-- Section 4: Community Program -->
        <div class="rich-section" style="transition: transform var(--transition-smooth); cursor: default;" onmouseover="this.style.transform='translateY(-4px)'" onmouseout="this.style.transform='translateY(0)'">
          <h2><i data-lucide="heart-handshake"></i> Community Program</h2>
          <p style="margin-bottom: 40px; font-size: 1.1rem; color: var(--text-muted);">A powerful collaboration pact between the platform and its users.</p>
          
          <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 24px; margin-bottom: 48px;">
            <div class="stat-card" style="flex-direction:column; align-items:flex-start; text-align:left; background: var(--surface-hover); box-shadow: var(--shadow-sm);">
              <div class="stat-icon" style="margin-bottom:16px;"><i data-lucide="user"></i></div>
              <h4 style="font-size:1.3rem; margin-bottom:8px; color:var(--text-main);">Member</h4>
              <p style="font-size:0.95rem; color:var(--text-muted); line-height:1.5;">Basic participation in forums, reading resources, and general access.</p>
            </div>
            <div class="stat-card" style="flex-direction:column; align-items:flex-start; text-align:left; background: var(--surface-hover); box-shadow: var(--shadow-sm); border-color:var(--secondary-color);">
              <div class="stat-icon" style="background:rgba(14,165,233,0.1); color:var(--secondary-color); margin-bottom:16px;"><i data-lucide="award"></i></div>
              <h4 style="font-size:1.3rem; margin-bottom:8px; color:var(--text-main);">Ally</h4>
              <p style="font-size:0.95rem; color:var(--text-muted); line-height:1.5;">Requires 6 stars. Gains map visibility, verified profile, and more trust.</p>
            </div>
            <div class="stat-card" style="flex-direction:column; align-items:flex-start; text-align:left; border-color:var(--primary-color); background:var(--primary-light); box-shadow: var(--shadow-md); transform: scale(1.02);">
              <div class="stat-icon" style="background:var(--primary-color); color:white; margin-bottom:16px;"><i data-lucide="diamond"></i></div>
              <h4 style="font-size:1.3rem; margin-bottom:8px; color:var(--primary-color);">PRO</h4>
              <p style="font-size:0.95rem; color:var(--primary-hover); line-height:1.5;">Paid membership offering premium visibility and immense platform perks.</p>
            </div>
          </div>

          <div style="display:flex; gap: 40px; flex-wrap:wrap;">
            <div style="flex:1; min-width:300px; padding: 24px; border: 1px dashed var(--secondary-color); border-radius: var(--radius-md); background: rgba(14,165,233,0.02);">
              <h3 style="color:var(--secondary-color); margin-top:0; margin-bottom:20px; font-size: 1.4rem;">What the Platform Does</h3>
              <ul class="rich-list" style="margin-bottom:0;">
                <li style="margin-bottom:12px;"><i data-lucide="check" style="color:var(--secondary-color);"></i> Features you on Social Media</li>
                <li style="margin-bottom:12px;"><i data-lucide="check" style="color:var(--secondary-color);"></i> Drives sales opportunities your way</li>
                <li style="margin-bottom:0;"><i data-lucide="check" style="color:var(--secondary-color);"></i> Secures global partnerships</li>
              </ul>
            </div>
            <div style="flex:1; min-width:300px; padding: 24px; border: 1px dashed var(--primary-color); border-radius: var(--radius-md); background: rgba(16,185,129,0.02);">
              <h3 style="color:var(--primary-color); margin-top:0; margin-bottom:20px; font-size: 1.4rem;">What Users Do</h3>
              <ul class="rich-list" style="margin-bottom:0;">
                <li style="margin-bottom:12px;"><i data-lucide="check" style="color:var(--primary-color);"></i> Credit the platform online</li>
                <li style="margin-bottom:12px;"><i data-lucide="check" style="color:var(--primary-color);"></i> Use the hashtag <strong>#preciousplastic</strong></li>
                <li style="margin-bottom:0;"><i data-lucide="check" style="color:var(--primary-color);"></i> Share knowledge back to the library</li>
              </ul>
            </div>
          </div>
        </div>

        <!-- Section 5: PRO Program -->
        <div class="rich-section" style="background: linear-gradient(to right, rgba(16,185,129,0.05), rgba(14,165,233,0.07)); border: 1px solid var(--primary-color); transition: transform var(--transition-smooth); cursor: default;" onmouseover="this.style.transform='translateY(-4px)'" onmouseout="this.style.transform='translateY(0)'">
          <div style="display:flex;flex-wrap:wrap; gap: 48px; align-items:center;">
            <div style="flex:1; min-width:300px;">
              <h2 style="color:var(--primary-color); font-size: 2.2rem; display:flex; align-items:center; gap:12px;"><i data-lucide="zap" style="width:32px;height:32px;"></i> PRO Program</h2>
              <p style="font-size: 1.15rem; margin-bottom: 32px; font-weight: 500;">Ensuring the financial sustainability of the platform while building stronger workspaces.</p>
              
              <h3 style="margin-top:0; margin-bottom:12px;">Why it exists</h3>
              <p style="color:var(--text-muted); margin-bottom: 32px; line-height: 1.7; font-size: 1.05rem;">With limited resources, there's a heavy need to support serious members fully and sustain the open-source infrastructure for everyone involved. The PRO program acts as our lifeline.</p>
              
              <h3 style="margin-top:0; margin-bottom:16px;">Growth Cycle</h3>
              <div style="background: white; border-radius: var(--radius-full); padding: 12px 24px; display: inline-flex; align-items: center; gap: 12px; font-weight: 600; color: var(--primary-hover); box-shadow: var(--shadow-sm); border: 1px solid var(--primary-light);">
                Workspace <i data-lucide="arrow-right" style="width:16px;"></i> Platform <i data-lucide="arrow-right" style="width:16px;"></i> Community <i data-lucide="arrow-right" style="width:16px;"></i> Workspace
              </div>
            </div>
            <div style="background:var(--surface-color); padding:40px; border-radius:var(--radius-lg); box-shadow:var(--shadow-lg); min-width:320px; text-align:center; flex: 0.7;">
              <div style="width:64px;height:64px;background:var(--primary-light);border-radius:50%;display:flex;align-items:center;justify-content:center;margin: 0 auto 24px auto;">
                <i data-lucide="star" style="fill:var(--primary-color);color:var(--primary-color);width:32px;height:32px;"></i>
              </div>
              <h3 style="margin-top:0; margin-bottom:24px; font-size: 1.6rem;">PRO Benefits</h3>
              <ul class="rich-list" style="text-align:left; margin-bottom: 32px;">
                <li style="margin-bottom:16px;"><i data-lucide="check-circle" style="color:var(--primary-color);"></i> <strong>Increased visibility</strong> on the global map</li>
                <li style="margin-bottom:16px;"><i data-lucide="check-circle" style="color:var(--primary-color);"></i> <strong>Exclusive perks</strong> and tool discounts</li>
                <li style="margin-bottom:0;"><i data-lucide="check-circle" style="color:var(--primary-color);"></i> <strong>Community recognition</strong> and special badges</li>
              </ul>
              <button class="btn btn-secondary" style="width:100%; justify-content:center; padding: 16px; font-size: 1.1rem; border-radius: var(--radius-md);">👉 Become PRO Member</button>
            </div>
          </div>
        </div>

        <!-- Section 6: Share Back -->
        <div class="rich-section" style="transition: transform var(--transition-smooth); cursor: default;" onmouseover="this.style.transform='translateY(-4px)'" onmouseout="this.style.transform='translateY(0)'">
          <h2 style="text-align:center; margin-bottom: 16px; font-size: 2.2rem;"><i data-lucide="refresh-cw"></i> Share Back to the Community</h2>
          
          <p style="text-align:center; font-size:1.15rem; color:var(--text-muted); margin-bottom: 48px; max-width: 650px; margin-left:auto; margin-right:auto; line-height: 1.6;">Sharing knowledge globally is the only way we solve the plastic problem. Don't limit your solutions to your local community.</p>

          <div style="display:flex; gap: 48px; flex-wrap:wrap;">
            <div style="flex:1; min-width:300px;">
              <h3 style="margin-top:0; margin-bottom:24px; display:flex; align-items:center; gap:12px;"><i data-lucide="list"></i> 5 Reasons to Share</h3>
              <ol class="rich-list" style="list-style-type: decimal; padding-left: 20px;">
                <li style="margin-bottom:16px; padding-left: 8px;"><strong>Build credibility:</strong> Show your expertise and lead by example.</li>
                <li style="margin-bottom:16px; padding-left: 8px;"><strong>Help others:</strong> Save someone else's time immediately.</li>
                <li style="margin-bottom:16px; padding-left: 8px;"><strong>Long-term impact:</strong> Documentation scales forever globally.</li>
                <li style="margin-bottom:16px; padding-left: 8px;"><strong>Work already done:</strong> You did it, just document it simply!</li>
                <li style="padding-left: 8px;"><strong>Community growth:</strong> Stronger together globally.</li>
              </ol>
            </div>
            
            <div style="flex:1; min-width:300px; display:flex; flex-direction:column; gap:20px;">
              <div style="background:var(--surface-hover); padding: 24px; border-radius:var(--radius-md); border-left: 4px solid var(--secondary-color);">
                <h4 style="display:flex;align-items:center;gap:8px;margin-bottom:8px; font-size:1.2rem;"><i data-lucide="book" style="color:var(--secondary-color);"></i> Library</h4>
                <p style="font-size:0.95rem; color:var(--text-muted); margin:0;">Our centralized documentation system. Publish your guides, blueprints, and findings securely.</p>
              </div>
              <div style="background:var(--surface-hover); padding: 24px; border-radius:var(--radius-md); border-left: 4px solid var(--accent-color);">
                <h4 style="display:flex;align-items:center;gap:8px;margin-bottom:8px; font-size:1.2rem;"><i data-lucide="help-circle" style="color:var(--accent-color);"></i> Questions</h4>
                <p style="font-size:0.95rem; color:var(--text-muted); margin:0;">The global Q&A system. Jump in and provide technical help to members stuck on their machines.</p>
              </div>
              <div style="background:var(--primary-light); padding: 24px; border-radius:var(--radius-md); border:1px solid var(--primary-color);">
                <h4 style="display:flex;align-items:center;gap:8px;margin-bottom:8px; font-size:1.2rem; color:var(--primary-hover);"><i data-lucide="tag"></i> Tag Us Online</h4>
                <p style="font-size:1rem; font-weight:600; color:var(--primary-color); margin:0;">#preciousplastic &middot; @realpreciousplastic</p>
              </div>
            </div>
          </div>
          
        </div>

      </div>
    </div>
  `;
  container.innerHTML = html;
}

function renderQuestions(container) {
  container.className = 'content-area fade-in';
  
  const faqs = [
    { q: "What types of plastic are safest to melt for beginners?", a: "Polypropylene (PP, #5) and High-Density Polyethylene (HDPE, #2) are the safest and easiest to work with. They melt at lower temperatures and do not release highly toxic fumes compared to other types." },
    { q: "Why is PVC considered dangerous to recycle?", a: "Polyvinyl Chloride (PVC, #3) releases hydrogen chloride gas and highly toxic dioxins when heated or burned. It should never be melted in DIY workspaces." },
    { q: "How can I identify plastic if the number is missing?", a: "You can use the 'burn test' and 'float test'. Different plastics float differently in water, oil, or alcohol. When carefully burned, they produce distinct flames and smells. However, this requires experience and extreme caution in a well-ventilated area." },
    { q: "Can I mix different types of plastics together?", a: "No. Different plastics have different melting points and chemical structures. Mixing them causes structural weakness and ruins the material fundamentally. Always sort by type." },
    { q: "Can I mix different colors of the same plastic?", a: "Yes! Mixing colors of the exact same plastic type (e.g., all HDPE) works perfectly and can create beautiful marbled effects in your final product." },
    { q: "What is an injection machine?", a: "An injection machine heats shredded plastic until it is molten and then forces (injects) it into an aluminum or steel mold to quickly create solid objects like carabiners or phone cases." },
    { q: "How fine do my plastic shreds need to be for the injection machine?", a: "Shreds should ideally be between 4mm and 7mm. If they are too large, they won't melt evenly in the barrel and will clog the nozzle." },
    { q: "What kind of respirator filter do I need when melting plastic?", a: "You need a half-mask respirator equipped with an ABEK1 or similar **Activated Carbon** filter. Standard P100 particulate filters only block dust; they do not filter out toxic VOC gases." },
    { q: "Do I need to clean the plastic before shredding?", a: "Absolutely. Any dirt, food residue, paper labels, or glue will burn during the melting process, causing smoke, foul smells, and ruining the quality of your finished product." },
    { q: "Is 3D printing waste (PLA/ABS) recyclable in these machines?", a: "Yes, PLA and ABS can be shredded and remelted. However, ABS produces strong fumes, and PLA degrades slightly every time it is reheated, becoming more brittle." },
    { q: "How much does it cost to build a basic shredder?", a: "A basic open-source shredder built from raw materials usually costs between $300 and $800, depending on your location, access to a laser cutter, and whether you buy a new or used motor." },
    { q: "What is the difference between thermoplastics and thermosets?", a: "Thermoplastics (like PET, HDPE, PP) can be melted and reshaped multiple times without changing their chemical structure. Thermosets take on a permanent shape and will only burn if reheated." },
    { q: "Is it difficult to recycle ocean plastic?", a: "Yes. Ocean plastic is heavily degraded by UV light (sunlight) and salt water. It becomes brittle, covered in sediment, and is often a mix of different types, making it hard to clean and process." },
    { q: "What are the most profitable products to make?", a: "Items with a story—like locally sourced, recycled wall tiles, custom carabiners, planters, or designer furniture elements—often sell better because they combine sustainability with unique aesthetics." },
    { q: "Can I use an oven instead of a sheetpress?", a: "Yes, you can melt plastic shreds gently in a standard convection oven (strictly dedicated to plastic, never for food again) to make small sheets. However, a dedicated sheetpress provides the pressure needed for smooth, dense panels without air bubbles." }
  ];

  let faqHtml = '';
  faqs.forEach((faq, index) => {
    faqHtml += `
      <div class="faq-item" style="background:var(--surface-color); border:1px solid var(--border-color); border-radius:var(--radius-md); margin-bottom:16px; padding:24px; transition:box-shadow var(--transition-fast);">
        <h3 style="display:flex; align-items:flex-start; gap:12px; margin-bottom:12px; font-size:1.2rem; color:var(--primary-color);">
          <i data-lucide="help-circle" style="flex-shrink:0; margin-top:2px;"></i>
          ${faq.q}
        </h3>
        <p style="margin-left:36px; margin-bottom:0; color:var(--text-main); line-height:1.6; font-size:1.05rem;">
          ${faq.a}
        </p>
      </div>
    `;
  });

  let html = `
    <div style="max-width: 900px; margin: 0 auto; padding: 24px 0 64px 0;">
      <div style="text-align:center; margin-bottom: 48px;">
        <h1 style="font-size: 3rem; margin-bottom: 16px;"><i data-lucide="message-square" style="width:40px;height:40px; color:var(--secondary-color);"></i> Community Q&A</h1>
        <p style="font-size: 1.2rem; color:var(--text-muted); max-width:600px; margin: 0 auto;">Everything you need to know about starting your plastic recycling journey. Frequently asked questions from our global community.</p>
      </div>

      <div class="warning-banner" style="background: rgba(14, 165, 233, 0.05); border-left-color: var(--secondary-color); margin-bottom: 40px;">
        <i data-lucide="info" style="color: var(--secondary-color);"></i>
        <div>
          <h4 style="color: var(--text-main); margin-bottom:4px;">Have a specific technical issue?</h4>
          <p style="margin:0;color:var(--text-muted);">If you can't find your answer here, check the <a href="https://community.preciousplastic.com/" target="_blank" style="color:var(--secondary-color); font-weight:600; text-decoration:underline;">Discord server</a> to ask experienced builders directly.</p>
        </div>
      </div>

      <div class="faq-list">
        ${faqHtml}
      </div>
    </div>
  `;
  container.innerHTML = html;
}

function renderSpaces(container) {
  container.className = 'content-area fade-in';
  
  let html = `
    <div class="spaces-page" style="margin-top: -40px; margin-left: -40px; margin-right: -40px; padding-bottom: 40px;">
      
      <div class="hero" style="background: linear-gradient(135deg, var(--primary-color), var(--secondary-color)); text-align: center; padding: 100px 40px; border-radius: 0; box-shadow: none;">
        <h1 style="font-size: 3.5rem; margin-bottom: 24px;">Spaces</h1>
        <p style="font-size: 1.25rem; max-width: 800px; margin: 0 auto; opacity: 0.9;">Set up a specialized workspace to tackle the plastic waste problem. Dive into the different types of spaces and discover what fits your skills and local needs.</p>
      </div>

      <div class="rich-lesson-container" style="max-width: 1000px; margin: 0 auto; padding-top: 64px; padding-left: 24px; padding-right: 24px;">

        <!-- Intro -->
        <div class="rich-section" style="transition: transform var(--transition-smooth); cursor: default;" onmouseover="this.style.transform='translateY(-4px)'" onmouseout="this.style.transform='translateY(0)'">
          <h2 style="display:flex;align-items:center;gap:12px;color:var(--primary-color);"><i data-lucide="map-pin"></i> Introduction to Spaces</h2>
          <p style="font-size: 1.1rem; color: var(--text-muted); margin-bottom: 24px;">We believe in a global division of labor rather than everyone doing everything independently.</p>
          <div style="background:var(--surface-hover); padding: 24px; border-radius:var(--radius-md); border-left: 4px solid var(--primary-color);">
            <p style="margin:0; font-size:1.05rem; color:var(--text-main); line-height: 1.7;">By specializing locally and collaborating globally, we can process millions of tons of plastic waste as a unified network. Our specialized spaces below allow you to hone a specific craft ranging from basic sorting to advanced manufacturing.</p>
          </div>
        </div>

        <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(350px, 1fr)); gap: 32px; margin-bottom: 32px;">
          
          <!-- Collection Point -->
          <div class="rich-section" style="margin-bottom:0; display:flex; flex-direction:column; background:var(--surface-color); transition:box-shadow var(--transition-fast);" onmouseover="this.style.boxShadow='var(--shadow-lg)'" onmouseout="this.style.boxShadow='var(--shadow-sm)'">
            <h3 style="display:flex;align-items:center;gap:12px;margin-top:0; color:#ef4444;"><i data-lucide="box" style="width:28px;height:28px;"></i> Collection Point</h3>
            <p style="color:var(--text-muted); font-size:1rem; flex:1;">The lifeblood of the entire network. Collection Points gather, clean, and organize post-consumer plastic from the local community.</p>
            <ul class="rich-list" style="margin-bottom:0; margin-top:16px;">
              <li><i data-lucide="check" style="color:#ef4444;"></i> Focus on community relations</li>
              <li><i data-lucide="check" style="color:#ef4444;"></i> Requires a physical drop-off location</li>
              <li><i data-lucide="check" style="color:#ef4444;"></i> Sorting skills required</li>
            </ul>
          </div>

          <!-- Shredder Workspace -->
          <div class="rich-section" style="margin-bottom:0; display:flex; flex-direction:column; background:var(--surface-color); transition:box-shadow var(--transition-fast);" onmouseover="this.style.boxShadow='var(--shadow-lg)'" onmouseout="this.style.boxShadow='var(--shadow-sm)'">
            <h3 style="display:flex;align-items:center;gap:12px;margin-top:0; color:var(--secondary-color);"><i data-lucide="scissors" style="width:28px;height:28px;"></i> Shredder Workspace</h3>
            <p style="color:var(--text-muted); font-size:1rem; flex:1;">Transforms sorted, cleaned plastic into standardized, high-quality shreds that can be easily fed into manufacturing machines.</p>
            <ul class="rich-list" style="margin-bottom:0; margin-top:16px;">
              <li><i data-lucide="check" style="color:var(--secondary-color);"></i> Focus on efficiency and volume</li>
              <li><i data-lucide="check" style="color:var(--secondary-color);"></i> Distributes material to other spaces</li>
              <li><i data-lucide="check" style="color:var(--secondary-color);"></i> Strict noise and safety protocols</li>
            </ul>
          </div>

        </div>

        <!-- Manufacturing Techniques Grid -->
        <h2 style="margin-top:48px; margin-bottom:24px; display:flex; align-items:center; gap:12px;"><i data-lucide="hammer"></i> Manufacturing Spaces</h2>
        
        <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 24px;">
          
          <!-- Extrusion -->
          <div class="plastic-type-card" style="border-left: 4px solid var(--primary-color);">
            <div class="type-header" style="margin-bottom:12px;"><span class="type-name" style="display:flex;align-items:center;gap:8px;"><i data-lucide="fast-forward"></i> Extrusion</span></div>
            <p style="color:var(--text-muted); margin-bottom: 12px; font-size:0.95rem;">Creates continuous beams, pipes, and 3D printing filament. Excellent for structural elements and furniture frames.</p>
            <span class="safety-badge safe" style="align-self:flex-start;">High Output</span>
          </div>

          <!-- Injection -->
          <div class="plastic-type-card" style="border-left: 4px solid var(--accent-color);">
            <div class="type-header" style="margin-bottom:12px;"><span class="type-name" style="display:flex;align-items:center;gap:8px;"><i data-lucide="mouse-pointer-click"></i> Injection</span></div>
            <p style="color:var(--text-muted); margin-bottom: 12px; font-size:0.95rem;">Forces molten plastic into CNC-milled molds to create highly detailed, standardized small objects rapidly.</p>
            <span class="safety-badge warning" style="align-self:flex-start;">Precision</span>
          </div>

          <!-- Sheetpress -->
          <div class="plastic-type-card" style="border-left: 4px solid #8b5cf6;">
            <div class="type-header" style="margin-bottom:12px;"><span class="type-name" style="display:flex;align-items:center;gap:8px;"><i data-lucide="layers"></i> Sheetpress</span></div>
            <p style="color:var(--text-muted); margin-bottom: 12px; font-size:0.95rem;">Applies heavy pressure and heat to create flat, dense plastic sheets that can be cut and assembled like plywood.</p>
            <span class="safety-badge safe" style="align-self:flex-start;">Scalable</span>
          </div>

          <!-- Mix -->
          <div class="plastic-type-card" style="border-left: 4px solid #f43f5e;">
            <div class="type-header" style="margin-bottom:12px;"><span class="type-name" style="display:flex;align-items:center;gap:8px;"><i data-lucide="merge"></i> Mix</span></div>
            <p style="color:var(--text-muted); margin-bottom: 12px; font-size:0.95rem;">Non-standard setups that blend crafts such as weaving, hot-air gun sculpting, or working with plastic bags.</p>
            <span class="safety-badge unsafe" style="align-self:flex-start;">Experimental</span>
          </div>

        </div>

      </div>
    </div>
  `;
  container.innerHTML = html;
}

function renderBuild(container) {
  container.className = 'content-area fade-in';
  
  let html = `
    <div class="build-page" style="margin-top: -40px; margin-left: -40px; margin-right: -40px; padding-bottom: 40px;">
      
      <div class="hero" style="background: linear-gradient(135deg, var(--primary-color), var(--secondary-color)); text-align: center; padding: 100px 40px; border-radius: 0; box-shadow: none;">
        <h1 style="font-size: 3.5rem; margin-bottom: 24px;">Build Pro Machines</h1>
        <p style="font-size: 1.25rem; max-width: 800px; margin: 0 auto; opacity: 0.9;">Professional-grade, open-source plastic recycling machines. Build robust setups designed for continuous manufacturing and large-scale impact.</p>
      </div>

      <div class="rich-lesson-container" style="max-width: 1000px; margin: 0 auto; padding-top: 64px; padding-left: 24px; padding-right: 24px;">

        <!-- 1) Intro -->
        <div class="rich-section">
          <h2 style="display:flex;align-items:center;gap:12px;color:var(--primary-color);"><i data-lucide="wrench"></i> Introduction to Building Machines</h2>
          <p style="font-size: 1.1rem; color: var(--text-muted); margin-bottom: 24px;">
            The foundation of local plastic recycling relies on the ability to independently process waste. Our machines are designed using open-source configurations. Here is a brief overview of the core technologies:
          </p>
          
          <div class="bullet-cards-grid">
            <div class="bullet-card" style="background:var(--surface-color); border:1px solid var(--border-color);"><i data-lucide="scissors" style="color:var(--secondary-color)"></i><span><strong style="color:var(--text-main); font-size:1.1rem; display:block; margin-bottom:4px;">Shredder</strong><span style="color:var(--text-muted); font-size:0.95rem;">Cuts bulk plastic into uniform flakes for melting.</span></span></div>
            <div class="bullet-card" style="background:var(--surface-color); border:1px solid var(--border-color);"><i data-lucide="fast-forward" style="color:var(--primary-color)"></i><span><strong style="color:var(--text-main); font-size:1.1rem; display:block; margin-bottom:4px;">Extrusion</strong><span style="color:var(--text-muted); font-size:0.95rem;">Melts flakes continuously into long filament or beams.</span></span></div>
            <div class="bullet-card" style="background:var(--surface-color); border:1px solid var(--border-color);"><i data-lucide="mouse-pointer-click" style="color:var(--accent-color)"></i><span><strong style="color:var(--text-main); font-size:1.1rem; display:block; margin-bottom:4px;">Injection</strong><span style="color:var(--text-muted); font-size:0.95rem;">Forces molten plastic into CNC molds swiftly.</span></span></div>
            <div class="bullet-card" style="background:var(--surface-color); border:1px solid var(--border-color);"><i data-lucide="minimize-2" style="color:#8b5cf6"></i><span><strong style="color:var(--text-main); font-size:1.1rem; display:block; margin-bottom:4px;">Compression</strong><span style="color:var(--text-muted); font-size:0.95rem;">Bakes and presses plastic under immense weight.</span></span></div>
          </div>
        </div>

        <!-- 2) ShredderPro -->
        <div class="rich-section" style="margin-top: 64px; background:var(--surface-hover); padding: 40px; border-radius:var(--radius-lg); border-left: 6px solid var(--secondary-color);">
          <h2 style="display:flex;align-items:center;gap:12px; margin-top:0;"><i data-lucide="scissors" style="width:32px;height:32px;color:var(--secondary-color);"></i> ShredderPro</h2>
          
          <h3 style="margin-top:24px; color:var(--text-main);"><i data-lucide="info"></i> Overview</h3>
          <p style="color:var(--text-muted); font-size: 1.05rem;">The ShredderPro is a robust, dual-shaft machine designed to devour high volumes of rigid post-consumer plastic. Capable of handling hundreds of kilos per week, it ensures unified flake sizes for reliable manufacturing downstream.</p>

          <h3 style="margin-top:24px; color:var(--text-main);"><i data-lucide="tool"></i> Build It</h3>
          <ul class="rich-list">
            <li><strong>Laser Cut Parts:</strong> Requires high-tolerance 6mm and 10mm steel plates.</li>
            <li><strong>Motor/Gearbox:</strong> Demands a 2HP-3HP 3-phase motor with a high-torque 30:1 reduction gearbox.</li>
            <li><strong>Assembly:</strong> Heavy welding required for the frame; extremely precise alignment needed for the main shaft bearing blocks.</li>
          </ul>

          <h3 style="margin-top:24px; color:var(--text-main);"><i data-lucide="play-circle"></i> Run It</h3>
          <p style="color:var(--text-muted); font-size: 1.05rem;">Feed pre-washed, sorted plastic aggressively. <strong>Crucial Safety Rule:</strong> Never run the machine without the top hopper permanently attached. The machine is loud; industrial ear protection and safety glasses are mandatory at all times.</p>
        </div>

        <!-- 3) ExtrusionPro -->
        <div class="rich-section" style="margin-top: 64px; background:var(--surface-hover); padding: 40px; border-radius:var(--radius-lg); border-left: 6px solid var(--primary-color);">
          <h2 style="display:flex;align-items:center;gap:12px; margin-top:0;"><i data-lucide="fast-forward" style="width:32px;height:32px;color:var(--primary-color);"></i> ExtrusionPro</h2>
          
          <h3 style="margin-top:24px; color:var(--text-main);"><i data-lucide="info"></i> Overview</h3>
          <p style="color:var(--text-muted); font-size: 1.05rem;">A powerhouse designed for creating continuous products. The ExtrusionPro melts plastic flakes continuously through a heated barrel, pushing it out as a beam, pipe, or 3D printer filament strand.</p>

          <h3 style="margin-top:24px; color:var(--text-main);"><i data-lucide="tool"></i> Build It</h3>
          <ul class="rich-list">
            <li><strong>Barrel & Screw:</strong> Requires a custom-machined extrusion screw (often sourced from professional suppliers) inside a seamless tube.</li>
            <li><strong>Heating Zones:</strong> Needs three distinct band heaters controlled by independent PID temperature controllers to ramp heat accurately.</li>
            <li><strong>Frame:</strong> Sturdy base with a heavy-duty thrust bearing to absorb immense backward pressure.</li>
          </ul>

          <h3 style="margin-top:24px; color:var(--text-main);"><i data-lucide="play-circle"></i> Run It</h3>
          <p style="color:var(--text-muted); font-size: 1.05rem;">Let the machine pre-heat for at least 30 minutes before engaging the motor. Rushing this will snap the screw! Adjust speeds slowly and maintain a steady supply of flakes in the hopper.</p>
        </div>

        <!-- 4) SheetPro -->
        <div class="rich-section" style="margin-top: 64px; background:var(--surface-hover); padding: 40px; border-radius:var(--radius-lg); border-left: 6px solid #8b5cf6;">
          <h2 style="display:flex;align-items:center;gap:12px; margin-top:0;"><i data-lucide="layers" style="width:32px;height:32px;color:#8b5cf6;"></i> SheetPro</h2>
          
          <h3 style="margin-top:24px; color:var(--text-main);"><i data-lucide="info"></i> Overview</h3>
          <p style="color:var(--text-muted); font-size: 1.05rem;">An industrial-scale compression press (Sheetpress). It bakes plastic shreds into massive, dense plastic boards measuring 1x1 meter that can be sawed, drilled, or CNC-milled like hardwood.</p>

          <h3 style="margin-top:24px; color:var(--text-main);"><i data-lucide="tool"></i> Build It</h3>
          <ul class="rich-list">
            <li><strong>Heating Platens:</strong> Solid aluminum plates embedded with long internal heating cartridges. Extremely precise wiring required.</li>
            <li><strong>Press Mechanism:</strong> Uses heavy-duty manual car jacks or automated hydraulic pressing systems.</li>
            <li><strong>Frame:</strong> Thick square steel tubing designed to withstand thousands of kilograms of compression force.</li>
          </ul>

          <h3 style="margin-top:24px; color:var(--text-main);"><i data-lucide="play-circle"></i> Run It</h3>
          <p style="color:var(--text-muted); font-size: 1.05rem;">Weigh the plastic correctly, distribute it evenly across the mold, and bake slowly at specific temperatures based on the plastic type. Cool it down under high pressure to prevent warping before removing the final sheet.</p>
        </div>

      </div>
    </div>
  `;
  container.innerHTML = html;
}

function renderCollect(container) {
  container.className = 'content-area fade-in';
  
  let html = `
    <div class="collect-page" style="margin-top: -40px; margin-left: -40px; margin-right: -40px; padding-bottom: 40px;">
      
      <div class="hero" style="background: linear-gradient(135deg, var(--primary-color), var(--secondary-color)); text-align: center; padding: 100px 40px; border-radius: 0; box-shadow: none;">
        <h1 style="font-size: 3.5rem; margin-bottom: 24px;">Our Collection System</h1>
        <p style="font-size: 1.25rem; max-width: 800px; margin: 0 auto; opacity: 0.9;">The foundation of all plastic recycling starts here. Learn how we gather, sort, and engage the community to harvest valuable raw materials from waste.</p>
      </div>

      <div class="rich-lesson-container" style="max-width: 1000px; margin: 0 auto; padding-top: 64px; padding-left: 24px; padding-right: 24px;">

        <!-- Featured Video -->
        <div class="rich-section" style="text-align: center; margin-bottom: 48px;">
          <h2>Featured Video: Basics of Collecting</h2>
          <div class="video-container" style="margin-top: 24px;">
            <iframe src="https://www.youtube.com/embed/BtrfTSSGHEo" allow="accelerometer; autoplay; encrypted-media; gyroscope;" allowfullscreen></iframe>
          </div>
        </div>

        <!-- 1) How plastic is gathered -->
        <div class="rich-section" style="margin-top: 24px; background:var(--surface-hover); padding: 40px; border-radius:var(--radius-lg); border-left: 6px solid var(--primary-color);">
          <h2 style="display:flex;align-items:center;gap:12px; margin-top:0;"><i data-lucide="truck" style="width:32px;height:32px;color:var(--primary-color);"></i> How Plastic is Gathered</h2>
          <p style="font-size: 1.1rem; color: var(--text-muted); margin-bottom: 24px;">Collection is the most critical and logistically challenging step in the recycling ecosystem. Without a steady stream of incoming material, workspaces cannot run.</p>
          
          <ul class="rich-list" style="margin-bottom:0;">
            <li><strong>Drop-off Points:</strong> Dedicated public bins specifically built for distinct, separated plastic deposits.</li>
            <li><strong>Local Businesses:</strong> Partnering with cafes, restaurants, and offices to intercept bulk plastic before it hits the landfill.</li>
            <li><strong>Street Cleanups:</strong> Organized community gathering events addressing immediate local pollution.</li>
          </ul>
        </div>

        <!-- 2) Sorting methods -->
        <div class="rich-section" style="margin-top: 64px; background:var(--surface-hover); padding: 40px; border-radius:var(--radius-lg); border-left: 6px solid var(--secondary-color);">
          <h2 style="display:flex;align-items:center;gap:12px; margin-top:0;"><i data-lucide="filter" style="width:32px;height:32px;color:var(--secondary-color);"></i> Sorting Methods</h2>
          <p style="font-size: 1.1rem; color: var(--text-muted); margin-bottom: 24px;">Mixing different plastics destroys their recyclability. Proper sorting guarantees the highest quality end-products and protects our machines.</p>
          
          <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 24px;">
            <div style="background:var(--surface-color); padding: 24px; border-radius:var(--radius-md); border:1px solid var(--border-color);">
              <h4 style="color:var(--text-main); margin-top:0; display:flex; align-items:center; gap:8px;"><i data-lucide="search" style="color:var(--primary-color);"></i> Visual ID</h4>
              <p style="color:var(--text-muted); font-size:0.95rem; margin-bottom:0;">Hunting for the universally stamped resin identification codes (1 to 7) hidden on the bottom of containers.</p>
            </div>
            <div style="background:var(--surface-color); padding: 24px; border-radius:var(--radius-md); border:1px solid var(--border-color);">
              <h4 style="color:var(--text-main); margin-top:0; display:flex; align-items:center; gap:8px;"><i data-lucide="droplet" style="color:#3b82f6;"></i> Float Test</h4>
              <p style="color:var(--text-muted); font-size:0.95rem; margin-bottom:0;">Using the specific density of plastics. For example, HDPE and PP float in water, while PET and PVC sink.</p>
            </div>
            <div style="background:var(--surface-color); padding: 24px; border-radius:var(--radius-md); border:1px solid var(--border-color);">
              <h4 style="color:var(--text-main); margin-top:0; display:flex; align-items:center; gap:8px;"><i data-lucide="flame" style="color:#ef4444;"></i> Burn Test</h4>
              <p style="color:var(--text-muted); font-size:0.95rem; margin-bottom:0;">An advanced method where experienced users gently light a fragment to analyze the flame color and smell profile.</p>
            </div>
          </div>
        </div>

        <!-- 3) Community involvement -->
        <div class="rich-section" style="margin-top: 64px; background:var(--surface-hover); padding: 40px; border-radius:var(--radius-lg); border-left: 6px solid #8b5cf6;">
          <h2 style="display:flex;align-items:center;gap:12px; margin-top:0;"><i data-lucide="users" style="width:32px;height:32px;color:#8b5cf6;"></i> Community Involvement</h2>
          <p style="font-size: 1.1rem; color: var(--text-muted); margin-bottom: 24px;">The technology only solves half the problem. Altering human behavior and integrating into local culture solves the rest.</p>
          
          <ul class="rich-list" style="margin-bottom:0;">
            <li><strong>Education Workshops:</strong> Teaching schools and local communities about the dangers of single-use plastics and the real value of waste.</li>
            <li><strong>Reward Systems:</strong> Offering discounts or recycled products in exchange for bringing in heavily sorted, clean plastic.</li>
            <li><strong>Open Door Policy:</strong> Inviting neighbors to see the machines running, turning an abstract concept into visible magic that sparks local pride.</li>
          </ul>
        </div>

      </div>
    </div>
  `;
  container.innerHTML = html;
}

function renderCreate(container) {
  container.className = 'content-area fade-in';
  
  let html = `
    <div class="create-page" style="margin-top: -40px; margin-left: -40px; margin-right: -40px; padding-bottom: 40px;">
      
      <div class="hero" style="background: linear-gradient(135deg, var(--primary-color), var(--secondary-color)); text-align: center; padding: 100px 40px; border-radius: 0; box-shadow: none;">
        <h1 style="font-size: 3.5rem; margin-bottom: 24px;">Create Products</h1>
        <p style="font-size: 1.25rem; max-width: 800px; margin: 0 auto; opacity: 0.9;">Transform collected and shredded plastic into beautiful, functional objects. Discover the principles of good design and explore techniques for creating lasting products.</p>
      </div>

      <div class="rich-lesson-container" style="max-width: 1000px; margin: 0 auto; padding-top: 64px; padding-left: 24px; padding-right: 24px;">

        <!-- Featured Video -->
        <div class="rich-section" style="text-align: center; margin-bottom: 48px;">
          <h2>Featured Video: Making Products</h2>
          <div class="video-container" style="margin-top: 24px;">
            <iframe src="https://www.youtube.com/embed/VdUkOjIP0Ok" allow="accelerometer; autoplay; encrypted-media; gyroscope;" allowfullscreen></iframe>
          </div>
        </div>

        <!-- Intro -->
        <div class="rich-section" style="margin-top: 24px; background:var(--surface-hover); padding: 40px; border-radius:var(--radius-lg); border-left: 6px solid var(--primary-color);">
          <h2 style="display:flex;align-items:center;gap:12px; margin-top:0;"><i data-lucide="palette" style="width:32px;height:32px;color:var(--primary-color);"></i> Introduction to Creating</h2>
          <p style="font-size: 1.1rem; color: var(--text-muted); margin-bottom: 0;">Once you have established your collection point and built your workspace, it's time to create. The creation phase is where plastic waste is reborn. By employing different manufacturing techniques, you can transform discarded material into high-value objects that serve the community and generate income.</p>
        </div>

        <!-- Good Design -->
        <div class="rich-section" style="margin-top: 64px; background:var(--surface-color); padding: 40px; border-radius:var(--radius-lg); border-left: 6px solid var(--accent-color);">
          <h2 style="display:flex;align-items:center;gap:12px; margin-top:0;"><i data-lucide="pen-tool" style="width:32px;height:32px;color:var(--accent-color);"></i> Good Design</h2>
          <p style="font-size: 1.1rem; color: var(--text-muted); margin-bottom: 24px;">Recycled plastic doesn't have to look like trash. Good design is paramount to changing public perception.</p>
          
          <ul class="rich-list" style="margin-bottom:0;">
            <li><strong>Durability over Disposability:</strong> Design objects meant to last for years, not single-use items.</li>
            <li><strong>Fixable & Modular:</strong> Ensure the products can be repaired or easily disassembled at the end of their lifecycle.</li>
            <li><strong>Aesthetic Appeal:</strong> Use color sorting to create beautiful marbled effects or sleek solid colors that users actively want to buy or keep.</li>
          </ul>
        </div>

        <!-- Techniques Image -->
        <div style="margin-top: 64px; text-align: center;">
          <img src="techniques.jpeg" alt="Our Techniques" style="max-width: 100%; border-radius: var(--radius-lg); box-shadow: var(--shadow-md);">
        </div>

        <!-- Finished Objects Grid -->
        <h2 style="margin-top:48px; margin-bottom:24px; display:flex; align-items:center; gap:12px;"><i data-lucide="grid"></i> Our Techniques</h2>
        
        <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 32px; margin-bottom: 32px;">
          
          <!-- Finished Objects -->
          <div class="rich-section" style="margin-bottom:0; display:flex; flex-direction:column; background:var(--surface-color); border:1px solid var(--border-color);">
            <h3 style="display:flex;align-items:center;gap:12px;margin-top:0; color:var(--primary-color);"><i data-lucide="package" style="width:28px;height:28px;"></i> Finished Objects</h3>
            <p style="color:var(--text-muted); font-size:1rem; flex:1;">We specialize in producing a diverse range of finished products. From structural beams created via extrusion to flat durable panels created via the sheetpress. These raw materials can be further milled, cut, and assembled into heavy-duty furniture, structural items, and home decor.</p>
          </div>

          <!-- Injection Moulded -->
          <div class="rich-section" style="margin-bottom:0; display:flex; flex-direction:column; background:var(--surface-color); border:1px solid var(--border-color);">
            <h3 style="display:flex;align-items:center;gap:12px;margin-top:0; color:var(--secondary-color);"><i data-lucide="copy" style="width:28px;height:28px;"></i> Injection Moulded</h3>
            <img src="injection.jpeg" alt="Injection Moulded Components" style="max-width: 100%; height: 200px; object-fit: cover; border-radius: var(--radius-md); margin-bottom: 16px;">
            <p style="color:var(--text-muted); font-size:1rem; flex:1;">Injection moulding allows for high-precision, rapid replication of small objects. By forcing hot plastic into CNC-milled aluminum moulds, we can reliably produce everyday consumer products like carabiners, phone cases, bowls, and intricate mechanical parts.</p>
          </div>

        </div>

        <!-- Library -->
        <div class="rich-section" style="margin-top: 64px; background:var(--surface-hover); padding: 40px; border-radius:var(--radius-lg); border-left: 6px solid #8b5cf6;">
          <h2 style="display:flex;align-items:center;gap:12px; margin-top:0;"><i data-lucide="book-open" style="width:32px;height:32px;color:#8b5cf6;"></i> The Product Library</h2>
          <p style="font-size: 1.1rem; color: var(--text-muted); margin-bottom: 24px;">Don't reinvent the wheel. Our open-source product library offers hundreds of tested designs created by the community.</p>
          
          <ul class="rich-list" style="margin-bottom:0;">
            <li><i data-lucide="download" style="color:#8b5cf6;"></i> <strong>Download CAD Files:</strong> Instant access to 3D models and CNC files for mold making.</li>
            <li><i data-lucide="file-text" style="color:#8b5cf6;"></i> <strong>Instruction Manuals:</strong> Step-by-step guides on temperatures, pressures, and cooling times.</li>
            <li><i data-lucide="share-2" style="color:#8b5cf6;"></i> <strong>Share Back:</strong> Once you perfect a new product design, upload it to the library to help others around the globe.</li>
          </ul>
        </div>

      </div>
    </div>
  `;
  container.innerHTML = html;
}

function renderBusiness(container) {
  container.className = 'content-area fade-in';
  
  let html = `
    <div class="business-page" style="margin-top: -40px; margin-left: -40px; margin-right: -40px; padding-bottom: 40px;">
      
      <div class="hero" style="background: linear-gradient(135deg, var(--primary-color), var(--secondary-color)); text-align: center; padding: 100px 40px; border-radius: 0; box-shadow: none;">
        <h1 style="font-size: 3.5rem; margin-bottom: 24px;">Business Resources</h1>
        <p style="font-size: 1.25rem; max-width: 800px; margin: 0 auto; opacity: 0.9;">Turn your plastic recycling initiative into a financially sustainable operation. Explore actionable plans, scheduling templates, and funding strategies to scale your impact.</p>
      </div>

      <div class="rich-lesson-container" style="max-width: 1000px; margin: 0 auto; padding-top: 64px; padding-left: 24px; padding-right: 24px;">

        <!-- Business Image -->
        <div style="margin-bottom: 48px; text-align: center;">
          <img src="business.jpeg" alt="Business Overview" style="max-width: 100%; border-radius: var(--radius-lg); box-shadow: var(--shadow-md);">
        </div>

        <!-- Intro -->
        <div class="rich-section" style="margin-top: 24px; background:var(--surface-hover); padding: 40px; border-radius:var(--radius-lg); border-left: 6px solid var(--primary-color);">
          <h2 style="display:flex;align-items:center;gap:12px; margin-top:0;"><i data-lucide="briefcase" style="width:32px;height:32px;color:var(--primary-color);"></i> Introduction to Business</h2>
          <p style="font-size: 1.1rem; color: var(--text-muted); margin-bottom: 0;">Volunteering and passion will kickstart your workspace, but steady revenue is what keeps the machines running long-term. Transitioning from a hobby project to an official business ensures you can pay contributors, rent commercial space, and maximize the volume of plastic you process daily.</p>
        </div>

        <!-- ActionPlan -->
        <div class="rich-section" style="margin-top: 64px; background:var(--surface-color); padding: 40px; border-radius:var(--radius-lg); border-left: 6px solid var(--secondary-color);">
          <h2 style="display:flex;align-items:center;gap:12px; margin-top:0;"><i data-lucide="map" style="width:32px;height:32px;color:var(--secondary-color);"></i> Action Plan (Step-by-Step)</h2>
          
          <div class="video-container" style="margin-top: 24px; margin-bottom: 24px;">
            <iframe src="https://www.youtube.com/embed/w6Hyd9c5QMw" allow="accelerometer; autoplay; encrypted-media; gyroscope;" allowfullscreen></iframe>
          </div>

          <p style="font-size: 1.1rem; color: var(--text-muted); margin-bottom: 24px;">Don't wander blindly. Follow this proven roadmap utilized by hundreds of global workspaces to officially establish your brand.</p>
          
          <div style="display:flex; flex-direction:column; gap:16px;">
            <div style="padding:16px; border:1px dashed var(--border-color); border-radius:var(--radius-md); background:var(--surface-hover);">
              <h4 style="margin:0; font-size:1.05rem; display:flex; align-items:center; gap:8px;"><i data-lucide="target" style="color:var(--secondary-color);"></i> Phase 1: Market Validation</h4>
              <p style="margin:4px 0 0 0; color:var(--text-muted); font-size:0.95rem;">Research local plastic needs. Identify if your community lacks structural building materials vs. consumer household goods.</p>
            </div>
            <div style="padding:16px; border:1px dashed var(--border-color); border-radius:var(--radius-md); background:var(--surface-hover);">
              <h4 style="margin:0; font-size:1.05rem; display:flex; align-items:center; gap:8px;"><i data-lucide="dollar-sign" style="color:var(--secondary-color);"></i> Phase 2: Funding & Grants</h4>
              <p style="margin:4px 0 0 0; color:var(--text-muted); font-size:0.95rem;">Secure initial micro-grants from eco-organizations to purchase raw steel and motors for your first machines.</p>
            </div>
            <div style="padding:16px; border:1px dashed var(--border-color); border-radius:var(--radius-md); background:var(--surface-hover);">
              <h4 style="margin:0; font-size:1.05rem; display:flex; align-items:center; gap:8px;"><i data-lucide="building" style="color:var(--secondary-color);"></i> Phase 3: Registration</h4>
              <p style="margin:4px 0 0 0; color:var(--text-muted); font-size:0.95rem;">Legally register your entity as an NGO or For-Profit. Secure safety and operational permits for industrial workspace setups.</p>
            </div>
          </div>
        </div>

        <!-- Two Grid Layout -->
        <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 32px; margin-top: 64px;">
          
          <!-- Workspace Calculator -->
          <div class="rich-section" style="margin-bottom:0; display:flex; flex-direction:column; background:var(--surface-color); border:1px solid var(--border-color);">
            <h3 style="display:flex;align-items:center;gap:12px;margin-top:0; color:var(--accent-color);"><i data-lucide="calculator" style="width:28px;height:28px;"></i> Workspace Calculator</h3>
            <div class="video-container" style="margin-top: 16px; margin-bottom: 16px;">
              <iframe src="https://www.youtube.com/embed/mcoN76xG9Is" allow="accelerometer; autoplay; encrypted-media; gyroscope;" allowfullscreen></iframe>
            </div>
            <p style="color:var(--text-muted); font-size:1rem; flex:1; margin-bottom:16px;">Operating machines takes precise logistical planning. Utilize our standardized calculator to map out processing times vs raw material weight, estimating electrical draw against your profit margins.</p>
            <a href="Workspace_Calculator.csv" download class="btn btn-primary" style="align-self:flex-start; font-size:0.9rem; padding:8px 16px; text-decoration:none;"><i data-lucide="download" style="width:16px;height:16px;"></i> Download Calculator</a>
          </div>

          <!-- Business Plan Template -->
          <div class="rich-section" style="margin-bottom:0; display:flex; flex-direction:column; background:var(--surface-color); border:1px solid var(--border-color);">
            <h3 style="display:flex;align-items:center;gap:12px;margin-top:0; color:#8b5cf6;"><i data-lucide="file-spreadsheet" style="width:28px;height:28px;"></i> Business Plan Template</h3>
            <div class="video-container" style="margin-top: 16px; margin-bottom: 16px;">
              <iframe src="https://www.youtube.com/embed/IXzcRQNe-hc" allow="accelerometer; autoplay; encrypted-media; gyroscope;" allowfullscreen></iframe>
            </div>
            <p style="color:var(--text-muted); font-size:1rem; flex:1; margin-bottom:16px;">Skip the guesswork. Download our pre-filled Excel frameworks tailored specifically for localized plastic recycling operations. Includes built-in ROI calculators, labor projection costs, electricity overhead estimations, and expected material yield margins.</p>
            <a href="Business_Plan_Template.csv" download class="btn btn-primary" style="align-self:flex-start; font-size:0.9rem; padding:8px 16px; text-decoration:none;"><i data-lucide="download" style="width:16px;height:16px;"></i> Download Financial Template</a>
          </div>

        </div>

        <!-- Bazar Section -->
        <h2 style="margin-top:64px; margin-bottom:24px; display:flex; align-items:center; gap:12px;"><i data-lucide="shopping-bag" style="width:32px;height:32px;color:var(--primary-color);"></i> Bazar</h2>
        
        <div class="rich-section" style="margin-top: 0; background:var(--surface-color); padding: 40px; border-radius:var(--radius-lg); border-left: 6px solid var(--primary-color);">
          <div style="display:flex; flex-direction:column; gap:32px;">
            
            <!-- Overview -->
            <div>
              <h3 style="margin:0 0 8px 0; display:flex; align-items:center; gap:8px;"><i data-lucide="eye" style="color:var(--primary-color);width:24px;height:24px;"></i> Overview</h3>
              <p style="margin:0; color:var(--text-muted); font-size:1.1rem; line-height: 1.6;">The Bazar is our global marketplace enabling workspaces to buy, sell, and trade custom recycled products, machinery parts, and specialized moulds. Here is how to launch your storefront.</p>
            </div>
            
            <!-- Setup Account -->
            <div>
              <h3 style="margin:0 0 8px 0; display:flex; align-items:center; gap:8px;"><i data-lucide="user-plus" style="color:var(--primary-color);width:24px;height:24px;"></i> Set up account</h3>
              <p style="margin:0; color:var(--text-muted); font-size:1.1rem; line-height: 1.6;">Create your vendor profile. Ensure you include high-quality photos of your local workspace, a compelling bio detailing your mission, and contact information for custom bulk orders.</p>
            </div>
            
            <!-- Setup Payment -->
            <div>
              <h3 style="margin:0 0 8px 0; display:flex; align-items:center; gap:8px;"><i data-lucide="credit-card" style="color:var(--primary-color);width:24px;height:24px;"></i> Set up payment</h3>
              <p style="margin:0; color:var(--text-muted); font-size:1.1rem; line-height: 1.6;">Link your localized bank account or Stripe processing center to enable secure checkout for international buyers purchasing your upcycled goods.</p>
            </div>

            <!-- Listing Guidelines -->
            <div>
              <h3 style="margin:0 0 8px 0; display:flex; align-items:center; gap:8px;"><i data-lucide="list-checks" style="color:var(--primary-color);width:24px;height:24px;"></i> Listing Guidelines</h3>
              <p style="margin:0; color:var(--text-muted); font-size:1.1rem; line-height: 1.6;">All listings must explicitly state the plastic type used (e.g., 100% recycled HDPE). Do not post items mixed with toxic materials. Clear dimensions and weight must be provided for machinery components.</p>
            </div>

            <!-- Setup Shipping -->
            <div>
              <h3 style="margin:0 0 8px 0; display:flex; align-items:center; gap:8px;"><i data-lucide="truck" style="color:var(--primary-color);width:24px;height:24px;"></i> Set up shipping</h3>
              <p style="margin:0; color:var(--text-muted); font-size:1.1rem; line-height: 1.6;">Configure your shipping zones. Since structural beams and machinery parts can be heavy, utilize our freight calculators to avoid taking a loss on long-distance logistics.</p>
            </div>

            <!-- Get Featured -->
            <div>
              <h3 style="margin:0 0 8px 0; display:flex; align-items:center; gap:8px;"><i data-lucide="star" style="color:var(--primary-color);width:24px;height:24px;"></i> Get Featured</h3>
              <p style="margin:0; color:var(--text-muted); font-size:1.1rem; line-height: 1.6;">Submit your absolute best-selling product or your most innovative mould design to our community review board. Featured items receive front-page visibility and targeted newsletter shoutouts.</p>
            </div>
            
          </div>
        </div>

      </div>
    </div>
  `;
  container.innerHTML = html;
}

// Global App Actions
window.app = {
  toggleBookmark: function(id) {
    if(state.bookmarks.includes(id)) {
      state.bookmarks = state.bookmarks.filter(b => b !== id);
    } else {
      state.bookmarks.push(id);
    }
    saveState();
    handleRoute(); // re-render to update UI
  },
  
  renderDashboard: function() {
    window.location.hash = 'dashboard';
    const container = document.getElementById('content');
    container.className = 'content-area fade-in';
    
    const badges = [
      { id: 'b1', name: 'First Steps', req: 50, icon: 'footprints' },
      { id: 'b2', name: 'Avid Learner', req: 150, icon: 'book-open' },
      { id: 'b3', name: 'Eco Warrior', req: 300, icon: 'shield' }
    ];
    
    const completedVideos = db.modules.filter(m => state.watched.includes(m.id) && m.type === 'video');
    const completedArt = db.modules.filter(m => state.watched.includes(m.id) && m.type === 'article');
    
    let html = `
      <h1 class="section-title" style="font-size: 2.5rem;"><i data-lucide="user"></i> My Dashboard</h1>
      
      <div class="dashboard-stats">
        <div class="stat-card">
          <div class="stat-icon"><i data-lucide="star"></i></div>
          <div class="stat-info">
            <h4>Total Points</h4>
            <p>${state.points}</p>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon"><i data-lucide="video"></i></div>
          <div class="stat-info">
            <h4>Videos Watched</h4>
            <p>${completedVideos.length}</p>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon" style="background-color:rgba(14, 165, 233, 0.1);color:var(--secondary-color)"><i data-lucide="file-text"></i></div>
          <div class="stat-info">
            <h4>Articles Read</h4>
            <p>${completedArt.length}</p>
          </div>
        </div>
      </div>
      
      <h2 class="section-title"><i data-lucide="award"></i> Achievements</h2>
      <div class="badges-container" style="margin-bottom: 40px">
        ${badges.map(b => `
          <div class="badge-item ${state.points >= b.req ? 'earned' : ''}">
            <i data-lucide="${b.icon}"></i>
            <span style="font-weight:600">${b.name}</span>
            <small style="font-size:0.75rem">${b.req} pts</small>
          </div>
        `).join('')}
      </div>

      <div class="ai-recommendation" style="margin-bottom: 40px">
        <div style="display:flex;align-items:center;gap:12px;margin-bottom:16px;">
          <i data-lucide="bot" style="color:var(--primary-color);width:32px;height:32px;"></i>
          <h2 style="font-size:1.5rem">AI Smart Recommendations</h2>
        </div>
        <p style="margin-bottom:24px;color:var(--text-muted);">Based on your learning history (${state.watched.length} items completed), we suggest checking out these modules to maximize your impact.</p>
        <div class="courses-grid" id="ai-recs-grid">
           <!-- Handled via JS logic below mock -->
        </div>
      </div>
    `;
    
    container.innerHTML = html;
    
    // Populate AI Recs (Mock: just pick 2 uncompleted ones)
    const aiGrid = container.querySelector('#ai-recs-grid');
    const uncompleted = db.modules.filter(m => !state.watched.includes(m.id)).slice(0, 2);
    if(uncompleted.length) {
      aiGrid.innerHTML = uncompleted.map(m => renderCourseCard(m)).join('');
    } else {
      aiGrid.innerHTML = `<p>You have completed all available modules! Check back later.</p>`;
    }
    
    lucide.createIcons();
  }
};
