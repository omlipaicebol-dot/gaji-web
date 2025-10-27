// Data Storage
let karyawanData = JSON.parse(localStorage.getItem('karyawanData')) || [];
let gajiData = JSON.parse(localStorage.getItem('gajiData')) || [];

// Initialize
document.addEventListener('DOMContentLoaded', function() {
    initializeNavigation();
    initializeSidebar();
    loadKaryawanData();
    loadGajiData();
    updateStats();
    updateSelectKaryawan();
    setDefaultPeriode();
    loadRecentActivity();
    
    // Auto-update calculation display
    const calcInputs = ['tunjanganTransport', 'tunjanganMakan', 'bonus', 'potongan'];
    calcInputs.forEach(id => {
        const element = document.getElementById(id);
        if (element) {
            element.addEventListener('input', updateCalculationDisplay);
        }
    });
});

// Navigation
function initializeNavigation() {
    const menuItems = document.querySelectorAll('.menu-item');
    
    menuItems.forEach(item => {
        item.addEventListener('click', function(e) {
            e.preventDefault();
            
            // Remove active class
            menuItems.forEach(i => i.classList.remove('active'));
            this.classList.add('active');
            
            // Hide all pages
            document.querySelectorAll('.content-page').forEach(page => {
                page.classList.remove('active');
            });
            
            // Show selected page
            const page = this.getAttribute('data-page');
            document.getElementById(page).classList.add('active');
            
            // Update breadcrumb
            const pageTitle = this.querySelector('span').textContent;
            document.getElementById('breadcrumbText').textContent = pageTitle;
            
            // Reload data if needed
            if (page === 'employees') {
                loadKaryawanData();
            } else if (page === 'reports') {
                loadLaporanData();
            }
        });
    });
}

// Sidebar Toggle
function initializeSidebar() {
    const sidebar = document.getElementById('sidebar');
    const sidebarToggle = document.getElementById('sidebarToggle');
    const mobileToggle = document.getElementById('mobileToggle');
    
    if (sidebarToggle) {
        sidebarToggle.addEventListener('click', () => {
            sidebar.classList.toggle('collapsed');
        });
    }
    
    if (mobileToggle) {
        mobileToggle.addEventListener('click', () => {
            sidebar.classList.toggle('active');
        });
    }
    
    // Close sidebar on mobile when clicking outside
    document.addEventListener('click', (e) => {
        if (window.innerWidth <= 768) {
            if (!sidebar.contains(e.target) && !mobileToggle.contains(e.target)) {
                sidebar.classList.remove('active');
            }
        }
    });
}

// Navigate To Page
function navigateTo(pageName) {
    const menuItem = document.querySelector(`[data-page="${pageName}"]`);
    if (menuItem) {
        menuItem.click();
    }
}

// Set Default Periode
function setDefaultPeriode() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const defaultPeriode = `${year}-${month}`;
    
    const periodeInput = document.getElementById('periode');
    const filterPeriodeInput = document.getElementById('filterPeriode');
    
    if (periodeInput) periodeInput.value = defaultPeriode;
    if (filterPeriodeInput) filterPeriodeInput.value = defaultPeriode;
}

// Update Statistics
function updateStats() {
    const totalKaryawan = karyawanData.filter(k => k.status === 'Aktif').length;
    const now = new Date();
    const currentPeriode = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    
    const gajiPeriodeIni = gajiData.filter(g => g.periode === currentPeriode);
    const totalGaji = gajiPeriodeIni.reduce((sum, g) => sum + g.gajiBersih, 0);
    const rataGaji = gajiPeriodeIni.length > 0 ? totalGaji / gajiPeriodeIni.length : 0;
    
    const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 
                        'July', 'August', 'September', 'October', 'November', 'December'];
    const bulanText = `${monthNames[now.getMonth()]} ${now.getFullYear()}`;
    
    const totalKaryawanEl = document.getElementById('totalKaryawan');
    const totalGajiEl = document.getElementById('totalGaji');
    const rataGajiEl = document.getElementById('rataGaji');
    const bulanIniEl = document.getElementById('bulanIni');
    
    if (totalKaryawanEl) totalKaryawanEl.textContent = totalKaryawan;
    if (totalGajiEl) totalGajiEl.textContent = formatRupiah(totalGaji);
    if (rataGajiEl) rataGajiEl.textContent = formatRupiah(rataGaji);
    if (bulanIniEl) bulanIniEl.textContent = bulanText;
}

