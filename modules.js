/**
 * Grand City Shopping Mall — Interactive Modules & Modal Forms
 * Covers: Dashboard, Shops, Shop Owners, Rent, Payments, Staff, Parking, Maintenance, Customers, Reports.
 */
(function (global) {
  const esc = (v) => MallStore.escapeHTML(v);
  const fmtMoney = (v) => MallStore.formatCurrency(v);

  // Per-module filter state preserved across re-renders
  const state = {
    shops: { search: '', floor: 'All', status: 'All' },
    owners: { search: '', status: 'All' },
    rent: { month: MallStore.getCurrentMonth(), status: 'All', search: '' },
    payments: { search: '', status: 'All', method: 'All' },
    staff: { search: '', department: 'All', shift: 'All' },
    parking: { zone: 'All', search: '' },
    maintenance: { search: '', status: 'All', priority: 'All' },
    customers: { search: '', tier: 'All', status: 'All' }
  };

  function badgeClass(status) {
    const map = {
      Paid: 'badge-success',
      Occupied: 'badge-success',
      Active: 'badge-success',
      Available: 'badge-success',
      Resolved: 'badge-success',
      Platinum: 'badge-gold',
      Gold: 'badge-warning',
      Silver: 'badge-info',
      Pending: 'badge-warning',
      'Expiring Soon': 'badge-warning',
      'In Progress': 'badge-warning',
      Reserved: 'badge-warning',
      'On Leave': 'badge-warning',
      Medium: 'badge-warning',
      Vacant: 'badge-info',
      Open: 'badge-danger',
      Overdue: 'badge-danger',
      High: 'badge-danger',
      Maintenance: 'badge-danger',
      Inactive: 'badge-neutral',
      Regular: 'badge-neutral',
      Low: 'badge-neutral'
    };
    return map[status] || 'badge-neutral';
  }

  function renderBadge(status) {
    return `<span class="badge ${badgeClass(status)}">${esc(status)}</span>`;
  }

  function ownerLabel(ownerId) {
    if (!ownerId) return '<span class="cell-sub">Unassigned</span>';
    const own = MallStore.findById('owners', ownerId);
    return own
      ? `<div class="cell-main">${esc(own.fullName)}</div><div class="cell-sub">${esc(own.businessName)}</div>`
      : '<span class="cell-sub">Unknown Owner</span>';
  }

  function shopLabel(shopId) {
    const shp = MallStore.findById('shops', shopId);
    return shp ? `${esc(shp.code)} — ${esc(shp.name)}` : 'General / Unlinked';
  }

  function staffName(staffId) {
    if (!staffId) return 'Unassigned';
    const s = MallStore.findById('staff', staffId);
    return s ? `${s.fullName} (${s.role})` : 'Unassigned';
  }

  function confirmAction(title, message, onConfirm) {
    AppUI.openModal(
      title,
      `<p style="margin:0 0 18px;color:var(--text-secondary);">${esc(message)}</p>
       <div class="form-footer">
         <button type="button" class="btn btn-secondary" onclick="AppUI.closeModal()">Cancel</button>
         <button type="button" class="btn btn-danger" id="confirm-yes-btn">Delete Record</button>
       </div>`
    );
    document.getElementById('confirm-yes-btn').addEventListener('click', () => {
      onConfirm();
      AppUI.closeModal();
      AppUI.refreshCurrentView();
    });
  }

  function optionList(items, selected, placeholder) {
    const head = placeholder ? `<option value="">${esc(placeholder)}</option>` : '';
    return head + items.map((it) => {
      const val = typeof it === 'object' ? it.value : it;
      const lbl = typeof it === 'object' ? it.label : it;
      return `<option value="${esc(val)}" ${String(val) === String(selected) ? 'selected' : ''}>${esc(lbl)}</option>`;
    }).join('');
  }

  /* ========================================================================
     1. ADMIN DASHBOARD
     ======================================================================== */
  function renderDashboard(root) {
    const shops = MallStore.getList('shops');
    const owners = MallStore.getList('owners');
    const payments = MallStore.getList('payments');
    const staff = MallStore.getList('staff');
    const maintenance = MallStore.getList('maintenance');
    const slots = MallStore.getList('parkingSlots');

    const curMonth = MallStore.getCurrentMonth();
    const curMonthPayments = payments.filter((p) => p.month === curMonth);
    const paidSum = curMonthPayments.filter((p) => p.status === 'Paid').reduce((a, b) => a + Number(b.amount || 0), 0);
    const pendingSum = payments.filter((p) => p.status === 'Pending').reduce((a, b) => a + Number(b.amount || 0), 0);
    const pendingCount = payments.filter((p) => p.status === 'Pending').length;

    const occupiedCount = shops.filter((s) => s.status === 'Occupied').length;
    const vacantCount = shops.filter((s) => s.status === 'Vacant').length;
    const maintShopCount = shops.filter((s) => s.status === 'Maintenance').length;
    const occupancyPct = shops.length ? Math.round((occupiedCount / shops.length) * 100) : 0;

    const openTickets = maintenance.filter((m) => m.status !== 'Resolved');
    const activeStaff = staff.filter((s) => s.status === 'Active').length;
    const availParking = slots.filter((p) => p.status === 'Available').length;

    root.innerHTML = `
      <section class="kpi-grid">
        <div class="kpi-card">
          <div class="kpi-top">
            <span class="kpi-label">Revenue Collected (${curMonth})</span>
            <span class="kpi-icon emerald">${Icons.get('dollar')}</span>
          </div>
          <div class="kpi-value">${fmtMoney(paidSum)}</div>
          <div class="kpi-meta">
            <span>${curMonthPayments.filter((p) => p.status === 'Paid').length} paid invoices this month</span>
            <span class="badge badge-success">Collected</span>
          </div>
        </div>

        <div class="kpi-card">
          <div class="kpi-top">
            <span class="kpi-label">Shop Occupancy</span>
            <span class="kpi-icon blue">${Icons.get('shop')}</span>
          </div>
          <div class="kpi-value">${occupancyPct}%</div>
          <div class="kpi-meta">
            <span>${occupiedCount} of ${shops.length} units occupied</span>
            <span class="badge badge-info">${vacantCount} Vacant</span>
          </div>
        </div>

        <div class="kpi-card">
          <div class="kpi-top">
            <span class="kpi-label">Pending Payments</span>
            <span class="kpi-icon amber">${Icons.get('payments')}</span>
          </div>
          <div class="kpi-value">${fmtMoney(pendingSum)}</div>
          <div class="kpi-meta">
            <span>${pendingCount} pending payment records</span>
            <span class="badge badge-warning">Action Due</span>
          </div>
        </div>

        <div class="kpi-card">
          <div class="kpi-top">
            <span class="kpi-label">Mall Operations</span>
            <span class="kpi-icon rose">${Icons.get('maintenance')}</span>
          </div>
          <div class="kpi-value">${openTickets.length} Open</div>
          <div class="kpi-meta">
            <span>${activeStaff} active staff • ${availParking}/${slots.length} parking free</span>
          </div>
        </div>
      </section>

      <section class="quick-actions-grid">
        <button class="quick-tile" id="dash-qa-shop">
          <span class="kpi-icon blue">${Icons.get('shop')}</span>
          <div>
            <div class="cell-main">Add New Shop</div>
            <div class="cell-sub">Register retail unit &amp; rent</div>
          </div>
        </button>
        <button class="quick-tile" id="dash-qa-owner">
          <span class="kpi-icon emerald">${Icons.get('owners')}</span>
          <div>
            <div class="cell-main">Add Shop Owner</div>
            <div class="cell-sub">Onboard tenant &amp; lease</div>
          </div>
        </button>
        <button class="quick-tile" id="dash-qa-payment">
          <span class="kpi-icon amber">${Icons.get('payments')}</span>
          <div>
            <div class="cell-main">Record Payment</div>
            <div class="cell-sub">Log Paid / Pending receipt</div>
          </div>
        </button>
        <button class="quick-tile" id="dash-qa-staff">
          <span class="kpi-icon sky">${Icons.get('staff')}</span>
          <div>
            <div class="cell-main">Add Staff Member</div>
            <div class="cell-sub">Assign shift &amp; department</div>
          </div>
        </button>
      </section>

      <section class="dashboard-grid-2">
        <div class="card">
          <div class="card-header">
            <div>
              <h3 class="card-title">Monthly Rent Collection Overview</h3>
              <p class="card-subtitle">Paid revenue vs. pending dues across recent billing cycles</p>
            </div>
            <button class="btn btn-secondary btn-sm" onclick="AppUI.navigate('reports')">Full Reports</button>
          </div>
          <div class="card-body">
            <div id="dash-revenue-chart" class="chart-container"></div>
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <div>
              <h3 class="card-title">Shop Unit Status</h3>
              <p class="card-subtitle">Distribution across Grand City floors</p>
            </div>
            <button class="btn btn-secondary btn-sm" onclick="AppUI.navigate('shops')">Manage Shops</button>
          </div>
          <div class="card-body">
            <div id="dash-occupancy-donut"></div>
          </div>
        </div>
      </section>

      <section class="dashboard-grid-2">
        <div class="card">
          <div class="card-header">
            <div>
              <h3 class="card-title">Recent Payment Records</h3>
              <p class="card-subtitle">Latest Paid and Pending tenant transactions</p>
            </div>
            <button class="btn btn-secondary btn-sm" onclick="AppUI.navigate('payments')">View All</button>
          </div>
          <div class="table-wrap">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Receipt</th>
                  <th>Shop / Owner</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th class="text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                ${payments.slice(0, 6).map((p) => {
                  const shp = MallStore.findById('shops', p.shopId);
                  const own = MallStore.findById('owners', p.ownerId);
                  return `
                    <tr>
                      <td class="mono">${esc(p.receiptNo)}</td>
                      <td>
                        <div class="cell-main">${shp ? esc(shp.name) : 'General'}</div>
                        <div class="cell-sub">${own ? esc(own.fullName) : '—'} • ${esc(p.date)}</div>
                      </td>
                      <td class="cell-main">${fmtMoney(p.amount)}</td>
                      <td>${renderBadge(p.status)}</td>
                      <td class="text-right">
                        <button class="btn btn-xs btn-secondary" data-dash-toggle-pay="${esc(p.id)}">
                          Mark ${p.status === 'Paid' ? 'Pending' : 'Paid'}
                        </button>
                      </td>
                    </tr>`;
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <div>
              <h3 class="card-title">Priority Maintenance &amp; Lease Alerts</h3>
              <p class="card-subtitle">Items needing supervisor attention</p>
            </div>
            <button class="btn btn-secondary btn-sm" onclick="AppUI.navigate('maintenance')">Tickets</button>
          </div>
          <div class="card-body" style="display:flex;flex-direction:column;gap:12px;">
            ${openTickets.slice(0, 4).map((m) => `
              <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;padding:10px 12px;border:1px solid var(--border-color);border-radius:10px;">
                <div>
                  <div class="cell-main">${esc(m.ticketNo)} — ${esc(m.category)}</div>
                  <div class="cell-sub">${esc(m.shopOrArea)}</div>
                </div>
                <div style="display:flex;gap:6px;align-items:center;">
                  ${renderBadge(m.priority)}
                  ${renderBadge(m.status)}
                </div>
              </div>
            `).join('') || '<div class="empty-state">All maintenance tickets are resolved.</div>'}
            ${owners.filter((o) => o.status === 'Expiring Soon').map((o) => `
              <div style="display:flex;justify-content:space-between;align-items:center;padding:10px 12px;background:var(--warning-soft);border:1px solid var(--warning-border);border-radius:10px;">
                <div>
                  <div class="cell-main">Lease Expiring: ${esc(o.businessName)}</div>
                  <div class="cell-sub">${esc(o.fullName)} • Ends ${esc(o.leaseEnd)}</div>
                </div>
                <button class="btn btn-xs btn-secondary" onclick="AppUI.navigate('owners')">Review</button>
              </div>
            `).join('')}
          </div>
        </div>
      </section>
    `;

    // Chart Data (Last 4 months)
    const months = [-3, -2, -1, 0].map((off) => MallStore.getOffsetMonth(off));
    const series = months.map((m) => {
      const mPays = payments.filter((p) => p.month === m);
      return {
        label: m,
        paid: mPays.filter((p) => p.status === 'Paid').reduce((a, b) => a + Number(b.amount || 0), 0),
        pending: mPays.filter((p) => p.status === 'Pending').reduce((a, b) => a + Number(b.amount || 0), 0)
      };
    });
    Charts.renderRevenueBarChart(document.getElementById('dash-revenue-chart'), series);
    Charts.renderDonutChart(
      document.getElementById('dash-occupancy-donut'),
      [
        { label: 'Occupied', value: occupiedCount, color: '#10b981' },
        { label: 'Vacant', value: vacantCount, color: '#0284c7' },
        { label: 'Maintenance', value: maintShopCount, color: '#f59e0b' }
      ],
      `${occupancyPct}%`,
      'Occupied'
    );

    document.getElementById('dash-qa-shop').onclick = () => openShopModal();
    document.getElementById('dash-qa-owner').onclick = () => openOwnerModal();
    document.getElementById('dash-qa-payment').onclick = () => openPaymentModal();
    document.getElementById('dash-qa-staff').onclick = () => openStaffModal();

    root.querySelectorAll('[data-dash-toggle-pay]').forEach((btn) => {
      btn.addEventListener('click', () => {
        togglePaymentStatus(btn.getAttribute('data-dash-toggle-pay'));
      });
    });
  }

  /* ========================================================================
     2. SHOP MANAGEMENT
     ======================================================================== */
  function renderShops(root) {
    const shops = MallStore.getList('shops');
    const f = state.shops;

    const filtered = shops.filter((s) => {
      const q = f.search.toLowerCase();
      const owner = s.ownerId ? MallStore.findById('owners', s.ownerId) : null;
      const matchSearch = !q ||
        s.code.toLowerCase().includes(q) ||
        s.name.toLowerCase().includes(q) ||
        s.category.toLowerCase().includes(q) ||
        (owner && (owner.fullName.toLowerCase().includes(q) || owner.businessName.toLowerCase().includes(q)));
      const matchFloor = f.floor === 'All' || s.floor === f.floor;
      const matchStatus = f.status === 'All' || s.status === f.status;
      return matchSearch && matchFloor && matchStatus;
    });

    const totalRentPotential = shops.reduce((a, b) => a + Number(b.monthlyRent || 0), 0);

    root.innerHTML = `
      <section class="kpi-grid">
        <div class="kpi-card">
          <div class="kpi-top"><span class="kpi-label">Total Shop Units</span><span class="kpi-icon blue">${Icons.get('shop')}</span></div>
          <div class="kpi-value">${shops.length}</div>
          <div class="kpi-meta"><span>Across 4 mall zones</span></div>
        </div>
        <div class="kpi-card">
          <div class="kpi-top"><span class="kpi-label">Occupied Units</span><span class="kpi-icon emerald">${Icons.get('check')}</span></div>
          <div class="kpi-value">${shops.filter((s) => s.status === 'Occupied').length}</div>
          <div class="kpi-meta"><span>Active leases generating rent</span></div>
        </div>
        <div class="kpi-card">
          <div class="kpi-top"><span class="kpi-label">Vacant / Fit-out</span><span class="kpi-icon sky">${Icons.get('alert')}</span></div>
          <div class="kpi-value">${shops.filter((s) => s.status !== 'Occupied').length}</div>
          <div class="kpi-meta"><span>Available for leasing or repair</span></div>
        </div>
        <div class="kpi-card">
          <div class="kpi-top"><span class="kpi-label">Monthly Rent Capacity</span><span class="kpi-icon amber">${Icons.get('dollar')}</span></div>
          <div class="kpi-value">${fmtMoney(totalRentPotential)}</div>
          <div class="kpi-meta"><span>Base monthly lease value</span></div>
        </div>
      </section>

      <div class="module-toolbar">
        <div class="toolbar-filters">
          <div class="search-box">
            <span class="search-icon">${Icons.get('search')}</span>
            <input type="search" id="shops-search" class="input-control" placeholder="Search unit code, name, owner..." value="${esc(f.search)}" />
          </div>
          <select id="shops-floor" class="select-control">
            ${optionList(['All', 'Ground Floor', '1st Floor', '2nd Floor', 'Food Court'], f.floor)}
          </select>
          <select id="shops-status" class="select-control">
            ${optionList(['All', 'Occupied', 'Vacant', 'Maintenance'], f.status)}
          </select>
        </div>
        <div class="toolbar-actions">
          <button class="btn btn-primary" id="add-shop-btn">${Icons.get('plus')} Add Shop</button>
        </div>
      </div>

      <div class="card">
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Unit Code</th>
                <th>Shop Name &amp; Category</th>
                <th>Floor</th>
                <th>Area</th>
                <th>Monthly Rent</th>
                <th>Shop Owner / Tenant</th>
                <th>Status</th>
                <th class="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              ${filtered.map((s) => `
                <tr>
                  <td class="mono"><strong>${esc(s.code)}</strong></td>
                  <td>
                    <div class="cell-main">${esc(s.name)}</div>
                    <div class="cell-sub">${esc(s.category)}</div>
                  </td>
                  <td>${esc(s.floor)}</td>
                  <td>${Number(s.areaSqFt || 0).toLocaleString()} sq.ft</td>
                  <td class="cell-main">${fmtMoney(s.monthlyRent)}</td>
                  <td>${ownerLabel(s.ownerId)}</td>
                  <td>${renderBadge(s.status)}</td>
                  <td>
                    <div class="cell-actions">
                      <button class="icon-btn icon-btn-sm" title="Edit shop" data-edit-shop="${esc(s.id)}">${Icons.get('edit')}</button>
                      <button class="icon-btn icon-btn-sm" title="Delete shop" data-del-shop="${esc(s.id)}" style="color:var(--danger)">${Icons.get('trash')}</button>
                    </div>
                  </td>
                </tr>
              `).join('') || `<tr><td colspan="8"><div class="empty-state">No shops match the current filters.</div></td></tr>`}
            </tbody>
          </table>
        </div>
      </div>
    `;

    document.getElementById('shops-search').addEventListener('input', (e) => {
      state.shops.search = e.target.value;
      renderShops(root);
      document.getElementById('shops-search').focus();
    });
    document.getElementById('shops-floor').addEventListener('change', (e) => {
      state.shops.floor = e.target.value;
      renderShops(root);
    });
    document.getElementById('shops-status').addEventListener('change', (e) => {
      state.shops.status = e.target.value;
      renderShops(root);
    });
    document.getElementById('add-shop-btn').addEventListener('click', () => openShopModal());
    root.querySelectorAll('[data-edit-shop]').forEach((btn) =>
      btn.addEventListener('click', () => openShopModal(btn.getAttribute('data-edit-shop')))
    );
    root.querySelectorAll('[data-del-shop]').forEach((btn) =>
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-del-shop');
        const shp = MallStore.findById('shops', id);
        confirmAction('Delete Shop Unit', `Remove shop "${shp?.name || id}" (${shp?.code || ''}) from Grand City Mall records?`, () => {
          MallStore.remove('shops', id);
          AppUI.toast('Shop unit deleted', 'warning');
        });
      })
    );
  }

  function openShopModal(shopId = null) {
    const existing = shopId ? MallStore.findById('shops', shopId) : null;
    const owners = MallStore.getList('owners');
    const ownerOpts = owners.map((o) => ({ value: o.id, label: `${o.fullName} — ${o.businessName}` }));

    AppUI.openModal(
      existing ? `Edit Shop (${existing.code})` : 'Add New Shop Unit',
      `<form id="shop-form">
        <div class="form-grid">
          <div class="form-group">
            <label class="form-label">Unit Code <span class="req">*</span></label>
            <input required name="code" class="input-control" placeholder="e.g. GF-112" value="${esc(existing?.code || '')}" />
          </div>
          <div class="form-group">
            <label class="form-label">Shop / Brand Name <span class="req">*</span></label>
            <input required name="name" class="input-control" placeholder="e.g. Nova Footwear" value="${esc(existing?.name || '')}" />
          </div>
          <div class="form-group">
            <label class="form-label">Floor / Zone</label>
            <select name="floor" class="select-control">
              ${optionList(['Ground Floor', '1st Floor', '2nd Floor', 'Food Court'], existing?.floor || 'Ground Floor')}
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Category</label>
            <select name="category" class="select-control">
              ${optionList(['Fashion', 'Electronics', 'Dining', 'Jewelry', 'Anchor Store', 'Entertainment', 'Services'], existing?.category || 'Fashion')}
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Area (sq.ft) <span class="req">*</span></label>
            <input required type="number" min="100" name="areaSqFt" class="input-control" value="${esc(existing?.areaSqFt || 1000)}" />
          </div>
          <div class="form-group">
            <label class="form-label">Monthly Rent (USD) <span class="req">*</span></label>
            <input required type="number" min="0" name="monthlyRent" class="input-control" value="${esc(existing?.monthlyRent || 3500)}" />
          </div>
          <div class="form-group">
            <label class="form-label">Occupancy Status</label>
            <select name="status" class="select-control">
              ${optionList(['Occupied', 'Vacant', 'Maintenance'], existing?.status || 'Vacant')}
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Assigned Shop Owner</label>
            <select name="ownerId" class="select-control">
              ${optionList(ownerOpts, existing?.ownerId || '', '— Unassigned —')}
            </select>
          </div>
        </div>
        <div class="form-footer">
          <button type="button" class="btn btn-secondary" onclick="AppUI.closeModal()">Cancel</button>
          <button type="submit" class="btn btn-primary">${existing ? 'Save Changes' : 'Create Shop'}</button>
        </div>
      </form>`
    );

    document.getElementById('shop-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const ownerId = fd.get('ownerId') || '';
      let status = fd.get('status');
      if (ownerId && status === 'Vacant') status = 'Occupied';

      MallStore.upsert('shops', {
        id: existing ? existing.id : MallStore.uid('shp'),
        code: String(fd.get('code')).trim(),
        name: String(fd.get('name')).trim(),
        floor: fd.get('floor'),
        category: fd.get('category'),
        areaSqFt: Number(fd.get('areaSqFt')),
        monthlyRent: Number(fd.get('monthlyRent')),
        status,
        ownerId
      });
      AppUI.closeModal();
      AppUI.toast(existing ? 'Shop updated successfully' : 'New shop added', 'success');
      AppUI.refreshCurrentView();
    });
  }

  /* ========================================================================
     3. SHOP OWNERS / TENANTS RECORDS
     ======================================================================== */
  function renderOwners(root) {
    const owners = MallStore.getList('owners');
    const shops = MallStore.getList('shops');
    const f = state.owners;

    const filtered = owners.filter((o) => {
      const q = f.search.toLowerCase();
      const matchSearch = !q ||
        o.fullName.toLowerCase().includes(q) ||
        o.businessName.toLowerCase().includes(q) ||
        o.email.toLowerCase().includes(q) ||
        o.nationalId.toLowerCase().includes(q);
      const matchStatus = f.status === 'All' || o.status === f.status;
      return matchSearch && matchStatus;
    });

    root.innerHTML = `
      <section class="kpi-grid kpi-grid-3">
        <div class="kpi-card">
          <div class="kpi-top"><span class="kpi-label">Registered Shop Owners</span><span class="kpi-icon blue">${Icons.get('owners')}</span></div>
          <div class="kpi-value">${owners.length}</div>
          <div class="kpi-meta"><span>Verified tenant &amp; owner profiles</span></div>
        </div>
        <div class="kpi-card">
          <div class="kpi-top"><span class="kpi-label">Active Leases</span><span class="kpi-icon emerald">${Icons.get('check')}</span></div>
          <div class="kpi-value">${owners.filter((o) => o.status === 'Active').length}</div>
          <div class="kpi-meta"><span>In good standing</span></div>
        </div>
        <div class="kpi-card">
          <div class="kpi-top"><span class="kpi-label">Expiring Soon</span><span class="kpi-icon amber">${Icons.get('alert')}</span></div>
          <div class="kpi-value">${owners.filter((o) => o.status === 'Expiring Soon').length}</div>
          <div class="kpi-meta"><span>Requires renewal follow-up</span></div>
        </div>
      </section>

      <div class="module-toolbar">
        <div class="toolbar-filters">
          <div class="search-box">
            <span class="search-icon">${Icons.get('search')}</span>
            <input type="search" id="owners-search" class="input-control" placeholder="Search owner, business, tenant ID..." value="${esc(f.search)}" />
          </div>
          <select id="owners-status" class="select-control">
            ${optionList(['All', 'Active', 'Expiring Soon', 'Inactive'], f.status)}
          </select>
        </div>
        <div class="toolbar-actions">
          <button class="btn btn-primary" id="add-owner-btn">${Icons.get('plus')} Add Shop Owner</button>
        </div>
      </div>

      <div class="card">
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Owner / Tenant</th>
                <th>Tenant ID</th>
                <th>Contact</th>
                <th>Leased Shops</th>
                <th>Lease Term</th>
                <th>Status</th>
                <th class="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              ${filtered.map((o) => {
                const ownedShops = shops.filter((s) => s.ownerId === o.id);
                return `
                  <tr>
                    <td>
                      <div class="entity-with-avatar">
                        <span class="avatar-chip">${esc(MallStore.initials(o.fullName))}</span>
                        <div>
                          <div class="cell-main">${esc(o.fullName)}</div>
                          <div class="cell-sub">${esc(o.businessName)}</div>
                        </div>
                      </div>
                    </td>
                    <td class="mono">${esc(o.nationalId)}</td>
                    <td>
                      <div class="cell-main">${esc(o.phone)}</div>
                      <div class="cell-sub">${esc(o.email)}</div>
                    </td>
                    <td>
                      ${ownedShops.length
                        ? ownedShops.map((s) => `<span class="badge badge-neutral" style="margin:2px;">${esc(s.code)}</span>`).join('')
                        : '<span class="cell-sub">No shops linked</span>'}
                    </td>
                    <td>
                      <div class="cell-main">${esc(o.leaseStart)}</div>
                      <div class="cell-sub">to ${esc(o.leaseEnd)}</div>
                    </td>
                    <td>${renderBadge(o.status)}</td>
                    <td>
                      <div class="cell-actions">
                        <button class="icon-btn icon-btn-sm" title="View details" data-view-owner="${esc(o.id)}">${Icons.get('eye')}</button>
                        <button class="icon-btn icon-btn-sm" title="Edit owner" data-edit-owner="${esc(o.id)}">${Icons.get('edit')}</button>
                        <button class="icon-btn icon-btn-sm" title="Delete owner" data-del-owner="${esc(o.id)}" style="color:var(--danger)">${Icons.get('trash')}</button>
                      </div>
                    </td>
                  </tr>
                `;
              }).join('') || `<tr><td colspan="7"><div class="empty-state">No shop owner records found.</div></td></tr>`}
            </tbody>
          </table>
        </div>
      </div>
    `;

    document.getElementById('owners-search').addEventListener('input', (e) => {
      state.owners.search = e.target.value;
      renderOwners(root);
      document.getElementById('owners-search').focus();
    });
    document.getElementById('owners-status').addEventListener('change', (e) => {
      state.owners.status = e.target.value;
      renderOwners(root);
    });
    document.getElementById('add-owner-btn').addEventListener('click', () => openOwnerModal());
    root.querySelectorAll('[data-view-owner]').forEach((btn) =>
      btn.addEventListener('click', () => openOwnerDetails(btn.getAttribute('data-view-owner')))
    );
    root.querySelectorAll('[data-edit-owner]').forEach((btn) =>
      btn.addEventListener('click', () => openOwnerModal(btn.getAttribute('data-edit-owner')))
    );
    root.querySelectorAll('[data-del-owner]').forEach((btn) =>
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-del-owner');
        const o = MallStore.findById('owners', id);
        confirmAction('Delete Shop Owner', `Delete "${o?.fullName || id}"? Any assigned shops will become unassigned.`, () => {
          const db = MallStore.load();
          db.shops.forEach((s) => {
            if (s.ownerId === id) {
              s.ownerId = '';
              s.status = 'Vacant';
            }
          });
          MallStore.save(db);
          MallStore.remove('owners', id);
          AppUI.toast('Shop owner deleted', 'warning');
        });
      })
    );
  }

  function openOwnerDetails(ownerId) {
    const o = MallStore.findById('owners', ownerId);
    if (!o) return;
    const shops = MallStore.getList('shops').filter((s) => s.ownerId === ownerId);
    const pays = MallStore.getList('payments').filter((p) => p.ownerId === ownerId);
    AppUI.openModal(
      `Owner Profile — ${o.fullName}`,
      `<div style="display:flex;flex-direction:column;gap:14px;">
        <div style="display:flex;justify-content:space-between;align-items:center;padding:12px;background:var(--bg-surface-subtle);border-radius:10px;">
          <div>
            <div class="cell-main" style="font-size:15px;">${esc(o.businessName)}</div>
            <div class="cell-sub">${esc(o.nationalId)} • ${esc(o.phone)} • ${esc(o.email)}</div>
          </div>
          ${renderBadge(o.status)}
        </div>
        <div>
          <h4 style="margin:0 0 8px;">Leased Shops (${shops.length})</h4>
          ${shops.length
            ? shops.map((s) => `<div style="display:flex;justify-content:space-between;padding:8px 10px;border:1px solid var(--border-color);border-radius:8px;margin-bottom:6px;">
                <span><strong>${esc(s.code)}</strong> — ${esc(s.name)} (${esc(s.floor)})</span>
                <strong>${fmtMoney(s.monthlyRent)}/mo</strong>
              </div>`).join('')
            : '<p class="cell-sub">No shops currently assigned.</p>'}
        </div>
        <div>
          <h4 style="margin:0 0 8px;">Payment History (${pays.length})</h4>
          ${pays.slice(0, 5).map((p) => `<div style="display:flex;justify-content:space-between;padding:7px 10px;border-bottom:1px solid var(--border-color);">
            <span>${esc(p.receiptNo)} (${esc(p.month)})</span>
            <span>${fmtMoney(p.amount)} ${renderBadge(p.status)}</span>
          </div>`).join('') || '<p class="cell-sub">No payment records.</p>'}
        </div>
        ${o.notes ? `<div class="cell-sub"><strong>Notes:</strong> ${esc(o.notes)}</div>` : ''}
      </div>`
    );
  }

  function openOwnerModal(ownerId = null) {
    const existing = ownerId ? MallStore.findById('owners', ownerId) : null;
    AppUI.openModal(
      existing ? `Edit Shop Owner — ${existing.fullName}` : 'Add Shop Owner / Tenant',
      `<form id="owner-form">
        <div class="form-grid">
          <div class="form-group">
            <label class="form-label">Full Name <span class="req">*</span></label>
            <input required name="fullName" class="input-control" value="${esc(existing?.fullName || '')}" placeholder="e.g. Sarah Jenkins" />
          </div>
          <div class="form-group">
            <label class="form-label">Business / Brand Name <span class="req">*</span></label>
            <input required name="businessName" class="input-control" value="${esc(existing?.businessName || '')}" placeholder="e.g. Velvet Boutique" />
          </div>
          <div class="form-group">
            <label class="form-label">Phone Number <span class="req">*</span></label>
            <input required name="phone" class="input-control" value="${esc(existing?.phone || '')}" placeholder="+1 (555) 000-0000" />
          </div>
          <div class="form-group">
            <label class="form-label">Email Address</label>
            <input type="email" name="email" class="input-control" value="${esc(existing?.email || '')}" placeholder="owner@brand.com" />
          </div>
          <div class="form-group">
            <label class="form-label">Tenant / National ID <span class="req">*</span></label>
            <input required name="nationalId" class="input-control" value="${esc(existing?.nationalId || 'GC-TEN-' + Math.floor(4500 + Math.random() * 400))}" />
          </div>
          <div class="form-group">
            <label class="form-label">Lease Status</label>
            <select name="status" class="select-control">
              ${optionList(['Active', 'Expiring Soon', 'Inactive'], existing?.status || 'Active')}
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Lease Start Date</label>
            <input type="date" name="leaseStart" class="input-control" value="${esc(existing?.leaseStart || MallStore.getTodayISO())}" />
          </div>
          <div class="form-group">
            <label class="form-label">Lease End Date</label>
            <input type="date" name="leaseEnd" class="input-control" value="${esc(existing?.leaseEnd || '2028-12-31')}" />
          </div>
          <div class="form-group full">
            <label class="form-label">Notes</label>
            <textarea name="notes" class="textarea-control" placeholder="Lease terms, fit-out notes...">${esc(existing?.notes || '')}</textarea>
          </div>
        </div>
        <div class="form-footer">
          <button type="button" class="btn btn-secondary" onclick="AppUI.closeModal()">Cancel</button>
          <button type="submit" class="btn btn-primary">${existing ? 'Save Owner' : 'Register Owner'}</button>
        </div>
      </form>`
    );

    document.getElementById('owner-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      MallStore.upsert('owners', {
        id: existing ? existing.id : MallStore.uid('own'),
        fullName: String(fd.get('fullName')).trim(),
        businessName: String(fd.get('businessName')).trim(),
        phone: String(fd.get('phone')).trim(),
        email: String(fd.get('email')).trim(),
        nationalId: String(fd.get('nationalId')).trim(),
        status: fd.get('status'),
        leaseStart: fd.get('leaseStart'),
        leaseEnd: fd.get('leaseEnd'),
        notes: String(fd.get('notes')).trim()
      });
      AppUI.closeModal();
      AppUI.toast(existing ? 'Owner record updated' : 'Shop owner registered', 'success');
      AppUI.refreshCurrentView();
    });
  }

  /* ========================================================================
     4. RENT MANAGEMENT
     ======================================================================== */
  function renderRent(root) {
    const rents = MallStore.getList('rents');
    const f = state.rent;

    const filtered = rents.filter((r) => {
      const shp = MallStore.findById('shops', r.shopId);
      const own = MallStore.findById('owners', r.ownerId);
      const q = f.search.toLowerCase();
      const matchMonth = !f.month || r.month === f.month;
      const matchStatus = f.status === 'All' || r.status === f.status;
      const matchSearch = !q ||
        (shp && (shp.code.toLowerCase().includes(q) || shp.name.toLowerCase().includes(q))) ||
        (own && own.fullName.toLowerCase().includes(q));
      return matchMonth && matchStatus && matchSearch;
    });

    const monthRents = rents.filter((r) => r.month === f.month);
    const totalBilled = monthRents.reduce((a, b) => a + Number(b.totalDue || 0), 0);
    const totalPaid = monthRents.filter((r) => r.status === 'Paid').reduce((a, b) => a + Number(b.totalDue || 0), 0);
    const totalPending = monthRents.filter((r) => r.status !== 'Paid').reduce((a, b) => a + Number(b.totalDue || 0), 0);

    root.innerHTML = `
      <section class="kpi-grid kpi-grid-3">
        <div class="kpi-card">
          <div class="kpi-top"><span class="kpi-label">Total Billed (${esc(f.month)})</span><span class="kpi-icon blue">${Icons.get('rent')}</span></div>
          <div class="kpi-value">${fmtMoney(totalBilled)}</div>
          <div class="kpi-meta"><span>${monthRents.length} rent schedules</span></div>
        </div>
        <div class="kpi-card">
          <div class="kpi-top"><span class="kpi-label">Rent Collected</span><span class="kpi-icon emerald">${Icons.get('check')}</span></div>
          <div class="kpi-value">${fmtMoney(totalPaid)}</div>
          <div class="kpi-meta"><span>Settled for ${esc(f.month)}</span></div>
        </div>
        <div class="kpi-card">
          <div class="kpi-top"><span class="kpi-label">Rent Outstanding</span><span class="kpi-icon amber">${Icons.get('alert')}</span></div>
          <div class="kpi-value">${fmtMoney(totalPending)}</div>
          <div class="kpi-meta"><span>Pending / Overdue units</span></div>
        </div>
      </section>

      <div class="module-toolbar">
        <div class="toolbar-filters">
          <div class="search-box">
            <span class="search-icon">${Icons.get('search')}</span>
            <input type="search" id="rent-search" class="input-control" placeholder="Search shop or owner..." value="${esc(f.search)}" />
          </div>
          <input type="month" id="rent-month" class="input-control" value="${esc(f.month)}" />
          <select id="rent-status" class="select-control">
            ${optionList(['All', 'Paid', 'Pending', 'Overdue'], f.status)}
          </select>
        </div>
        <div class="toolbar-actions">
          <button class="btn btn-gold" id="gen-rent-roll-btn">${Icons.get('refresh')} Generate Monthly Rent Roll</button>
          <button class="btn btn-primary" id="add-rent-btn">${Icons.get('plus')} Add Rent Bill</button>
        </div>
      </div>

      <div class="card">
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Shop Unit</th>
                <th>Owner / Tenant</th>
                <th>Billing Month</th>
                <th>Base Rent</th>
                <th>CAM &amp; Utilities</th>
                <th>Total Due</th>
                <th>Due Date</th>
                <th>Status</th>
                <th class="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              ${filtered.map((r) => `
                <tr>
                  <td><strong>${shopLabel(r.shopId)}</strong></td>
                  <td>${ownerLabel(r.ownerId)}</td>
                  <td class="mono">${esc(r.month)}</td>
                  <td>${fmtMoney(r.baseRent)}</td>
                  <td>${fmtMoney(Number(r.maintenanceFee || 0) + Number(r.utilityCharge || 0))}</td>
                  <td class="cell-main">${fmtMoney(r.totalDue)}</td>
                  <td class="mono">${esc(r.dueDate)}</td>
                  <td>${renderBadge(r.status)}</td>
                  <td>
                    <div class="cell-actions">
                      ${r.status !== 'Paid'
                        ? `<button class="btn btn-xs btn-success" data-pay-rent="${esc(r.id)}">Record Payment</button>`
                        : ''}
                      <button class="icon-btn icon-btn-sm" title="Edit rent" data-edit-rent="${esc(r.id)}">${Icons.get('edit')}</button>
                      <button class="icon-btn icon-btn-sm" title="Delete rent" data-del-rent="${esc(r.id)}" style="color:var(--danger)">${Icons.get('trash')}</button>
                    </div>
                  </td>
                </tr>
              `).join('') || `<tr><td colspan="9"><div class="empty-state">No rent schedules for ${esc(f.month)}. Click "Generate Monthly Rent Roll" to create bills for occupied shops.</div></td></tr>`}
            </tbody>
          </table>
        </div>
      </div>
    `;

    document.getElementById('rent-search').addEventListener('input', (e) => {
      state.rent.search = e.target.value;
      renderRent(root);
      document.getElementById('rent-search').focus();
    });
    document.getElementById('rent-month').addEventListener('change', (e) => {
      state.rent.month = e.target.value;
      renderRent(root);
    });
    document.getElementById('rent-status').addEventListener('change', (e) => {
      state.rent.status = e.target.value;
      renderRent(root);
    });
    document.getElementById('gen-rent-roll-btn').addEventListener('click', () => {
      const targetMonth = state.rent.month || MallStore.getCurrentMonth();
      const occupiedShops = MallStore.getList('shops').filter((s) => s.status === 'Occupied');
      const existingRents = MallStore.getList('rents').filter((r) => r.month === targetMonth);
      let created = 0;
      occupiedShops.forEach((s) => {
        if (!existingRents.some((r) => r.shopId === s.id)) {
          const maintFee = Math.round(Number(s.areaSqFt || 1000) * 0.25);
          const utilFee = Math.round(Number(s.monthlyRent || 0) * 0.05);
          const totalDue = Number(s.monthlyRent || 0) + maintFee + utilFee;
          MallStore.upsert('rents', {
            id: MallStore.uid('rnt'),
            shopId: s.id,
            ownerId: s.ownerId,
            month: targetMonth,
            baseRent: Number(s.monthlyRent || 0),
            maintenanceFee: maintFee,
            utilityCharge: utilFee,
            totalDue,
            dueDate: `${targetMonth}-05`,
            status: 'Pending'
          });
          created++;
        }
      });
      AppUI.toast(
        created ? `Generated ${created} rent bills for ${targetMonth}` : `All occupied shops already have bills for ${targetMonth}`,
        created ? 'success' : 'warning'
      );
      renderRent(root);
    });
    document.getElementById('add-rent-btn').addEventListener('click', () => openRentModal());
    root.querySelectorAll('[data-edit-rent]').forEach((b) =>
      b.addEventListener('click', () => openRentModal(b.getAttribute('data-edit-rent')))
    );
    root.querySelectorAll('[data-pay-rent]').forEach((b) =>
      b.addEventListener('click', () => {
        const rent = MallStore.findById('rents', b.getAttribute('data-pay-rent'));
        if (!rent) return;
        openPaymentModal(null, {
          rentId: rent.id,
          shopId: rent.shopId,
          ownerId: rent.ownerId,
          month: rent.month,
          amount: rent.totalDue,
          status: 'Paid'
        });
      })
    );
    root.querySelectorAll('[data-del-rent]').forEach((b) =>
      b.addEventListener('click', () => {
        const id = b.getAttribute('data-del-rent');
        confirmAction('Delete Rent Bill', 'Delete this rent billing record?', () => {
          MallStore.remove('rents', id);
          AppUI.toast('Rent record deleted', 'warning');
        });
      })
    );
  }

  function openRentModal(rentId = null) {
    const existing = rentId ? MallStore.findById('rents', rentId) : null;
    const shops = MallStore.getList('shops');
    const shopOpts = shops.map((s) => ({ value: s.id, label: `${s.code} — ${s.name}` }));

    AppUI.openModal(
      existing ? 'Edit Rent Schedule' : 'Create Rent Schedule',
      `<form id="rent-form">
        <div class="form-grid">
          <div class="form-group">
            <label class="form-label">Shop Unit <span class="req">*</span></label>
            <select required name="shopId" id="rent-shop-select" class="select-control">
              ${optionList(shopOpts, existing?.shopId || (shops[0]?.id || ''))}
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Billing Month <span class="req">*</span></label>
            <input required type="month" name="month" class="input-control" value="${esc(existing?.month || state.rent.month)}" />
          </div>
          <div class="form-group">
            <label class="form-label">Base Rent (USD) <span class="req">*</span></label>
            <input required type="number" min="0" name="baseRent" id="rent-base-input" class="input-control" value="${esc(existing?.baseRent ?? (shops[0]?.monthlyRent || 0))}" />
          </div>
          <div class="form-group">
            <label class="form-label">CAM / Maintenance Fee</label>
            <input type="number" min="0" name="maintenanceFee" class="input-control" value="${esc(existing?.maintenanceFee ?? 350)}" />
          </div>
          <div class="form-group">
            <label class="form-label">Utility Charge</label>
            <input type="number" min="0" name="utilityCharge" class="input-control" value="${esc(existing?.utilityCharge ?? 200)}" />
          </div>
          <div class="form-group">
            <label class="form-label">Due Date</label>
            <input type="date" name="dueDate" class="input-control" value="${esc(existing?.dueDate || `${MallStore.getCurrentMonth()}-05`)}" />
          </div>
          <div class="form-group">
            <label class="form-label">Status</label>
            <select name="status" class="select-control">
              ${optionList(['Pending', 'Paid', 'Overdue'], existing?.status || 'Pending')}
            </select>
          </div>
        </div>
        <div class="form-footer">
          <button type="button" class="btn btn-secondary" onclick="AppUI.closeModal()">Cancel</button>
          <button type="submit" class="btn btn-primary">${existing ? 'Update Rent' : 'Save Rent Bill'}</button>
        </div>
      </form>`
    );

    if (!existing) {
      document.getElementById('rent-shop-select').addEventListener('change', (e) => {
        const s = MallStore.findById('shops', e.target.value);
        if (s) document.getElementById('rent-base-input').value = s.monthlyRent;
      });
    }

    document.getElementById('rent-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const shop = MallStore.findById('shops', fd.get('shopId'));
      const base = Number(fd.get('baseRent') || 0);
      const maint = Number(fd.get('maintenanceFee') || 0);
      const util = Number(fd.get('utilityCharge') || 0);

      MallStore.upsert('rents', {
        id: existing ? existing.id : MallStore.uid('rnt'),
        shopId: fd.get('shopId'),
        ownerId: shop?.ownerId || existing?.ownerId || '',
        month: fd.get('month'),
        baseRent: base,
        maintenanceFee: maint,
        utilityCharge: util,
        totalDue: base + maint + util,
        dueDate: fd.get('dueDate'),
        status: fd.get('status')
      });
      AppUI.closeModal();
      AppUI.toast('Rent schedule saved', 'success');
      AppUI.refreshCurrentView();
    });
  }

  /* ========================================================================
     5. PAYMENT RECORDS (Paid & Pending)
     ======================================================================== */
  function togglePaymentStatus(paymentId) {
    const db = MallStore.load();
    const p = db.payments.find((x) => x.id === paymentId);
    if (!p) return;
    p.status = p.status === 'Paid' ? 'Pending' : 'Paid';
    if (p.rentId) {
      const r = db.rents.find((x) => x.id === p.rentId);
      if (r) r.status = p.status;
    }
    MallStore.save(db);
    AppUI.toast(`Payment ${p.receiptNo} marked as ${p.status}`, p.status === 'Paid' ? 'success' : 'warning');
    AppUI.refreshCurrentView();
  }

  function renderPayments(root) {
    const payments = MallStore.getList('payments');
    const f = state.payments;

    const filtered = payments.filter((p) => {
      const shp = MallStore.findById('shops', p.shopId);
      const own = MallStore.findById('owners', p.ownerId);
      const q = f.search.toLowerCase();
      const matchSearch = !q ||
        p.receiptNo.toLowerCase().includes(q) ||
        (shp && (shp.code.toLowerCase().includes(q) || shp.name.toLowerCase().includes(q))) ||
        (own && own.fullName.toLowerCase().includes(q));
      const matchStatus = f.status === 'All' || p.status === f.status;
      const matchMethod = f.method === 'All' || p.method === f.method;
      return matchSearch && matchStatus && matchMethod;
    });

    const paidList = payments.filter((p) => p.status === 'Paid');
    const pendingList = payments.filter((p) => p.status === 'Pending');
    const totalPaid = paidList.reduce((a, b) => a + Number(b.amount || 0), 0);
    const totalPending = pendingList.reduce((a, b) => a + Number(b.amount || 0), 0);

    root.innerHTML = `
      <section class="kpi-grid">
        <div class="kpi-card">
          <div class="kpi-top"><span class="kpi-label">Total Paid Collected</span><span class="kpi-icon emerald">${Icons.get('check')}</span></div>
          <div class="kpi-value">${fmtMoney(totalPaid)}</div>
          <div class="kpi-meta"><span>${paidList.length} Paid transactions</span></div>
        </div>
        <div class="kpi-card">
          <div class="kpi-top"><span class="kpi-label">Total Pending Dues</span><span class="kpi-icon amber">${Icons.get('alert')}</span></div>
          <div class="kpi-value">${fmtMoney(totalPending)}</div>
          <div class="kpi-meta"><span>${pendingList.length} Pending invoices</span></div>
        </div>
        <div class="kpi-card">
          <div class="kpi-top"><span class="kpi-label">Collection Ratio</span><span class="kpi-icon blue">${Icons.get('reports')}</span></div>
          <div class="kpi-value">${payments.length ? Math.round((paidList.length / payments.length) * 100) : 0}%</div>
          <div class="kpi-meta"><span>Based on total records</span></div>
        </div>
        <div class="kpi-card">
          <div class="kpi-top"><span class="kpi-label">Total Transactions</span><span class="kpi-icon sky">${Icons.get('payments')}</span></div>
          <div class="kpi-value">${payments.length}</div>
          <div class="kpi-meta"><span>Stored in local ledger</span></div>
        </div>
      </section>

      <div class="module-toolbar">
        <div class="toolbar-filters">
          <div class="search-box">
            <span class="search-icon">${Icons.get('search')}</span>
            <input type="search" id="pay-search" class="input-control" placeholder="Search receipt #, shop, owner..." value="${esc(f.search)}" />
          </div>
          <select id="pay-status" class="select-control">
            ${optionList(['All', 'Paid', 'Pending'], f.status)}
          </select>
          <select id="pay-method" class="select-control">
            ${optionList(['All', 'Bank Transfer', 'Card', 'Cash', 'Cheque'], f.method)}
          </select>
        </div>
        <div class="toolbar-actions">
          <button class="btn btn-primary" id="add-payment-btn">${Icons.get('plus')} Record Payment</button>
        </div>
      </div>

      <div class="card">
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Receipt #</th>
                <th>Shop &amp; Owner</th>
                <th>Month</th>
                <th>Date</th>
                <th>Method</th>
                <th>Amount</th>
                <th>Status</th>
                <th class="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              ${filtered.map((p) => `
                <tr>
                  <td class="mono"><strong>${esc(p.receiptNo)}</strong></td>
                  <td>
                    <div class="cell-main">${shopLabel(p.shopId)}</div>
                    <div class="cell-sub">${ownerLabel(p.ownerId).replace(/<[^>]+>/g, ' ').trim()}</div>
                  </td>
                  <td class="mono">${esc(p.month)}</td>
                  <td class="mono">${esc(p.date)}</td>
                  <td>${esc(p.method)}</td>
                  <td class="cell-main">${fmtMoney(p.amount)}</td>
                  <td>${renderBadge(p.status)}</td>
                  <td>
                    <div class="cell-actions">
                      <button class="btn btn-xs ${p.status === 'Paid' ? 'btn-secondary' : 'btn-success'}" data-toggle-pay="${esc(p.id)}">
                        ${p.status === 'Paid' ? 'Mark Pending' : 'Mark Paid'}
                      </button>
                      <button class="icon-btn icon-btn-sm" title="View Receipt" data-receipt-pay="${esc(p.id)}">${Icons.get('eye')}</button>
                      <button class="icon-btn icon-btn-sm" title="Edit Payment" data-edit-pay="${esc(p.id)}">${Icons.get('edit')}</button>
                      <button class="icon-btn icon-btn-sm" title="Delete Payment" data-del-pay="${esc(p.id)}" style="color:var(--danger)">${Icons.get('trash')}</button>
                    </div>
                  </td>
                </tr>
              `).join('') || `<tr><td colspan="8"><div class="empty-state">No payment records match your filter.</div></td></tr>`}
            </tbody>
          </table>
        </div>
      </div>
    `;

    document.getElementById('pay-search').addEventListener('input', (e) => {
      state.payments.search = e.target.value;
      renderPayments(root);
      document.getElementById('pay-search').focus();
    });
    document.getElementById('pay-status').addEventListener('change', (e) => {
      state.payments.status = e.target.value;
      renderPayments(root);
    });
    document.getElementById('pay-method').addEventListener('change', (e) => {
      state.payments.method = e.target.value;
      renderPayments(root);
    });
    document.getElementById('add-payment-btn').addEventListener('click', () => openPaymentModal());
    root.querySelectorAll('[data-toggle-pay]').forEach((b) =>
      b.addEventListener('click', () => togglePaymentStatus(b.getAttribute('data-toggle-pay')))
    );
    root.querySelectorAll('[data-receipt-pay]').forEach((b) =>
      b.addEventListener('click', () => openReceiptModal(b.getAttribute('data-receipt-pay')))
    );
    root.querySelectorAll('[data-edit-pay]').forEach((b) =>
      b.addEventListener('click', () => openPaymentModal(b.getAttribute('data-edit-pay')))
    );
    root.querySelectorAll('[data-del-pay]').forEach((b) =>
      b.addEventListener('click', () => {
        const id = b.getAttribute('data-del-pay');
        const p = MallStore.findById('payments', id);
        confirmAction('Delete Payment Record', `Delete payment receipt ${p?.receiptNo || id}?`, () => {
          MallStore.remove('payments', id);
          AppUI.toast('Payment record removed', 'warning');
        });
      })
    );
  }

  function openPaymentModal(paymentId = null, prefill = null) {
    const existing = paymentId ? MallStore.findById('payments', paymentId) : null;
    const data = existing || prefill || {};
    const shops = MallStore.getList('shops');
    const owners = MallStore.getList('owners');
    const shopOpts = shops.map((s) => ({ value: s.id, label: `${s.code} — ${s.name}` }));
    const ownerOpts = owners.map((o) => ({ value: o.id, label: `${o.fullName} (${o.businessName})` }));

    AppUI.openModal(
      existing ? `Edit Payment — ${existing.receiptNo}` : 'Record Payment',
      `<form id="payment-form">
        <div class="form-grid">
          <div class="form-group">
            <label class="form-label">Receipt Number <span class="req">*</span></label>
            <input required name="receiptNo" class="input-control" value="${esc(data.receiptNo || 'RCP-' + new Date().getFullYear() + '-' + Math.floor(200 + Math.random() * 799))}" />
          </div>
          <div class="form-group">
            <label class="form-label">Payment Status <span class="req">*</span></label>
            <select name="status" class="select-control">
              ${optionList(['Paid', 'Pending'], data.status || 'Paid')}
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Shop Unit <span class="req">*</span></label>
            <select required name="shopId" id="pay-shop-select" class="select-control">
              ${optionList(shopOpts, data.shopId || (shops[0]?.id || ''))}
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Shop Owner / Tenant</label>
            <select name="ownerId" id="pay-owner-select" class="select-control">
              ${optionList(ownerOpts, data.ownerId || (shops[0]?.ownerId || ''), '— Select Owner —')}
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Amount (USD) <span class="req">*</span></label>
            <input required type="number" min="1" step="0.01" name="amount" id="pay-amount-input" class="input-control" value="${esc(data.amount ?? (shops[0]?.monthlyRent || 0))}" />
          </div>
          <div class="form-group">
            <label class="form-label">Payment Method</label>
            <select name="method" class="select-control">
              ${optionList(['Bank Transfer', 'Card', 'Cash', 'Cheque'], data.method || 'Bank Transfer')}
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Billing Month</label>
            <input type="month" name="month" class="input-control" value="${esc(data.month || MallStore.getCurrentMonth())}" />
          </div>
          <div class="form-group">
            <label class="form-label">Transaction Date</label>
            <input type="date" name="date" class="input-control" value="${esc(data.date || MallStore.getTodayISO())}" />
          </div>
          <div class="form-group full">
            <label class="form-label">Notes / Reference</label>
            <input name="notes" class="input-control" value="${esc(data.notes || '')}" placeholder="Cheque #, bank reference, etc." />
          </div>
        </div>
        <div class="form-footer">
          <button type="button" class="btn btn-secondary" onclick="AppUI.closeModal()">Cancel</button>
          <button type="submit" class="btn btn-primary">${existing ? 'Update Payment' : 'Save Payment'}</button>
        </div>
      </form>`
    );

    if (!existing && !prefill) {
      document.getElementById('pay-shop-select').addEventListener('change', (e) => {
        const s = MallStore.findById('shops', e.target.value);
        if (s) {
          document.getElementById('pay-owner-select').value = s.ownerId || '';
          document.getElementById('pay-amount-input').value = s.monthlyRent || 0;
        }
      });
    }

    document.getElementById('payment-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const status = fd.get('status');
      const rentId = data.rentId || '';

      MallStore.upsert('payments', {
        id: existing ? existing.id : MallStore.uid('pay'),
        receiptNo: String(fd.get('receiptNo')).trim(),
        rentId,
        shopId: fd.get('shopId'),
        ownerId: fd.get('ownerId') || '',
        month: fd.get('month'),
        amount: Number(fd.get('amount')),
        method: fd.get('method'),
        date: fd.get('date'),
        status,
        notes: String(fd.get('notes')).trim()
      });

      if (rentId) {
        const db = MallStore.load();
        const r = db.rents.find((x) => x.id === rentId);
        if (r) {
          r.status = status;
          MallStore.save(db);
        }
      }

      AppUI.closeModal();
      AppUI.toast(existing ? 'Payment record updated' : 'Payment recorded', 'success');
      AppUI.refreshCurrentView();
    });
  }

  function openReceiptModal(paymentId) {
    const p = MallStore.findById('payments', paymentId);
    if (!p) return;
    const shp = MallStore.findById('shops', p.shopId);
    const own = MallStore.findById('owners', p.ownerId);

    AppUI.openModal(
      `Payment Receipt — ${p.receiptNo}`,
      `<div class="receipt-box">
        <div class="receipt-head">
          <div>
            <div style="font-size:17px;font-weight:800;">Grand City Shopping Mall</div>
            <div class="cell-sub">Leasing &amp; Accounts Office</div>
          </div>
          <div style="text-align:right;">
            <div class="mono"><strong>${esc(p.receiptNo)}</strong></div>
            <div style="margin-top:4px;">${renderBadge(p.status)}</div>
          </div>
        </div>
        <div class="receipt-rows">
          <div class="receipt-row"><span>Shop Unit</span><strong>${shp ? `${esc(shp.code)} — ${esc(shp.name)}` : 'General'}</strong></div>
          <div class="receipt-row"><span>Tenant / Owner</span><strong>${own ? `${esc(own.fullName)} (${esc(own.businessName)})` : '—'}</strong></div>
          <div class="receipt-row"><span>Billing Month</span><span class="mono">${esc(p.month)}</span></div>
          <div class="receipt-row"><span>Payment Date</span><span class="mono">${esc(p.date)}</span></div>
          <div class="receipt-row"><span>Method</span><span>${esc(p.method)}</span></div>
          <div class="receipt-row"><span>Notes</span><span>${esc(p.notes || '—')}</span></div>
        </div>
        <div class="receipt-total">
          <span>Total Amount</span>
          <span>${MallStore.formatMoneyExact(p.amount)}</span>
        </div>
      </div>
      <div class="form-footer no-print">
        <button type="button" class="btn btn-secondary" onclick="AppUI.closeModal()">Close</button>
        <button type="button" class="btn btn-primary" onclick="window.print()">${Icons.get('print')} Print Receipt</button>
      </div>`
    );
  }

  /* ========================================================================
     6. STAFF MANAGEMENT
     ======================================================================== */
  function renderStaff(root) {
    const staff = MallStore.getList('staff');
    const f = state.staff;

    const filtered = staff.filter((s) => {
      const q = f.search.toLowerCase();
      const matchSearch = !q ||
        s.fullName.toLowerCase().includes(q) ||
        s.empCode.toLowerCase().includes(q) ||
        s.role.toLowerCase().includes(q);
      const matchDept = f.department === 'All' || s.department === f.department;
      const matchShift = f.shift === 'All' || s.shift === f.shift;
      return matchSearch && matchDept && matchShift;
    });

    const monthlyPayroll = staff.filter((s) => s.status !== 'Inactive').reduce((a, b) => a + Number(b.salary || 0), 0);

    root.innerHTML = `
      <section class="kpi-grid kpi-grid-3">
        <div class="kpi-card">
          <div class="kpi-top"><span class="kpi-label">Total Staff</span><span class="kpi-icon blue">${Icons.get('staff')}</span></div>
          <div class="kpi-value">${staff.length}</div>
          <div class="kpi-meta"><span>${staff.filter((s) => s.status === 'Active').length} Active on roster</span></div>
        </div>
        <div class="kpi-card">
          <div class="kpi-top"><span class="kpi-label">Monthly Payroll</span><span class="kpi-icon emerald">${Icons.get('dollar')}</span></div>
          <div class="kpi-value">${fmtMoney(monthlyPayroll)}</div>
          <div class="kpi-meta"><span>Active &amp; leave staff salaries</span></div>
        </div>
        <div class="kpi-card">
          <div class="kpi-top"><span class="kpi-label">Departments</span><span class="kpi-icon sky">${Icons.get('dashboard')}</span></div>
          <div class="kpi-value">${new Set(staff.map((s) => s.department)).size}</div>
          <div class="kpi-meta"><span>Security, HVAC, Parking, Admin</span></div>
        </div>
      </section>

      <div class="module-toolbar">
        <div class="toolbar-filters">
          <div class="search-box">
            <span class="search-icon">${Icons.get('search')}</span>
            <input type="search" id="staff-search" class="input-control" placeholder="Search staff name, ID, role..." value="${esc(f.search)}" />
          </div>
          <select id="staff-dept" class="select-control">
            ${optionList(['All', 'Management', 'Security', 'Technical & HVAC', 'Housekeeping', 'Parking', 'Customer Service'], f.department)}
          </select>
          <select id="staff-shift" class="select-control">
            ${optionList(['All', 'Morning', 'Evening', 'Night'], f.shift)}
          </select>
        </div>
        <div class="toolbar-actions">
          <button class="btn btn-primary" id="add-staff-btn">${Icons.get('plus')} Add Staff Member</button>
        </div>
      </div>

      <div class="card">
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Employee</th>
                <th>Code</th>
                <th>Department &amp; Role</th>
                <th>Shift</th>
                <th>Contact</th>
                <th>Salary</th>
                <th>Status</th>
                <th class="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              ${filtered.map((s) => `
                <tr>
                  <td>
                    <div class="entity-with-avatar">
                      <span class="avatar-chip">${esc(MallStore.initials(s.fullName))}</span>
                      <div>
                        <div class="cell-main">${esc(s.fullName)}</div>
                        <div class="cell-sub">Joined ${esc(s.joinDate)}</div>
                      </div>
                    </div>
                  </td>
                  <td class="mono">${esc(s.empCode)}</td>
                  <td>
                    <div class="cell-main">${esc(s.role)}</div>
                    <div class="cell-sub">${esc(s.department)}</div>
                  </td>
                  <td>${esc(s.shift)}</td>
                  <td>${esc(s.phone)}</td>
                  <td class="cell-main">${fmtMoney(s.salary)}</td>
                  <td>${renderBadge(s.status)}</td>
                  <td>
                    <div class="cell-actions">
                      <button class="icon-btn icon-btn-sm" title="Edit staff" data-edit-staff="${esc(s.id)}">${Icons.get('edit')}</button>
                      <button class="icon-btn icon-btn-sm" title="Delete staff" data-del-staff="${esc(s.id)}" style="color:var(--danger)">${Icons.get('trash')}</button>
                    </div>
                  </td>
                </tr>
              `).join('') || `<tr><td colspan="8"><div class="empty-state">No staff records match your filter.</div></td></tr>`}
            </tbody>
          </table>
        </div>
      </div>
    `;

    document.getElementById('staff-search').addEventListener('input', (e) => {
      state.staff.search = e.target.value;
      renderStaff(root);
      document.getElementById('staff-search').focus();
    });
    document.getElementById('staff-dept').addEventListener('change', (e) => {
      state.staff.department = e.target.value;
      renderStaff(root);
    });
    document.getElementById('staff-shift').addEventListener('change', (e) => {
      state.staff.shift = e.target.value;
      renderStaff(root);
    });
    document.getElementById('add-staff-btn').addEventListener('click', () => openStaffModal());
    root.querySelectorAll('[data-edit-staff]').forEach((b) =>
      b.addEventListener('click', () => openStaffModal(b.getAttribute('data-edit-staff')))
    );
    root.querySelectorAll('[data-del-staff]').forEach((b) =>
      b.addEventListener('click', () => {
        const id = b.getAttribute('data-del-staff');
        const st = MallStore.findById('staff', id);
        confirmAction('Delete Staff Member', `Remove "${st?.fullName || id}" from mall staff records?`, () => {
          MallStore.remove('staff', id);
          AppUI.toast('Staff member removed', 'warning');
        });
      })
    );
  }

  function openStaffModal(staffId = null) {
    const existing = staffId ? MallStore.findById('staff', staffId) : null;
    AppUI.openModal(
      existing ? `Edit Staff — ${existing.fullName}` : 'Add Staff Member',
      `<form id="staff-form">
        <div class="form-grid">
          <div class="form-group">
            <label class="form-label">Full Name <span class="req">*</span></label>
            <input required name="fullName" class="input-control" value="${esc(existing?.fullName || '')}" placeholder="e.g. Omar Farooq" />
          </div>
          <div class="form-group">
            <label class="form-label">Employee Code <span class="req">*</span></label>
            <input required name="empCode" class="input-control" value="${esc(existing?.empCode || 'EMP-' + Math.floor(110 + Math.random() * 880))}" />
          </div>
          <div class="form-group">
            <label class="form-label">Department</label>
            <select name="department" class="select-control">
              ${optionList(['Management', 'Security', 'Technical & HVAC', 'Housekeeping', 'Parking', 'Customer Service'], existing?.department || 'Security')}
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Role / Title <span class="req">*</span></label>
            <input required name="role" class="input-control" value="${esc(existing?.role || '')}" placeholder="e.g. Shift Supervisor" />
          </div>
          <div class="form-group">
            <label class="form-label">Shift</label>
            <select name="shift" class="select-control">
              ${optionList(['Morning', 'Evening', 'Night'], existing?.shift || 'Morning')}
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Monthly Salary (USD) <span class="req">*</span></label>
            <input required type="number" min="0" name="salary" class="input-control" value="${esc(existing?.salary || 2500)}" />
          </div>
          <div class="form-group">
            <label class="form-label">Phone <span class="req">*</span></label>
            <input required name="phone" class="input-control" value="${esc(existing?.phone || '')}" placeholder="+1 (555) 900-0000" />
          </div>
          <div class="form-group">
            <label class="form-label">Join Date</label>
            <input type="date" name="joinDate" class="input-control" value="${esc(existing?.joinDate || MallStore.getTodayISO())}" />
          </div>
          <div class="form-group">
            <label class="form-label">Status</label>
            <select name="status" class="select-control">
              ${optionList(['Active', 'On Leave', 'Inactive'], existing?.status || 'Active')}
            </select>
          </div>
        </div>
        <div class="form-footer">
          <button type="button" class="btn btn-secondary" onclick="AppUI.closeModal()">Cancel</button>
          <button type="submit" class="btn btn-primary">${existing ? 'Save Changes' : 'Add Staff'}</button>
        </div>
      </form>`
    );

    document.getElementById('staff-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      MallStore.upsert('staff', {
        id: existing ? existing.id : MallStore.uid('stf'),
        empCode: String(fd.get('empCode')).trim(),
        fullName: String(fd.get('fullName')).trim(),
        department: fd.get('department'),
        role: String(fd.get('role')).trim(),
        shift: fd.get('shift'),
        salary: Number(fd.get('salary')),
        phone: String(fd.get('phone')).trim(),
        joinDate: fd.get('joinDate'),
        status: fd.get('status')
      });
      AppUI.closeModal();
      AppUI.toast(existing ? 'Staff profile updated' : 'Staff member added', 'success');
      AppUI.refreshCurrentView();
    });
  }

  /* ========================================================================
     7. PARKING MANAGEMENT
     ======================================================================== */
  function renderParking(root) {
    const slots = MallStore.getList('parkingSlots');
    const logs = MallStore.getList('parkingLogs');
    const f = state.parking;

    const visibleSlots = slots.filter((s) => f.zone === 'All' || s.zone === f.zone);
    const availableCount = slots.filter((s) => s.status === 'Available').length;
    const occupiedCount = slots.filter((s) => s.status === 'Occupied').length;
    const todayRevenue = logs.filter((l) => l.paymentStatus === 'Paid').reduce((a, b) => a + Number(b.fee || 0), 0);

    root.innerHTML = `
      <section class="kpi-grid kpi-grid-3">
        <div class="kpi-card">
          <div class="kpi-top"><span class="kpi-label">Available Parking Bays</span><span class="kpi-icon emerald">${Icons.get('parking')}</span></div>
          <div class="kpi-value">${availableCount} / ${slots.length}</div>
          <div class="kpi-meta"><span>Click any bay below to check-in or exit</span></div>
        </div>
        <div class="kpi-card">
          <div class="kpi-top"><span class="kpi-label">Currently Parked</span><span class="kpi-icon rose">${Icons.get('car')}</span></div>
          <div class="kpi-value">${occupiedCount}</div>
          <div class="kpi-meta"><span>Active vehicles inside mall</span></div>
        </div>
        <div class="kpi-card">
          <div class="kpi-top"><span class="kpi-label">Parking Fee Collected</span><span class="kpi-icon amber">${Icons.get('dollar')}</span></div>
          <div class="kpi-value">${fmtMoney(todayRevenue)}</div>
          <div class="kpi-meta"><span>From ${logs.length} exit tickets</span></div>
        </div>
      </section>

      <div class="module-toolbar">
        <div class="parking-zones-tabs">
          ${['All', 'Basement 1', 'Basement 2', 'VIP Valet'].map((z) => `
            <button class="tab-pill ${f.zone === z ? 'active' : ''}" data-zone-tab="${esc(z)}">${esc(z)}</button>
          `).join('')}
        </div>
        <div class="toolbar-actions">
          <button class="btn btn-primary" id="add-slot-btn">${Icons.get('plus')} Add Parking Bay</button>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <div>
            <h3 class="card-title">Live Parking Slot Map</h3>
            <p class="card-subtitle">Click an Available bay to park a vehicle, or an Occupied bay to check out &amp; generate fee</p>
          </div>
        </div>
        <div class="card-body">
          <div class="parking-grid">
            ${visibleSlots.map((s) => `
              <button class="parking-slot-card ${s.status.toLowerCase()}" data-slot-click="${esc(s.id)}">
                <div class="slot-header">
                  <span>${esc(s.slotCode)}</span>
                  ${renderBadge(s.status)}
                </div>
                <div class="cell-sub">${esc(s.zone)} • ${esc(s.vehicleType)} ($${s.hourlyRate}/hr)</div>
                ${s.status === 'Available'
                  ? '<div style="font-size:12px;color:var(--success);font-weight:600;margin-top:4px;">+ Click to Park Vehicle</div>'
                  : `<span class="slot-plate">${esc(s.vehiclePlate || 'RESERVED')}</span>
                     <div class="cell-sub">${esc(s.driverName || '')} • In ${esc(s.entryTime || '--:--')}</div>`}
              </button>
            `).join('')}
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <div>
            <h3 class="card-title">Recent Parking Exit Logs</h3>
            <p class="card-subtitle">Completed parking sessions and fee collection</p>
          </div>
        </div>
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Ticket #</th>
                <th>Bay / Zone</th>
                <th>Vehicle Plate</th>
                <th>In / Out</th>
                <th>Duration</th>
                <th>Fee</th>
                <th>Status</th>
                <th class="text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              ${logs.map((l) => `
                <tr>
                  <td class="mono"><strong>${esc(l.ticketNo)}</strong></td>
                  <td>${esc(l.slotCode)} (${esc(l.zone)})</td>
                  <td class="mono">${esc(l.vehiclePlate)} (${esc(l.vehicleType)})</td>
                  <td class="mono">${esc(l.entryTime)} → ${esc(l.exitTime)}</td>
                  <td>${l.durationHours} hrs</td>
                  <td class="cell-main">${fmtMoney(l.fee)}</td>
                  <td>${renderBadge(l.paymentStatus)}</td>
                  <td class="text-right">
                    <button class="btn btn-xs btn-secondary" data-toggle-pklog="${esc(l.id)}">
                      Mark ${l.paymentStatus === 'Paid' ? 'Pending' : 'Paid'}
                    </button>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;

    root.querySelectorAll('[data-zone-tab]').forEach((b) =>
      b.addEventListener('click', () => {
        state.parking.zone = b.getAttribute('data-zone-tab');
        renderParking(root);
      })
    );
    document.getElementById('add-slot-btn').addEventListener('click', () => openAddParkingSlotModal());
    root.querySelectorAll('[data-slot-click]').forEach((b) =>
      b.addEventListener('click', () => openParkingSlotActionModal(b.getAttribute('data-slot-click')))
    );
    root.querySelectorAll('[data-toggle-pklog]').forEach((b) =>
      b.addEventListener('click', () => {
        const db = MallStore.load();
        const log = db.parkingLogs.find((x) => x.id === b.getAttribute('data-toggle-pklog'));
        if (log) {
          log.paymentStatus = log.paymentStatus === 'Paid' ? 'Pending' : 'Paid';
          MallStore.save(db);
          renderParking(root);
        }
      })
    );
  }

  function openAddParkingSlotModal() {
    AppUI.openModal(
      'Add Parking Bay',
      `<form id="add-slot-form">
        <div class="form-grid">
          <div class="form-group">
            <label class="form-label">Bay Code <span class="req">*</span></label>
            <input required name="slotCode" class="input-control" placeholder="e.g. B1-07" />
          </div>
          <div class="form-group">
            <label class="form-label">Zone</label>
            <select name="zone" class="select-control">
              ${optionList(['Basement 1', 'Basement 2', 'VIP Valet'], 'Basement 1')}
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Vehicle Type</label>
            <select name="vehicleType" class="select-control">
              ${optionList(['Car', 'SUV', 'Bike'], 'Car')}
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Hourly Rate (USD)</label>
            <input required type="number" min="1" name="hourlyRate" class="input-control" value="4" />
          </div>
        </div>
        <div class="form-footer">
          <button type="button" class="btn btn-secondary" onclick="AppUI.closeModal()">Cancel</button>
          <button type="submit" class="btn btn-primary">Add Bay</button>
        </div>
      </form>`
    );

    document.getElementById('add-slot-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      MallStore.upsert('parkingSlots', {
        id: MallStore.uid('pk'),
        slotCode: String(fd.get('slotCode')).trim().toUpperCase(),
        zone: fd.get('zone'),
        vehicleType: fd.get('vehicleType'),
        status: 'Available',
        vehiclePlate: '',
        driverName: '',
        entryTime: '',
        hourlyRate: Number(fd.get('hourlyRate'))
      });
      AppUI.closeModal();
      AppUI.toast('Parking bay added', 'success');
      AppUI.refreshCurrentView();
    });
  }

  function openParkingSlotActionModal(slotId) {
    const slot = MallStore.findById('parkingSlots', slotId);
    if (!slot) return;
    const nowTime = new Date().toTimeString().slice(0, 5);

    if (slot.status === 'Available') {
      AppUI.openModal(
        `Check-In Vehicle — Bay ${slot.slotCode}`,
        `<form id="park-checkin-form">
          <div class="form-grid">
            <div class="form-group">
              <label class="form-label">License Plate <span class="req">*</span></label>
              <input required name="vehiclePlate" class="input-control" placeholder="e.g. GCM-2026" />
            </div>
            <div class="form-group">
              <label class="form-label">Driver / Visitor Name</label>
              <input name="driverName" class="input-control" placeholder="Optional" />
            </div>
            <div class="form-group">
              <label class="form-label">Entry Time</label>
              <input type="time" name="entryTime" class="input-control" value="${nowTime}" />
            </div>
            <div class="form-group">
              <label class="form-label">Bay Status</label>
              <select name="status" class="select-control">
                ${optionList(['Occupied', 'Reserved'], 'Occupied')}
              </select>
            </div>
          </div>
          <div class="form-footer">
            <button type="button" class="btn btn-secondary" onclick="AppUI.closeModal()">Cancel</button>
            <button type="submit" class="btn btn-primary">Confirm Check-In</button>
          </div>
        </form>`
      );

      document.getElementById('park-checkin-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const fd = new FormData(e.target);
        MallStore.upsert('parkingSlots', {
          ...slot,
          status: fd.get('status'),
          vehiclePlate: String(fd.get('vehiclePlate')).trim().toUpperCase(),
          driverName: String(fd.get('driverName')).trim() || 'Visitor',
          entryTime: fd.get('entryTime')
        });
        AppUI.closeModal();
        AppUI.toast(`Vehicle parked in ${slot.slotCode}`, 'success');
        AppUI.refreshCurrentView();
      });
    } else {
      AppUI.openModal(
        `Check-Out Vehicle — Bay ${slot.slotCode}`,
        `<form id="park-checkout-form">
          <div style="padding:12px;background:var(--bg-surface-subtle);border-radius:10px;margin-bottom:14px;">
            <div><strong>Plate:</strong> <span class="mono">${esc(slot.vehiclePlate)}</span> • <strong>Zone:</strong> ${esc(slot.zone)}</div>
            <div class="cell-sub">Driver: ${esc(slot.driverName)} • Entry: ${esc(slot.entryTime)} • Rate: $${slot.hourlyRate}/hr</div>
          </div>
          <div class="form-grid">
            <div class="form-group">
              <label class="form-label">Duration (Hours)</label>
              <input required type="number" min="0.5" step="0.5" name="durationHours" id="pk-dur-input" class="input-control" value="2" />
            </div>
            <div class="form-group">
              <label class="form-label">Exit Time</label>
              <input type="time" name="exitTime" class="input-control" value="${nowTime}" />
            </div>
            <div class="form-group">
              <label class="form-label">Total Fee (USD)</label>
              <input required type="number" min="0" name="fee" id="pk-fee-input" class="input-control" value="${slot.hourlyRate * 2}" />
            </div>
            <div class="form-group">
              <label class="form-label">Payment Status</label>
              <select name="paymentStatus" class="select-control">
                ${optionList(['Paid', 'Pending'], 'Paid')}
              </select>
            </div>
          </div>
          <div class="form-footer">
            <button type="button" class="btn btn-secondary" onclick="AppUI.closeModal()">Cancel</button>
            <button type="submit" class="btn btn-success">Complete Exit &amp; Free Bay</button>
          </div>
        </form>`
      );

      document.getElementById('pk-dur-input').addEventListener('input', (e) => {
        document.getElementById('pk-fee-input').value = Math.round(Number(e.target.value || 0) * slot.hourlyRate);
      });

      document.getElementById('park-checkout-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const fd = new FormData(e.target);
        MallStore.upsert('parkingLogs', {
          id: MallStore.uid('pkl'),
          ticketNo: 'PKT-' + Math.floor(910 + Math.random() * 890),
          slotCode: slot.slotCode,
          zone: slot.zone,
          vehiclePlate: slot.vehiclePlate || 'GUEST',
          vehicleType: slot.vehicleType,
          entryTime: slot.entryTime || nowTime,
          exitTime: fd.get('exitTime'),
          durationHours: Number(fd.get('durationHours')),
          fee: Number(fd.get('fee')),
          paymentStatus: fd.get('paymentStatus')
        });
        MallStore.upsert('parkingSlots', {
          ...slot,
          status: 'Available',
          vehiclePlate: '',
          driverName: '',
          entryTime: ''
        });
        AppUI.closeModal();
        AppUI.toast(`Bay ${slot.slotCode} released`, 'success');
        AppUI.refreshCurrentView();
      });
    }
  }

  /* ========================================================================
     8. MAINTENANCE MANAGEMENT
     ======================================================================== */
  function renderMaintenance(root) {
    const tickets = MallStore.getList('maintenance');
    const f = state.maintenance;

    const filtered = tickets.filter((m) => {
      const q = f.search.toLowerCase();
      const matchSearch = !q ||
        m.ticketNo.toLowerCase().includes(q) ||
        m.shopOrArea.toLowerCase().includes(q) ||
        m.description.toLowerCase().includes(q);
      const matchStatus = f.status === 'All' || m.status === f.status;
      const matchPri = f.priority === 'All' || m.priority === f.priority;
      return matchSearch && matchStatus && matchPri;
    });

    const totalCost = tickets.reduce((a, b) => a + Number(b.cost || 0), 0);

    root.innerHTML = `
      <section class="kpi-grid kpi-grid-3">
        <div class="kpi-card">
          <div class="kpi-top"><span class="kpi-label">Open / In Progress</span><span class="kpi-icon rose">${Icons.get('maintenance')}</span></div>
          <div class="kpi-value">${tickets.filter((m) => m.status !== 'Resolved').length}</div>
          <div class="kpi-meta"><span>Active work orders</span></div>
        </div>
        <div class="kpi-card">
          <div class="kpi-top"><span class="kpi-label">Resolved Tickets</span><span class="kpi-icon emerald">${Icons.get('check')}</span></div>
          <div class="kpi-value">${tickets.filter((m) => m.status === 'Resolved').length}</div>
          <div class="kpi-meta"><span>Completed maintenance tasks</span></div>
        </div>
        <div class="kpi-card">
          <div class="kpi-top"><span class="kpi-label">Maintenance Spend</span><span class="kpi-icon amber">${Icons.get('dollar')}</span></div>
          <div class="kpi-value">${fmtMoney(totalCost)}</div>
          <div class="kpi-meta"><span>Estimated / incurred cost</span></div>
        </div>
      </section>

      <div class="module-toolbar">
        <div class="toolbar-filters">
          <div class="search-box">
            <span class="search-icon">${Icons.get('search')}</span>
            <input type="search" id="mnt-search" class="input-control" placeholder="Search ticket #, location, issue..." value="${esc(f.search)}" />
          </div>
          <select id="mnt-status" class="select-control">
            ${optionList(['All', 'Open', 'In Progress', 'Resolved'], f.status)}
          </select>
          <select id="mnt-priority" class="select-control">
            ${optionList(['All', 'High', 'Medium', 'Low'], f.priority)}
          </select>
        </div>
        <div class="toolbar-actions">
          <button class="btn btn-primary" id="add-mnt-btn">${Icons.get('plus')} New Work Order</button>
        </div>
      </div>

      <div class="card">
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Ticket</th>
                <th>Shop / Area &amp; Issue</th>
                <th>Category</th>
                <th>Priority</th>
                <th>Assigned Staff</th>
                <th>Est. Cost</th>
                <th>Status</th>
                <th class="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              ${filtered.map((m) => `
                <tr>
                  <td class="mono"><strong>${esc(m.ticketNo)}</strong><div class="cell-sub">${esc(m.reportedDate)}</div></td>
                  <td>
                    <div class="cell-main">${esc(m.shopOrArea)}</div>
                    <div class="cell-sub">${esc(m.description)}</div>
                  </td>
                  <td>${esc(m.category)}</td>
                  <td>${renderBadge(m.priority)}</td>
                  <td>${esc(staffName(m.assignedStaffId))}</td>
                  <td class="cell-main">${fmtMoney(m.cost)}</td>
                  <td>${renderBadge(m.status)}</td>
                  <td>
                    <div class="cell-actions">
                      ${m.status !== 'Resolved'
                        ? `<button class="btn btn-xs btn-success" data-resolve-mnt="${esc(m.id)}">Resolve</button>`
                        : ''}
                      <button class="icon-btn icon-btn-sm" title="Edit ticket" data-edit-mnt="${esc(m.id)}">${Icons.get('edit')}</button>
                      <button class="icon-btn icon-btn-sm" title="Delete ticket" data-del-mnt="${esc(m.id)}" style="color:var(--danger)">${Icons.get('trash')}</button>
                    </div>
                  </td>
                </tr>
              `).join('') || `<tr><td colspan="8"><div class="empty-state">No maintenance tickets match your filters.</div></td></tr>`}
            </tbody>
          </table>
        </div>
      </div>
    `;

    document.getElementById('mnt-search').addEventListener('input', (e) => {
      state.maintenance.search = e.target.value;
      renderMaintenance(root);
      document.getElementById('mnt-search').focus();
    });
    document.getElementById('mnt-status').addEventListener('change', (e) => {
      state.maintenance.status = e.target.value;
      renderMaintenance(root);
    });
    document.getElementById('mnt-priority').addEventListener('change', (e) => {
      state.maintenance.priority = e.target.value;
      renderMaintenance(root);
    });
    document.getElementById('add-mnt-btn').addEventListener('click', () => openMaintenanceModal());
    root.querySelectorAll('[data-resolve-mnt]').forEach((b) =>
      b.addEventListener('click', () => {
        const m = MallStore.findById('maintenance', b.getAttribute('data-resolve-mnt'));
        if (m) {
          MallStore.upsert('maintenance', { ...m, status: 'Resolved' });
          AppUI.toast(`${m.ticketNo} marked Resolved`, 'success');
          AppUI.refreshCurrentView();
        }
      })
    );
    root.querySelectorAll('[data-edit-mnt]').forEach((b) =>
      b.addEventListener('click', () => openMaintenanceModal(b.getAttribute('data-edit-mnt')))
    );
    root.querySelectorAll('[data-del-mnt]').forEach((b) =>
      b.addEventListener('click', () => {
        const id = b.getAttribute('data-del-mnt');
        confirmAction('Delete Work Order', 'Delete this maintenance work order?', () => {
          MallStore.remove('maintenance', id);
          AppUI.toast('Maintenance ticket deleted', 'warning');
        });
      })
    );
  }

  function openMaintenanceModal(mntId = null) {
    const existing = mntId ? MallStore.findById('maintenance', mntId) : null;
    const staffOpts = MallStore.getList('staff').map((s) => ({ value: s.id, label: `${s.fullName} — ${s.department}` }));

    AppUI.openModal(
      existing ? `Edit Ticket — ${existing.ticketNo}` : 'Log Maintenance Ticket',
      `<form id="mnt-form">
        <div class="form-grid">
          <div class="form-group">
            <label class="form-label">Ticket #</label>
            <input required name="ticketNo" class="input-control" value="${esc(existing?.ticketNo || 'MNT-' + Math.floor(410 + Math.random() * 580))}" />
          </div>
          <div class="form-group">
            <label class="form-label">Category</label>
            <select name="category" class="select-control">
              ${optionList(['HVAC', 'Electrical', 'Plumbing', 'Elevator/Escalator', 'Cleaning', 'Security'], existing?.category || 'Electrical')}
            </select>
          </div>
          <div class="form-group full">
            <label class="form-label">Shop or Mall Area <span class="req">*</span></label>
            <input required name="shopOrArea" class="input-control" value="${esc(existing?.shopOrArea || '')}" placeholder="e.g. GF-101 Aura Couture or East Atrium" />
          </div>
          <div class="form-group">
            <label class="form-label">Priority</label>
            <select name="priority" class="select-control">
              ${optionList(['High', 'Medium', 'Low'], existing?.priority || 'Medium')}
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Status</label>
            <select name="status" class="select-control">
              ${optionList(['Open', 'In Progress', 'Resolved'], existing?.status || 'Open')}
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Assign Technician / Staff</label>
            <select name="assignedStaffId" class="select-control">
              ${optionList(staffOpts, existing?.assignedStaffId || '', '— Unassigned —')}
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Estimated Cost (USD)</label>
            <input type="number" min="0" name="cost" class="input-control" value="${esc(existing?.cost ?? 150)}" />
          </div>
          <div class="form-group full">
            <label class="form-label">Issue Description <span class="req">*</span></label>
            <textarea required name="description" class="textarea-control">${esc(existing?.description || '')}</textarea>
          </div>
        </div>
        <div class="form-footer">
          <button type="button" class="btn btn-secondary" onclick="AppUI.closeModal()">Cancel</button>
          <button type="submit" class="btn btn-primary">${existing ? 'Save Ticket' : 'Create Work Order'}</button>
        </div>
      </form>`
    );

    document.getElementById('mnt-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      MallStore.upsert('maintenance', {
        id: existing ? existing.id : MallStore.uid('mnt'),
        ticketNo: String(fd.get('ticketNo')).trim(),
        category: fd.get('category'),
        shopOrArea: String(fd.get('shopOrArea')).trim(),
        priority: fd.get('priority'),
        status: fd.get('status'),
        assignedStaffId: fd.get('assignedStaffId') || '',
        cost: Number(fd.get('cost') || 0),
        reportedDate: existing?.reportedDate || MallStore.getTodayISO(),
        description: String(fd.get('description')).trim()
      });
      AppUI.closeModal();
      AppUI.toast(existing ? 'Work order updated' : 'Maintenance ticket logged', 'success');
      AppUI.refreshCurrentView();
    });
  }

  /* ========================================================================
     9. CUSTOMER MANAGEMENT
     ======================================================================== */
  function renderCustomers(root) {
    const customers = MallStore.getList('customers');
    const f = state.customers;

    const filtered = customers.filter((c) => {
      const q = f.search.toLowerCase();
      const matchSearch = !q ||
        c.fullName.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q) ||
        c.notes.toLowerCase().includes(q);
      const matchTier = f.tier === 'All' || c.tier === f.tier;
      const matchStatus = f.status === 'All' || c.status === f.status;
      return matchSearch && matchTier && matchStatus;
    });

    const totalLoyaltySpend = customers.reduce((a, b) => a + Number(b.totalSpent || 0), 0);

    root.innerHTML = `
      <section class="kpi-grid kpi-grid-3">
        <div class="kpi-card">
          <div class="kpi-top"><span class="kpi-label">Registered Customers</span><span class="kpi-icon blue">${Icons.get('customers')}</span></div>
          <div class="kpi-value">${customers.length}</div>
          <div class="kpi-meta"><span>Loyalty &amp; guest relations directory</span></div>
        </div>
        <div class="kpi-card">
          <div class="kpi-top"><span class="kpi-label">Tracked Loyalty Spend</span><span class="kpi-icon emerald">${Icons.get('dollar')}</span></div>
          <div class="kpi-value">${fmtMoney(totalLoyaltySpend)}</div>
          <div class="kpi-meta"><span>Across Platinum, Gold &amp; Silver tiers</span></div>
        </div>
        <div class="kpi-card">
          <div class="kpi-top"><span class="kpi-label">Open Inquiries / Cases</span><span class="kpi-icon amber">${Icons.get('alert')}</span></div>
          <div class="kpi-value">${customers.filter((c) => c.status === 'Open').length}</div>
          <div class="kpi-meta"><span>Pending guest desk follow-up</span></div>
        </div>
      </section>

      <div class="module-toolbar">
        <div class="toolbar-filters">
          <div class="search-box">
            <span class="search-icon">${Icons.get('search')}</span>
            <input type="search" id="cus-search" class="input-control" placeholder="Search customer, email, feedback..." value="${esc(f.search)}" />
          </div>
          <select id="cus-tier" class="select-control">
            ${optionList(['All', 'Platinum', 'Gold', 'Silver', 'Regular'], f.tier)}
          </select>
          <select id="cus-status" class="select-control">
            ${optionList(['All', 'Open', 'Resolved'], f.status)}
          </select>
        </div>
        <div class="toolbar-actions">
          <button class="btn btn-primary" id="add-cus-btn">${Icons.get('plus')} Add Customer</button>
        </div>
      </div>

      <div class="card">
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Customer</th>
                <th>Contact</th>
                <th>Loyalty Tier</th>
                <th>Visits / Spend</th>
                <th>Feedback / Inquiry</th>
                <th>Case Status</th>
                <th class="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              ${filtered.map((c) => `
                <tr>
                  <td>
                    <div class="entity-with-avatar">
                      <span class="avatar-chip">${esc(MallStore.initials(c.fullName))}</span>
                      <div>
                        <div class="cell-main">${esc(c.fullName)}</div>
                        <div class="cell-sub">Last visit: ${esc(c.lastVisit)}</div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <div class="cell-main">${esc(c.phone)}</div>
                    <div class="cell-sub">${esc(c.email)}</div>
                  </td>
                  <td>${renderBadge(c.tier)}</td>
                  <td>
                    <div class="cell-main">${fmtMoney(c.totalSpent)}</div>
                    <div class="cell-sub">${c.visitsCount} visits</div>
                  </td>
                  <td>
                    <div class="cell-main">${esc(c.feedbackType)}</div>
                    <div class="cell-sub">${esc(c.notes)}</div>
                  </td>
                  <td>${renderBadge(c.status)}</td>
                  <td>
                    <div class="cell-actions">
                      <button class="btn btn-xs btn-secondary" data-toggle-cus="${esc(c.id)}">
                        ${c.status === 'Open' ? 'Resolve' : 'Reopen'}
                      </button>
                      <button class="icon-btn icon-btn-sm" title="Edit customer" data-edit-cus="${esc(c.id)}">${Icons.get('edit')}</button>
                      <button class="icon-btn icon-btn-sm" title="Delete customer" data-del-cus="${esc(c.id)}" style="color:var(--danger)">${Icons.get('trash')}</button>
                    </div>
                  </td>
                </tr>
              `).join('') || `<tr><td colspan="7"><div class="empty-state">No customer records found.</div></td></tr>`}
            </tbody>
          </table>
        </div>
      </div>
    `;

    document.getElementById('cus-search').addEventListener('input', (e) => {
      state.customers.search = e.target.value;
      renderCustomers(root);
      document.getElementById('cus-search').focus();
    });
    document.getElementById('cus-tier').addEventListener('change', (e) => {
      state.customers.tier = e.target.value;
      renderCustomers(root);
    });
    document.getElementById('cus-status').addEventListener('change', (e) => {
      state.customers.status = e.target.value;
      renderCustomers(root);
    });
    document.getElementById('add-cus-btn').addEventListener('click', () => openCustomerModal());
    root.querySelectorAll('[data-toggle-cus]').forEach((b) =>
      b.addEventListener('click', () => {
        const c = MallStore.findById('customers', b.getAttribute('data-toggle-cus'));
        if (c) {
          MallStore.upsert('customers', { ...c, status: c.status === 'Open' ? 'Resolved' : 'Open' });
          AppUI.toast(`Customer case marked ${c.status === 'Open' ? 'Resolved' : 'Open'}`, 'success');
          renderCustomers(root);
        }
      })
    );
    root.querySelectorAll('[data-edit-cus]').forEach((b) =>
      b.addEventListener('click', () => openCustomerModal(b.getAttribute('data-edit-cus')))
    );
    root.querySelectorAll('[data-del-cus]').forEach((b) =>
      b.addEventListener('click', () => {
        const id = b.getAttribute('data-del-cus');
        confirmAction('Delete Customer Record', 'Delete this customer record?', () => {
          MallStore.remove('customers', id);
          AppUI.toast('Customer record deleted', 'warning');
        });
      })
    );
  }

  function openCustomerModal(cusId = null) {
    const existing = cusId ? MallStore.findById('customers', cusId) : null;
    AppUI.openModal(
      existing ? `Edit Customer — ${existing.fullName}` : 'Add Customer / Feedback Record',
      `<form id="cus-form">
        <div class="form-grid">
          <div class="form-group">
            <label class="form-label">Full Name <span class="req">*</span></label>
            <input required name="fullName" class="input-control" value="${esc(existing?.fullName || '')}" />
          </div>
          <div class="form-group">
            <label class="form-label">Phone <span class="req">*</span></label>
            <input required name="phone" class="input-control" value="${esc(existing?.phone || '')}" />
          </div>
          <div class="form-group">
            <label class="form-label">Email</label>
            <input type="email" name="email" class="input-control" value="${esc(existing?.email || '')}" />
          </div>
          <div class="form-group">
            <label class="form-label">Loyalty Tier</label>
            <select name="tier" class="select-control">
              ${optionList(['Regular', 'Silver', 'Gold', 'Platinum'], existing?.tier || 'Silver')}
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Mall Visits</label>
            <input type="number" min="1" name="visitsCount" class="input-control" value="${esc(existing?.visitsCount ?? 1)}" />
          </div>
          <div class="form-group">
            <label class="form-label">Total Loyalty Spend (USD)</label>
            <input type="number" min="0" name="totalSpent" class="input-control" value="${esc(existing?.totalSpent ?? 0)}" />
          </div>
          <div class="form-group">
            <label class="form-label">Inquiry / Feedback Type</label>
            <select name="feedbackType" class="select-control">
              ${optionList(['Inquiry', 'Compliment', 'Complaint', 'Lost & Found'], existing?.feedbackType || 'Inquiry')}
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Case Status</label>
            <select name="status" class="select-control">
              ${optionList(['Open', 'Resolved'], existing?.status || 'Resolved')}
            </select>
          </div>
          <div class="form-group full">
            <label class="form-label">Notes / Feedback Summary</label>
            <textarea name="notes" class="textarea-control">${esc(existing?.notes || '')}</textarea>
          </div>
        </div>
        <div class="form-footer">
          <button type="button" class="btn btn-secondary" onclick="AppUI.closeModal()">Cancel</button>
          <button type="submit" class="btn btn-primary">${existing ? 'Save Customer' : 'Add Customer'}</button>
        </div>
      </form>`
    );

    document.getElementById('cus-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      MallStore.upsert('customers', {
        id: existing ? existing.id : MallStore.uid('cus'),
        fullName: String(fd.get('fullName')).trim(),
        phone: String(fd.get('phone')).trim(),
        email: String(fd.get('email')).trim(),
        tier: fd.get('tier'),
        visitsCount: Number(fd.get('visitsCount') || 1),
        totalSpent: Number(fd.get('totalSpent') || 0),
        feedbackType: fd.get('feedbackType'),
        status: fd.get('status'),
        notes: String(fd.get('notes')).trim(),
        lastVisit: MallStore.getTodayISO()
      });
      AppUI.closeModal();
      AppUI.toast(existing ? 'Customer updated' : 'Customer added', 'success');
      AppUI.refreshCurrentView();
    });
  }

  /* ========================================================================
     10. REPORTS & ANALYTICS
     ======================================================================== */
  function renderReports(root) {
    const shops = MallStore.getList('shops');
    const payments = MallStore.getList('payments');
    const staff = MallStore.getList('staff');
    const maintenance = MallStore.getList('maintenance');
    const parkingLogs = MallStore.getList('parkingLogs');

    const totalPaid = payments.filter((p) => p.status === 'Paid').reduce((a, b) => a + Number(b.amount || 0), 0);
    const totalPending = payments.filter((p) => p.status === 'Pending').reduce((a, b) => a + Number(b.amount || 0), 0);
    const parkingRev = parkingLogs.filter((l) => l.paymentStatus === 'Paid').reduce((a, b) => a + Number(b.fee || 0), 0);
    const payrollCost = staff.filter((s) => s.status !== 'Inactive').reduce((a, b) => a + Number(b.salary || 0), 0);
    const maintCost = maintenance.reduce((a, b) => a + Number(b.cost || 0), 0);
    const collectionRate = totalPaid + totalPending > 0 ? Math.round((totalPaid / (totalPaid + totalPending)) * 100) : 100;

    const floors = ['Ground Floor', '1st Floor', '2nd Floor', 'Food Court'];
    const depts = [...new Set(staff.map((s) => s.department))];

    root.innerHTML = `
      <div class="module-toolbar">
        <div class="toolbar-filters">
          <div>
            <div class="cell-main">Grand City Shopping Mall — Executive Report</div>
            <div class="cell-sub">Live financial, leasing, payroll, and operations analytics</div>
          </div>
        </div>
        <div class="toolbar-actions">
          <button class="btn btn-secondary" id="exp-shops-csv">${Icons.get('download')} Export Shops CSV</button>
          <button class="btn btn-secondary" id="exp-payments-csv">${Icons.get('download')} Export Payments CSV</button>
          <button class="btn btn-secondary" id="exp-staff-csv">${Icons.get('download')} Export Staff CSV</button>
          <button class="btn btn-primary" onclick="window.print()">${Icons.get('print')} Print Report</button>
        </div>
      </div>

      <section class="kpi-grid">
        <div class="kpi-card">
          <div class="kpi-top"><span class="kpi-label">Cumulative Paid Rent</span><span class="kpi-icon emerald">${Icons.get('dollar')}</span></div>
          <div class="kpi-value">${fmtMoney(totalPaid)}</div>
          <div class="kpi-meta"><span>+ ${fmtMoney(parkingRev)} parking revenue</span></div>
        </div>
        <div class="kpi-card">
          <div class="kpi-top"><span class="kpi-label">Pending Receivables</span><span class="kpi-icon amber">${Icons.get('payments')}</span></div>
          <div class="kpi-value">${fmtMoney(totalPending)}</div>
          <div class="kpi-meta"><span>${collectionRate}% overall collection rate</span></div>
        </div>
        <div class="kpi-card">
          <div class="kpi-top"><span class="kpi-label">Monthly Payroll Cost</span><span class="kpi-icon blue">${Icons.get('staff')}</span></div>
          <div class="kpi-value">${fmtMoney(payrollCost)}</div>
          <div class="kpi-meta"><span>${staff.length} total staff members</span></div>
        </div>
        <div class="kpi-card">
          <div class="kpi-top"><span class="kpi-label">Maintenance Expenditure</span><span class="kpi-icon rose">${Icons.get('maintenance')}</span></div>
          <div class="kpi-value">${fmtMoney(maintCost)}</div>
          <div class="kpi-meta"><span>Across ${maintenance.length} work orders</span></div>
        </div>
      </section>

      <section class="grid-2-equal">
        <div class="card">
          <div class="card-header">
            <h3 class="card-title">Floor-by-Floor Leasing &amp; Occupancy</h3>
          </div>
          <div class="table-wrap">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Floor</th>
                  <th>Units</th>
                  <th>Occupied</th>
                  <th>Total Sq.Ft</th>
                  <th>Monthly Rent Value</th>
                </tr>
              </thead>
              <tbody>
                ${floors.map((fl) => {
                  const list = shops.filter((s) => s.floor === fl);
                  const occ = list.filter((s) => s.status === 'Occupied').length;
                  const area = list.reduce((a, b) => a + Number(b.areaSqFt || 0), 0);
                  const rentVal = list.reduce((a, b) => a + Number(b.monthlyRent || 0), 0);
                  return `
                    <tr>
                      <td class="cell-main">${esc(fl)}</td>
                      <td>${list.length}</td>
                      <td>${occ} (${list.length ? Math.round((occ / list.length) * 100) : 0}%)</td>
                      <td>${area.toLocaleString()}</td>
                      <td class="cell-main">${fmtMoney(rentVal)}</td>
                    </tr>`;
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <h3 class="card-title">Department Payroll Allocation</h3>
          </div>
          <div class="card-body">
            <div class="progress-list">
              ${depts.map((dept) => {
                const deptCost = staff.filter((s) => s.department === dept && s.status !== 'Inactive').reduce((a, b) => a + Number(b.salary || 0), 0);
                const pct = payrollCost ? Math.round((deptCost / payrollCost) * 100) : 0;
                return `
                  <div>
                    <div class="progress-item-top">
                      <span>${esc(dept)}</span>
                      <span>${fmtMoney(deptCost)} (${pct}%)</span>
                    </div>
                    <div class="progress-track">
                      <div class="progress-fill" style="width:${pct}%;background:var(--primary);"></div>
                    </div>
                  </div>`;
              }).join('')}
            </div>
          </div>
        </div>
      </section>
    `;

    document.getElementById('exp-shops-csv').addEventListener('click', () => {
      MallStore.exportCSV(
        'grand-city-shops.csv',
        ['Code', 'Name', 'Floor', 'Category', 'AreaSqFt', 'MonthlyRent', 'Status'],
        shops.map((s) => [s.code, s.name, s.floor, s.category, s.areaSqFt, s.monthlyRent, s.status])
      );
      AppUI.toast('Exported grand-city-shops.csv', 'success');
    });

    document.getElementById('exp-payments-csv').addEventListener('click', () => {
      MallStore.exportCSV(
        'grand-city-payments.csv',
        ['ReceiptNo', 'Shop', 'Month', 'Date', 'Method', 'Amount', 'Status'],
        payments.map((p) => {
          const shp = MallStore.findById('shops', p.shopId);
          return [p.receiptNo, shp ? shp.name : 'General', p.month, p.date, p.method, p.amount, p.status];
        })
      );
      AppUI.toast('Exported grand-city-payments.csv', 'success');
    });

    document.getElementById('exp-staff-csv').addEventListener('click', () => {
      MallStore.exportCSV(
        'grand-city-staff.csv',
        ['EmpCode', 'FullName', 'Department', 'Role', 'Shift', 'Salary', 'Status'],
        staff.map((s) => [s.empCode, s.fullName, s.department, s.role, s.shift, s.salary, s.status])
      );
      AppUI.toast('Exported grand-city-staff.csv', 'success');
    });
  }

  global.MallModules = {
    views: {
      dashboard: renderDashboard,
      shops: renderShops,
      owners: renderOwners,
      rent: renderRent,
      payments: renderPayments,
      staff: renderStaff,
      parking: renderParking,
      maintenance: renderMaintenance,
      customers: renderCustomers,
      reports: renderReports
    },
    modals: {
      shop: openShopModal,
      owner: openOwnerModal,
      payment: openPaymentModal,
      staff: openStaffModal,
      maintenance: openMaintenanceModal,
      customer: openCustomerModal
    }
  };
})(window);
