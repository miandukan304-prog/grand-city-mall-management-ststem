/**
 * Grand City Shopping Mall — Application Shell & Navigation Controller
 */
(function (global) {
  const VIEW_META = {
    dashboard: { title: 'Admin Dashboard', subtitle: 'Grand City Shopping Mall — Operations & Financial Overview' },
    shops: { title: 'Shop Management', subtitle: 'Retail units inventory, floor assignments, and lease pricing' },
    owners: { title: 'Shop Owners & Tenants', subtitle: 'Registered shop owners, business brands, and lease agreements' },
    rent: { title: 'Rent Management', subtitle: 'Monthly rent roll, CAM charges, and billing schedules' },
    payments: { title: 'Payment Records', subtitle: 'Track Paid and Pending rent invoices and print official receipts' },
    staff: { title: 'Staff Management', subtitle: 'Mall employees, department rosters, shifts, and payroll' },
    parking: { title: 'Parking Management', subtitle: 'Live parking bays across Basement 1, Basement 2, and VIP Valet' },
    maintenance: { title: 'Maintenance Management', subtitle: 'Facility work orders, technical assignments, and repair spend' },
    customers: { title: 'Customer Management', subtitle: 'Guest loyalty tiers, inquiries, lost & found, and feedback' },
    reports: { title: 'Reports & Analytics', subtitle: 'Executive financial summaries, occupancy metrics, and CSV exports' }
  };

  let currentView = 'dashboard';

  function updateNavBadges() {
    const shops = MallStore.getList('shops');
    const pendingPays = MallStore.getList('payments').filter((p) => p.status === 'Pending');
    const openMaint = MallStore.getList('maintenance').filter((m) => m.status !== 'Resolved');

    const bShops = document.getElementById('badge-shops');
    const bPays = document.getElementById('badge-pending-payments');
    const bMaint = document.getElementById('badge-open-maintenance');

    if (bShops) bShops.textContent = shops.length ? String(shops.length) : '';
    if (bPays) bPays.textContent = pendingPays.length ? String(pendingPays.length) : '';
    if (bMaint) bMaint.textContent = openMaint.length ? String(openMaint.length) : '';

    // Notifications popover
    const alerts = [
      ...pendingPays.map((p) => ({
        title: `Pending Payment: ${p.receiptNo}`,
        desc: `${MallStore.formatCurrency(p.amount)} due (${p.month})`,
        view: 'payments'
      })),
      ...openMaint.filter((m) => m.priority === 'High').map((m) => ({
        title: `Urgent Maintenance: ${m.ticketNo}`,
        desc: m.shopOrArea,
        view: 'maintenance'
      }))
    ];

    const dot = document.getElementById('notif-dot');
    const countEl = document.getElementById('notif-count');
    const listEl = document.getElementById('notif-list');

    if (dot) dot.classList.toggle('hidden', alerts.length === 0);
    if (countEl) countEl.textContent = String(alerts.length);
    if (listEl) {
      listEl.innerHTML = alerts.length
        ? alerts.map((a) => `
            <button class="notif-item" data-notif-view="${a.view}">
              <span class="notif-item-title">${MallStore.escapeHTML(a.title)}</span>
              <span class="notif-item-desc">${MallStore.escapeHTML(a.desc)}</span>
            </button>`).join('')
        : '<div class="empty-state" style="padding:20px;">No pending alerts.</div>';

      listEl.querySelectorAll('[data-notif-view]').forEach((btn) => {
        btn.addEventListener('click', () => {
          document.getElementById('notif-popover').classList.add('hidden');
          navigate(btn.getAttribute('data-notif-view'));
        });
      });
    }
  }

 async function navigate(viewName) {
    if (!MallModules.views[viewName]) viewName = 'dashboard';
    currentView = viewName;
if (viewName !== 'dashboard') {
    const { data: { session } } = await window.mallSupabase.auth.getSession();

    if (!session) {
        window.location.href = 'login.html';
        return;
    }
}
    document.querySelectorAll('.nav-item').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-view') === viewName);
    });

    const meta = VIEW_META[viewName];
    document.getElementById('page-title').textContent = meta.title;
    document.getElementById('page-subtitle').textContent = meta.subtitle;

    const appView = document.getElementById('app-view');
    MallModules.views[viewName](appView);
    updateNavBadges();

    // Reset scroll position on navigation
    window.scrollTo(0, 0);
    appView.scrollTop = 0;

    // Close mobile sidebar after selection
    document.getElementById('app-shell').classList.remove('mobile-sidebar-open');
  }

  function refreshCurrentView() {
    navigate(currentView);
  }

  function openModal(title, htmlContent) {
    document.getElementById('modal-title').textContent = title;
    document.getElementById('modal-body').innerHTML = htmlContent;
    document.getElementById('modal-overlay').classList.remove('hidden');
  }

  function closeModal() {
    document.getElementById('modal-overlay').classList.add('hidden');
    document.getElementById('modal-body').innerHTML = '';
  }

  function toast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    const el = document.createElement('div');
    el.className = `toast ${type}`;
    el.textContent = message;
    container.appendChild(el);
    setTimeout(() => {
      el.remove();
    }, 3200);
  }

  function setupGlobalSearch() {
    const input = document.getElementById('global-search-input');
    const panel = document.getElementById('global-search-results');

    input.addEventListener('input', () => {
      const q = input.value.trim().toLowerCase();
      if (!q) {
        panel.classList.add('hidden');
        panel.innerHTML = '';
        return;
      }

      const matches = [];
      MallStore.getList('shops').forEach((s) => {
        if (s.code.toLowerCase().includes(q) || s.name.toLowerCase().includes(q)) {
          matches.push({ title: `${s.code} — ${s.name}`, sub: `Shop • ${s.floor} (${s.status})`, view: 'shops' });
        }
      });
      MallStore.getList('owners').forEach((o) => {
        if (o.fullName.toLowerCase().includes(q) || o.businessName.toLowerCase().includes(q)) {
          matches.push({ title: o.fullName, sub: `Owner • ${o.businessName}`, view: 'owners' });
        }
      });
      MallStore.getList('payments').forEach((p) => {
        if (p.receiptNo.toLowerCase().includes(q)) {
          matches.push({ title: p.receiptNo, sub: `Payment • ${MallStore.formatCurrency(p.amount)} (${p.status})`, view: 'payments' });
        }
      });
      MallStore.getList('staff').forEach((st) => {
        if (st.fullName.toLowerCase().includes(q) || st.empCode.toLowerCase().includes(q)) {
          matches.push({ title: st.fullName, sub: `Staff • ${st.role}`, view: 'staff' });
        }
      });

      panel.innerHTML = matches.slice(0, 8).map((m) => `
        <button class="search-result-item" data-search-view="${m.view}">
          <div>
            <div class="search-result-title">${MallStore.escapeHTML(m.title)}</div>
            <div class="search-result-sub">${MallStore.escapeHTML(m.sub)}</div>
          </div>
          <span class="badge badge-neutral">${MallStore.escapeHTML(m.view)}</span>
        </button>
      `).join('') || '<div class="empty-state" style="padding:14px;">No matching records</div>';

      panel.classList.remove('hidden');
      panel.querySelectorAll('[data-search-view]').forEach((btn) => {
        btn.addEventListener('click', () => {
          panel.classList.add('hidden');
          input.value = '';
          navigate(btn.getAttribute('data-search-view'));
        });
      });
    });

    document.addEventListener('click', (e) => {
      if (!e.target.closest('.global-search-wrap')) {
        panel.classList.add('hidden');
      }
      if (!e.target.closest('.quick-add-wrap')) {
        document.getElementById('quick-add-menu').classList.add('hidden');
      }
      if (!e.target.closest('.notif-wrap')) {
        document.getElementById('notif-popover').classList.add('hidden');
      }
    });
  }

  function init() {
    MallStore.load();
    Icons.hydrateStaticIcons();

    // Sidebar navigation
    document.querySelectorAll('.nav-item').forEach((btn) => {
      btn.addEventListener('click', () => navigate(btn.getAttribute('data-view')));
    });

    // Sidebar collapse & mobile drawer
    const shell = document.getElementById('app-shell');
    document.getElementById('sidebar-collapse-btn').addEventListener('click', () => {
      shell.classList.toggle('sidebar-collapsed');
    });
    document.getElementById('mobile-menu-btn').addEventListener('click', () => {
      shell.classList.toggle('mobile-sidebar-open');
    });
    document.getElementById('sidebar-backdrop').addEventListener('click', () => {
      shell.classList.remove('mobile-sidebar-open');
    });

    // Quick Add menu
    const quickMenu = document.getElementById('quick-add-menu');
    document.getElementById('quick-add-btn').addEventListener('click', (e) => {
      e.stopPropagation();
      quickMenu.classList.toggle('hidden');
    });
    quickMenu.querySelectorAll('[data-quick-action]').forEach((item) => {
      item.addEventListener('click', () => {
        quickMenu.classList.add('hidden');
        const action = item.getAttribute('data-quick-action');
        if (MallModules.modals[action]) MallModules.modals[action]();
      });
    });

    // Notifications popover
    document.getElementById('notif-btn').addEventListener('click', (e) => {
      e.stopPropagation();
      document.getElementById('notif-popover').classList.toggle('hidden');
    });

    // Modal close events
    document.getElementById('modal-close-btn').addEventListener('click', closeModal);
    document.getElementById('modal-overlay').addEventListener('click', (e) => {
      if (e.target.id === 'modal-overlay') closeModal();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeModal();
    });

    // Reset Demo Data
    document.getElementById('reset-demo-btn').addEventListener('click', () => {
      openModal(
        'Reset Demo Data',
        `<p style="margin:0 0 18px;color:var(--text-secondary);">Restore Grand City Shopping Mall back to its initial sample dataset? Any unsaved local edits will be replaced.</p>
         <div class="form-footer">
           <button type="button" class="btn btn-secondary" onclick="AppUI.closeModal()">Cancel</button>
           <button type="button" class="btn btn-danger" id="confirm-reset-btn">Reset Data</button>
         </div>`
      );
      document.getElementById('confirm-reset-btn').addEventListener('click', () => {
        MallStore.resetDemoData();
        closeModal();
        toast('Demo data restored', 'success');
        refreshCurrentView();
      });
    });

    setupGlobalSearch();
    navigate('dashboard');
  }

  global.AppUI = {
    navigate,
    refreshCurrentView,
    openModal,
    closeModal,
    toast
  };

  document.addEventListener('DOMContentLoaded', init);
})(window);
