/**
 * Grand City Shopping Mall — LocalStorage Data Store & Helpers
 * Persists all mall operations data in browser localStorage under `gcmm_mall_data_v1`.
 */
(function (global) {
  const STORAGE_KEY = 'gcmm_mall_data_v1';

  function getCurrentMonth() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    return `${y}-${m}`;
  }

  function getOffsetMonth(offset) {
    const d = new Date();
    d.setDate(1);
    d.setMonth(d.getMonth() + offset);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    return `${y}-${m}`;
  }

  function getTodayISO() {
    const d = new Date();
    return d.toISOString().slice(0, 10);
  }

  function buildSeedData() {
    const curMonth = getCurrentMonth();
    const prevMonth = getOffsetMonth(-1);
    const prev2Month = getOffsetMonth(-2);

    const owners = [
      {
        id: 'own-1',
        fullName: 'Tariq Mahmood',
        businessName: 'Aura Couture & Apparel',
        phone: '+1 (555) 234-8910',
        email: 'tariq@auracouture.com',
        nationalId: 'GC-TEN-4401',
        leaseStart: '2024-03-01',
        leaseEnd: '2027-02-28',
        status: 'Active',
        notes: 'Flagship fashion tenant on Ground Floor'
      },
      {
        id: 'own-2',
        fullName: 'Elena Vance',
        businessName: 'Nexus Tech & Gadgets',
        phone: '+1 (555) 391-4420',
        email: 'elena@nexustech.io',
        nationalId: 'GC-TEN-4402',
        leaseStart: '2025-01-15',
        leaseEnd: '2028-01-14',
        status: 'Active',
        notes: 'Authorized electronics retail outlet'
      },
      {
        id: 'own-3',
        fullName: 'Marcus Chen',
        businessName: 'Saffron Grill & Bistro',
        phone: '+1 (555) 712-9034',
        email: 'm.chen@saffrongrill.com',
        nationalId: 'GC-TEN-4403',
        leaseStart: '2024-06-01',
        leaseEnd: '2027-05-31',
        status: 'Active',
        notes: 'Food court corner unit with exhaust upgrade'
      },
      {
        id: 'own-4',
        fullName: 'Ayesha Siddiqui',
        businessName: 'Zayra Fine Jewelry',
        phone: '+1 (555) 608-1175',
        email: 'ayesha@zayrajewels.com',
        nationalId: 'GC-TEN-4404',
        leaseStart: '2023-12-01',
        leaseEnd: '2026-12-31',
        status: 'Expiring Soon',
        notes: 'Lease renewal discussion scheduled this month'
      },
      {
        id: 'own-5',
        fullName: 'David Kowalski',
        businessName: 'Summit Hypermarket',
        phone: '+1 (555) 884-2091',
        email: 'dkowalski@summithyper.com',
        nationalId: 'GC-TEN-4405',
        leaseStart: '2023-01-01',
        leaseEnd: '2028-12-31',
        status: 'Active',
        notes: 'Anchor supermarket tenant'
      },
      {
        id: 'own-6',
        fullName: 'Nadia Al-Mansoor',
        businessName: 'Velvet Bean Roastery',
        phone: '+1 (555) 451-7780',
        email: 'nadia@velvetbean.co',
        nationalId: 'GC-TEN-4406',
        leaseStart: '2025-04-01',
        leaseEnd: '2027-03-31',
        status: 'Active',
        notes: 'Atrium specialty coffee lounge'
      }
    ];

    const shops = [
      { id: 'shp-1', code: 'GF-101', name: 'Aura Couture Flagship', floor: 'Ground Floor', category: 'Fashion', areaSqFt: 1850, monthlyRent: 6500, status: 'Occupied', ownerId: 'own-1' },
      { id: 'shp-2', code: 'GF-102', name: 'Zayra Fine Jewelry', floor: 'Ground Floor', category: 'Jewelry', areaSqFt: 980, monthlyRent: 5400, status: 'Occupied', ownerId: 'own-4' },
      { id: 'shp-3', code: 'GF-105', name: 'Velvet Bean Roastery', floor: 'Ground Floor', category: 'Dining', areaSqFt: 1100, monthlyRent: 4200, status: 'Occupied', ownerId: 'own-6' },
      { id: 'shp-4', code: 'GF-110', name: 'Summit Hypermarket', floor: 'Ground Floor', category: 'Anchor Store', areaSqFt: 8400, monthlyRent: 14500, status: 'Occupied', ownerId: 'own-5' },
      { id: 'shp-5', code: '1F-201', name: 'Nexus Tech & Gadgets', floor: '1st Floor', category: 'Electronics', areaSqFt: 1600, monthlyRent: 5200, status: 'Occupied', ownerId: 'own-2' },
      { id: 'shp-6', code: '1F-204', name: 'Aura Kids Studio', floor: '1st Floor', category: 'Fashion', areaSqFt: 1200, monthlyRent: 3800, status: 'Occupied', ownerId: 'own-1' },
      { id: 'shp-7', code: '1F-209', name: 'Prime Corner Retail (Vacant)', floor: '1st Floor', category: 'Fashion', areaSqFt: 1350, monthlyRent: 4100, status: 'Vacant', ownerId: '' },
      { id: 'shp-8', code: '2F-302', name: 'Saffron Grill & Bistro', floor: 'Food Court', category: 'Dining', areaSqFt: 1500, monthlyRent: 4800, status: 'Occupied', ownerId: 'own-3' },
      { id: 'shp-9', code: '2F-308', name: 'Horizon Optical Suite', floor: '2nd Floor', category: 'Services', areaSqFt: 850, monthlyRent: 2900, status: 'Maintenance', ownerId: '' },
      { id: 'shp-10', code: '2F-312', name: 'Skyline Arcade Unit', floor: '2nd Floor', category: 'Entertainment', areaSqFt: 2400, monthlyRent: 6200, status: 'Vacant', ownerId: '' }
    ];

    const rents = [
      { id: 'rnt-1', shopId: 'shp-1', ownerId: 'own-1', month: curMonth, baseRent: 6500, maintenanceFee: 450, utilityCharge: 320, totalDue: 7270, dueDate: `${curMonth}-05`, status: 'Paid' },
      { id: 'rnt-2', shopId: 'shp-2', ownerId: 'own-4', month: curMonth, baseRent: 5400, maintenanceFee: 380, utilityCharge: 210, totalDue: 5990, dueDate: `${curMonth}-05`, status: 'Pending' },
      { id: 'rnt-3', shopId: 'shp-3', ownerId: 'own-6', month: curMonth, baseRent: 4200, maintenanceFee: 300, utilityCharge: 280, totalDue: 4780, dueDate: `${curMonth}-05`, status: 'Paid' },
      { id: 'rnt-4', shopId: 'shp-4', ownerId: 'own-5', month: curMonth, baseRent: 14500, maintenanceFee: 1100, utilityCharge: 890, totalDue: 16490, dueDate: `${curMonth}-05`, status: 'Paid' },
      { id: 'rnt-5', shopId: 'shp-5', ownerId: 'own-2', month: curMonth, baseRent: 5200, maintenanceFee: 400, utilityCharge: 340, totalDue: 5940, dueDate: `${curMonth}-05`, status: 'Pending' },
      { id: 'rnt-6', shopId: 'shp-6', ownerId: 'own-1', month: curMonth, baseRent: 3800, maintenanceFee: 300, utilityCharge: 190, totalDue: 4290, dueDate: `${curMonth}-05`, status: 'Paid' },
      { id: 'rnt-7', shopId: 'shp-8', ownerId: 'own-3', month: curMonth, baseRent: 4800, maintenanceFee: 450, utilityCharge: 420, totalDue: 5670, dueDate: `${curMonth}-05`, status: 'Pending' }
    ];

    const payments = [
      { id: 'pay-1', receiptNo: 'RCP-2026-101', rentId: 'rnt-1', shopId: 'shp-1', ownerId: 'own-1', month: curMonth, amount: 7270, method: 'Bank Transfer', date: `${curMonth}-03`, status: 'Paid', notes: 'Cleared via Metro Bank' },
      { id: 'pay-2', receiptNo: 'RCP-2026-102', rentId: 'rnt-3', shopId: 'shp-3', ownerId: 'own-6', month: curMonth, amount: 4780, method: 'Card', date: `${curMonth}-04`, status: 'Paid', notes: 'Corporate Visa payment' },
      { id: 'pay-3', receiptNo: 'RCP-2026-103', rentId: 'rnt-4', shopId: 'shp-4', ownerId: 'own-5', month: curMonth, amount: 16490, method: 'Bank Transfer', date: `${curMonth}-02`, status: 'Paid', notes: 'Anchor tenant monthly wire' },
      { id: 'pay-4', receiptNo: 'RCP-2026-104', rentId: 'rnt-6', shopId: 'shp-6', ownerId: 'own-1', month: curMonth, amount: 4290, method: 'Cheque', date: `${curMonth}-05`, status: 'Paid', notes: 'Cheque #88412 cleared' },
      { id: 'pay-5', receiptNo: 'RCP-2026-105', rentId: 'rnt-2', shopId: 'shp-2', ownerId: 'own-4', month: curMonth, amount: 5990, method: 'Bank Transfer', date: `${curMonth}-06`, status: 'Pending', notes: 'Awaiting settlement confirmation' },
      { id: 'pay-6', receiptNo: 'RCP-2026-106', rentId: 'rnt-5', shopId: 'shp-5', ownerId: 'own-2', month: curMonth, amount: 5940, method: 'Cheque', date: `${curMonth}-07`, status: 'Pending', notes: 'Post-dated cheque due' },
      { id: 'pay-7', receiptNo: 'RCP-2026-107', rentId: 'rnt-7', shopId: 'shp-8', ownerId: 'own-3', month: curMonth, amount: 5670, method: 'Cash', date: `${curMonth}-08`, status: 'Pending', notes: 'Scheduled cash counter drop' },
      { id: 'pay-8', receiptNo: 'RCP-2026-089', rentId: '', shopId: 'shp-4', ownerId: 'own-5', month: prevMonth, amount: 16490, method: 'Bank Transfer', date: `${prevMonth}-03`, status: 'Paid', notes: 'Previous month rent' },
      { id: 'pay-9', receiptNo: 'RCP-2026-090', rentId: '', shopId: 'shp-1', ownerId: 'own-1', month: prevMonth, amount: 7270, method: 'Bank Transfer', date: `${prevMonth}-04`, status: 'Paid', notes: 'Previous month rent' },
      { id: 'pay-10', receiptNo: 'RCP-2026-091', rentId: '', shopId: 'shp-5', ownerId: 'own-2', month: prevMonth, amount: 5940, method: 'Card', date: `${prevMonth}-05`, status: 'Paid', notes: 'Previous month rent' },
      { id: 'pay-11', receiptNo: 'RCP-2026-074', rentId: '', shopId: 'shp-4', ownerId: 'own-5', month: prev2Month, amount: 16490, method: 'Bank Transfer', date: `${prev2Month}-03`, status: 'Paid', notes: 'Cleared' },
      { id: 'pay-12', receiptNo: 'RCP-2026-075', rentId: '', shopId: 'shp-8', ownerId: 'own-3', month: prev2Month, amount: 5670, method: 'Bank Transfer', date: `${prev2Month}-05`, status: 'Paid', notes: 'Cleared' }
    ];

    const staff = [
      { id: 'stf-1', empCode: 'EMP-101', fullName: 'Imran Qureshi', role: 'Chief Security Officer', department: 'Security', shift: 'Morning', phone: '+1 (555) 901-1101', salary: 3400, joinDate: '2022-05-10', status: 'Active' },
      { id: 'stf-2', empCode: 'EMP-102', fullName: 'Sofia Rodriguez', role: 'HVAC Lead Technician', department: 'Technical & HVAC', shift: 'Morning', phone: '+1 (555) 901-1102', salary: 3900, joinDate: '2023-02-14', status: 'Active' },
      { id: 'stf-3', empCode: 'EMP-103', fullName: 'Liam O’Connor', role: 'Facilities Electrician', department: 'Technical & HVAC', shift: 'Evening', phone: '+1 (555) 901-1103', salary: 3200, joinDate: '2023-09-01', status: 'Active' },
      { id: 'stf-4', empCode: 'EMP-104', fullName: 'Hannah Kim', role: 'Guest Relations Lead', department: 'Customer Service', shift: 'Morning', phone: '+1 (555) 901-1104', salary: 2950, joinDate: '2024-01-20', status: 'Active' },
      { id: 'stf-5', empCode: 'EMP-105', fullName: 'Bilal Ahmed', role: 'Parking Operations Supervisor', department: 'Parking', shift: 'Evening', phone: '+1 (555) 901-1105', salary: 2700, joinDate: '2024-03-11', status: 'Active' },
      { id: 'stf-6', empCode: 'EMP-106', fullName: 'Grace Mensah', role: 'Housekeeping Supervisor', department: 'Housekeeping', shift: 'Morning', phone: '+1 (555) 901-1106', salary: 2600, joinDate: '2022-11-05', status: 'Active' },
      { id: 'stf-7', empCode: 'EMP-107', fullName: 'Victor Alvarez', role: 'Night Security Guard', department: 'Security', shift: 'Night', phone: '+1 (555) 901-1107', salary: 2350, joinDate: '2025-02-01', status: 'On Leave' }
    ];

    const parkingSlots = [
      { id: 'pk-1', slotCode: 'B1-01', zone: 'Basement 1', vehicleType: 'Car', status: 'Occupied', vehiclePlate: 'GCM-4821', driverName: 'R. Patel', entryTime: '10:15', hourlyRate: 4 },
      { id: 'pk-2', slotCode: 'B1-02', zone: 'Basement 1', vehicleType: 'SUV', status: 'Occupied', vehiclePlate: 'LX-9024', driverName: 'S. Mercer', entryTime: '11:40', hourlyRate: 5 },
      { id: 'pk-3', slotCode: 'B1-03', zone: 'Basement 1', vehicleType: 'Car', status: 'Available', vehiclePlate: '', driverName: '', entryTime: '', hourlyRate: 4 },
      { id: 'pk-4', slotCode: 'B1-04', zone: 'Basement 1', vehicleType: 'Car', status: 'Available', vehiclePlate: '', driverName: '', entryTime: '', hourlyRate: 4 },
      { id: 'pk-5', slotCode: 'B1-05', zone: 'Basement 1', vehicleType: 'Car', status: 'Occupied', vehiclePlate: 'KZT-319', driverName: 'A. Khan', entryTime: '13:05', hourlyRate: 4 },
      { id: 'pk-6', slotCode: 'B1-06', zone: 'Basement 1', vehicleType: 'Bike', status: 'Available', vehiclePlate: '', driverName: '', entryTime: '', hourlyRate: 2 },
      { id: 'pk-7', slotCode: 'B2-01', zone: 'Basement 2', vehicleType: 'Car', status: 'Occupied', vehiclePlate: 'TR-7712', driverName: 'M. Lopez', entryTime: '09:50', hourlyRate: 3 },
      { id: 'pk-8', slotCode: 'B2-02', zone: 'Basement 2', vehicleType: 'SUV', status: 'Available', vehiclePlate: '', driverName: '', entryTime: '', hourlyRate: 4 },
      { id: 'pk-9', slotCode: 'B2-03', zone: 'Basement 2', vehicleType: 'Car', status: 'Available', vehiclePlate: '', driverName: '', entryTime: '', hourlyRate: 3 },
      { id: 'pk-10', slotCode: 'B2-04', zone: 'Basement 2', vehicleType: 'Car', status: 'Reserved', vehiclePlate: 'MALL-EXEC', driverName: 'Tenant Reserve', entryTime: '08:00', hourlyRate: 3 },
      { id: 'pk-11', slotCode: 'VIP-01', zone: 'VIP Valet', vehicleType: 'SUV', status: 'Occupied', vehiclePlate: 'VIP-007', driverName: 'Z. Al-Fayed', entryTime: '14:10', hourlyRate: 10 },
      { id: 'pk-12', slotCode: 'VIP-02', zone: 'VIP Valet', vehicleType: 'Car', status: 'Available', vehiclePlate: '', driverName: '', entryTime: '', hourlyRate: 10 }
    ];

    const parkingLogs = [
      { id: 'pkl-1', ticketNo: 'PKT-901', slotCode: 'B1-03', zone: 'Basement 1', vehiclePlate: 'NYX-552', vehicleType: 'Car', entryTime: '09:10', exitTime: '12:10', durationHours: 3, fee: 12, paymentStatus: 'Paid' },
      { id: 'pkl-2', ticketNo: 'PKT-902', slotCode: 'VIP-02', zone: 'VIP Valet', vehiclePlate: 'LUX-880', vehicleType: 'SUV', entryTime: '10:00', exitTime: '12:30', durationHours: 2.5, fee: 25, paymentStatus: 'Paid' },
      { id: 'pkl-3', ticketNo: 'PKT-903', slotCode: 'B2-02', zone: 'Basement 2', vehiclePlate: 'BD-1140', vehicleType: 'Car', entryTime: '11:20', exitTime: '13:20', durationHours: 2, fee: 6, paymentStatus: 'Pending' }
    ];

    const maintenance = [
      { id: 'mnt-1', ticketNo: 'MNT-401', shopOrArea: 'GF-105 Velvet Bean Roastery', category: 'HVAC', priority: 'High', description: 'Chilled water valve pressure drop in auxiliary AC duct.', assignedStaffId: 'stf-2', reportedDate: getTodayISO(), cost: 420, status: 'In Progress' },
      { id: 'mnt-2', ticketNo: 'MNT-402', shopOrArea: '2F-308 Horizon Optical Suite', category: 'Electrical', priority: 'High', description: 'Main distribution breaker inspection before tenant fit-out.', assignedStaffId: 'stf-3', reportedDate: getTodayISO(), cost: 680, status: 'Open' },
      { id: 'mnt-3', ticketNo: 'MNT-403', shopOrArea: 'Central Atrium Escalator B', category: 'Elevator/Escalator', priority: 'Medium', description: 'Handrail tension sensor calibration & lubrication.', assignedStaffId: 'stf-2', reportedDate: `${curMonth}-01`, cost: 250, status: 'Resolved' },
      { id: 'mnt-4', ticketNo: 'MNT-404', shopOrArea: 'Food Court Restroom Wing', category: 'Plumbing', priority: 'Medium', description: 'Sensor faucet battery & seal replacement in bay 3.', assignedStaffId: 'stf-6', reportedDate: `${curMonth}-02`, cost: 145, status: 'Open' }
    ];

    const customers = [
      { id: 'cus-1', fullName: 'Claire Bennett', phone: '+1 (555) 310-4920', email: 'claire.bennett@mail.com', tier: 'Platinum', visitsCount: 42, totalSpent: 8450, feedbackType: 'Compliment', notes: 'Praised valet parking speed and atrium cleanliness.', status: 'Resolved', lastVisit: getTodayISO() },
      { id: 'cus-2', fullName: 'Rohan Malhotra', phone: '+1 (555) 482-1932', email: 'rohan.m@mail.com', tier: 'Gold', visitsCount: 19, totalSpent: 3920, feedbackType: 'Lost & Found', notes: 'Reported misplaced silver watch near Food Court seating.', status: 'Open', lastVisit: getTodayISO() },
      { id: 'cus-3', fullName: 'Amira Hassan', phone: '+1 (555) 774-6601', email: 'amira.h@mail.com', tier: 'Silver', visitsCount: 11, totalSpent: 1640, feedbackType: 'Inquiry', notes: 'Requested VIP mall membership card upgrade info.', status: 'Resolved', lastVisit: `${curMonth}-01` },
      { id: 'cus-4', fullName: 'Daniel Brooks', phone: '+1 (555) 629-0048', email: 'dbrooks@mail.com', tier: 'Regular', visitsCount: 4, totalSpent: 480, feedbackType: 'Complaint', notes: 'EV charger bay B1-05 signage was partially blocked.', status: 'Open', lastVisit: `${curMonth}-02` }
    ];

    return {
      shops,
      owners,
      rents,
      payments,
      staff,
      parkingSlots,
      parkingLogs,
      maintenance,
      customers
    };
  }

  let cache = null;

  function load() {
    if (cache) return cache;
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.shops) && Array.isArray(parsed.owners)) {
          cache = parsed;
          return cache;
        }
      }
    } catch (e) {
      console.warn('Failed to parse localStorage mall state, re-seeding:', e);
    }
    cache = buildSeedData();
    save(cache);
    return cache;
  }

  function save(data) {
    cache = data;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (e) {
      console.error('Failed to save to localStorage:', e);
    }
  }

  function resetDemoData() {
    cache = buildSeedData();
    save(cache);
    return cache;
  }

  function uid(prefix) {
    return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  }

  function getList(collection) {
    const db = load();
    return db[collection] || [];
  }

  function upsert(collection, item) {
    const db = load();
    const list = db[collection] || [];
    const idx = list.findIndex((x) => x.id === item.id);
    if (idx >= 0) {
      list[idx] = { ...list[idx], ...item };
    } else {
      list.unshift(item);
    }
    db[collection] = list;
    save(db);
    return item;
  }

  function remove(collection, id) {
    const db = load();
    db[collection] = (db[collection] || []).filter((x) => x.id !== id);
    save(db);
  }

  function findById(collection, id) {
    return getList(collection).find((x) => x.id === id) || null;
  }

  function formatCurrency(val) {
    const num = Number(val) || 0;
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0
    }).format(num);
  }

  function formatMoneyExact(val) {
    const num = Number(val) || 0;
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(num);
  }

  function escapeHTML(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function initials(name) {
    const parts = String(name || 'GC').trim().split(/\s+/);
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  function exportCSV(filename, headers, rows) {
    const csvCell = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const lines = [
      headers.map(csvCell).join(','),
      ...rows.map((r) => r.map(csvCell).join(','))
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  global.MallStore = {
    load,
    save,
    resetDemoData,
    uid,
    getList,
    upsert,
    remove,
    findById,
    formatCurrency,
    formatMoneyExact,
    escapeHTML,
    initials,
    exportCSV,
    getCurrentMonth,
    getOffsetMonth,
    getTodayISO
  };
})(window);
