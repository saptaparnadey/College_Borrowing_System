const DEMO_KEY = 'campus_shelf_demo_v1';

let appData = null;
let isDemoMode = false;
let selectedCategory = 'All';

function todayStr(offsetDays = 0) {
    const d = new Date();
    d.setDate(d.getDate() + offsetDays);
    return d.toISOString().split('T')[0];
}

function formatDate(val) {
    if (!val) return '-';
    return String(val).slice(0, 10);
}

function getDefaultDemoData() {
    return {
        departments: [
            { department_id: 1, department_name: 'Computer Science', building_name: 'Turing Block' },
            { department_id: 2, department_name: 'Electronics Engineering', building_name: 'Tesla Wing' },
            { department_id: 3, department_name: 'Mechanical Engineering', building_name: 'Newton Hall' },
            { department_id: 4, department_name: 'Physical Education', building_name: 'Campus Sports Complex' },
            { department_id: 5, department_name: 'Central Library', building_name: 'Knowledge Center' }
        ],
        categories: [
            { category_id: 1, category_name: 'Chargers', max_days: 3, late_fee_per_day: 20, color_tag: '#f59e0b' },
            { category_id: 2, category_name: 'Laptops', max_days: 7, late_fee_per_day: 100, color_tag: '#6366f1' },
            { category_id: 3, category_name: 'Bicycles', max_days: 2, late_fee_per_day: 50, color_tag: '#10b981' },
            { category_id: 4, category_name: 'Sports Equipment', max_days: 3, late_fee_per_day: 30, color_tag: '#ef4444' },
            { category_id: 5, category_name: 'Books', max_days: 14, late_fee_per_day: 10, color_tag: '#0ea5e9' },
            { category_id: 6, category_name: 'Projectors', max_days: 2, late_fee_per_day: 120, color_tag: '#8b5cf6' }
        ],
        borrowers: [
            { borrower_id: 1, college_code: 'STU-2026-01', full_name: 'Aarav Sharma', email: 'aarav.sharma@college.edu', phone: '9876543210', borrower_type: 'Student', department_id: 1, department_name: 'Computer Science' },
            { borrower_id: 2, college_code: 'STU-2026-02', full_name: 'Meera Nair', email: 'meera.nair@college.edu', phone: '9876543211', borrower_type: 'Student', department_id: 2, department_name: 'Electronics Engineering' },
            { borrower_id: 3, college_code: 'STU-2026-03', full_name: 'Rohan Verma', email: 'rohan.verma@college.edu', phone: '9876543212', borrower_type: 'Student', department_id: 3, department_name: 'Mechanical Engineering' },
            { borrower_id: 4, college_code: 'STF-2026-01', full_name: 'Prof. Kavita Rao', email: 'kavita.rao@college.edu', phone: '9876543213', borrower_type: 'Staff', department_id: 1, department_name: 'Computer Science' },
            { borrower_id: 5, college_code: 'STF-2026-02', full_name: 'Coach Vikram Singh', email: 'vikram.singh@college.edu', phone: '9876543214', borrower_type: 'Staff', department_id: 4, department_name: 'Physical Education' }
        ],
        items: [
            { item_id: 1, asset_tag: 'CHG-001', item_name: 'Anker 65W USB-C Charger', category_id: 1, category_name: 'Chargers', max_days: 3, late_fee_per_day: 20, color_tag: '#f59e0b', shelf_row: 1, item_condition: 'New', status: 'Available' },
            { item_id: 2, asset_tag: 'CHG-002', item_name: 'Apple MagSafe 96W Adapter', category_id: 1, category_name: 'Chargers', max_days: 3, late_fee_per_day: 20, color_tag: '#f59e0b', shelf_row: 1, item_condition: 'Good', status: 'Borrowed' },
            { item_id: 3, asset_tag: 'LAP-001', item_name: 'Dell Latitude 5440', category_id: 2, category_name: 'Laptops', max_days: 7, late_fee_per_day: 100, color_tag: '#6366f1', shelf_row: 1, item_condition: 'New', status: 'Available' },
            { item_id: 4, asset_tag: 'LAP-002', item_name: 'Lenovo ThinkPad E14', category_id: 2, category_name: 'Laptops', max_days: 7, late_fee_per_day: 100, color_tag: '#6366f1', shelf_row: 1, item_condition: 'Good', status: 'Borrowed' },
            { item_id: 5, asset_tag: 'BIC-001', item_name: 'Firefox Road Runner Bike', category_id: 3, category_name: 'Bicycles', max_days: 2, late_fee_per_day: 50, color_tag: '#10b981', shelf_row: 2, item_condition: 'Good', status: 'Available' },
            { item_id: 6, asset_tag: 'BIC-002', item_name: 'Hero Sprint Pro Bicycle', category_id: 3, category_name: 'Bicycles', max_days: 2, late_fee_per_day: 50, color_tag: '#10b981', shelf_row: 2, item_condition: 'Fair', status: 'Under Maintenance' },
            { item_id: 7, asset_tag: 'SPT-001', item_name: 'Yonex Badminton Kit', category_id: 4, category_name: 'Sports Equipment', max_days: 3, late_fee_per_day: 30, color_tag: '#ef4444', shelf_row: 2, item_condition: 'Good', status: 'Available' },
            { item_id: 8, asset_tag: 'SPT-002', item_name: 'Spalding Basketball', category_id: 4, category_name: 'Sports Equipment', max_days: 3, late_fee_per_day: 30, color_tag: '#ef4444', shelf_row: 2, item_condition: 'Good', status: 'Available' },
            { item_id: 9, asset_tag: 'BOK-001', item_name: 'Database System Concepts', category_id: 5, category_name: 'Books', max_days: 14, late_fee_per_day: 10, color_tag: '#0ea5e9', shelf_row: 3, item_condition: 'New', status: 'Available' },
            { item_id: 10, asset_tag: 'BOK-002', item_name: 'Clean Code Handbook', category_id: 5, category_name: 'Books', max_days: 14, late_fee_per_day: 10, color_tag: '#0ea5e9', shelf_row: 3, item_condition: 'Good', status: 'Available' },
            { item_id: 11, asset_tag: 'PRJ-001', item_name: 'Epson Portable HD Projector', category_id: 6, category_name: 'Projectors', max_days: 2, late_fee_per_day: 120, color_tag: '#8b5cf6', shelf_row: 3, item_condition: 'New', status: 'Available' },
            { item_id: 12, asset_tag: 'PRJ-002', item_name: 'BenQ Classroom Projector', category_id: 6, category_name: 'Projectors', max_days: 2, late_fee_per_day: 120, color_tag: '#8b5cf6', shelf_row: 3, item_condition: 'Good', status: 'Borrowed' }
        ],
        records: [
            { borrow_id: 1, item_id: 2, asset_tag: 'CHG-002', item_name: 'Apple MagSafe 96W Adapter', borrower_id: 1, full_name: 'Aarav Sharma', college_code: 'STU-2026-01', issue_date: todayStr(-2), expected_return_date: todayStr(1), actual_return_date: null, record_status: 'Active', penalty_amount: 0, payment_status: 'None' },
            { borrow_id: 2, item_id: 4, asset_tag: 'LAP-002', item_name: 'Lenovo ThinkPad E14', borrower_id: 2, full_name: 'Meera Nair', college_code: 'STU-2026-02', issue_date: todayStr(-10), expected_return_date: todayStr(-3), actual_return_date: null, record_status: 'Overdue', penalty_amount: 300, payment_status: 'Unpaid' },
            { borrow_id: 3, item_id: 12, asset_tag: 'PRJ-002', item_name: 'BenQ Classroom Projector', borrower_id: 4, full_name: 'Prof. Kavita Rao', college_code: 'STF-2026-01', issue_date: todayStr(-1), expected_return_date: todayStr(1), actual_return_date: null, record_status: 'Active', penalty_amount: 0, payment_status: 'None' },
            { borrow_id: 4, item_id: 10, asset_tag: 'BOK-002', item_name: 'Clean Code Handbook', borrower_id: 3, full_name: 'Rohan Verma', college_code: 'STU-2026-03', issue_date: todayStr(-20), expected_return_date: todayStr(-6), actual_return_date: todayStr(-3), record_status: 'Returned', penalty_amount: 30, payment_status: 'Unpaid' }
        ],
        penalties: [
            { penalty_id: 1, borrow_id: 4, item_name: 'Clean Code Handbook', full_name: 'Rohan Verma', days_late: 3, penalty_amount: 30, payment_status: 'Unpaid' },
            { penalty_id: 2, borrow_id: 2, item_name: 'Lenovo ThinkPad E14', full_name: 'Meera Nair', days_late: 3, penalty_amount: 300, payment_status: 'Unpaid' }
        ],
        maintenance: [
            { maintenance_id: 1, item_id: 6, asset_tag: 'BIC-002', item_name: 'Hero Sprint Pro Bicycle', issue_note: 'Rear brake cable replacement', start_date: todayStr(-4), end_date: null, maintenance_status: 'In Progress' }
        ]
    };
}

