/* ================================================
   data.js — Mock data for LiveFirePros
   Realistic SoCal fire & outdoor living data
   ================================================ */

const DATA = (() => {

  // ── Demo accounts ──────────────────────────────
  const users = [
    {
      id: 'ho-1',
      email: 'homeowner@demo.com',
      password: 'demo123',
      role: 'homeowner',
      name: 'Maria Gutierrez',
      phone: '(818) 555-3421',
      avatar: 'MG',
      address: '2841 Oak Canyon Rd, Calabasas, CA 91302',
      city: 'Calabasas',
      joinedDate: '2025-09-15'
    },
    {
      id: 'ho-2',
      email: 'sarah@example.com',
      password: 'demo123',
      role: 'homeowner',
      name: 'Sarah Chen',
      phone: '(310) 555-7812',
      avatar: 'SC',
      address: '19054 Pacific Coast Hwy, Malibu, CA 90265',
      city: 'Malibu',
      joinedDate: '2025-11-02'
    },
    {
      id: 'ho-3',
      email: 'james@example.com',
      password: 'demo123',
      role: 'homeowner',
      name: 'James Whitfield',
      phone: '(949) 555-2290',
      avatar: 'JW',
      address: '5 Monarch Bay Dr, Dana Point, CA 92629',
      city: 'Dana Point',
      joinedDate: '2026-01-20'
    },
    {
      id: 'ho-4',
      email: 'priya@example.com',
      password: 'demo123',
      role: 'homeowner',
      name: 'Priya Patel',
      phone: '(626) 555-8844',
      avatar: 'PP',
      address: '722 San Marino Ave, Pasadena, CA 91108',
      city: 'Pasadena',
      joinedDate: '2026-02-14'
    },
    {
      id: 'co-1',
      email: 'contractor@demo.com',
      password: 'demo123',
      role: 'contractor',
      name: 'Tony Ramirez',
      phone: '(818) 555-9010',
      avatar: 'TR',
      company: 'SoCal Flame & Stone',
      license: 'CSLB #1045782',
      specialties: ['Gas Fireplaces', 'Outdoor Kitchens', 'Fire Pits', 'BBQ Islands'],
      serviceAreas: ['Los Angeles', 'Calabasas', 'Malibu', 'Thousand Oaks', 'Woodland Hills'],
      bio: 'Third-generation fireplace builder with 18 years in SoCal. We build outdoor living spaces people actually use — not just look at.',
      rating: 4.8,
      reviewCount: 127,
      completedJobs: 312,
      responseTime: '< 2 hours',
      yearEstablished: 2008,
      insuranceVerified: true,
      joinedDate: '2025-06-01',
      portfolio: [
        { emoji: '🔥', label: 'Linear Gas Fireplace — Pacific Palisades' },
        { emoji: '🏖️', label: 'Outdoor Kitchen — Malibu Beach House' },
        { emoji: '🪨', label: 'Stone Fire Pit — Calabasas Estate' },
        { emoji: '🌅', label: 'Hilltop BBQ Island — Thousand Oaks' },
        { emoji: '🏡', label: 'Indoor-Outdoor Fireplace — Woodland Hills' },
        { emoji: '🍳', label: 'Pizza Oven + Grill — Encino' }
      ]
    },
    {
      id: 'co-2',
      email: 'jennifer@example.com',
      password: 'demo123',
      role: 'contractor',
      name: 'Jennifer Liu',
      phone: '(949) 555-1133',
      avatar: 'JL',
      company: 'Pacific Hearth & Home',
      license: 'CSLB #987654',
      specialties: ['Wood-Burning Fireplaces', 'Chimney Repair', 'Gas Line Install', 'Fireplace Remodels'],
      serviceAreas: ['Orange County', 'Dana Point', 'Laguna Beach', 'Irvine', 'Newport Beach'],
      bio: 'Licensed C-21 contractor specializing in fireplace installations and chimney services across Orange County.',
      rating: 4.9,
      reviewCount: 89,
      completedJobs: 198,
      responseTime: '< 1 hour',
      yearEstablished: 2012,
      insuranceVerified: true,
      joinedDate: '2025-07-15',
      portfolio: [
        { emoji: '🔥', label: 'Modern Fireplace Remodel — Newport Beach' },
        { emoji: '🧱', label: 'Chimney Restoration — Laguna Beach' },
        { emoji: '🏠', label: 'Gas Conversion — Irvine' },
        { emoji: '🌿', label: 'Outdoor Hearth — Dana Point' }
      ]
    },
    {
      id: 'co-3',
      email: 'marcus@example.com',
      password: 'demo123',
      role: 'contractor',
      name: 'Marcus Johnson',
      phone: '(626) 555-4567',
      avatar: 'MJ',
      company: 'Ember Outdoor Living',
      license: 'CSLB #1102345',
      specialties: ['Fire Features', 'Outdoor Lighting', 'Hardscape', 'Patio Covers'],
      serviceAreas: ['Pasadena', 'San Gabriel Valley', 'Arcadia', 'Glendale', 'Burbank'],
      bio: 'We create complete outdoor living environments — from fire features and kitchens to lighting and hardscape design.',
      rating: 4.7,
      reviewCount: 64,
      completedJobs: 145,
      responseTime: '< 4 hours',
      yearEstablished: 2015,
      insuranceVerified: true,
      joinedDate: '2025-10-01',
      portfolio: [
        { emoji: '✨', label: 'Fire & Water Feature — Arcadia' },
        { emoji: '💡', label: 'Landscape Lighting — Pasadena' },
        { emoji: '🪵', label: 'Pergola + Fire Pit — Glendale' }
      ]
    },
    {
      id: 'admin-1',
      email: 'admin@demo.com',
      password: 'demo123',
      role: 'admin',
      name: 'Anas K.',
      phone: '(213) 555-0001',
      avatar: 'AK',
      joinedDate: '2025-01-01'
    }
  ];

  // ── Service types ──────────────────────────────
  const serviceTypes = [
    'Gas Fireplace Install',
    'Wood-Burning Fireplace',
    'Outdoor Kitchen',
    'BBQ Island',
    'Fire Pit',
    'Fire Table',
    'Chimney Repair',
    'Gas Line Install',
    'Fireplace Remodel',
    'Patio Heater Install',
    'Pizza Oven',
    'Outdoor Lighting',
    'Hardscape / Patio',
    'Fire & Water Feature'
  ];

  const budgetRanges = [
    'Under $5,000',
    '$5,000 – $10,000',
    '$10,000 – $25,000',
    '$25,000 – $50,000',
    '$50,000+'
  ];

  const timelines = [
    'ASAP',
    'Within 2 weeks',
    'Within 1 month',
    'Within 3 months',
    'Flexible / Planning phase'
  ];

  // ── Leads / Projects ───────────────────────────
  // Statuses: submitted → matched → quoted → in_progress → completed
  const leads = [
    {
      id: 'lead-1',
      homeownerId: 'ho-1',
      contractorId: 'co-1',
      serviceType: 'Outdoor Kitchen',
      title: 'Full Outdoor Kitchen with Built-In Grill',
      description: 'Looking to build a complete outdoor kitchen on our back patio. Want built-in gas grill, side burner, sink, mini fridge, and granite countertops. Space is about 14×8 ft. Existing gas line nearby.',
      location: 'Calabasas, CA',
      timeline: 'Within 1 month',
      budget: '$25,000 – $50,000',
      status: 'in_progress',
      urgency: 'warm',
      leadCost: 45,
      createdDate: '2026-03-10',
      matchedDate: '2026-03-11',
      quotedDate: '2026-03-14',
      quoteAmount: 38500,
      startedDate: '2026-03-28',
      completedDate: null,
      notes: 'Homeowner prefers stacked stone finish. Has HOA approval.'
    },
    {
      id: 'lead-2',
      homeownerId: 'ho-2',
      contractorId: 'co-1',
      serviceType: 'Gas Fireplace Install',
      title: 'Modern Linear Gas Fireplace — Living Room',
      description: 'Want a 60" linear gas fireplace in our main living room wall. Currently no fireplace. Need gas line run, framing, and finishing. Contemporary/modern style, preferably see-through if possible.',
      location: 'Malibu, CA',
      timeline: 'Within 3 months',
      budget: '$10,000 – $25,000',
      status: 'quoted',
      urgency: 'cool',
      leadCost: 55,
      createdDate: '2026-04-02',
      matchedDate: '2026-04-03',
      quotedDate: '2026-04-08',
      quoteAmount: 18750,
      startedDate: null,
      completedDate: null,
      notes: 'Prefers DaVinci or Ortal brand. Has permits from prior remodel.'
    },
    {
      id: 'lead-3',
      homeownerId: 'ho-3',
      contractorId: 'co-2',
      serviceType: 'Chimney Repair',
      title: 'Earthquake-Damaged Chimney Rebuild',
      description: 'Chimney cracked during last earthquake. Needs full inspection, possible rebuild from roofline up. Brick exterior, single-story home. Fireplace not usable currently.',
      location: 'Dana Point, CA',
      timeline: 'ASAP',
      budget: '$5,000 – $10,000',
      status: 'in_progress',
      urgency: 'hot',
      leadCost: 35,
      createdDate: '2026-04-20',
      matchedDate: '2026-04-20',
      quotedDate: '2026-04-22',
      quoteAmount: 8200,
      startedDate: '2026-04-28',
      completedDate: null,
      notes: 'Insurance claim in progress. Needs detailed photo documentation.'
    },
    {
      id: 'lead-4',
      homeownerId: 'ho-4',
      contractorId: null,
      serviceType: 'Fire Pit',
      title: 'Custom Stone Fire Pit for Backyard',
      description: 'Want a natural gas fire pit in our backyard entertaining area. Round, roughly 48" diameter, with seating wall. Prefer natural stone. Gas line is about 30 ft away.',
      location: 'Pasadena, CA',
      timeline: 'Within 2 weeks',
      budget: '$5,000 – $10,000',
      status: 'submitted',
      urgency: 'warm',
      leadCost: 30,
      createdDate: '2026-05-10',
      matchedDate: null,
      quotedDate: null,
      quoteAmount: null,
      startedDate: null,
      completedDate: null,
      notes: ''
    },
    {
      id: 'lead-5',
      homeownerId: 'ho-1',
      contractorId: 'co-1',
      serviceType: 'Fire Pit',
      title: 'Poolside Fire Bowl Installation',
      description: 'Install two fire bowls on either side of pool. Gas-powered, copper finish. Plumbing for gas already runs near the pool equipment.',
      location: 'Calabasas, CA',
      timeline: 'Within 1 month',
      budget: '$5,000 – $10,000',
      status: 'completed',
      urgency: 'cool',
      leadCost: 25,
      createdDate: '2025-12-01',
      matchedDate: '2025-12-02',
      quotedDate: '2025-12-05',
      quoteAmount: 7800,
      startedDate: '2025-12-15',
      completedDate: '2026-01-10',
      notes: 'Great result. Homeowner left 5-star review.'
    },
    {
      id: 'lead-6',
      homeownerId: 'ho-2',
      contractorId: null,
      serviceType: 'BBQ Island',
      title: 'L-Shaped BBQ Island with Bar Seating',
      description: 'Looking for an L-shaped BBQ island with bar-height counter seating for 4. Built-in 36" grill, trash drawer, and storage. Stucco finish to match house.',
      location: 'Malibu, CA',
      timeline: 'Within 3 months',
      budget: '$10,000 – $25,000',
      status: 'submitted',
      urgency: 'cool',
      leadCost: 40,
      createdDate: '2026-05-13',
      matchedDate: null,
      quotedDate: null,
      quoteAmount: null,
      startedDate: null,
      completedDate: null,
      notes: ''
    },
    {
      id: 'lead-7',
      homeownerId: 'ho-3',
      contractorId: 'co-2',
      serviceType: 'Gas Fireplace Install',
      title: 'Gas Insert for Existing Wood Fireplace',
      description: 'Convert existing wood-burning fireplace to gas insert. Fireplace opening is standard 36" wide. Want remote control and realistic logs. Prefer Valor or Majestic.',
      location: 'Dana Point, CA',
      timeline: 'Within 1 month',
      budget: 'Under $5,000',
      status: 'completed',
      urgency: 'cool',
      leadCost: 30,
      createdDate: '2025-11-05',
      matchedDate: '2025-11-06',
      quotedDate: '2025-11-08',
      quoteAmount: 4200,
      startedDate: '2025-11-18',
      completedDate: '2025-11-22',
      notes: 'Quick turnaround. Homeowner very happy.'
    },
    {
      id: 'lead-8',
      homeownerId: 'ho-4',
      contractorId: 'co-3',
      serviceType: 'Outdoor Lighting',
      title: 'Landscape Lighting for Backyard Remodel',
      description: 'Complete landscape lighting package — path lights, uplights on trees, and accent lighting on new fire pit area. Low-voltage LED preferred.',
      location: 'Pasadena, CA',
      timeline: 'Within 2 weeks',
      budget: '$5,000 – $10,000',
      status: 'matched',
      urgency: 'warm',
      leadCost: 25,
      createdDate: '2026-05-08',
      matchedDate: '2026-05-09',
      quotedDate: null,
      quoteAmount: null,
      startedDate: null,
      completedDate: null,
      notes: 'Paired with outdoor lighting specialist.'
    }
  ];

  // ── Reviews ────────────────────────────────────
  const reviews = [
    {
      id: 'rev-1',
      leadId: 'lead-5',
      homeownerId: 'ho-1',
      contractorId: 'co-1',
      rating: 5,
      text: 'Tony and his crew were phenomenal. The fire bowls look incredible at night, and the whole project was done faster than expected. Highly recommend SoCal Flame & Stone!',
      date: '2026-01-15',
      homeownerName: 'Maria G.'
    },
    {
      id: 'rev-2',
      leadId: 'lead-7',
      homeownerId: 'ho-3',
      contractorId: 'co-2',
      rating: 5,
      text: 'Jennifer was professional, on time, and the gas insert works perfectly. She walked us through all the options and helped us pick exactly the right unit. Very fair pricing too.',
      date: '2025-11-28',
      homeownerName: 'James W.'
    },
    {
      id: 'rev-3',
      leadId: null,
      homeownerId: 'ho-2',
      contractorId: 'co-1',
      rating: 4,
      text: 'Great outdoor kitchen design. Only minor delay due to countertop fabrication, but Tony kept us informed throughout. End result is stunning.',
      date: '2025-10-20',
      homeownerName: 'Sarah C.'
    },
    {
      id: 'rev-4',
      leadId: null,
      homeownerId: 'ho-4',
      contractorId: 'co-1',
      rating: 5,
      text: 'Absolutely love our new fire pit! Tony listened to exactly what we wanted and delivered beyond expectations. His team was respectful of our property and cleaned up perfectly.',
      date: '2026-02-05',
      homeownerName: 'Priya P.'
    },
    {
      id: 'rev-5',
      leadId: null,
      homeownerId: 'ho-1',
      contractorId: 'co-2',
      rating: 4,
      text: 'Jennifer did a wonderful job on our chimney inspection. Thorough and honest — didn\'t try to upsell unnecessary repairs. Will call again.',
      date: '2025-09-10',
      homeownerName: 'Maria G.'
    },
    {
      id: 'rev-6',
      leadId: null,
      homeownerId: 'ho-3',
      contractorId: 'co-3',
      rating: 5,
      text: 'Marcus and his team transformed our backyard with the landscape lighting. The fire pit area looks magazine-worthy at night. Exceeded our expectations!',
      date: '2026-03-15',
      homeownerName: 'James W.'
    }
  ];

  // ── Notifications ──────────────────────────────
  const notifications = [
    {
      id: 'notif-1',
      userId: 'ho-1',
      type: 'project_update',
      text: 'Your Outdoor Kitchen project has started construction!',
      date: '2026-03-28',
      read: false,
      link: 'lead-1'
    },
    {
      id: 'notif-2',
      userId: 'ho-1',
      type: 'message',
      text: 'Tony Ramirez sent you a message about your project.',
      date: '2026-05-12',
      read: false,
      link: 'lead-1'
    },
    {
      id: 'notif-3',
      userId: 'co-1',
      type: 'new_lead',
      text: 'New lead available: Fire Pit in Pasadena — $5K–$10K budget',
      date: '2026-05-10',
      read: false,
      link: 'lead-4'
    },
    {
      id: 'notif-4',
      userId: 'co-1',
      type: 'new_lead',
      text: 'New lead available: BBQ Island in Malibu — $10K–$25K budget',
      date: '2026-05-13',
      read: false,
      link: 'lead-6'
    },
    {
      id: 'notif-5',
      userId: 'co-1',
      type: 'review',
      text: 'Maria G. left you a 5-star review! ⭐',
      date: '2026-01-15',
      read: true,
      link: null
    },
    {
      id: 'notif-6',
      userId: 'ho-2',
      type: 'quote_received',
      text: 'You received a quote of $18,750 for your Linear Gas Fireplace project.',
      date: '2026-04-08',
      read: false,
      link: 'lead-2'
    },
    {
      id: 'notif-7',
      userId: 'admin-1',
      type: 'system',
      text: '2 new leads submitted today. 1 awaiting contractor match.',
      date: '2026-05-13',
      read: false,
      link: null
    },
    {
      id: 'notif-8',
      userId: 'co-2',
      type: 'project_update',
      text: 'Chimney Rebuild project is now in progress. Keep photos updated!',
      date: '2026-04-28',
      read: true,
      link: 'lead-3'
    }
  ];

  // ── Messages (mock chat data) ──────────────────
  const messages = [
    {
      leadId: 'lead-1',
      thread: [
        { from: 'co-1', text: 'Hi Maria! Excited to work on your outdoor kitchen. I swung by and took some measurements — looks like a great space.', time: '2026-03-12 09:30' },
        { from: 'ho-1', text: 'Thanks Tony! Did you get a look at the gas line situation? Want to make sure that won\'t be an issue.', time: '2026-03-12 10:15' },
        { from: 'co-1', text: 'Yep, gas line is in good shape. We\'ll tap off the existing one — no need to run a new main. Saves about $800.', time: '2026-03-12 10:22' },
        { from: 'ho-1', text: 'That\'s great news. When do you think the granite countertops will arrive?', time: '2026-03-15 14:00' },
        { from: 'co-1', text: 'Fabricator says 2 weeks. I\'ll have the base structure and grill installed before then so we\'re ready to go. 👍', time: '2026-03-15 14:45' },
        { from: 'ho-1', text: 'Perfect. Can\'t wait to see it come together!', time: '2026-03-15 15:00' },
        { from: 'co-1', text: 'Just a heads up — we\'re starting demo tomorrow morning around 8am. Crew of 3 coming out.', time: '2026-03-27 17:00' },
        { from: 'ho-1', text: 'Sounds good, I\'ll make sure the side gate is unlocked. 🔓', time: '2026-03-27 17:30' }
      ]
    },
    {
      leadId: 'lead-2',
      thread: [
        { from: 'co-1', text: 'Hi Sarah! Great project — a 60" linear would look amazing in that space. Are you set on see-through or would single-sided work too?', time: '2026-04-03 11:00' },
        { from: 'ho-2', text: 'Ideally see-through between the living room and dining area. But open to your recommendation!', time: '2026-04-03 11:45' },
        { from: 'co-1', text: 'See-through is definitely doable. The Ortal 130H would be perfect — modern, clean lines, and rated for coastal environments. Let me put together a detailed quote.', time: '2026-04-03 12:10' },
        { from: 'ho-2', text: 'That sounds great. Looking forward to it!', time: '2026-04-03 12:30' }
      ]
    },
    {
      leadId: 'lead-3',
      thread: [
        { from: 'co-2', text: 'James, I inspected the chimney this morning. The crack extends about 6 feet below the roofline. We\'ll need to rebuild that section.', time: '2026-04-21 16:00' },
        { from: 'ho-3', text: 'That\'s what I was afraid of. How long will it take?', time: '2026-04-21 16:30' },
        { from: 'co-2', text: 'About 5–7 working days once we start. I\'ll match the existing brick as closely as possible. I\'ll send the quote with photos for your insurance claim.', time: '2026-04-21 16:45' },
        { from: 'ho-3', text: 'Please do. The insurance adjuster is coming next week.', time: '2026-04-21 17:00' }
      ]
    }
  ];

  // ── Revenue / invoices (contractor view) ───────
  const invoices = [
    { id: 'inv-1', contractorId: 'co-1', leadId: 'lead-5', amount: 25, type: 'lead_purchase', description: 'Lead: Poolside Fire Bowls — Calabasas', date: '2025-12-02', status: 'paid' },
    { id: 'inv-2', contractorId: 'co-1', leadId: 'lead-1', amount: 45, type: 'lead_purchase', description: 'Lead: Outdoor Kitchen — Calabasas', date: '2026-03-11', status: 'paid' },
    { id: 'inv-3', contractorId: 'co-1', leadId: 'lead-2', amount: 55, type: 'lead_purchase', description: 'Lead: Linear Gas Fireplace — Malibu', date: '2026-04-03', status: 'paid' },
    { id: 'inv-4', contractorId: 'co-2', leadId: 'lead-3', amount: 35, type: 'lead_purchase', description: 'Lead: Chimney Rebuild — Dana Point', date: '2026-04-20', status: 'paid' },
    { id: 'inv-5', contractorId: 'co-2', leadId: 'lead-7', amount: 30, type: 'lead_purchase', description: 'Lead: Gas Insert — Dana Point', date: '2025-11-06', status: 'paid' },
    { id: 'inv-6', contractorId: 'co-3', leadId: 'lead-8', amount: 25, type: 'lead_purchase', description: 'Lead: Landscape Lighting — Pasadena', date: '2026-05-09', status: 'pending' }
  ];

  // ── Admin: monthly revenue data ────────────────
  const monthlyRevenue = [
    { month: 'Oct', revenue: 1250 },
    { month: 'Nov', revenue: 1890 },
    { month: 'Dec', revenue: 2100 },
    { month: 'Jan', revenue: 1650 },
    { month: 'Feb', revenue: 2400 },
    { month: 'Mar', revenue: 3200 },
    { month: 'Apr', revenue: 2850 },
    { month: 'May', revenue: 1940 }
  ];

  // ── Contractor performance (for admin) ─────────
  const contractorPerformance = [
    { month: 'Oct', co1: 3, co2: 2, co3: 1 },
    { month: 'Nov', co1: 4, co2: 3, co3: 2 },
    { month: 'Dec', co1: 5, co2: 2, co3: 1 },
    { month: 'Jan', co1: 3, co2: 3, co3: 2 },
    { month: 'Feb', co1: 6, co2: 4, co3: 3 },
    { month: 'Mar', co1: 7, co2: 3, co3: 2 },
    { month: 'Apr', co1: 5, co2: 4, co3: 3 },
    { month: 'May', co1: 4, co2: 2, co3: 2 }
  ];

  // ── Helpers ────────────────────────────────────
  function getUser(id) {
    return users.find(u => u.id === id);
  }

  function getUserByEmail(email) {
    return users.find(u => u.email === email);
  }

  function getContractors() {
    return users.filter(u => u.role === 'contractor');
  }

  function getHomeowners() {
    return users.filter(u => u.role === 'homeowner');
  }

  function getLeadsForHomeowner(homeownerId) {
    return leads.filter(l => l.homeownerId === homeownerId);
  }

  function getLeadsForContractor(contractorId) {
    return leads.filter(l => l.contractorId === contractorId);
  }

  function getUnmatchedLeads() {
    return leads.filter(l => !l.contractorId && l.status === 'submitted');
  }

  function getReviewsForContractor(contractorId) {
    return reviews.filter(r => r.contractorId === contractorId);
  }

  function getMessagesForLead(leadId) {
    const found = messages.find(m => m.leadId === leadId);
    return found ? found.thread : [];
  }

  function getInvoicesForContractor(contractorId) {
    return invoices.filter(i => i.contractorId === contractorId);
  }

  function getNotificationsForUser(userId) {
    return notifications.filter(n => n.userId === userId);
  }

  return {
    users,
    serviceTypes,
    budgetRanges,
    timelines,
    leads,
    reviews,
    notifications,
    messages,
    invoices,
    monthlyRevenue,
    contractorPerformance,
    getUser,
    getUserByEmail,
    getContractors,
    getHomeowners,
    getLeadsForHomeowner,
    getLeadsForContractor,
    getUnmatchedLeads,
    getReviewsForContractor,
    getMessagesForLead,
    getInvoicesForContractor,
    getNotificationsForUser
  };
})();