// Format Rupiah
function formatRupiah(angka) {
    const number = parseFloat(angka);
    if (isNaN(number)) return 'Rp 0';
    
    return 'Rp ' + number.toFixed(0).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

// Load Recent Activity
function loadRecentActivity() {
    const activityList = document.getElementById('recentActivity');
    if (!activityList) return;
    
    const recentGaji = gajiData.slice(-5).reverse();
    
    if (recentGaji.length === 0) {
        activityList.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-inbox"></i>
                <h3>No Recent Activity</h3>
                <p>Activity will appear here once you start processing payroll</p>
            </div>
        `;
        return;
    }
    
    activityList.innerHTML = recentGaji.map(gaji => {
        const date = new Date(gaji.tanggalInput);
        const timeAgo = getTimeAgo(date);
        
        return `
            <div class="activity-item">
                <div class="activity-icon success">
                    <i class="fas fa-check-circle"></i>
                </div>
                <div class="activity-content">
                    <h4>Salary processed for ${gaji.nama}</h4>
                    <p>Net salary: ${formatRupiah(gaji.gajiBersih)}</p>
                </div>
                <span class="activity-time">${timeAgo}</span>
            </div>
        `;
    }).join('');
}

// Get Time Ago
function getTimeAgo(date) {
    const seconds = Math.floor((new Date() - date) / 1000);
    
    let interval = Math.floor(seconds / 31536000);
    if (interval > 1) return interval + ' years ago';
    
    interval = Math.floor(seconds / 2592000);
    if (interval > 1) return interval + ' months ago';
    
    interval = Math.floor(seconds / 86400);
    if (interval > 1) return interval + ' days ago';
    
    interval = Math.floor(seconds / 3600);
    if (interval > 1) return interval + ' hours ago';
    
    interval = Math.floor(seconds / 60);
    if (interval > 1) return interval + ' minutes ago';
    
    return 'Just now';
}

// Modal Functions
function showAddModal() {
    const modal = document.getElementById('karyawanModal');
    modal.classList.add('show');
    document.getElementById('modalTitle').textContent = 'Add New Employee';
    document.getElementById('karyawanForm').reset();
    document.getElementById('editIndex').value = '';
    
    // Set default status to Active
    const statusRadio = document.querySelector('input[name="status"][value="Aktif"]');
    if (statusRadio) statusRadio.checked = true;
}

function closeModal() {
    const modal = document.getElementById('karyawanModal');
    modal.classList.remove('show');
}

// Karyawan Form Submit
document.getElementById('karyawanForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const statusRadio = document.querySelector('input[name="status"]:checked');
    
    const karyawan = {
        nik: document.getElementById('nik').value,
        nama: document.getElementById('nama').value,
        jabatan: document.getElementById('jabatan').value,
        gajiPokok: parseFloat(document.getElementById('gajiPokokInput').value),
        status: statusRadio ? statusRadio.value : 'Aktif'
    };
    
    const editIndex = document.getElementById('editIndex').value;
    
    if (editIndex !== '') {
        karyawanData[editIndex] = karyawan;
        showToast('Success', 'Employee data updated successfully!', 'success');
    } else {
        karyawanData.push(karyawan);
        showToast('Success', 'New employee added successfully!', 'success');
    }
    
    localStorage.setItem('karyawanData', JSON.stringify(karyawanData));
    loadKaryawanData();
    updateStats();
    updateSelectKaryawan();
    loadRecentActivity();
    closeModal();
});

// Load Karyawan Data
function loadKaryawanData() {
    const tbody = document.getElementById('karyawanTableBody');
    if (!tbody) return;
    
    tbody.innerHTML = '';
    
    if (karyawanData.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="7" style="text-align: center; padding: 3rem;">
                    <div class="empty-state">
                        <i class="fas fa-users"></i>
                        <h3>No Employees Yet</h3>
                        <p>Start by adding your first employee</p>
                    </div>
                </td>
            </tr>
        `;
        return;
    }
    
    karyawanData.forEach((karyawan, index) => {
        const row = `
            <tr>
                <td><input type="checkbox"></td>
                <td><strong>${karyawan.nik}</strong></td>
                <td>${karyawan.nama}</td>
                <td>${karyawan.jabatan}</td>
                <td>${formatRupiah(karyawan.gajiPokok)}</td>
                <td>
                    <span class="status-badge ${karyawan.status === 'Aktif' ? 'status-active' : 'status-inactive'}">
                        ${karyawan.status}
                    </span>
                </td>
                <td>
                    <div class="table-actions">
                        <button class="btn-table btn-table-primary" onclick="editKaryawan(${index})" title="Edit">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="btn-table btn-table-danger" onclick="deleteKaryawan(${index})" title="Delete">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </td>
            </tr>
        `;
        tbody.innerHTML += row;
    });
}

// Edit Karyawan
function editKaryawan(index) {
    const karyawan = karyawanData[index];
    
    document.getElementById('modalTitle').textContent = 'Edit Employee';
    document.getElementById('editIndex').value = index;
    document.getElementById('nik').value = karyawan.nik;
    document.getElementById('nama').value = karyawan.nama;
    document.getElementById('jabatan').value = karyawan.jabatan;
    document.getElementById('gajiPokokInput').value = karyawan.gajiPokok;
    
    const statusRadio = document.querySelector(`input[name="status"][value="${karyawan.status}"]`);
    if (statusRadio) statusRadio.checked = true;
    
    document.getElementById('karyawanModal').classList.add('show');
}

// Delete Karyawan
function deleteKaryawan(index) {
    if (confirm('Are you sure you want to delete this employee?')) {
        karyawanData.splice(index, 1);
        localStorage.setItem('karyawanData', JSON.stringify(karyawanData));
        loadKaryawanData();
        updateStats();
        updateSelectKaryawan();
        showToast('Success', 'Employee deleted successfully!', 'success');
    }
}

// Update Select Karyawan
function updateSelectKaryawan() {
    const select = document.getElementById('selectKaryawan');
    if (!select) return;
    
    select.innerHTML = '<option value="">Choose an employee...</option>';
    
    karyawanData.filter(k => k.status === 'Aktif').forEach((karyawan, index) => {
        const option = document.createElement('option');
        option.value = index;
        option.textContent = `${karyawan.nik} - ${karyawan.nama}`;
        select.appendChild(option);
    });
}

// Select Karyawan Change
document.getElementById('selectKaryawan').addEventListener('change', function() {
    const index = this.value;
    
    if (index !== '') {
        const karyawan = karyawanData[index];
        document.getElementById('gajiPokok').value = formatRupiah(karyawan.gajiPokok);
        updateCalculationDisplay();
    } else {
        document.getElementById('gajiPokok').value = '';
        resetCalculationDisplay();
    }
});

// Update Calculation Display
function updateCalculationDisplay() {
    const gajiPokokStr = document.getElementById('gajiPokok').value;
    const gajiPokok = parseFloat(gajiPokokStr.replace(/[^0-9]/g, '')) || 0;
    const tunjanganTransport = parseFloat(document.getElementById('tunjanganTransport').value) || 0;
    const tunjanganMakan = parseFloat(document.getElementById('tunjanganMakan').value) || 0;
    const bonus = parseFloat(document.getElementById('bonus').value) || 0;
    const potongan = parseFloat(document.getElementById('potongan').value) || 0;
    
    document.getElementById('displayGajiPokok').textContent = formatRupiah(gajiPokok);
    document.getElementById('displayTransport').textContent = formatRupiah(tunjanganTransport);
    document.getElementById('displayMakan').textContent = formatRupiah(tunjanganMakan);
    document.getElementById('displayBonus').textContent = formatRupiah(bonus);
    document.getElementById('displayPotongan').textContent = formatRupiah(potongan);
}

// Reset Calculation Display
function resetCalculationDisplay() {
    document.getElementById('displayGajiPokok').textContent = 'Rp 0';
    document.getElementById('displayTransport').textContent = 'Rp 0';
    document.getElementById('displayMakan').textContent = 'Rp 0';
    document.getElementById('displayBonus').textContent = 'Rp 0';
    document.getElementById('displayPotongan').textContent = 'Rp 0';
    document.getElementById('totalGajiBersih').textContent = 'Rp 0';
}

// Hitung Gaji
function hitungGaji() {
    const gajiPokok = parseFloat(document.getElementById('gajiPokok').value.replace(/[^0-9]/g, '')) || 0;
    const tunjanganTransport = parseFloat(document.getElementById('tunjanganTransport').value) || 0;
    const tunjanganMakan = parseFloat(document.getElementById('tunjanganMakan').value) || 0;
    const bonus = parseFloat(document.getElementById('bonus').value) || 0;
    const potongan = parseFloat(document.getElementById('potongan').value) || 0;
    
    const totalTunjangan = tunjanganTransport + tunjanganMakan + bonus;
    const gajiBersih = gajiPokok + totalTunjangan - potongan;
    
    document.getElementById('totalGajiBersih').textContent = formatRupiah(gajiBersih);
    updateCalculationDisplay();
}

// Gaji Form Submit
document.getElementById('gajiForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const selectKaryawan = document.getElementById('selectKaryawan');
    const index = selectKaryawan.value;
    
    if (index === '') {
        showToast('Error', 'Please select an employee first!', 'error');
        return;
    }
    
    const karyawan = karyawanData[index];
    const gajiPokok = parseFloat(document.getElementById('gajiPokok').value.replace(/[^0-9]/g, '')) || 0;
    const tunjanganTransport = parseFloat(document.getElementById('tunjanganTransport').value) || 0;
    const tunjanganMakan = parseFloat(document.getElementById('tunjanganMakan').value) || 0;
    const bonus = parseFloat(document.getElementById('bonus').value) || 0;
    const potongan = parseFloat(document.getElementById('potongan').value) || 0;
    const hariKerja = parseInt(document.getElementById('hariKerja').value) || 22;
    const periode = document.getElementById('periode').value;
    
    const totalTunjangan = tunjanganTransport + tunjanganMakan + bonus;
    const gajiBersih = gajiPokok + totalTunjangan - potongan;
    
    const dataGaji = {
        periode: periode,
        nik: karyawan.nik,
        nama: karyawan.nama,
        jabatan: karyawan.jabatan,
        gajiPokok: gajiPokok,
        tunjanganTransport: tunjanganTransport,
        tunjanganMakan: tunjanganMakan,
        bonus: bonus,
        totalTunjangan: totalTunjangan,
        potongan: potongan,
        hariKerja: hariKerja,
        gajiBersih: gajiBersih,
        tanggalInput: new Date().toISOString()
    };
    
    const existingIndex = gajiData.findIndex(g => g.periode === periode && g.nik === karyawan.nik);
    
    if (existingIndex !== -1) {
        if (confirm('Salary data for this period already exists. Do you want to update it?')) {
            gajiData[existingIndex] = dataGaji;
            showToast('Success', 'Salary data updated successfully!', 'success');
        } else {
            return;
        }
    } else {
        gajiData.push(dataGaji);
        showToast('Success', 'Salary data saved successfully!', 'success');
    }
    
    localStorage.setItem('gajiData', JSON.stringify(gajiData));
    updateStats();
    loadRecentActivity();
    this.reset();
    setDefaultPeriode();
    resetCalculationDisplay();
});