function loadDemoData() {
    const saved = localStorage.getItem(DEMO_KEY);
    if (saved) return JSON.parse(saved);
    const fresh = getDefaultDemoData();
    localStorage.setItem(DEMO_KEY, JSON.stringify(fresh));
    return fresh;
}

function saveDemoData() {
    localStorage.setItem(DEMO_KEY, JSON.stringify(appData));
}

function showToast(message) {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.classList.remove('hidden');
    setTimeout(() => toast.classList.add('hidden'), 2600);
}

async function fetchDashboard() {
    const badge = document.getElementById('dbStatus');
    try {
        const res = await fetch('/api/data');
        if (!res.ok) throw new Error('API unavailable');
        appData = await res.json();
        isDemoMode = false;
        badge.textContent = 'MySQL Connected';
        badge.className = 'status-pill status-online';
    } catch {
        appData = loadDemoData();
        isDemoMode = true;
        badge.textContent = 'Demo Mode (Static)';
        badge.className = 'status-pill status-demo';
    }
    renderAll();
}

function renderStats() {
    const items = appData.items;
    document.getElementById('statTotal').textContent = items.length;
    document.getElementById('statAvailable').textContent = items.filter(i => i.status === 'Available').length;
    document.getElementById('statBorrowed').textContent = items.filter(i => i.status === 'Borrowed').length;
    document.getElementById('statMaintenance').textContent = items.filter(i => i.status === 'Under Maintenance').length;
    const unpaid = appData.penalties.filter(p => p.payment_status === 'Unpaid').length;
    document.getElementById('statPenalties').textContent = unpaid;
}

