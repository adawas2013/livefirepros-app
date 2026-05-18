/* ================================================
   contractor.js — Contractor dashboard views
   ================================================ */

const Contractor = (() => {

  function nav() {
    return `
      <div class="nav-section-label">Main</div>
      <button class="nav-item" data-route="/contractor/dashboard">
        <span class="nav-icon">📊</span> Dashboard
      </button>
      <button class="nav-item" data-route="/contractor/leads">
        <span class="nav-icon">🔥</span> New Leads
      </button>
      <button class="nav-item" data-route="/contractor/jobs">
        <span class="nav-icon">📋</span> Active Jobs
      </button>
      <div class="nav-section-label">Account</div>
      <button class="nav-item" data-route="/contractor/profile">
        <span class="nav-icon">👤</span> My Profile
      </button>
      <button class="nav-item" data-route="/contractor/billing">
        <span class="nav-icon">💳</span> Billing
      </button>
      <button class="nav-item" data-route="/contractor/performance">
        <span class="nav-icon">📈</span> Performance
      </button>`;
  }

  // ── Dashboard ──────────────────────────────────
  function dashboard() {
    const user = Store.getCurrentUser();
    const myLeads = Store.getLeadsForContractor(user.id);
    const available = Store.getUnmatchedLeads();
    const active = myLeads.filter(l => l.status !== 'completed' && l.status !== 'cancelled');
    const completed = myLeads.filter(l => l.status === 'completed');
    const invoices = Store.getInvoices(user.id);
    const totalRev = completed.reduce((s, l) => s + (l.quoteAmount || 0), 0);

    const page = document.getElementById('pageContent');
    page.innerHTML = `
      <div class="page-wrapper">
        <div class="page-header">
          <div>
            <h1>Welcome back, <span class="fire-accent">${user.name.split(' ')[0]}</span></h1>
            <div class="page-subtitle">${user.company || 'Contractor Dashboard'}</div>
          </div>
          <button class="btn btn-primary" onclick="Router.navigate('/contractor/leads')">🔥 View New Leads</button>
        </div>

        <div class="stats-grid">
          ${UI.statCard('Available Leads', available.length, '🔥')}
          ${UI.statCard('Active Jobs', active.length, '📋', 'blue')}
          ${UI.statCard('Completed', completed.length, '✅', 'green')}
          ${UI.statCard('Total Revenue', UI.formatMoney(totalRev), '💰', 'purple')}
        </div>

        <div style="display:grid;grid-template-columns:2fr 1fr;gap:1.5rem;margin-top:0.5rem">
          <div>
            <div class="card">
              <div class="card-header">
                <h3 style="font-size:0.95rem;font-weight:700">Recent Jobs</h3>
                <button class="btn btn-ghost btn-sm" onclick="Router.navigate('/contractor/jobs')">View All →</button>
              </div>
              <div class="card-body" style="padding:0">
                ${myLeads.length === 0 ? '<div style="padding:2rem;text-align:center;color:var(--text-muted)">No jobs yet. Accept some leads!</div>' :
                  myLeads.slice(0, 5).map(l => {
                    const ho = Store.getUser(l.homeownerId);
                    return `<div style="display:flex;align-items:center;justify-content:space-between;padding:0.75rem 1rem;border-bottom:1px solid var(--border);cursor:pointer" onclick="Router.navigate('/contractor/job/${l.id}')">
                      <div>
                        <div style="font-weight:600;font-size:0.85rem">${l.title}</div>
                        <div style="font-size:0.72rem;color:var(--text-muted)">${ho ? ho.name : '—'} · ${l.location}</div>
                      </div>
                      <div style="display:flex;align-items:center;gap:0.5rem">
                        ${l.quoteAmount ? '<span style="font-size:0.8rem;font-weight:700;color:var(--fire-400)">' + UI.formatMoney(l.quoteAmount) + '</span>' : ''}
                        ${UI.badge(l.status)}
                      </div>
                    </div>`;
                  }).join('')}
              </div>
            </div>
          </div>
          <div>
            <div class="card">
              <div class="card-header"><h3 style="font-size:0.95rem;font-weight:700">🔔 Recent Notifications</h3></div>
              <div class="card-body" style="padding:0">
                ${(() => {
                  const notifs = Store.getNotifications(user.id).sort((a,b) => b.date.localeCompare(a.date)).slice(0, 5);
                  return notifs.length === 0 ? '<div style="padding:1.5rem;text-align:center;color:var(--text-muted);font-size:0.82rem">No notifications</div>' :
                    notifs.map(n => `<div class="notif-item ${n.read ? '' : 'unread'}"><div class="notif-time">${UI.formatDate(n.date)}</div><div class="notif-text">${n.text}</div></div>`).join('');
                })()}
              </div>
            </div>
            <div class="card" style="margin-top:1rem">
              <div class="card-body" style="text-align:center">
                <div style="font-size:2.5rem;font-weight:800;color:var(--fire-400)">${user.rating || '—'}</div>
                <div style="margin:0.25rem 0">${UI.stars(Math.round(user.rating || 0))}</div>
                <div style="font-size:0.78rem;color:var(--text-muted)">${user.reviewCount || 0} reviews</div>
              </div>
            </div>
          </div>
        </div>
      </div>`;
  }

  // ── New Leads ──────────────────────────────────
  function newLeads() {
    const user = Store.getCurrentUser();
    const available = Store.getUnmatchedLeads();
    const page = document.getElementById('pageContent');
    page.innerHTML = `
      <div class="page-wrapper">
        <div class="page-header">
          <div>
            <h1>🔥 <span class="fire-accent">Available Leads</span></h1>
            <div class="page-subtitle">${available.length} leads waiting for a pro</div>
          </div>
        </div>
        ${available.length === 0 ? UI.emptyState('📋', 'No new leads right now', 'Check back soon — new leads come in daily.') : `
        <div class="lead-cards">
          ${available.map(l => _leadCard(l)).join('')}
        </div>`}
      </div>`;
  }

  function _leadCard(lead) {
    const ho = Store.getUser(lead.homeownerId);
    return `
      <div class="card card-glow lead-card">
        ${UI.urgencyBadge(lead.urgency)}
        <div class="card-body">
          <div class="lead-header-row">
            <div class="lead-type">${lead.serviceType}</div>
            <div class="lead-cost">$${lead.leadCost} / lead</div>
          </div>
          <div style="font-weight:600;font-size:0.9rem;margin-bottom:0.5rem">${lead.title}</div>
          <div class="lead-details">
            <div class="lead-detail-item"><span class="detail-icon">📍</span> ${lead.location}</div>
            <div class="lead-detail-item"><span class="detail-icon">💰</span> ${lead.budget}</div>
            <div class="lead-detail-item"><span class="detail-icon">📅</span> ${lead.timeline}</div>
            <div class="lead-detail-item"><span class="detail-icon">👤</span> ${ho ? ho.name : 'Homeowner'}</div>
          </div>
          <p style="font-size:0.8rem;color:var(--text-secondary);margin-bottom:1rem;line-height:1.5">${lead.description.slice(0, 120)}${lead.description.length > 120 ? '...' : ''}</p>
          <div class="lead-actions">
            <button class="btn btn-primary btn-sm" onclick="Contractor.acceptLead('${lead.id}')">✓ Accept Lead</button>
            <button class="btn btn-secondary btn-sm" onclick="Contractor.viewLeadDetail('${lead.id}')">View Details</button>
          </div>
        </div>
      </div>`;
  }

  function acceptLead(leadId) {
    const user = Store.getCurrentUser();
    Store.updateLead(leadId, { contractorId: user.id, status: 'matched', matchedDate: Store.today() });
    const lead = Store.getLead(leadId);

    // Add invoice for lead purchase
    Store.addInvoice({
      id: Store.genId('inv'),
      contractorId: user.id,
      leadId: leadId,
      amount: lead.leadCost,
      type: 'lead_purchase',
      description: 'Lead: ' + lead.title + ' — ' + lead.location,
      date: Store.today(),
      status: 'pending'
    });

    // Notify homeowner
    Store.addNotification({
      id: Store.genId('notif'),
      userId: lead.homeownerId,
      type: 'project_update',
      text: 'You\'ve been matched with ' + user.name + ' for your ' + lead.serviceType + ' project!',
      date: Store.today(),
      read: false,
      link: leadId
    });

    UI.toast('Lead accepted! Contact the homeowner to get started.', 'success');
    newLeads();
  }

  function viewLeadDetail(leadId) {
    const lead = Store.getLead(leadId);
    if (!lead) return;
    const ho = Store.getUser(lead.homeownerId);
    UI.modal('Lead Details', `
      <div style="margin-bottom:1rem">
        <div style="font-size:1.1rem;font-weight:700;margin-bottom:0.25rem">${lead.title}</div>
        <div style="font-size:0.82rem;color:var(--text-muted)">${lead.serviceType} · ${lead.location}</div>
      </div>
      <p style="font-size:0.85rem;color:var(--text-secondary);line-height:1.7;margin-bottom:1rem">${lead.description}</p>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:0.75rem">
        <div><span class="stat-label">Budget</span><div style="font-weight:600;margin-top:0.2rem">${lead.budget}</div></div>
        <div><span class="stat-label">Timeline</span><div style="font-weight:600;margin-top:0.2rem">${lead.timeline}</div></div>
        <div><span class="stat-label">Homeowner</span><div style="font-weight:600;margin-top:0.2rem">${ho ? ho.name : '—'}</div></div>
        <div><span class="stat-label">Lead Cost</span><div style="font-weight:600;margin-top:0.2rem;color:var(--fire-400)">$${lead.leadCost}</div></div>
      </div>
      ${lead.notes ? '<div style="margin-top:1rem;padding:0.75rem;background:var(--bg-tertiary);border-radius:var(--radius-sm);font-size:0.82rem;color:var(--text-secondary)"><strong>Notes:</strong> ' + lead.notes + '</div>' : ''}
    `, `<button class="btn btn-secondary" onclick="UI.closeModal()">Close</button>
        <button class="btn btn-primary" onclick="UI.closeModal();Contractor.acceptLead('${leadId}')">✓ Accept Lead</button>`);
  }

  // ── Active Jobs ────────────────────────────────
  function activeJobs() {
    const user = Store.getCurrentUser();
    const myLeads = Store.getLeadsForContractor(user.id);
    const statuses = ['matched', 'quoted', 'in_progress', 'completed'];
    const statusLabels = { matched: 'New / Matched', quoted: 'Quoted', in_progress: 'In Progress', completed: 'Completed' };

    const page = document.getElementById('pageContent');
    page.innerHTML = `
      <div class="page-wrapper">
        <div class="page-header">
          <div>
            <h1>📋 <span class="fire-accent">Active Jobs</span></h1>
            <div class="page-subtitle">${myLeads.length} total jobs</div>
          </div>
        </div>
        ${myLeads.length === 0 ? UI.emptyState('📋', 'No jobs yet', 'Accept leads to start building your pipeline.') :
          statuses.map(status => {
            const filtered = myLeads.filter(l => l.status === status);
            if (filtered.length === 0) return '';
            return `
              <div style="margin-bottom:1.5rem">
                <div style="display:flex;align-items:center;gap:0.5rem;margin-bottom:0.75rem">
                  ${UI.badge(status)}
                  <span style="font-size:0.82rem;color:var(--text-muted)">${filtered.length} job${filtered.length > 1 ? 's' : ''}</span>
                </div>
                <div class="table-wrap">
                  <table>
                    <thead><tr><th>Project</th><th>Homeowner</th><th>Location</th><th>Budget</th><th>Quote</th><th>Date</th></tr></thead>
                    <tbody>
                      ${filtered.map(l => {
                        const ho = Store.getUser(l.homeownerId);
                        return `<tr style="cursor:pointer" onclick="Router.navigate('/contractor/job/${l.id}')">
                          <td style="font-weight:600">${l.title}</td>
                          <td>${ho ? ho.name : '—'}</td>
                          <td>${l.location}</td>
                          <td>${l.budget}</td>
                          <td>${l.quoteAmount ? UI.formatMoney(l.quoteAmount) : '—'}</td>
                          <td>${UI.formatDate(l.createdDate)}</td>
                        </tr>`;
                      }).join('')}
                    </tbody>
                  </table>
                </div>
              </div>`;
          }).join('')}
      </div>`;
  }

  // ── Job Detail ─────────────────────────────────
  function jobDetail(params) {
    const lead = Store.getLead(params.id);
    if (!lead) { Router.navigate('/contractor/jobs'); return; }
    const user = Store.getCurrentUser();
    const ho = Store.getUser(lead.homeownerId);
    const pipelineSteps = ['Submitted', 'Matched', 'Quoted', 'In Progress', 'Completed'];

    const page = document.getElementById('pageContent');
    page.innerHTML = `
      <div class="page-wrapper">
        <div class="page-header">
          <div>
            <button class="btn btn-ghost btn-sm" onclick="Router.navigate('/contractor/jobs')" style="margin-bottom:0.5rem">← Back to Jobs</button>
            <h1>${lead.title}</h1>
            <div class="page-subtitle">${lead.serviceType} · ${lead.location}</div>
          </div>
          <div style="display:flex;gap:0.5rem;align-items:center">
            ${UI.badge(lead.status)}
            ${lead.status === 'matched' ? '<button class="btn btn-primary btn-sm" onclick="Contractor.showQuoteForm(\'' + lead.id + '\')">💰 Send Quote</button>' : ''}
            ${lead.status === 'quoted' ? '<button class="btn btn-secondary btn-sm" disabled>Waiting for Approval</button>' : ''}
            ${lead.status === 'in_progress' ? '<button class="btn btn-success btn-sm" onclick="Contractor.completeJob(\'' + lead.id + '\')">✓ Mark Complete</button>' : ''}
          </div>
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
                  ${lead.quoteAmount ? '<div><span class="stat-label">Your Quote</span><div style="font-weight:600;margin-top:0.25rem;color:var(--fire-400)">' + UI.formatMoney(lead.quoteAmount) + '</div></div>' : ''}
                </div>
                ${lead.notes ? '<div style="margin-top:1rem;padding:0.75rem;background:var(--bg-tertiary);border-radius:var(--radius-sm);font-size:0.82rem;color:var(--text-secondary)"><strong>Notes:</strong> ' + lead.notes + '</div>' : ''}
              </div>
            </div>

            ${lead.status !== 'submitted' ? `
            <div class="card" style="margin-top:1rem">
              <div class="card-header"><h3 style="font-size:0.95rem;font-weight:700">💬 Messages</h3></div>
              <div id="jobMessages"></div>
              <div class="msg-input-row">
                <input type="text" id="jobMsgInput" placeholder="Type a message..." onkeydown="if(event.key==='Enter')Contractor.sendJobMsg('${lead.id}')">
                <button class="btn btn-primary" onclick="Contractor.sendJobMsg('${lead.id}')">Send</button>
              </div>
            </div>` : ''}
          </div>

          <div>
            ${ho ? `
            <div class="card">
              <div class="card-body">
                <div style="text-align:center;margin-bottom:0.75rem">
                  <div class="pro-card-avatar" style="margin:0 auto 0.5rem;width:56px;height:56px;font-size:1rem;background:linear-gradient(135deg,#2563eb,#60a5fa)">${ho.avatar || '?'}</div>
                  <div style="font-weight:700">${ho.name}</div>
                  <div style="font-size:0.78rem;color:var(--text-muted)">${ho.city || ho.address || ''}</div>
                </div>
                <div style="display:grid;gap:0.5rem;font-size:0.82rem">
                  <div style="display:flex;justify-content:space-between"><span style="color:var(--text-muted)">Phone</span><span style="font-weight:600">${ho.phone || '—'}</span></div>
                  <div style="display:flex;justify-content:space-between"><span style="color:var(--text-muted)">Email</span><span style="font-weight:600">${ho.email || '—'}</span></div>
                  <div style="display:flex;justify-content:space-between"><span style="color:var(--text-muted)">Member Since</span><span style="font-weight:600">${UI.formatDate(ho.joinedDate)}</span></div>
                </div>
              </div>
            </div>` : ''}

            <div class="card" style="margin-top:1rem">
              <div class="card-header"><h3 style="font-size:0.95rem;font-weight:700">Timeline</h3></div>
              <div class="card-body">
                ${_jobTimeline(lead)}
              </div>
            </div>
          </div>
        </div>
      </div>`;

    // Render messages
    if (lead.status !== 'submitted') _renderJobMessages(lead.id);
  }

  function _jobTimeline(lead) {
    const events = [];
    if (lead.createdDate) events.push({ date: lead.createdDate, text: 'Lead submitted', icon: '📋' });
    if (lead.matchedDate) events.push({ date: lead.matchedDate, text: 'You accepted this lead', icon: '🤝' });
    if (lead.quotedDate) events.push({ date: lead.quotedDate, text: 'Quote sent: ' + UI.formatMoney(lead.quoteAmount), icon: '💰' });
    if (lead.startedDate) events.push({ date: lead.startedDate, text: 'Project started', icon: '🔨' });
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

  function _renderJobMessages(leadId) {
    const container = document.getElementById('jobMessages');
    if (!container) return;
    const msgs = Store.getMessages(leadId);
    const user = Store.getCurrentUser();
    container.innerHTML = `<div class="msg-container">${msgs.map(m => `
      <div class="msg-bubble ${m.from === user.id ? 'sent' : 'received'}">
        <div>${m.text}</div>
        <div class="msg-time">${m.time}</div>
      </div>`).join('')}</div>`;
    const scroll = container.querySelector('.msg-container');
    if (scroll) scroll.scrollTop = scroll.scrollHeight;
  }

  function sendJobMsg(leadId) {
    const input = document.getElementById('jobMsgInput');
    const text = input.value.trim();
    if (!text) return;
    const user = Store.getCurrentUser();
    const now = new Date();
    Store.addMessage(leadId, { from: user.id, text, time: now.toISOString().slice(0, 10) + ' ' + now.toTimeString().slice(0, 5) });
    input.value = '';
    _renderJobMessages(leadId);
    UI.toast('Message sent', 'success');
  }

  function showQuoteForm(leadId) {
    UI.modal('Send Quote', `
      <p style="font-size:0.85rem;color:var(--text-secondary);margin-bottom:1rem">Enter your quote amount for this project.</p>
      ${UI.formGroup('Quote Amount ($)', '<input type="number" id="quoteAmount" placeholder="e.g., 12500" min="1" required>')}
      ${UI.formGroup('Message (optional)', '<textarea id="quoteMessage" rows="3" placeholder="Include any notes about the quote..."></textarea>')}
    `, `<button class="btn btn-secondary" onclick="UI.closeModal()">Cancel</button>
        <button class="btn btn-primary" onclick="Contractor.submitQuote('${leadId}')">💰 Send Quote</button>`);
  }

  function submitQuote(leadId) {
    const amount = parseFloat(document.getElementById('quoteAmount').value);
    const message = document.getElementById('quoteMessage').value.trim();
    if (!amount || amount <= 0) { UI.toast('Enter a valid quote amount', 'error'); return; }

    Store.updateLead(leadId, { status: 'quoted', quotedDate: Store.today(), quoteAmount: amount });
    const lead = Store.getLead(leadId);
    const user = Store.getCurrentUser();

    // Send message with quote
    if (message) {
      Store.addMessage(leadId, { from: user.id, text: message, time: new Date().toISOString().slice(0, 10) + ' ' + new Date().toTimeString().slice(0, 5) });
    }
    Store.addMessage(leadId, { from: user.id, text: '💰 Quote submitted: ' + UI.formatMoney(amount), time: new Date().toISOString().slice(0, 10) + ' ' + new Date().toTimeString().slice(0, 5) });

    // Notify homeowner
    Store.addNotification({
      id: Store.genId('notif'),
      userId: lead.homeownerId,
      type: 'quote_received',
      text: 'You received a quote of ' + UI.formatMoney(amount) + ' for your ' + lead.serviceType + ' project.',
      date: Store.today(),
      read: false,
      link: leadId
    });

    UI.closeModal();
    UI.toast('Quote sent to homeowner!', 'success');
    jobDetail({ id: leadId });
  }

  function completeJob(leadId) {
    UI.confirm('Complete Project', 'Mark this project as completed? The homeowner will be notified.', () => {
      Store.updateLead(leadId, { status: 'completed', completedDate: Store.today() });
      const lead = Store.getLead(leadId);
      Store.addNotification({
        id: Store.genId('notif'),
        userId: lead.homeownerId,
        type: 'project_update',
        text: 'Your ' + lead.serviceType + ' project has been marked complete! Leave a review.',
        date: Store.today(),
        read: false,
        link: leadId
      });
      UI.toast('Project completed! 🎉', 'success');
      jobDetail({ id: leadId });
    });
  }

  // ── Profile ────────────────────────────────────
  function profile() {
    const user = Store.getCurrentUser();
    const reviews = Store.getReviewsForContractor(user.id);

    const page = document.getElementById('pageContent');
    page.innerHTML = `
      <div class="page-wrapper">
        <div class="page-header">
          <div>
            <h1>👤 <span class="fire-accent">My Profile</span></h1>
            <div class="page-subtitle">Manage your public profile</div>
          </div>
        </div>

        <div style="display:grid;grid-template-columns:2fr 1fr;gap:1.5rem">
          <div>
            <form class="card" id="profileForm" onsubmit="Contractor.saveProfile(event)">
              <div class="card-header"><h3 style="font-size:0.95rem;font-weight:700">Edit Profile</h3></div>
              <div class="card-body">
                <div class="form-row">
                  ${UI.formGroup('Company Name', '<input type="text" id="profCompany" value="' + (user.company || '') + '">')}
                  ${UI.formGroup('License #', '<input type="text" id="profLicense" value="' + (user.license || '') + '">')}
                </div>
                ${UI.formGroup('Phone', '<input type="text" id="profPhone" value="' + (user.phone || '') + '">')}
                ${UI.formGroup('Bio', '<textarea id="profBio" rows="4">' + (user.bio || '') + '</textarea>')}
                ${UI.formGroup('Year Established', '<input type="number" id="profYear" value="' + (user.yearEstablished || '') + '">')}

                <div class="form-group">
                  <label class="form-label">Specialties</label>
                  <div class="chips" id="specialtyChips">
                    ${DATA.serviceTypes.map(s => `<span class="chip ${(user.specialties || []).includes(s) ? 'active' : ''}" onclick="this.classList.toggle('active')">${s}</span>`).join('')}
                  </div>
                </div>

                <div class="form-group">
                  <label class="form-label">Service Areas</label>
                  <input type="text" id="profAreas" value="${(user.serviceAreas || []).join(', ')}" placeholder="City names, comma separated">
                  <div class="form-hint">Enter city names separated by commas</div>
                </div>
              </div>
              <div class="card-footer" style="display:flex;justify-content:flex-end">
                <button type="submit" class="btn btn-primary">Save Profile</button>
              </div>
            </form>
          </div>

          <div>
            <div class="card">
              <div class="card-body" style="text-align:center">
                <div class="profile-avatar" style="margin:0 auto 0.75rem">${user.avatar || '?'}</div>
                <div style="font-weight:700;font-size:1.1rem">${user.name}</div>
                <div style="font-size:0.82rem;color:var(--text-muted)">${user.company || ''}</div>
                <div style="margin:0.5rem 0">${UI.stars(Math.round(user.rating || 0))} <span style="font-size:0.75rem;color:var(--text-muted)">${user.rating || 0} (${user.reviewCount || 0})</span></div>
              </div>
            </div>

            <div class="card" style="margin-top:1rem">
              <div class="card-header"><h3 style="font-size:0.95rem;font-weight:700">Reviews (${reviews.length})</h3></div>
              <div class="card-body" style="padding:0;max-height:400px;overflow-y:auto">
                ${reviews.length === 0 ? '<div style="padding:1.5rem;text-align:center;color:var(--text-muted);font-size:0.82rem">No reviews yet</div>' :
                  reviews.map(r => `
                    <div class="review-card">
                      <div class="review-meta">${UI.stars(r.rating)} <span class="review-author">${r.homeownerName}</span> <span class="review-date">${UI.formatDate(r.date)}</span></div>
                      <div class="review-text">${r.text}</div>
                    </div>`).join('')}
              </div>
            </div>
          </div>
        </div>
      </div>`;
  }

  function saveProfile(e) {
    e.preventDefault();
    const user = Store.getCurrentUser();
    const activeChips = document.querySelectorAll('#specialtyChips .chip.active');
    const specialties = Array.from(activeChips).map(c => c.textContent);
    const areas = document.getElementById('profAreas').value.split(',').map(a => a.trim()).filter(Boolean);

    Store.updateUser(user.id, {
      company: document.getElementById('profCompany').value.trim(),
      license: document.getElementById('profLicense').value.trim(),
      phone: document.getElementById('profPhone').value.trim(),
      bio: document.getElementById('profBio').value.trim(),
      yearEstablished: parseInt(document.getElementById('profYear').value) || user.yearEstablished,
      specialties,
      serviceAreas: areas
    });

    UI.toast('Profile updated!', 'success');
  }

  // ── Billing ────────────────────────────────────
  function billing() {
    const user = Store.getCurrentUser();
    const invoices = Store.getInvoices(user.id);
    const totalPaid = invoices.filter(i => i.status === 'paid').reduce((s, i) => s + i.amount, 0);
    const totalPending = invoices.filter(i => i.status === 'pending').reduce((s, i) => s + i.amount, 0);

    const page = document.getElementById('pageContent');
    page.innerHTML = `
      <div class="page-wrapper">
        <div class="page-header">
          <div>
            <h1>💳 <span class="fire-accent">Billing</span></h1>
            <div class="page-subtitle">Lead purchases and invoices</div>
          </div>
        </div>

        <div class="stats-grid">
          ${UI.statCard('Total Spent', UI.formatMoney(totalPaid + totalPending), '💳')}
          ${UI.statCard('Paid', UI.formatMoney(totalPaid), '✅', 'green')}
          ${UI.statCard('Pending', UI.formatMoney(totalPending), '⏳', 'blue')}
          ${UI.statCard('Leads Purchased', invoices.length, '📋', 'purple')}
        </div>

        <div class="card">
          <div class="card-header"><h3 style="font-size:0.95rem;font-weight:700">Invoice History</h3></div>
          ${invoices.length === 0 ? '<div class="card-body">' + UI.emptyState('💳', 'No invoices yet', 'Invoices appear here when you accept leads.') + '</div>' : `
          <div class="table-wrap" style="border:none;border-radius:0">
            <table>
              <thead><tr><th>Date</th><th>Description</th><th>Amount</th><th>Status</th></tr></thead>
              <tbody>
                ${invoices.sort((a, b) => b.date.localeCompare(a.date)).map(inv => `
                  <tr>
                    <td>${UI.formatDate(inv.date)}</td>
                    <td>${inv.description}</td>
                    <td style="font-weight:600">${UI.formatMoney(inv.amount)}</td>
                    <td><span class="invoice-status"><span class="invoice-dot ${inv.status}"></span> ${inv.status}</span></td>
                  </tr>`).join('')}
              </tbody>
            </table>
          </div>`}
        </div>
      </div>`;
  }

  // ── Performance ────────────────────────────────
  function performance() {
    const user = Store.getCurrentUser();
    const myLeads = Store.getLeadsForContractor(user.id);
    const completed = myLeads.filter(l => l.status === 'completed');
    const totalRev = completed.reduce((s, l) => s + (l.quoteAmount || 0), 0);
    const conversionRate = myLeads.length > 0 ? Math.round((completed.length / myLeads.length) * 100) : 0;
    const avgDeal = completed.length > 0 ? Math.round(totalRev / completed.length) : 0;

    // Build chart data from contractor performance
    const coKey = user.id === 'co-1' ? 'co1' : user.id === 'co-2' ? 'co2' : 'co3';
    const chartData = DATA.contractorPerformance.map(m => ({ label: m.month, value: m[coKey] || 0 }));

    const page = document.getElementById('pageContent');
    page.innerHTML = `
      <div class="page-wrapper">
        <div class="page-header">
          <div>
            <h1>📈 <span class="fire-accent">Performance</span></h1>
            <div class="page-subtitle">Your stats and trends</div>
          </div>
        </div>

        <div class="stats-grid">
          ${UI.statCard('Total Leads', myLeads.length, '📋')}
          ${UI.statCard('Completed Jobs', completed.length, '✅', 'green')}
          ${UI.statCard('Conversion Rate', conversionRate + '%', '📊', 'blue')}
          ${UI.statCard('Avg Deal Size', UI.formatMoney(avgDeal), '💰', 'purple')}
        </div>

        <div style="display:grid;grid-template-columns:1fr 1fr;gap:1.5rem">
          <div class="card">
            <div class="card-header"><h3 style="font-size:0.95rem;font-weight:700">Leads Per Month</h3></div>
            <div class="card-body" style="padding-bottom:2.5rem">
              ${UI.barChart(chartData)}
            </div>
          </div>
          <div class="card">
            <div class="card-header"><h3 style="font-size:0.95rem;font-weight:700">Total Revenue</h3></div>
            <div class="card-body">
              <div style="text-align:center;padding:1.5rem 0">
                <div style="font-size:2.5rem;font-weight:800;color:var(--fire-400)">${UI.formatMoney(totalRev)}</div>
                <div style="font-size:0.82rem;color:var(--text-muted);margin-top:0.5rem">from ${completed.length} completed projects</div>
              </div>
              <div style="display:grid;gap:0.75rem;margin-top:1rem">
                <div style="display:flex;justify-content:space-between;font-size:0.82rem">
                  <span style="color:var(--text-muted)">Avg Response Time</span>
                  <span style="font-weight:700">${user.responseTime || '—'}</span>
                </div>
                <div style="display:flex;justify-content:space-between;font-size:0.82rem">
                  <span style="color:var(--text-muted)">Rating</span>
                  <span style="font-weight:700">${user.rating || '—'} ⭐</span>
                </div>
                <div style="display:flex;justify-content:space-between;font-size:0.82rem">
                  <span style="color:var(--text-muted)">Reviews</span>
                  <span style="font-weight:700">${user.reviewCount || 0}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>`;
  }

  return {
    nav, dashboard, newLeads, acceptLead, viewLeadDetail,
    activeJobs, jobDetail, sendJobMsg,
    showQuoteForm, submitQuote, completeJob,
    profile, saveProfile,
    billing, performance
  };
})();