// Load Gaji Data
function loadGajiData() {
    gajiData = JSON.parse(localStorage.getItem('gajiData')) || [];
}

// Load Laporan Data
function loadLaporanData(filterPeriode = null) {
    const tbody = document.getElementById('laporanTableBody');
    if (!tbody) return;
    
    tbody.innerHTML = '';
    
    let filteredData = gajiData;
    
    if (filterPeriode) {
        filteredData = gajiData.filter(g => g.periode === filterPeriode);
    }
    
    if (filteredData.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="9" style="text-align: center; padding: 3rem;">
                    <div class="empty-state">
                        <i class="fas fa-file-alt"></i>
                        <h3>No Payroll Records</h3>
                        <p>Payroll records will appear here once you process salaries</p>
                    </div>
                </td>
            </tr>
        `;
        return;
    }
    
    filteredData.sort((a, b) => new Date(b.tanggalInput) - new Date(a.tanggalInput));
    
    filteredData.forEach((gaji, index) => {
        const [year, month] = gaji.periode.split('-');
        const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 
                           'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        const periodeText = `${monthNames[parseInt(month) - 1]} ${year}`;
        
        const row = `
            <tr>
                <td>${index + 1}</td>
                <td><strong>${periodeText}</strong></td>
                <td>${gaji.nik}</td>
                <td>${gaji.nama}</td>
                <td>${formatRupiah(gaji.gajiPokok)}</td>
                <td>${formatRupiah(gaji.totalTunjangan)}</td>
                <td>${formatRupiah(gaji.potongan)}</td>
                <td><strong style="color: var(--success);">${formatRupiah(gaji.gajiBersih)}</strong></td>
                <td>
                    <div class="table-actions">
                        <button class="btn-table btn-table-success" onclick="viewDetailGaji(${gajiData.indexOf(gaji)})" title="View Details">
                            <i class="fas fa-eye"></i>
                        </button>
                        <button class="btn-table btn-table-danger" onclick="deleteGaji(${gajiData.indexOf(gaji)})" title="Delete">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </td>
            </tr>
        `;
        tbody.innerHTML += row;
    });
}

// Filter Laporan
function filterLaporan() {
    const periode = document.getElementById('filterPeriode').value;
    if (periode) {
        loadLaporanData(periode);
        showToast('Success', 'Filter applied successfully!', 'success');
    } else {
        loadLaporanData();
    }
}

// View Detail Gaji
function viewDetailGaji(index) {
    const gaji = gajiData[index];
    const [year, month] = gaji.periode.split('-');
    const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 
                       'July', 'August', 'September', 'October', 'November', 'December'];
    const periodeText = `${monthNames[parseInt(month) - 1]} ${year}`;
    
    const detail = `
═══════════════════════════════════════════════
               SALARY SLIP
═══════════════════════════════════════════════

Period       : ${periodeText}
Employee ID  : ${gaji.nik}
Name         : ${gaji.nama}
Position     : ${gaji.jabatan}
Working Days : ${gaji.hariKerja} days

───────────────────────────────────────────────
EARNINGS
───────────────────────────────────────────────
Base Salary            : ${formatRupiah(gaji.gajiPokok)}
Transport Allowance    : ${formatRupiah(gaji.tunjanganTransport)}
Meal Allowance         : ${formatRupiah(gaji.tunjanganMakan)}
Bonus                  : ${formatRupiah(gaji.bonus)}

Total Allowances       : ${formatRupiah(gaji.totalTunjangan)}

───────────────────────────────────────────────
DEDUCTIONS
───────────────────────────────────────────────
Total Deductions       : ${formatRupiah(gaji.potongan)}

═══════════════════════════════════════════════
NET SALARY             : ${formatRupiah(gaji.gajiBersih)}
═══════════════════════════════════════════════
    `;
    
    alert(detail);
}

// Delete Gaji
function deleteGaji(index) {
    if (confirm('Are you sure you want to delete this payroll record?')) {
        gajiData.splice(index, 1);
        localStorage.setItem('gajiData', JSON.stringify(gajiData));
        loadLaporanData();
        updateStats();
        loadRecentActivity();
        showToast('Success', 'Payroll record deleted successfully!', 'success');
    }
}

// Export to Excel (CSV)
function exportToExcel() {
    if (gajiData.length === 0) {
        showToast('Error', 'No data to export!', 'error');
        return;
    }
    
    let csv = 'Period,Employee ID,Name,Position,Base Salary,Transport Allowance,Meal Allowance,Bonus,Total Allowances,Deductions,Net Salary,Working Days\n';
    
    gajiData.forEach(gaji => {
        csv += `${gaji.periode},${gaji.nik},"${gaji.nama}",${gaji.jabatan},${gaji.gajiPokok},${gaji.tunjanganTransport},${gaji.tunjanganMakan},${gaji.bonus},${gaji.totalTunjangan},${gaji.potongan},${gaji.gajiBersih},${gaji.hariKerja}\n`;
    });
    
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.setAttribute('hidden', '');
    a.setAttribute('href', url);
    a.setAttribute('download', `payroll_report_${new Date().getTime()}.csv`);
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    
    showToast('Success', 'Data exported successfully!', 'success');
}

// Clear All Data
function clearAllData() {
    if (confirm('⚠️ WARNING: This will delete ALL data permanently!\n\nAre you absolutely sure?')) {
        if (confirm('Last chance! This action cannot be undone. Continue?')) {
            localStorage.removeItem('karyawanData');
            localStorage.removeItem('gajiData');
            karyawanData = [];
            gajiData = [];
            
            loadKaryawanData();
            loadLaporanData();
            updateStats();
            updateSelectKaryawan();
            loadRecentActivity();
            
            showToast('Success', 'All data has been cleared!', 'success');
        }
    }
}

// Show Toast Notification
function showToast(title, message, type = 'success') {
    // Remove existing toast
    const existingToast = document.querySelector('.toast');
    if (existingToast) {
        existingToast.remove();
    }
    
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    let icon = 'fa-check-circle';
    if (type === 'error') icon = 'fa-exclamation-circle';
    if (type === 'warning') icon = 'fa-exclamation-triangle';
    
    toast.innerHTML = `
        <div class="toast-content">
            <i class="fas ${icon} toast-icon"></i>
            <div class="toast-message">
                <h4>${title}</h4>
                <p>${message}</p>
            </div>
        </div>
    `;
    
    document.body.appendChild(toast);
    
    // Auto remove after 4 seconds
    setTimeout(() => {
        toast.style.animation = 'slideInRight 0.3s ease reverse';
        setTimeout(() => {
            toast.remove();
        }, 300);
    }, 4000);
}

// Search Employee
const searchEmployee = document.getElementById('searchEmployee');
if (searchEmployee) {
    searchEmployee.addEventListener('input', function(e) {
        const searchTerm = e.target.value.toLowerCase();
        const rows = document.querySelectorAll('#karyawanTableBody tr');
        
        rows.forEach(row => {
            const text = row.textContent.toLowerCase();
            row.style.display = text.includes(searchTerm) ? '' : 'none';
        });
    });
}

// Add Sample Data (for demonstration)
function addSampleData() {
    if (karyawanData.length === 0) {
        karyawanData = [
            {
                nik: 'EMP001',
                nama: 'John Anderson',
                jabatan: 'Director',
                gajiPokok: 15000000,
                status: 'Aktif'
            },
            {
                nik: 'EMP002',
                nama: 'Sarah Williams',
                jabatan: 'Manager',
                gajiPokok: 10000000,
                status: 'Aktif'
            },
            {
                nik: 'EMP003',
                nama: 'Michael Brown',
                jabatan: 'Supervisor',
                gajiPokok: 7000000,
                status: 'Aktif'
            },
            {
                nik: 'EMP004',
                nama: 'Emily Davis',
                jabatan: 'Staff',
                gajiPokok: 5000000,
                status: 'Aktif'
            },
            {
                nik: 'EMP005',
                nama: 'Robert Johnson',
                jabatan: 'Operator',
                gajiPokok: 4000000,
                status: 'Aktif'
            }
        ];
        
        // Add some salary records
        const now = new Date();
        const currentPeriode = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
        
        karyawanData.forEach((karyawan, index) => {
            const transportBase = [500000, 400000, 350000, 300000, 250000];
            const mealBase = [400000, 350000, 300000, 250000, 200000];
            const bonusBase = [1000000, 800000, 500000, 300000, 200000];
            
            gajiData.push({
                periode: currentPeriode,
                nik: karyawan.nik,
                nama: karyawan.nama,
                jabatan: karyawan.jabatan,
                gajiPokok: karyawan.gajiPokok,
                tunjanganTransport: transportBase[index],
                tunjanganMakan: mealBase[index],
                bonus: bonusBase[index],
                totalTunjangan: transportBase[index] + mealBase[index] + bonusBase[index],
                potongan: karyawan.gajiPokok * 0.05, // 5% deduction
                hariKerja: 22,
                gajiBersih: karyawan.gajiPokok + transportBase[index] + mealBase[index] + bonusBase[index] - (karyawan.gajiPokok * 0.05),
                tanggalInput: new Date(now.getTime() - (index * 3600000)).toISOString() // Stagger timestamps
            });
        });
        
        localStorage.setItem('karyawanData', JSON.stringify(karyawanData));
        localStorage.setItem('gajiData', JSON.stringify(gajiData));
        
        loadKaryawanData();
        loadLaporanData();
        updateSelectKaryawan();
        updateStats();
        loadRecentActivity();
        
        showToast('Success', 'Sample data has been loaded!', 'success');
    } else {
        showToast('Info', 'Data already exists. Clear all data first to load samples.', 'warning');
    }
}

// Keyboard Shortcuts
document.addEventListener('keydown', function(e) {
    // Ctrl/Cmd + K for search
    if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        const searchInput = document.querySelector('.search-box input');
        if (searchInput) searchInput.focus();
    }
    
    // Escape to close modal
    if (e.key === 'Escape') {
        const modal = document.getElementById('karyawanModal');
        if (modal.classList.contains('show')) {
            closeModal();
        }
    }
    
    // Ctrl/Cmd + N for new employee (when on employees page)
    if ((e.ctrlKey || e.metaKey) && e.key === 'n') {
        const employeesPage = document.getElementById('employees');
        if (employeesPage.classList.contains('active')) {
            e.preventDefault();
            showAddModal();
        }
    }
});

// Handle window resize
let resizeTimer;
window.addEventListener('resize', function() {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function() {
        const sidebar = document.getElementById('sidebar');
        if (window.innerWidth > 768) {
            sidebar.classList.remove('active');
        }
    }, 250);
});

// Initialize tooltips (if you want to add them)
function initializeTooltips() {
    const tooltipElements = document.querySelectorAll('[data-tooltip]');
    tooltipElements.forEach(element => {
        element.addEventListener('mouseenter', function() {
            const tooltipText = this.getAttribute('data-tooltip');
            const tooltip = document.createElement('div');
            tooltip.className = 'tooltip';
            tooltip.textContent = tooltipText;
            tooltip.style.cssText = `
                position: absolute;
                background: var(--bg-dark);
                color: #fff;
                padding: 0.5rem 0.75rem;
                border-radius: 0.375rem;
                font-size: 0.875rem;
                z-index: 9999;
                pointer-events: none;
                white-space: nowrap;
            `;
            document.body.appendChild(tooltip);
            
            const rect = this.getBoundingClientRect();
            tooltip.style.left = rect.left + (rect.width / 2) - (tooltip.offsetWidth / 2) + 'px';
            tooltip.style.top = rect.bottom + 8 + 'px';
            
            this._tooltip = tooltip;
        });
        
        element.addEventListener('mouseleave', function() {
            if (this._tooltip) {
                this._tooltip.remove();
                this._tooltip = null;
            }
        });
    });
}

// Call this if needed
// initializeTooltips();

// Prevent form submission on Enter (except for actual submit buttons)
document.querySelectorAll('form').forEach(form => {
    form.addEventListener('keydown', function(e) {
        if (e.key === 'Enter' && e.target.tagName !== 'TEXTAREA' && e.target.type !== 'submit') {
            e.preventDefault();
        }
    });
});

// Auto-save indicator (optional feature)
let autoSaveTimeout;
function showAutoSaveIndicator() {
    clearTimeout(autoSaveTimeout);
    
    let indicator = document.querySelector('.autosave-indicator');
    if (!indicator) {
        indicator = document.createElement('div');
        indicator.className = 'autosave-indicator';
        indicator.style.cssText = `
            position: fixed;
            bottom: 2rem;
            right: 2rem;
            background: var(--success);
            color: #fff;
            padding: 0.75rem 1rem;
            border-radius: 0.5rem;
            font-size: 0.875rem;
            display: flex;
            align-items: center;
            gap: 0.5rem;
            box-shadow: var(--shadow-lg);
            z-index: 2000;
            opacity: 0;
            transition: opacity 0.3s ease;
        `;
        indicator.innerHTML = '<i class="fas fa-check"></i> <span>Changes saved</span>';
        document.body.appendChild(indicator);
    }
    
    indicator.style.opacity = '1';
    
    autoSaveTimeout = setTimeout(() => {
        indicator.style.opacity = '0';
    }, 2000);
}

// Add print functionality for reports
function printReport() {
    window.print();
}

// Initialize everything when DOM is ready
console.log('Payroll Management System initialized successfully! 🚀');
console.log('Tip: Uncomment addSampleData() in the code to load demo data');

// Uncomment the line below to automatically load sample data on first run
// addSampleData();