function renderCategoryFilters() {
    const container = document.getElementById('categoryFilters');
    const names = ['All', ...appData.categories.map(c => c.category_name)];
    container.innerHTML = names.map(name => {
        const active = selectedCategory === name ? 'active' : '';
        return `<button class="chip ${active}" onclick="selectCategory('${name}')">${name}</button>`;
    }).join('');
}

function selectCategory(name) {
    selectedCategory = name;
    renderCategoryFilters();
    renderShelves();
}

function badgeClass(status) {
    if (status === 'Available' || status === 'Paid' || status === 'Completed') return 'badge-available';
    if (status === 'Borrowed' || status === 'Active') return 'badge-borrowed';
    if (status === 'Returned') return 'badge-returned';
    return 'badge-maintenance';
}

function renderShelves() {
    const search = document.getElementById('searchInput').value.trim().toLowerCase();
    const statusVal = document.getElementById('statusFilter').value;

    const filtered = appData.items.filter(item => {
        const matchesCat = selectedCategory === 'All' || item.category_name === selectedCategory;
        const matchesStatus = statusVal === 'All' || item.status === statusVal;
        const matchesText = item.item_name.toLowerCase().includes(search) || item.asset_tag.toLowerCase().includes(search);
        return matchesCat && matchesStatus && matchesText;
    });

    const container = document.getElementById('shelvesContainer');
    if (filtered.length === 0) {
        container.innerHTML = '<div class="empty-state">No items match your current filter.</div>';
        return;
    }

    const shelvesMap = {};
    filtered.forEach(item => {
        const row = item.shelf_row || 1;
        if (!shelvesMap[row]) shelvesMap[row] = [];
        shelvesMap[row].push(item);
    });

    const rows = Object.keys(shelvesMap).sort((a, b) => Number(a) - Number(b));
    container.innerHTML = rows.map(row => {
        const cards = shelvesMap[row].map(item => `
            <div class="item-card" style="border-top-color: ${item.color_tag || '#6366f1'}">
                <div>
                    <div class="item-top">
                        <span class="asset-tag">${item.asset_tag}</span>
                        <span class="badge ${badgeClass(item.status)}">${item.status}</span>
                    </div>
                    <h3 class="item-name" style="margin-top:8px;">${item.item_name}</h3>
                </div>
                <div class="item-meta">
                    <span>${item.category_name}</span>
                    <span>Cond: ${item.item_condition}</span>
                </div>
                <div>
                    ${item.status === 'Available'
                        ? `<button class="btn btn-primary btn-sm" style="width:100%" onclick="openBorrowModal(${item.item_id})">Borrow Item</button>`
                        : `<button class="btn btn-ghost btn-sm" style="width:100%" disabled>${item.status}</button>`
                    }
                </div>
            </div>
        `).join('');

        return `
            <div class="shelf-unit">
                <span class="shelf-label">Shelf Row ${row}</span>
                <div class="shelf-items">${cards}</div>
                <div class="shelf-plank"></div>
            </div>
        `;
    }).join('');
}

