/* ================================================
   admin.js — Admin panel views
   ================================================ */

const Admin = (() => {

  function nav() {
    return `
      <div class="nav-section-label">Overview</div>
      <button class="nav-item" data-route="/admin/dashboard">
        <span class="nav-icon">📊</span> Dashboard
      </button>
      <div class="nav-section-label">Manage</div>
      <button class="nav-item" data-route="/admin/leads">
        <span class="nav-icon">🔥</span> All Leads
      </button>
      <button class="nav-item" data-route="/admin/contractors">
        <span class="nav-icon">🔧</span> Contractors
      </button>
      <button class="nav-item" data-route="/admin/homeowners">
        <span class="nav-icon">🏠</span> Homeowners
      </button>
      <div class="nav-section-label">Finance</div>
      <button class="nav-item" data-route="/admin/revenue">
        <span class="nav-icon">💰</span> Revenue
      </button>`;
  }

  // ── Dashboard ──────────────────────────────────
  function dashboard() {
    const leads = Store.getLeads();
    const contractors = Store.getContractors();
    const homeowners = Store.getHomeowners();
    const invoices = Store.getAllInvoices();
    const totalRev = invoices.reduce((s, i) => s + i.amount, 0);
    const unmatched = Store.getUnmatchedLeads();

    const chartData = DATA.monthlyRevenue.map(m => ({ label: m.month, value: m.revenue }));

    const page = document.getElementById('pageContent');
    page.innerHTML = `
      <div class="page-wrapper">
        <div class="page-header">
          <div>
            <h1>Admin <span class="fire-accent">Dashboard</span></h1>
            <div class="page-subtitle">LiveFirePros platform overview</div>
          </div>
        </div>

        <div class="stats-grid">
          ${UI.statCard('Total Leads', leads.length, '🔥')}
          ${UI.statCard('Revenue', UI.formatMoney(totalRev), '💰', 'green')}
          ${UI.statCard('Contractors', contractors.length, '🔧', 'blue')}
          ${UI.statCard('Homeowners', homeowners.length, '🏠', 'purple')}
        </div>

        <div style="display:grid;grid-template-columns:2fr 1fr;gap:1.5rem">
          <div>
            <div class="card">
              <div class="card-header">
                <h3 style="font-size:0.95rem;font-weight:700">Monthly Revenue</h3>
              </div>
              <div class="card-body" style="padding-bottom:2.5rem">
                ${UI.barChart(chartData)}
              </div>
            </div>

            <div class="card" style="margin-top:1rem">
              <div class="card-header">
                <h3 style="font-size:0.95rem;font-weight:700">Recent Leads</h3>
                <button class="btn btn-ghost btn-sm" onclick="Router.navigate('/admin/leads')">View All →</button>
              </div>
              <div class="card-body" style="padding:0">
                ${leads.sort((a, b) => b.createdDate.localeCompare(a.createdDate)).slice(0, 6).map(l => {
                  const ho = Store.getUser(l.homeownerId);
                  const co = l.contractorId ? Store.getUser(l.contractorId) : null;
                  return `<div style="display:flex;align-items:center;justify-content:space-between;padding:0.65rem 1rem;border-bottom:1px solid var(--border);cursor:pointer" onclick="Router.navigate('/admin/lead/${l.id}')">
                    <div>
                      <div style="font-weight:600;font-size:0.82rem">${l.title}</div>
                      <div style="font-size:0.7rem;color:var(--text-muted)">${ho ? ho.name : '—'} · ${l.location}</div>
                    </div>
                    <div style="display:flex;align-items:center;gap:0.5rem">
                      ${co ? '<span style="font-size:0.7rem;color:var(--text-muted)">→ ' + co.name + '</span>' : ''}
                      ${UI.badge(l.status)}
                    </div>
                  </div>`;
                }).join('')}
              </div>
            </div>
          </div>

          <div>
            ${unmatched.length > 0 ? `
            <div class="card" style="border-color:var(--fire-700)">
              <div class="card-header"><h3 style="font-size:0.95rem;font-weight:700">⚠️ Unmatched Leads (${unmatched.length})</h3></div>
              <div class="card-body" style="padding:0">
                ${unmatched.map(l => `
                  <div class="notif-item unread" style="cursor:pointer" onclick="Router.navigate('/admin/lead/${l.id}')">
                    <div style="font-weight:600;font-size:0.82rem">${l.serviceType}</div>
                    <div style="font-size:0.72rem;color:var(--text-muted)">${l.location} · ${l.budget}</div>
                  </div>`).join('')}
              </div>
            </div>` : `
            <div class="card">
              <div class="card-body" style="text-align:center;padding:1.5rem">
                <div style="font-size:1.5rem;margin-bottom:0.5rem">✅</div>
                <div style="font-weight:600">All leads matched!</div>
                <div style="font-size:0.78rem;color:var(--text-muted)">No pending assignments</div>
              </div>
            </div>`}

            <div class="card" style="margin-top:1rem">
              <div class="card-header"><h3 style="font-size:0.95rem;font-weight:700">Quick Stats</h3></div>
              <div class="card-body">
                <div style="display:grid;gap:0.75rem">
                  <div style="display:flex;justify-content:space-between;font-size:0.82rem">
                    <span style="color:var(--text-muted)">Active Projects</span>
                    <span style="font-weight:700">${leads.filter(l => l.status === 'in_progress').length}</span>
                  </div>
                  <div style="display:flex;justify-content:space-between;font-size:0.82rem">
                    <span style="color:var(--text-muted)">Completed</span>
                    <span style="font-weight:700">${leads.filter(l => l.status === 'completed').length}</span>
                  </div>
                  <div style="display:flex;justify-content:space-between;font-size:0.82rem">
                    <span style="color:var(--text-muted)">Avg Lead Value</span>
                    <span style="font-weight:700">${UI.formatMoney(leads.length > 0 ? Math.round(leads.reduce((s, l) => s + (l.leadCost || 0), 0) / leads.length) : 0)}</span>
                  </div>
                  <div style="display:flex;justify-content:space-between;font-size:0.82rem">
                    <span style="color:var(--text-muted)">Total Reviews</span>
                    <span style="font-weight:700">${Store.getReviews().length}</span>
                  </div>
                </div>
              </div>
            </div>

            <div class="card" style="margin-top:1rem">
              <div class="card-body" style="text-align:center">
                <button class="btn btn-secondary btn-block btn-sm" onclick="Store.reset();UI.toast('Data reset to defaults','success');Admin.dashboard()">🔄 Reset Demo Data</button>
              </div>
            </div>
          </div>
        </div>
      </div>`;
  }

  // ── All Leads ──────────────────────────────────
  let _leadFilter = { status: '', service: '', query: '' };

  function allLeads() {
    const page = document.getElementById('pageContent');
    page.innerHTML = `
      <div class="page-wrapper">
        <div class="page-header">
          <div>
            <h1>🔥 <span class="fire-accent">All Leads</span></h1>
            <div class="page-subtitle">${Store.getLeads().length} total leads</div>
          </div>
        </div>

        <div class="filter-bar">
          <select id="filterStatus" onchange="Admin.filterLeads()">
            <option value="">All Statuses</option>
            <option value="submitted">Submitted</option>
            <option value="matched">Matched</option>
            <option value="quoted">Quoted</option>
            <option value="in_progress">In Progress</option>
            <option value="completed">Completed</option>
          </select>
          <select id="filterService" onchange="Admin.filterLeads()">
            <option value="">All Services</option>
            ${DATA.serviceTypes.map(s => '<option value="' + s + '">' + s + '</option>').join('')}
          </select>
          <div class="search-bar" style="margin-bottom:0;flex:1">
            <span class="search-icon">🔍</span>
            <input type="text" id="filterQuery" placeholder="Search leads..." oninput="Admin.filterLeads()">
          </div>
        </div>

        <div id="leadsTableArea"></div>
      </div>`;
    _renderLeadsTable();
  }

  function filterLeads() {
    _leadFilter.status = document.getElementById('filterStatus').value;
    _leadFilter.service = document.getElementById('filterService').value;
    _leadFilter.query = document.getElementById('filterQuery').value.toLowerCase();
    _renderLeadsTable();
  }

  function _renderLeadsTable() {
    let leads = Store.getLeads();
    if (_leadFilter.status) leads = leads.filter(l => l.status === _leadFilter.status);
    if (_leadFilter.service) leads = leads.filter(l => l.serviceType === _leadFilter.service);
    if (_leadFilter.query) leads = leads.filter(l =>
      l.title.toLowerCase().includes(_leadFilter.query) ||
      l.location.toLowerCase().includes(_leadFilter.query) ||
      l.serviceType.toLowerCase().includes(_leadFilter.query)
    );

    const area = document.getElementById('leadsTableArea');
    if (!area) return;

    if (leads.length === 0) {
      area.innerHTML = UI.emptyState('🔍', 'No leads match filters', 'Try adjusting your filters.');
      return;
    }

    area.innerHTML = `
      <div class="table-wrap">
        <table>
          <thead><tr><th>Title</th><th>Homeowner</th><th>Contractor</th><th>Service</th><th>Location</th><th>Status</th><th>Date</th></tr></thead>
          <tbody>
            ${leads.sort((a, b) => b.createdDate.localeCompare(a.createdDate)).map(l => {
              const ho = Store.getUser(l.homeownerId);
              const co = l.contractorId ? Store.getUser(l.contractorId) : null;
              return `<tr style="cursor:pointer" onclick="Router.navigate('/admin/lead/${l.id}')">
                <td style="font-weight:600">${l.title}</td>
                <td>${ho ? ho.name : '—'}</td>
                <td>${co ? co.name : '<span style="color:var(--fire-400)">Unmatched</span>'}</td>
                <td>${l.serviceType}</td>
                <td>${l.location}</td>
                <td>${UI.badge(l.status)}</td>
                <td>${UI.formatDate(l.createdDate)}</td>
              </tr>`;
            }).join('')}
          </tbody>
        </table>
      </div>`;
  }

  // ── Lead Detail ────────────────────────────────
  function leadDetail(params) {
    const lead = Store.getLead(params.id);
    if (!lead) { Router.navigate('/admin/leads'); return; }
    const ho = Store.getUser(lead.homeownerId);
    const co = lead.contractorId ? Store.getUser(lead.contractorId) : null;
    const contractors = Store.getContractors();
    const pipelineSteps = ['Submitted', 'Matched', 'Quoted', 'In Progress', 'Completed'];

    const page = document.getElementById('pageContent');
    page.innerHTML = `
      <div class="page-wrapper">
        <div class="page-header">
          <div>
            <button class="btn btn-ghost btn-sm" onclick="Router.navigate('/admin/leads')" style="margin-bottom:0.5rem">← Back to Leads</button>
            <h1>${lead.title}</h1>
            <div class="page-subtitle">${lead.serviceType} · ${lead.location}</div>
          </div>
          <div style="display:flex;gap:0.5rem;align-items:center">
            ${UI.badge(lead.status)}
            ${lead.status !== 'completed' && lead.status !== 'cancelled' ? '<button class="btn btn-danger btn-sm" onclick="Admin.deleteLead(\'' + lead.id + '\')">🗑 Delete</button>' : ''}
          </div>
        </div>

        ${UI.pipeline(pipelineSteps, lead.status)}

        <div style="display:grid;grid-template-columns:2fr 1fr;gap:1.5rem;margin-top:1.5rem">
          <div>
            <div class="card">
              <div class="card-header"><h3 style="font-size:0.95rem;font-weight:700">Lead Details</h3></div>
              <div class="card-body">
                <p style="color:var(--text-secondary);font-size:0.88rem;line-height:1.7">${lead.description}</p>
                <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:1rem;margin-top:1.25rem">
                  <div><span class="stat-label">Budget</span><div style="font-weight:600;margin-top:0.25rem">${lead.budget}</div></div>
                  <div><span class="stat-label">Timeline</span><div style="font-weight:600;margin-top:0.25rem">${lead.timeline}</div></div>
                  <div><span class="stat-label">Lead Cost</span><div style="font-weight:600;margin-top:0.25rem;color:var(--fire-400)">$${lead.leadCost}</div></div>
                  <div><span class="stat-label">Submitted</span><div style="font-weight:600;margin-top:0.25rem">${UI.formatDate(lead.createdDate)}</div></div>
                  <div><span class="stat-label">Urgency</span><div style="margin-top:0.25rem">${UI.urgencyBadge(lead.urgency)}</div></div>
                  ${lead.quoteAmount ? '<div><span class="stat-label">Quote</span><div style="font-weight:600;margin-top:0.25rem;color:var(--fire-400)">' + UI.formatMoney(lead.quoteAmount) + '</div></div>' : ''}
                </div>
                ${lead.notes ? '<div style="margin-top:1rem;padding:0.75rem;background:var(--bg-tertiary);border-radius:var(--radius-sm);font-size:0.82rem;color:var(--text-secondary)"><strong>Notes:</strong> ' + lead.notes + '</div>' : ''}
              </div>
            </div>

            ${!co ? `
            <div class="card" style="margin-top:1rem;border-color:var(--fire-700)">
              <div class="card-header"><h3 style="font-size:0.95rem;font-weight:700">⚡ Assign Contractor</h3></div>
              <div class="card-body">
                <p style="font-size:0.82rem;color:var(--text-secondary);margin-bottom:1rem">This lead is unmatched. Assign it to a contractor:</p>
                <div style="display:flex;gap:0.5rem">
                  <select id="assignContractor" style="flex:1">
                    <option value="">Select contractor...</option>
                    ${contractors.map(c => '<option value="' + c.id + '">' + c.name + ' — ' + (c.company || '') + ' (' + c.rating + '⭐)</option>').join('')}
                  </select>
                  <button class="btn btn-primary" onclick="Admin.assignLead('${lead.id}')">Assign</button>
                </div>
              </div>
            </div>` : ''}
          </div>

          <div>
            ${ho ? `
            <div class="card">
              <div class="card-header"><h3 style="font-size:0.95rem;font-weight:700">Homeowner</h3></div>
              <div class="card-body">
                <div style="display:flex;align-items:center;gap:0.75rem;margin-bottom:0.75rem">
                  <div class="avatar-sm avatar-blue">${ho.avatar || '?'}</div>
                  <div>
                    <div style="font-weight:700">${ho.name}</div>
                    <div style="font-size:0.75rem;color:var(--text-muted)">${ho.email}</div>
                  </div>
                </div>
                <div style="font-size:0.82rem;display:grid;gap:0.4rem">
                  <div>📞 ${ho.phone || '—'}</div>
                  <div>📍 ${ho.city || ho.address || '—'}</div>
                  <div>📅 Joined ${UI.formatDate(ho.joinedDate)}</div>
                </div>
              </div>
            </div>` : ''}

            ${co ? `
            <div class="card" style="margin-top:1rem">
              <div class="card-header"><h3 style="font-size:0.95rem;font-weight:700">Assigned Contractor</h3></div>
              <div class="card-body">
                <div style="display:flex;align-items:center;gap:0.75rem;margin-bottom:0.75rem">
                  <div class="avatar-sm avatar-orange">${co.avatar || '?'}</div>
                  <div>
                    <div style="font-weight:700">${co.name}</div>
                    <div style="font-size:0.75rem;color:var(--text-muted)">${co.company || ''}</div>
                  </div>
                </div>
                <div style="margin:0.5rem 0">${UI.stars(Math.round(co.rating || 0))} <span style="font-size:0.72rem;color:var(--text-muted)">${co.rating}</span></div>
                <button class="btn btn-secondary btn-sm btn-block" onclick="Router.navigate('/admin/contractor/${co.id}')">View Profile</button>
              </div>
            </div>` : ''}
          </div>
        </div>
      </div>`;
  }

  function assignLead(leadId) {
    const contractorId = document.getElementById('assignContractor').value;
    if (!contractorId) { UI.toast('Select a contractor first', 'error'); return; }

    const co = Store.getUser(contractorId);
    const lead = Store.getLead(leadId);
    Store.updateLead(leadId, { contractorId, status: 'matched', matchedDate: Store.today() });

    // Invoice
    Store.addInvoice({
      id: Store.genId('inv'), contractorId, leadId,
      amount: lead.leadCost, type: 'lead_purchase',
      description: 'Lead: ' + lead.title + ' — ' + lead.location,
      date: Store.today(), status: 'pending'
    });

    // Notify both
    Store.addNotification({ id: Store.genId('notif'), userId: lead.homeownerId, type: 'project_update', text: 'You\'ve been matched with ' + co.name + '!', date: Store.today(), read: false, link: leadId });
    Store.addNotification({ id: Store.genId('notif'), userId: contractorId, type: 'new_lead', text: 'New lead assigned: ' + lead.title + ' in ' + lead.location, date: Store.today(), read: false, link: leadId });

    UI.toast('Lead assigned to ' + co.name + '!', 'success');
    leadDetail({ id: leadId });
  }

  function deleteLead(leadId) {
    UI.confirm('Delete Lead', 'Are you sure you want to delete this lead? This cannot be undone.', () => {
      Store.deleteLead(leadId);
      UI.toast('Lead deleted', 'success');
      Router.navigate('/admin/leads');
    });
  }

  // ── Contractors ────────────────────────────────
  function contractors() {
    const list = Store.getContractors();
    const page = document.getElementById('pageContent');
    page.innerHTML = `
      <div class="page-wrapper">
        <div class="page-header">
          <div>
            <h1>🔧 <span class="fire-accent">Contractors</span></h1>
            <div class="page-subtitle">${list.length} registered contractors</div>
          </div>
        </div>

        <div class="table-wrap">
          <table>
            <thead><tr><th>Contractor</th><th>Company</th><th>Rating</th><th>Jobs</th><th>License</th><th>Joined</th><th>Actions</th></tr></thead>
            <tbody>
              ${list.map(c => `
                <tr>
                  <td>
                    <div style="display:flex;align-items:center;gap:0.5rem">
                      <div class="avatar-sm avatar-orange" style="width:28px;height:28px;font-size:0.6rem">${c.avatar}</div>
                      <span style="font-weight:600">${c.name}</span>
                    </div>
                  </td>
                  <td>${c.company || '—'}</td>
                  <td>${UI.stars(Math.round(c.rating || 0))} <span style="font-size:0.72rem;color:var(--text-muted)">${c.rating}</span></td>
                  <td>${c.completedJobs || 0}</td>
                  <td style="font-size:0.78rem">${c.license || '—'}</td>
                  <td>${UI.formatDate(c.joinedDate)}</td>
                  <td>
                    <div style="display:flex;gap:0.35rem">
                      <button class="btn btn-ghost btn-sm" onclick="Router.navigate('/admin/contractor/${c.id}')">View</button>
                    </div>
                  </td>
                </tr>`).join('')}
            </tbody>
          </table>
        </div>
      </div>`;
  }

  // ── Contractor Detail ──────────────────────────
  function contractorDetail(params) {
    const c = Store.getUser(params.id);
    if (!c || c.role !== 'contractor') { Router.navigate('/admin/contractors'); return; }
    const leads = Store.getLeadsForContractor(c.id);
    const reviews = Store.getReviewsForContractor(c.id);
    const invoices = Store.getInvoices(c.id);
    const completed = leads.filter(l => l.status === 'completed');
    const totalRev = completed.reduce((s, l) => s + (l.quoteAmount || 0), 0);

    const page = document.getElementById('pageContent');
    page.innerHTML = `
      <div class="page-wrapper">
        <button class="btn btn-ghost btn-sm" onclick="Router.navigate('/admin/contractors')" style="margin-bottom:1rem">← Back to Contractors</button>

        <div class="profile-header">
          <div class="profile-avatar">${c.avatar}</div>
          <div style="flex:1">
            <div class="profile-name">${c.name}</div>
            <div class="profile-company">${c.company || ''}</div>
            <div style="margin:0.5rem 0">${UI.stars(Math.round(c.rating || 0))} <span style="font-size:0.82rem;color:var(--text-muted)">${c.rating} · ${c.reviewCount} reviews</span></div>
            <div style="font-size:0.82rem;color:var(--text-secondary)">📋 ${c.license || 'N/A'} · 🛡️ ${c.insuranceVerified ? 'Verified' : 'Pending'} · 📅 Est. ${c.yearEstablished || '—'}</div>
          </div>
        </div>

        <div class="stats-grid">
          ${UI.statCard('Total Leads', leads.length, '📋')}
          ${UI.statCard('Completed', completed.length, '✅', 'green')}
          ${UI.statCard('Revenue Generated', UI.formatMoney(totalRev), '💰', 'blue')}
          ${UI.statCard('Lead Spend', UI.formatMoney(invoices.reduce((s, i) => s + i.amount, 0)), '💳', 'purple')}
        </div>

        <div style="display:grid;grid-template-columns:1fr 1fr;gap:1.5rem">
          <div class="card">
            <div class="card-header"><h3 style="font-size:0.95rem;font-weight:700">Jobs (${leads.length})</h3></div>
            <div class="card-body" style="padding:0;max-height:400px;overflow-y:auto">
              ${leads.length === 0 ? '<div style="padding:1.5rem;text-align:center;color:var(--text-muted)">No jobs</div>' :
                leads.map(l => `
                  <div style="display:flex;align-items:center;justify-content:space-between;padding:0.65rem 1rem;border-bottom:1px solid var(--border);cursor:pointer" onclick="Router.navigate('/admin/lead/${l.id}')">
                    <div>
                      <div style="font-weight:600;font-size:0.82rem">${l.title}</div>
                      <div style="font-size:0.7rem;color:var(--text-muted)">${l.location}</div>
                    </div>
                    ${UI.badge(l.status)}
                  </div>`).join('')}
            </div>
          </div>

          <div class="card">
            <div class="card-header"><h3 style="font-size:0.95rem;font-weight:700">Reviews (${reviews.length})</h3></div>
            <div class="card-body" style="padding:0;max-height:400px;overflow-y:auto">
              ${reviews.length === 0 ? '<div style="padding:1.5rem;text-align:center;color:var(--text-muted)">No reviews</div>' :
                reviews.map(r => `
                  <div class="review-card">
                    <div class="review-meta">${UI.stars(r.rating)} <span class="review-author">${r.homeownerName}</span> <span class="review-date">${UI.formatDate(r.date)}</span></div>
                    <div class="review-text">${r.text}</div>
                  </div>`).join('')}
            </div>
          </div>
        </div>
      </div>`;
  }

  // ── Homeowners ─────────────────────────────────
  function homeowners() {
    const list = Store.getHomeowners();
    const page = document.getElementById('pageContent');
    page.innerHTML = `
      <div class="page-wrapper">
        <div class="page-header">
          <div>
            <h1>🏠 <span class="fire-accent">Homeowners</span></h1>
            <div class="page-subtitle">${list.length} registered homeowners</div>
          </div>
        </div>

        <div class="table-wrap">
          <table>
            <thead><tr><th>Name</th><th>Email</th><th>City</th><th>Projects</th><th>Joined</th></tr></thead>
            <tbody>
              ${list.map(h => {
                const projects = Store.getLeadsForHomeowner(h.id);
                return `<tr>
                  <td>
                    <div style="display:flex;align-items:center;gap:0.5rem">
                      <div class="avatar-sm avatar-blue" style="width:28px;height:28px;font-size:0.6rem">${h.avatar}</div>
                      <span style="font-weight:600">${h.name}</span>
                    </div>
                  </td>
                  <td style="font-size:0.82rem;color:var(--text-secondary)">${h.email}</td>
                  <td>${h.city || '—'}</td>
                  <td>${projects.length}</td>
                  <td>${UI.formatDate(h.joinedDate)}</td>
                </tr>`;
              }).join('')}
            </tbody>
          </table>
        </div>
      </div>`;
  }

  // ── Revenue ────────────────────────────────────
  function revenue() {
    const invoices = Store.getAllInvoices();
    const totalRev = invoices.reduce((s, i) => s + i.amount, 0);
    const paidRev = invoices.filter(i => i.status === 'paid').reduce((s, i) => s + i.amount, 0);
    const pendingRev = invoices.filter(i => i.status === 'pending').reduce((s, i) => s + i.amount, 0);
    const avgPerLead = invoices.length > 0 ? Math.round(totalRev / invoices.length) : 0;
    const chartData = DATA.monthlyRevenue.map(m => ({ label: m.month, value: m.revenue }));

    const page = document.getElementById('pageContent');
    page.innerHTML = `
      <div class="page-wrapper">
        <div class="page-header">
          <div>
            <h1>💰 <span class="fire-accent">Revenue</span></h1>
            <div class="page-subtitle">Platform revenue and billing</div>
          </div>
        </div>

        <div class="stats-grid">
          ${UI.statCard('Total Revenue', UI.formatMoney(totalRev), '💰')}
          ${UI.statCard('Collected', UI.formatMoney(paidRev), '✅', 'green')}
          ${UI.statCard('Pending', UI.formatMoney(pendingRev), '⏳', 'blue')}
          ${UI.statCard('Avg Per Lead', UI.formatMoney(avgPerLead), '📊', 'purple')}
        </div>

        <div class="card">
          <div class="card-header"><h3 style="font-size:0.95rem;font-weight:700">Monthly Revenue Trend</h3></div>
          <div class="card-body" style="padding-bottom:2.5rem">
            ${UI.barChart(chartData)}
          </div>
        </div>

        <div class="card" style="margin-top:1.5rem">
          <div class="card-header"><h3 style="font-size:0.95rem;font-weight:700">All Invoices (${invoices.length})</h3></div>
          ${invoices.length === 0 ? '<div class="card-body">' + UI.emptyState('💳', 'No invoices', 'Revenue will appear here as contractors purchase leads.') + '</div>' : `
          <div class="table-wrap" style="border:none;border-radius:0">
            <table>
              <thead><tr><th>Date</th><th>Contractor</th><th>Description</th><th>Amount</th><th>Status</th></tr></thead>
              <tbody>
                ${invoices.sort((a, b) => b.date.localeCompare(a.date)).map(inv => {
                  const co = Store.getUser(inv.contractorId);
                  return `<tr>
                    <td>${UI.formatDate(inv.date)}</td>
                    <td>${co ? co.name : '—'}</td>
                    <td style="font-size:0.82rem">${inv.description}</td>
                    <td style="font-weight:600">${UI.formatMoney(inv.amount)}</td>
                    <td><span class="invoice-status"><span class="invoice-dot ${inv.status}"></span> ${inv.status}</span></td>
                  </tr>`;
                }).join('')}
              </tbody>
            </table>
          </div>`}
        </div>
      </div>`;
  }

  return {
    nav, dashboard,
    allLeads, filterLeads, leadDetail, assignLead, deleteLead,
    contractors, contractorDetail,
    homeowners, revenue
  };
})();
