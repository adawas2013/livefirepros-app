/* ================================================
   homeowner.js — Homeowner dashboard views
   ================================================ */

const Homeowner = (() => {

  function nav() {
    return `
      <div class="nav-section-label">Main</div>
      <button class="nav-item" data-route="/homeowner/dashboard">
        <span class="nav-icon">📊</span> Dashboard
      </button>
      <button class="nav-item" data-route="/homeowner/new-project">
        <span class="nav-icon">➕</span> New Project
      </button>
      <div class="nav-section-label">Activity</div>
      <button class="nav-item" data-route="/homeowner/contractors">
        <span class="nav-icon">🔧</span> Browse Pros
      </button>
      <button class="nav-item" data-route="/homeowner/messages">
        <span class="nav-icon">💬</span> Messages
      </button>
      <button class="nav-item" data-route="/homeowner/reviews">
        <span class="nav-icon">⭐</span> My Reviews
      </button>`;
  }

  // ── Dashboard ──────────────────────────────────
  function dashboard() {
    const user = Store.getCurrentUser();
    const leads = Store.getLeadsForHomeowner(user.id);
    const active = leads.filter(l => l.status !== 'completed' && l.status !== 'cancelled');
    const completed = leads.filter(l => l.status === 'completed');

    const page = document.getElementById('pageContent');
    page.innerHTML = `
      <div class="page-wrapper">
        <div class="page-header">
          <div>
            <h1>Welcome back, <span class="fire-accent">${user.name.split(' ')[0]}</span></h1>
            <div class="page-subtitle">Here's an overview of your projects</div>
          </div>
          <button class="btn btn-primary" onclick="Router.navigate('/homeowner/new-project')">➕ New Project</button>
        </div>

        <div class="stats-grid">
          ${UI.statCard('Active Projects', active.length, '🔥')}
          ${UI.statCard('Completed', completed.length, '✅', 'green')}
          ${UI.statCard('Total Invested', UI.formatMoney(completed.reduce((s, l) => s + (l.quoteAmount || 0), 0)), '💰', 'blue')}
          ${UI.statCard('Pending Quotes', leads.filter(l => l.status === 'matched').length, '📋', 'purple')}
        </div>

        <div class="page-header" style="margin-top:1.5rem">
          <h1 style="font-size:1.15rem">Your Projects</h1>
        </div>
        ${leads.length === 0 ? UI.emptyState('📋', 'No projects yet', 'Submit your first project request to get matched with top-rated pros.') : ''}
        <div class="project-cards">
          ${leads.map(l => _projectCard(l)).join('')}
        </div>
      </div>`;
    _bindProjectCards();
  }

  function _projectCard(lead) {
    const icons = {
      'Gas Fireplace Install': '🔥', 'Wood-Burning Fireplace': '🪵', 'Outdoor Kitchen': '🍳',
      'BBQ Island': '🥩', 'Fire Pit': '🔥', 'Fire Table': '🕯️', 'Chimney Repair': '🧱',
      'Gas Line Install': '⛽', 'Fireplace Remodel': '🏠', 'Patio Heater Install': '☀️',
      'Pizza Oven': '🍕', 'Outdoor Lighting': '💡', 'Hardscape / Patio': '🪨',
      'Fire & Water Feature': '✨'
    };
    const icon = icons[lead.serviceType] || '🔥';

    return `
      <div class="card card-glow project-card" data-lead="${lead.id}">
        <div class="project-thumb">${icon}</div>
        <div class="project-info">
          <div style="display:flex;justify-content:space-between;align-items:start;gap:0.5rem">
            <div class="project-title">${lead.title}</div>
            ${UI.badge(lead.status)}
          </div>
          <div class="project-meta" style="margin-top:0.5rem">
            <span>📍 ${lead.location}</span>
            <span>💰 ${lead.budget}</span>
            <span>📅 ${UI.formatDate(lead.createdDate)}</span>
          </div>
        </div>
      </div>`;
  }

  function _bindProjectCards() {
    document.querySelectorAll('.project-card').forEach(card => {
      card.addEventListener('click', () => {
        Router.navigate('/homeowner/project/' + card.dataset.lead);
      });
    });
  }

  // ── Project detail ─────────────────────────────
  function projectDetail(params) {
    const lead = Store.getLead(params.id);
    if (!lead) { Router.navigate('/homeowner/dashboard'); return; }

    const contractor = lead.contractorId ? Store.getUser(lead.contractorId) : null;
    const pipelineSteps = ['Submitted', 'Matched', 'Quoted', 'In Progress', 'Completed'];

    const page = document.getElementById('pageContent');
    page.innerHTML = `
      <div class="page-wrapper">
        <div class="page-header">
          <div>
            <button class="btn btn-ghost btn-sm" onclick="Router.navigate('/homeowner/dashboard')" style="margin-bottom:0.5rem">← Back to Projects</button>
            <h1>${lead.title}</h1>
            <div class="page-subtitle">${lead.serviceType} · ${lead.location}</div>
          </div>
          ${UI.badge(lead.status)}
        </div>

        ${UI.pipeline(pipelineSteps, lead.status)}

        <div style="display:grid;grid-template-columns:2fr 1fr;gap:1.5rem;margin-top:1.5rem">
          <div>
            <div class="card">
              <div class="card-header"><h3 style="font-size:0.95rem;font-weight:700">Project Details</h3></div>
              <div class="card-body">
                <p style="color:var(--text-secondary);font-size:0.88rem;line-height:1.7">${lead.description}</p>
                <div style="display:grid;grid-template-columns:1fr 1fr;gap:1rem;margin-top:1.25rem">
                  <div><span class="stat-label">Budget</span><div style="font-weight:600;margin-top:0.25rem">${lead.budget}</div></div>
                  <div><span class="stat-label">Timeline</span><div style="font-weight:600;margin-top:0.25rem">${lead.timeline}</div></div>
                  <div><span class="stat-label">Submitted</span><div style="font-weight:600;margin-top:0.25rem">${UI.formatDate(lead.createdDate)}</div></div>
                  ${lead.quoteAmount ? `<div><span class="stat-label">Quote</span><div style="font-weight:600;margin-top:0.25rem;color:var(--fire-400)">${UI.formatMoney(lead.quoteAmount)}</div></div>` : ''}
                </div>
                ${lead.notes ? `<div style="margin-top:1rem;padding:0.75rem;background:var(--bg-tertiary);border-radius:var(--radius-sm);font-size:0.82rem;color:var(--text-secondary)"><strong>Notes:</strong> ${lead.notes}</div>` : ''}
                ${lead.photos && lead.photos.length ? `<div style="margin-top:1rem"><strong style="font-size:0.82rem">Photos (${lead.photos.length})</strong><div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:0.5rem">${lead.photos.map(p => `<img src="${p.data}" alt="${p.name || 'Photo'}" style="width:120px;height:120px;object-fit:cover;border-radius:8px;border:1px solid var(--border);cursor:pointer" onclick="window.open(this.src,'_blank')">`).join('')}</div></div>` : ''}
              </div>
            </div>

            ${lead.status === 'quoted' ? `
              <div class="card" style="margin-top:1rem;border-color:var(--fire-700)">
                <div class="card-body" style="text-align:center;padding:1.5rem">
                  <div style="font-size:1.5rem;margin-bottom:0.5rem">💰</div>
                  <div style="font-size:1.1rem;font-weight:700;margin-bottom:0.25rem">Quote Received: ${UI.formatMoney(lead.quoteAmount)}</div>
                  <p style="font-size:0.82rem;color:var(--text-secondary);margin-bottom:1rem">Review the quote from ${contractor ? contractor.company || contractor.name : 'your contractor'} and approve to begin the project.</p>
                  <div style="display:flex;gap:0.75rem;justify-content:center">
                    <button class="btn btn-primary" onclick="Homeowner.approveQuote('${lead.id}')">✓ Approve &amp; Start</button>
                    <button class="btn btn-secondary" onclick="Homeowner.declineQuote('${lead.id}')">Request Changes</button>
                  </div>
                </div>
              </div>` : ''}

            ${lead.status === 'completed' ? `
              <div class="card" style="margin-top:1rem">
                <div class="card-body" style="text-align:center;padding:1.5rem">
                  <div style="font-size:1.5rem;margin-bottom:0.5rem">⭐</div>
                  <div style="font-size:1.1rem;font-weight:700;margin-bottom:0.5rem">Project Complete!</div>
                  <button class="btn btn-primary" onclick="Homeowner.showReviewForm('${lead.id}')">Leave a Review</button>
                </div>
              </div>` : ''}

            ${(lead.status === 'in_progress' || lead.status === 'quoted' || lead.status === 'completed') && contractor ? `
              <div class="card" style="margin-top:1rem">
                <div class="card-header">
                  <h3 style="font-size:0.95rem;font-weight:700">💬 Messages</h3>
                </div>
                <div id="projectMessages"></div>
                <div class="msg-input-row">
                  <input type="text" id="msgInput" placeholder="Type a message...">
                  <button class="btn btn-primary" onclick="Homeowner.sendMessage('${lead.id}')">Send</button>
                </div>
              </div>` : ''}
          </div>

          <div>
            ${contractor ? `
              <div class="card">
                <div class="card-body" style="text-align:center">
                  <div class="pro-card-avatar" style="margin:0 auto 0.75rem;width:64px;height:64px;font-size:1.2rem">${contractor.avatar}</div>
                  <div style="font-weight:700">${contractor.name}</div>
                  <div style="font-size:0.8rem;color:var(--text-muted)">${contractor.company || ''}</div>
                  <div style="margin:0.5rem 0">${UI.stars(contractor.rating || 0)} <span style="font-size:0.75rem;color:var(--text-muted)">(${contractor.reviewCount || 0})</span></div>
                  <div style="font-size:0.78rem;color:var(--text-secondary)">${contractor.license || ''}</div>
                  <button class="btn btn-secondary btn-sm btn-block" style="margin-top:0.75rem" onclick="Router.navigate('/homeowner/contractor/${contractor.id}')">View Profile</button>
                </div>
              </div>` : `
              <div class="card">
                <div class="card-body" style="text-align:center;padding:2rem">
                  <div style="font-size:2rem;margin-bottom:0.75rem;opacity:0.3">🔍</div>
                  <div style="font-weight:600;margin-bottom:0.25rem">Matching in Progress</div>
                  <p style="font-size:0.82rem;color:var(--text-muted)">We're finding the best pro for your project. You'll be notified once matched!</p>
                </div>
              </div>`}

            <div class="card" style="margin-top:1rem">
              <div class="card-header"><h3 style="font-size:0.95rem;font-weight:700">Timeline</h3></div>
              <div class="card-body">
                ${_timelineEvents(lead)}
              </div>
            </div>
          </div>
        </div>
      </div>`;

    // Render messages
    if (lead.contractorId && (lead.status === 'in_progress' || lead.status === 'quoted' || lead.status === 'completed')) {
      _renderMessages(lead.id);
    }
  }

  function _timelineEvents(lead) {
    const events = [];
    if (lead.createdDate) events.push({ date: lead.createdDate, text: 'Project submitted', icon: '📋' });
    if (lead.matchedDate) events.push({ date: lead.matchedDate, text: 'Matched with contractor', icon: '🤝' });
    if (lead.quotedDate) events.push({ date: lead.quotedDate, text: `Quote received: ${UI.formatMoney(lead.quoteAmount)}`, icon: '💰' });
    if (lead.startedDate) events.push({ date: lead.startedDate, text: 'Construction started', icon: '🔨' });
    if (lead.completedDate) events.push({ date: lead.completedDate, text: 'Project completed', icon: '✅' });

    return events.map(e => `
      <div style="display:flex;gap:0.75rem;padding:0.5rem 0;border-bottom:1px solid var(--border)">
        <div style="font-size:1rem">${e.icon}</div>
        <div>
          <div style="font-size:0.82rem;font-weight:600">${e.text}</div>
          <div style="font-size:0.7rem;color:var(--text-muted)">${UI.formatDate(e.date)}</div>
        </div>
      </div>`).join('');
  }

  function _renderMessages(leadId) {
    const container = document.getElementById('projectMessages');
    if (!container) return;
    const msgs = Store.getMessages(leadId);
    const user = Store.getCurrentUser();
    container.innerHTML = `<div class="msg-container">${msgs.map(m => `
      <div class="msg-bubble ${m.from === user.id ? 'sent' : 'received'}">
        <div>${m.text}</div>
        <div class="msg-time">${m.time}</div>
      </div>`).join('')}</div>`;
    const msgContainer = container.querySelector('.msg-container');
    if (msgContainer) msgContainer.scrollTop = msgContainer.scrollHeight;
  }

  function sendMessage(leadId) {
    const input = document.getElementById('msgInput');
    const text = input.value.trim();
    if (!text) return;
    const user = Store.getCurrentUser();
    const now = new Date();
    const time = now.toISOString().slice(0, 10) + ' ' + now.toTimeString().slice(0, 5);
    Store.addMessage(leadId, { from: user.id, text, time });
    input.value = '';
    _renderMessages(leadId);
    UI.toast('Message sent', 'success');
  }

  function approveQuote(leadId) {
    Store.updateLead(leadId, { status: 'in_progress', startedDate: Store.today() });
    UI.toast('Quote approved! Project is now in progress.', 'success');
    projectDetail({ id: leadId });
  }

  function declineQuote(leadId) {
    const lead = Store.getLead(leadId);
    Store.addMessage(leadId, {
      from: Store.getCurrentUser().id,
      text: 'Hi, I\'d like to discuss the quote. Can we explore some adjustments?',
      time: new Date().toISOString().slice(0, 10) + ' ' + new Date().toTimeString().slice(0, 5)
    });
    UI.toast('Message sent to contractor about the quote.', 'info');
    projectDetail({ id: leadId });
  }

  // ── New project ────────────────────────────────
  function newProject() {
    const page = document.getElementById('pageContent');
    page.innerHTML = `
      <div class="page-wrapper" style="max-width:720px">
        <div class="page-header">
          <div>
            <h1>Submit <span class="fire-accent">New Project</span></h1>
            <div class="page-subtitle">Tell us about your project and we'll match you with the best pros</div>
          </div>
        </div>
        <form class="card" id="newProjectForm" onsubmit="Homeowner.handleNewProject(event)">
          <div class="card-body">
            ${UI.formGroup('Service Type', UI.selectHtml('serviceType', DATA.serviceTypes))}
            ${UI.formGroup('Project Title', '<input type="text" id="projectTitle" placeholder="e.g., Modern Fire Pit for Backyard" required>')}
            ${UI.formGroup('Description', '<textarea id="projectDesc" rows="4" placeholder="Describe your project in detail — dimensions, materials, style preferences, existing conditions..." required></textarea>')}
            <div class="form-row">
              ${UI.formGroup('Location', '<input type="text" id="projectLocation" placeholder="City, CA" required>')}
              ${UI.formGroup('Timeline', UI.selectHtml('timeline', DATA.timelines))}
            </div>
            ${UI.formGroup('Budget Range', UI.selectHtml('budget', DATA.budgetRanges))}
            ${UI.formGroup('Photos (optional)', `
              <div class="upload-area" id="uploadArea" onclick="document.getElementById('photoUpload').click()">
                <div class="upload-icon">📸</div>
                <div>Click to upload photos of your space</div>
                <div style="font-size:0.72rem;color:var(--text-muted);margin-top:0.25rem">JPG, PNG up to 10MB each</div>
                <input type="file" id="photoUpload" style="display:none" multiple accept="image/*" onchange="Homeowner.previewPhotos(this)">
              </div>
              <div id="photoPreview" style="display:flex;flex-wrap:wrap;gap:8px;margin-top:8px"></div>
            `, 'Photos help contractors give more accurate quotes')}
            ${UI.formGroup('Additional Notes', '<textarea id="projectNotes" rows="2" placeholder="Any other details — HOA requirements, access info, preferences..."></textarea>')}
          </div>
          <div class="card-footer" style="display:flex;justify-content:flex-end;gap:0.75rem">
            <button type="button" class="btn btn-secondary" onclick="Router.navigate('/homeowner/dashboard')">Cancel</button>
            <button type="submit" class="btn btn-primary">🔥 Submit Project</button>
          </div>
        </form>
      </div>`;
  }

  function handleNewProject(e) {
    e.preventDefault();
    const user = Store.getCurrentUser();
    const serviceType = document.getElementById('serviceType').value;
    const title = document.getElementById('projectTitle').value.trim();
    const desc = document.getElementById('projectDesc').value.trim();
    const location = document.getElementById('projectLocation').value.trim();
    const timeline = document.getElementById('timeline').value;
    const budget = document.getElementById('budget').value;
    const notes = document.getElementById('projectNotes').value.trim();
    const fileInput = document.getElementById('photoUpload');

    if (!serviceType || !title || !desc || !location) {
      UI.toast('Please fill in all required fields', 'error');
      return;
    }

    // Read photos as base64
    const files = fileInput && fileInput.files ? Array.from(fileInput.files) : [];
    const MAX_SIZE = 10 * 1024 * 1024; // 10MB
    const oversized = files.filter(f => f.size > MAX_SIZE);
    if (oversized.length) {
      UI.toast('Some photos exceed 10MB limit — please use smaller files', 'error');
      return;
    }

    const readFiles = files.map(f => new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve({ name: f.name, type: f.type, data: reader.result });
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(f);
    }));

    Promise.all(readFiles).then(photos => {
      const validPhotos = (photos || []).filter(Boolean);

      const lead = {
        id: Store.genId('lead'),
        homeownerId: user.id,
        contractorId: null,
        serviceType,
        title,
        description: desc,
        location,
        timeline: timeline || 'Flexible / Planning phase',
        budget: budget || 'Under $5,000',
        status: 'submitted',
        urgency: timeline === 'ASAP' ? 'hot' : (timeline === 'Within 2 weeks' ? 'warm' : 'cool'),
        leadCost: Math.floor(Math.random() * 30) + 20,
        createdDate: Store.today(),
        matchedDate: null,
        quotedDate: null,
        quoteAmount: null,
        startedDate: null,
        completedDate: null,
        notes,
        photos: validPhotos
      };

      Store.addLead(lead);

      // Notify admin
      Store.addNotification({
        id: Store.genId('notif'),
        userId: 'admin-1',
        type: 'system',
        text: `New project submitted: ${title} in ${location}`,
        date: Store.today(),
        read: false,
        link: lead.id
      });

      UI.toast('Project submitted! We\'ll match you with pros soon.', 'success');
      Router.navigate('/homeowner/project/' + lead.id);
    });
  }

  function previewPhotos(input) {
    const preview = document.getElementById('photoPreview');
    if (!preview) return;
    preview.innerHTML = '';
    const files = input.files ? Array.from(input.files) : [];
    files.forEach(f => {
      const reader = new FileReader();
      reader.onload = () => {
        const img = document.createElement('img');
        img.src = reader.result;
        img.style.cssText = 'width:80px;height:80px;object-fit:cover;border-radius:8px;border:1px solid var(--border)';
        preview.appendChild(img);
      };
      reader.readAsDataURL(f);
    });
    if (files.length) {
      document.getElementById('uploadArea').querySelector('.upload-icon').textContent = '✅';
    }
  }

  // ── Browse contractors ─────────────────────────
  function browseContractors() {
    const contractors = Store.getContractors();
    const page = document.getElementById('pageContent');
    page.innerHTML = `
      <div class="page-wrapper">
        <div class="page-header">
          <div>
            <h1>Browse <span class="fire-accent">Pros</span></h1>
            <div class="page-subtitle">Top-rated fire &amp; outdoor living professionals in SoCal</div>
          </div>
        </div>
        <div class="pro-cards">
          ${contractors.map(c => _proCard(c)).join('')}
        </div>
      </div>`;
  }

  function _proCard(c) {
    const reviews = Store.getReviewsForContractor(c.id);
    return `
      <div class="card card-glow" style="cursor:pointer" onclick="Router.navigate('/homeowner/contractor/${c.id}')">
        <div class="card-body">
          <div class="pro-card-header">
            <div class="pro-card-avatar">${c.avatar}</div>
            <div>
              <div class="pro-card-name">${c.name}</div>
              <div class="pro-card-company">${c.company || ''}</div>
              <div style="margin-top:0.25rem">${UI.stars(Math.round(c.rating || 0))} <span style="font-size:0.72rem;color:var(--text-muted)">${c.rating || 0} (${c.reviewCount || 0})</span></div>
            </div>
          </div>
          <div class="pro-card-specialties">
            ${(c.specialties || []).map(s => `<span class="badge badge-fire">${s}</span>`).join('')}
          </div>
          <div style="font-size:0.8rem;color:var(--text-secondary);margin-bottom:0.75rem">
            📍 ${(c.serviceAreas || []).slice(0, 3).join(', ')}${(c.serviceAreas || []).length > 3 ? '…' : ''}
          </div>
          <div class="pro-card-stats">
            <div><div class="pro-card-stat-value">${c.completedJobs || 0}</div><div class="pro-card-stat-label">Jobs</div></div>
            <div><div class="pro-card-stat-value">${c.responseTime || '—'}</div><div class="pro-card-stat-label">Response</div></div>
            <div><div class="pro-card-stat-value">${c.yearEstablished || '—'}</div><div class="pro-card-stat-label">Since</div></div>
          </div>
        </div>
      </div>`;
  }

  // ── Contractor profile ─────────────────────────
  function contractorProfile(params) {
    const c = Store.getUser(params.id);
    if (!c || c.role !== 'contractor') { Router.navigate('/homeowner/contractors'); return; }
    const reviews = Store.getReviewsForContractor(c.id);

    const page = document.getElementById('pageContent');
    page.innerHTML = `
      <div class="page-wrapper">
        <button class="btn btn-ghost btn-sm" onclick="Router.navigate('/homeowner/contractors')" style="margin-bottom:1rem">← Back to Pros</button>

        <div class="profile-header">
          <div class="profile-avatar">${c.avatar}</div>
          <div>
            <div class="profile-name">${c.name}</div>
            <div class="profile-company">${c.company || ''}</div>
            <div style="margin:0.5rem 0">${UI.stars(Math.round(c.rating || 0))} <span style="font-size:0.82rem;color:var(--text-muted)">${c.rating} · ${c.reviewCount} reviews</span></div>
            <div style="display:flex;gap:1rem;flex-wrap:wrap;font-size:0.82rem;color:var(--text-secondary)">
              <span>📋 ${c.license || 'N/A'}</span>
              <span>🛡️ ${c.insuranceVerified ? 'Insured & Verified' : 'Pending verification'}</span>
              <span>📅 Est. ${c.yearEstablished || '—'}</span>
            </div>
          </div>
        </div>

        <div style="display:grid;grid-template-columns:2fr 1fr;gap:1.5rem">
          <div>
            <div class="card">
              <div class="card-header"><h3 style="font-size:0.95rem;font-weight:700">About</h3></div>
              <div class="card-body">
                <p style="font-size:0.88rem;color:var(--text-secondary);line-height:1.7">${c.bio || 'No bio available.'}</p>
                <div style="margin-top:1rem">
                  <div class="form-label">Specialties</div>
                  <div class="chips" style="margin-top:0.35rem">
                    ${(c.specialties || []).map(s => `<span class="chip active">${s}</span>`).join('')}
                  </div>
                </div>
                <div style="margin-top:1rem">
                  <div class="form-label">Service Areas</div>
                  <div class="chips" style="margin-top:0.35rem">
                    ${(c.serviceAreas || []).map(a => `<span class="chip">${a}</span>`).join('')}
                  </div>
                </div>
              </div>
            </div>

            <div class="card" style="margin-top:1rem">
              <div class="card-header"><h3 style="font-size:0.95rem;font-weight:700">Portfolio</h3></div>
              <div class="card-body">
                <div class="portfolio-grid">
                  ${(c.portfolio || []).map(p => `
                    <div class="portfolio-item">
                      ${p.emoji}
                      <div class="portfolio-label">${p.label}</div>
                    </div>`).join('')}
                </div>
              </div>
            </div>

            <div class="card" style="margin-top:1rem">
              <div class="card-header">
                <h3 style="font-size:0.95rem;font-weight:700">Reviews (${reviews.length})</h3>
              </div>
              <div class="card-body" style="padding:0">
                ${reviews.length === 0 ? '<div style="padding:1.5rem;text-align:center;color:var(--text-muted);font-size:0.85rem">No reviews yet</div>' :
                  reviews.map(r => `
                    <div class="review-card">
                      <div class="review-meta">
                        ${UI.stars(r.rating)}
                        <span class="review-author">${r.homeownerName}</span>
                        <span class="review-date">${UI.formatDate(r.date)}</span>
                      </div>
                      <div class="review-text">${r.text}</div>
                    </div>`).join('')}
              </div>
            </div>
          </div>

          <div>
            <div class="card">
              <div class="card-body">
                <div style="text-align:center">
                  <div style="font-size:2.5rem;font-weight:800;color:var(--fire-400)">${c.rating || '—'}</div>
                  <div style="margin:0.25rem 0">${UI.stars(Math.round(c.rating || 0))}</div>
                  <div style="font-size:0.78rem;color:var(--text-muted)">${c.reviewCount || 0} reviews</div>
                </div>
                <div style="margin-top:1.25rem;display:grid;gap:0.75rem">
                  <div style="display:flex;justify-content:space-between;font-size:0.82rem">
                    <span style="color:var(--text-muted)">Completed Jobs</span>
                    <span style="font-weight:700">${c.completedJobs || 0}</span>
                  </div>
                  <div style="display:flex;justify-content:space-between;font-size:0.82rem">
                    <span style="color:var(--text-muted)">Avg Response</span>
                    <span style="font-weight:700">${c.responseTime || '—'}</span>
                  </div>
                  <div style="display:flex;justify-content:space-between;font-size:0.82rem">
                    <span style="color:var(--text-muted)">Member Since</span>
                    <span style="font-weight:700">${UI.formatDate(c.joinedDate)}</span>
                  </div>
                </div>
                <button class="btn btn-primary btn-block" style="margin-top:1.25rem" onclick="Router.navigate('/homeowner/new-project')">📋 Request Quote</button>
              </div>
            </div>
          </div>
        </div>
      </div>`;
  }

  // ── Messages ───────────────────────────────────
  function messagesView() {
    const user = Store.getCurrentUser();
    const leads = Store.getLeadsForHomeowner(user.id).filter(l => l.contractorId);
    const page = document.getElementById('pageContent');

    page.innerHTML = `
      <div class="page-wrapper">
        <div class="page-header">
          <h1>💬 <span class="fire-accent">Messages</span></h1>
        </div>
        ${leads.length === 0 ? UI.emptyState('💬', 'No conversations yet', 'Messages will appear here once you\'re matched with a contractor.') : `
        <div style="display:grid;grid-template-columns:300px 1fr;gap:1rem;min-height:500px">
          <div class="card" style="overflow-y:auto">
            <div class="card-body" style="padding:0">
              ${leads.map((l, i) => {
                const co = Store.getUser(l.contractorId);
                const msgs = Store.getMessages(l.id);
                const lastMsg = msgs.length > 0 ? msgs[msgs.length - 1] : null;
                return `
                  <div class="notif-item ${i === 0 ? 'unread' : ''}" style="cursor:pointer" onclick="Homeowner.selectConvo('${l.id}')">
                    <div style="display:flex;align-items:center;gap:0.5rem">
                      <div class="avatar-sm avatar-orange" style="font-size:0.65rem;width:28px;height:28px">${co ? co.avatar : '?'}</div>
                      <div>
                        <div style="font-weight:600;font-size:0.82rem">${co ? co.name : 'Unknown'}</div>
                        <div style="font-size:0.72rem;color:var(--text-muted)">${l.serviceType}</div>
                      </div>
                    </div>
                    ${lastMsg ? `<div style="font-size:0.75rem;color:var(--text-secondary);margin-top:0.35rem;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${lastMsg.text.slice(0, 50)}…</div>` : ''}
                  </div>`;
              }).join('')}
            </div>
          </div>
          <div class="card" id="msgPanel">
            <div id="activeMsgArea" style="display:flex;flex-direction:column;height:100%">
              <div style="padding:2rem;text-align:center;color:var(--text-muted);flex:1;display:flex;align-items:center;justify-content:center">Select a conversation</div>
            </div>
          </div>
        </div>`}
      </div>`;

    // Auto-select first
    if (leads.length > 0) selectConvo(leads[0].id);
  }

  function selectConvo(leadId) {
    const lead = Store.getLead(leadId);
    if (!lead) return;
    const co = Store.getUser(lead.contractorId);
    const user = Store.getCurrentUser();
    const msgs = Store.getMessages(leadId);

    const area = document.getElementById('activeMsgArea');
    area.innerHTML = `
      <div style="padding:0.75rem 1rem;border-bottom:1px solid var(--border);display:flex;align-items:center;gap:0.75rem">
        <div class="avatar-sm avatar-orange" style="font-size:0.65rem;width:28px;height:28px">${co ? co.avatar : '?'}</div>
        <div>
          <div style="font-weight:700;font-size:0.88rem">${co ? co.name : 'Unknown'}</div>
          <div style="font-size:0.72rem;color:var(--text-muted)">${lead.title}</div>
        </div>
      </div>
      <div class="msg-container" style="flex:1;max-height:none" id="msgConvoScroll">
        ${msgs.map(m => `
          <div class="msg-bubble ${m.from === user.id ? 'sent' : 'received'}">
            <div>${m.text}</div>
            <div class="msg-time">${m.time}</div>
          </div>`).join('')}
      </div>
      <div class="msg-input-row">
        <input type="text" id="msgConvoInput" placeholder="Type a message..." onkeydown="if(event.key==='Enter')Homeowner.sendConvoMsg('${leadId}')">
        <button class="btn btn-primary" onclick="Homeowner.sendConvoMsg('${leadId}')">Send</button>
      </div>`;
    const scroll = document.getElementById('msgConvoScroll');
    if (scroll) scroll.scrollTop = scroll.scrollHeight;
  }

  function sendConvoMsg(leadId) {
    const input = document.getElementById('msgConvoInput');
    const text = input.value.trim();
    if (!text) return;
    const user = Store.getCurrentUser();
    const now = new Date();
    Store.addMessage(leadId, { from: user.id, text, time: now.toISOString().slice(0, 10) + ' ' + now.toTimeString().slice(0, 5) });
    input.value = '';
    selectConvo(leadId);
  }

  // ── Reviews ────────────────────────────────────
  function reviewsView() {
    const user = Store.getCurrentUser();
    const allReviews = Store.getReviews().filter(r => r.homeownerId === user.id);
    const completedLeads = Store.getLeadsForHomeowner(user.id).filter(l => l.status === 'completed');

    const page = document.getElementById('pageContent');
    page.innerHTML = `
      <div class="page-wrapper">
        <div class="page-header">
          <h1>⭐ <span class="fire-accent">My Reviews</span></h1>
        </div>

        ${completedLeads.length > 0 ? `
          <div class="card" style="margin-bottom:1.5rem">
            <div class="card-header"><h3 style="font-size:0.95rem;font-weight:700">Completed Projects — Leave a Review</h3></div>
            <div class="card-body" style="padding:0">
              ${completedLeads.map(l => {
                const hasReview = allReviews.some(r => r.leadId === l.id);
                const co = Store.getUser(l.contractorId);
                return `
                  <div style="display:flex;align-items:center;justify-content:space-between;padding:0.75rem 1rem;border-bottom:1px solid var(--border)">
                    <div>
                      <div style="font-weight:600;font-size:0.88rem">${l.title}</div>
                      <div style="font-size:0.75rem;color:var(--text-muted)">${co ? co.name : '—'} · Completed ${UI.formatDate(l.completedDate)}</div>
                    </div>
                    ${hasReview ? '<span class="badge badge-green">Reviewed</span>' : `<button class="btn btn-primary btn-sm" onclick="Homeowner.showReviewForm('${l.id}')">Write Review</button>`}
                  </div>`;
              }).join('')}
            </div>
          </div>` : ''}

        <div class="card">
          <div class="card-header"><h3 style="font-size:0.95rem;font-weight:700">Your Reviews (${allReviews.length})</h3></div>
          <div class="card-body" style="padding:0">
            ${allReviews.length === 0 ? '<div style="padding:2rem;text-align:center;color:var(--text-muted);font-size:0.85rem">You haven\'t written any reviews yet.</div>' :
              allReviews.map(r => {
                const co = Store.getUser(r.contractorId);
                return `
                  <div class="review-card">
                    <div class="review-meta">
                      ${UI.stars(r.rating)}
                      <span class="review-author">for ${co ? co.name : '—'}</span>
                      <span class="review-date">${UI.formatDate(r.date)}</span>
                    </div>
                    <div class="review-text">${r.text}</div>
                  </div>`;
              }).join('')}
          </div>
        </div>
      </div>`;
  }

  function showReviewForm(leadId) {
    const lead = Store.getLead(leadId);
    if (!lead) return;
    const co = Store.getUser(lead.contractorId);

    UI.modal('Leave a Review', `
      <div style="text-align:center;margin-bottom:1rem">
        <div style="font-weight:600">${co ? co.name : 'Contractor'}</div>
        <div style="font-size:0.82rem;color:var(--text-muted)">${lead.title}</div>
      </div>
      <div class="form-group" style="text-align:center">
        <label class="form-label">Your Rating</label>
        ${UI.ratingInput('rating', 5)}
      </div>
      ${UI.formGroup('Your Review', '<textarea id="reviewText" rows="4" placeholder="Share your experience..."></textarea>')}
    `, `
      <button class="btn btn-secondary" onclick="UI.closeModal()">Cancel</button>
      <button class="btn btn-primary" onclick="Homeowner.submitReview('${leadId}')">Submit Review</button>
    `);
    setTimeout(() => UI.initRatingInput(), 50);
  }

  function submitReview(leadId) {
    const lead = Store.getLead(leadId);
    const user = Store.getCurrentUser();
    const ratingEl = document.getElementById('rating-input');
    const rating = parseInt(ratingEl?.dataset.value || '5');
    const text = document.getElementById('reviewText').value.trim();

    if (!text) { UI.toast('Please write a review', 'error'); return; }

    const review = {
      id: Store.genId('rev'),
      leadId,
      homeownerId: user.id,
      contractorId: lead.contractorId,
      rating,
      text,
      date: Store.today(),
      homeownerName: user.name.split(' ')[0] + ' ' + user.name.split(' ').pop()[0] + '.'
    };

    Store.addReview(review);

    // Notify contractor
    Store.addNotification({
      id: Store.genId('notif'),
      userId: lead.contractorId,
      type: 'review',
      text: `${review.homeownerName} left you a ${rating}-star review! ⭐`,
      date: Store.today(),
      read: false,
      link: null
    });

    UI.closeModal();
    UI.toast('Review submitted! Thank you.', 'success');

    // Refresh if on reviews page
    const path = Router.getCurrentPath();
    if (path.includes('reviews')) reviewsView();
    else if (path.includes('project')) projectDetail({ id: leadId });
  }

  return {
    nav, dashboard, projectDetail, newProject, handleNewProject, previewPhotos,
    browseContractors, contractorProfile,
    messagesView, selectConvo, sendConvoMsg,
    reviewsView, showReviewForm, submitReview,
    approveQuote, declineQuote, sendMessage
  };
})();