function renderHistory() {
    const tbody = document.getElementById('historyTableBody');
    tbody.innerHTML = appData.records.map(r => `
        <tr>
            <td>#${r.borrow_id}</td>
            <td><strong>${r.item_name}</strong><br><small>${r.asset_tag}</small></td>
            <td>${r.full_name}<br><small>${r.college_code}</small></td>
            <td>${formatDate(r.issue_date)}</td>
            <td>${formatDate(r.expected_return_date)}</td>
            <td>${formatDate(r.actual_return_date)}</td>
            <td><span class="badge ${badgeClass(r.record_status)}">${r.record_status}</span></td>
            <td>${Number(r.penalty_amount) > 0 ? `Rs. ${r.penalty_amount} (${r.payment_status})` : '-'}</td>
            <td>
                ${r.record_status !== 'Returned'
                    ? `<button class="btn btn-success btn-sm" onclick="returnItem(${r.borrow_id})">Return Item</button>`
                    : 'Completed'
                }
            </td>
        </tr>
    `).join('');
}

function renderBorrowers() {
    const tbody = document.getElementById('borrowersTableBody');
    tbody.innerHTML = appData.borrowers.map(b => `
        <tr>
            <td><strong>${b.college_code}</strong></td>
            <td>${b.full_name}</td>
            <td><span class="badge ${b.borrower_type === 'Staff' ? 'badge-returned' : 'badge-available'}">${b.borrower_type}</span></td>
            <td>${b.department_name}</td>
            <td>${b.email}</td>
            <td>${b.phone}</td>
        </tr>
    `).join('');
}

function renderPenaltiesAndMaintenance() {
    const pBody = document.getElementById('penaltiesTableBody');
    pBody.innerHTML = appData.penalties.map(p => `
        <tr>
            <td>${p.full_name}</td>
            <td>${p.item_name}</td>
            <td>${p.days_late}</td>
            <td>Rs. ${p.penalty_amount}</td>
            <td><span class="badge ${badgeClass(p.payment_status)}">${p.payment_status}</span></td>
            <td>
                ${p.payment_status === 'Unpaid'
                    ? `<button class="btn btn-primary btn-sm" onclick="payPenalty(${p.penalty_id})">Mark Paid</button>`
                    : 'Settled'
                }
            </td>
        </tr>
    `).join('');

    const mBody = document.getElementById('maintenanceTableBody');
    mBody.innerHTML = appData.maintenance.map(m => `
        <tr>
            <td>${m.item_name}</td>
            <td>${m.issue_note}</td>
            <td>${formatDate(m.start_date)}</td>
            <td><span class="badge ${badgeClass(m.maintenance_status)}">${m.maintenance_status}</span></td>
            <td>
                ${m.maintenance_status === 'In Progress'
                    ? `<button class="btn btn-success btn-sm" onclick="completeMaintenance(${m.maintenance_id})">Mark Ready</button>`
                    : 'Resolved'
                }
            </td>
        </tr>
    `).join('');
}

function populateSelects() {
    document.getElementById('borrowerSelect').innerHTML = appData.borrowers.map(b =>
        `<option value="${b.borrower_id}">${b.full_name} (${b.college_code} - ${b.borrower_type})</option>`
    ).join('');

    document.getElementById('newItemCategory').innerHTML = appData.categories.map(c =>
        `<option value="${c.category_id}">${c.category_name}</option>`
    ).join('');

    document.getElementById('newDepartmentId').innerHTML = appData.departments.map(d =>
        `<option value="${d.department_id}">${d.department_name}</option>`
    ).join('');

    const availableItems = appData.items.filter(i => i.status === 'Available');
    document.getElementById('maintenanceItemSelect').innerHTML = availableItems.map(i =>
        `<option value="${i.item_id}">${i.asset_tag} - ${i.item_name}</option>`
    ).join('');
}

function renderAll() {
    renderStats();
    renderCategoryFilters();
    renderShelves();
    renderHistory();
    renderBorrowers();
    renderPenaltiesAndMaintenance();
    populateSelects();
}

function openModal(id) {
    document.getElementById(id).classList.remove('hidden');
}

function closeModal(id) {
    document.getElementById(id).classList.add('hidden');
}

function openBorrowModal(itemId) {
    const item = appData.items.find(i => i.item_id === itemId);
    if (!item) return;
    document.getElementById('borrowItemId').value = item.item_id;
    document.getElementById('borrowItemTitle').textContent = `${item.asset_tag} — ${item.item_name}`;
    document.getElementById('issueDateInput').value = todayStr(0);
    document.getElementById('expectedDateInput').value = todayStr(item.max_days || 3);
    openModal('borrowModal');
}

async function postApi(url, body, demoHandler) {
    if (isDemoMode) {
        demoHandler();
        saveDemoData();
        renderAll();
        return;
    }
    const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body || {})
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Action failed');
    await fetchDashboard();
}

async function returnItem(borrowId) {
    try {
        await postApi(`/api/return/${borrowId}`, {}, () => {
            const rec = appData.records.find(r => r.borrow_id === borrowId);
            if (!rec) return;
            rec.actual_return_date = todayStr(0);
            rec.record_status = 'Returned';
            const item = appData.items.find(i => i.item_id === rec.item_id);
            if (item) item.status = 'Available';

            const diffMs = new Date(rec.actual_return_date) - new Date(formatDate(rec.expected_return_date));
            const daysLate = Math.max(Math.floor(diffMs / 86400000), 0);
            if (daysLate > 0 && item) {
                const amount = daysLate * Number(item.late_fee_per_day);
                rec.penalty_amount = amount;
                rec.payment_status = 'Unpaid';
                appData.penalties.unshift({
                    penalty_id: Date.now(),
                    borrow_id: borrowId,
                    item_name: item.item_name,
                    full_name: rec.full_name,
                    days_late: daysLate,
                    penalty_amount: amount,
                    payment_status: 'Unpaid'
                });
            }
        });
        showToast('Item returned successfully');
    } catch (err) {
        showToast(err.message);
    }
}

async function payPenalty(penaltyId) {
    try {
        await postApi(`/api/penalties/${penaltyId}/pay`, {}, () => {
            const pen = appData.penalties.find(p => p.penalty_id === penaltyId);
            if (pen) pen.payment_status = 'Paid';
            const rec = appData.records.find(r => r.borrow_id === pen.borrow_id);
            if (rec) rec.payment_status = 'Paid';
        });
        showToast('Penalty marked as paid');
    } catch (err) {
        showToast(err.message);
    }
}

async function completeMaintenance(maintenanceId) {
    try {
        await postApi(`/api/maintenance/${maintenanceId}/complete`, {}, () => {
            const log = appData.maintenance.find(m => m.maintenance_id === maintenanceId);
            if (!log) return;
            log.maintenance_status = 'Completed';
            log.end_date = todayStr(0);
            const item = appData.items.find(i => i.item_id === log.item_id);
            if (item) item.status = 'Available';
        });
        showToast('Item is back on shelf');
    } catch (err) {
        showToast(err.message);
    }
}

document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
        btn.classList.add('active');
        document.getElementById(`tab-${btn.dataset.tab}`).classList.add('active');
    });
});

document.querySelectorAll('[data-close]').forEach(el => {
    el.addEventListener('click', () => closeModal(el.dataset.close));
});

document.getElementById('searchInput').addEventListener('input', renderShelves);
document.getElementById('statusFilter').addEventListener('change', renderShelves);
document.getElementById('openAddItemBtn').addEventListener('click', () => openModal('addItemModal'));
document.getElementById('openAddBorrowerBtn').addEventListener('click', () => openModal('addBorrowerModal'));
document.getElementById('openMaintenanceBtn').addEventListener('click', () => openModal('maintenanceModal'));

document.getElementById('borrowForm').addEventListener('submit', async e => {
    e.preventDefault();
    const itemId = Number(document.getElementById('borrowItemId').value);
    const borrowerId = Number(document.getElementById('borrowerSelect').value);
    const issueDate = document.getElementById('issueDateInput').value;
    const expectedDate = document.getElementById('expectedDateInput').value;

    try {
        await postApi('/api/borrow', {
            item_id: itemId,
            borrower_id: borrowerId,
            issue_date: issueDate,
            expected_return_date: expectedDate
        }, () => {
            const item = appData.items.find(i => i.item_id === itemId);
            const borrower = appData.borrowers.find(b => b.borrower_id === borrowerId);
            if (item) item.status = 'Borrowed';
            appData.records.unshift({
                borrow_id: appData.records.length + 1,
                item_id: itemId,
                asset_tag: item.asset_tag,
                item_name: item.item_name,
                borrower_id: borrowerId,
                full_name: borrower.full_name,
                college_code: borrower.college_code,
                issue_date: issueDate,
                expected_return_date: expectedDate,
                actual_return_date: null,
                record_status: 'Active',
                penalty_amount: 0,
                payment_status: 'None'
            });
        });
        closeModal('borrowModal');
        showToast('Item borrowed successfully');
    } catch (err) {
        showToast(err.message);
    }
});

document.getElementById('addItemForm').addEventListener('submit', async e => {
    e.preventDefault();
    const body = {
        asset_tag: document.getElementById('newAssetTag').value,
        item_name: document.getElementById('newItemName').value,
        category_id: Number(document.getElementById('newItemCategory').value),
        shelf_row: Number(document.getElementById('newShelfRow').value),
        item_condition: document.getElementById('newItemCondition').value
    };
    try {
        await postApi('/api/items', body, () => {
            const cat = appData.categories.find(c => c.category_id === body.category_id);
            appData.items.push({
                item_id: Date.now(),
                ...body,
                category_name: cat.category_name,
                max_days: cat.max_days,
                late_fee_per_day: cat.late_fee_per_day,
                color_tag: cat.color_tag,
                status: 'Available'
            });
        });
        e.target.reset();
        closeModal('addItemModal');
        showToast('Item added to shelf');
    } catch (err) {
        showToast(err.message);
    }
});

document.getElementById('addBorrowerForm').addEventListener('submit', async e => {
    e.preventDefault();
    const body = {
        college_code: document.getElementById('newCollegeCode').value,
        full_name: document.getElementById('newFullName').value,
        email: document.getElementById('newEmail').value,
        phone: document.getElementById('newPhone').value,
        borrower_type: document.getElementById('newBorrowerType').value,
        department_id: Number(document.getElementById('newDepartmentId').value)
    };
    try {
        await postApi('/api/borrowers', body, () => {
            const dept = appData.departments.find(d => d.department_id === body.department_id);
            appData.borrowers.unshift({
                borrower_id: Date.now(),
                ...body,
                department_name: dept.department_name
            });
        });
        e.target.reset();
        closeModal('addBorrowerModal');
        showToast('Borrower registered');
    } catch (err) {
        showToast(err.message);
    }
});

document.getElementById('maintenanceForm').addEventListener('submit', async e => {
    e.preventDefault();
    const body = {
        item_id: Number(document.getElementById('maintenanceItemSelect').value),
        issue_note: document.getElementById('maintenanceNoteInput').value
    };
    try {
        await postApi('/api/maintenance', body, () => {
            const item = appData.items.find(i => i.item_id === body.item_id);
            if (item) item.status = 'Under Maintenance';
            appData.maintenance.unshift({
                maintenance_id: Date.now(),
                item_id: body.item_id,
                asset_tag: item.asset_tag,
                item_name: item.item_name,
                issue_note: body.issue_note,
                start_date: todayStr(0),
                end_date: null,
                maintenance_status: 'In Progress'
            });
        });
        e.target.reset();
        closeModal('maintenanceModal');
        showToast('Item moved to maintenance');
    } catch (err) {
        showToast(err.message);
    }
});

fetchDashboard();
