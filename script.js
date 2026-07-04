// Default Workers List
const defaultWorkers = [
    { id: "EMP-101", name: "Sagarbhai", dept: "Stock Manager" },
    { id: "EMP-102", name: "Nagjibhai", dept: "Packing" },
    { id: "EMP-103", name: "Devrajbhai", dept: "Packing And Stock" },
    { id: "EMP-104", name: "Pareshbhai", dept: "Salesman" },
    { id: "EMP-105", name: "Edit For new Person", dept: "Sales Bill" },
    { id: "EMP-106", name: "Edit For new Person", dept: "Purchase Bill" },
    { id: "EMP-107", name: "Edit For new Person", dept: "Account Management" },
    { id: "EMP-108", name: "Edit For new Person", dept: "Laborer" },
    { id: "EMP-109", name: "Edit For new Person", dept: "Laborer" },
    { id: "EMP-110", name: "Edit For new Person", dept: "Laborer" }
];

// 1. સ્ટાફ મેમ્બર્સનું લિસ્ટ લોડ કરવું
let workers = JSON.parse(localStorage.getItem('attendance_workers')) || defaultWorkers;

// 2. બધી તારીખોનો ડેટા સાચવવા માટેનો માસ્ટર ડેટાબેઝ
let attendanceDatabase = JSON.parse(localStorage.getItem('attendance_master_db')) || [];

// Default Active Date setup
document.getElementById('attendance-date').valueAsDate = new Date();

function saveWorkersToStorage() {
    localStorage.setItem('attendance_workers', JSON.stringify(workers));
}

function saveDatabaseToStorage() {
    localStorage.setItem('attendance_master_db', JSON.stringify(attendanceDatabase));
}

// Load Table Row Data
function renderAttendanceSheet() {
    const tableBody = document.getElementById('table-body');
    tableBody.innerHTML = "";

    workers.forEach(worker => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td><span style="color: var(--accent-blue);"># ${worker.id}</span></td>
            <td><span>${worker.name}</span></td>
            <td><span style="background:#f4f7fe; padding:4px 10px; border-radius:6px; font-size:13px;">${worker.dept}</span></td>
            <td style="text-align: center;">
                <div class="status-pill-box">
                    <label>
                        <input type="radio" name="status-${worker.id}" value="Present" checked onchange="calculateLiveStats()">
                        <span class="status-txt">Present</span>
                    </label>
                    <label>
                        <input type="radio" name="status-${worker.id}" value="Absent" onchange="calculateLiveStats()">
                        <span class="status-txt">Absent</span>
                    </label>
                    <label>
                        <input type="radio" name="status-${worker.id}" value="Leave" onchange="calculateLiveStats()">
                        <span class="status-txt">Leave</span>
                    </label>
                </div>
            </td>
            <td>
                <div class="time-box-container">
                    <input type="number" class="time-num-input" id="inh-${worker.id}" value="10" placeholder="HH" oninput="validate24Hours(this)">
                    <span class="time-divider">:</span>
                    <input type="number" class="time-num-input" id="inm-${worker.id}" value="00" placeholder="MM" oninput="validate60Minutes(this)">
                </div>
            </td>
            <td>
                <div class="time-box-container">
                    <input type="number" class="time-num-input" id="outh-${worker.id}" value="21" placeholder="HH" oninput="validate24Hours(this)">
                    <span class="time-divider">:</span>
                    <input type="number" class="time-num-input" id="outm-${worker.id}" value="00" placeholder="MM" oninput="validate60Minutes(this)">
                </div>
            </td>
            <td>
                <div class="time-box-container">
                    <input type="number" class="time-num-input" id="oth-${worker.id}" value="0" placeholder="HH" oninput="validate12Hours(this)">
                    <span class="time-divider">:</span>
                    <input type="number" class="time-num-input" id="otm-${worker.id}" value="00" placeholder="MM" oninput="validate60Minutes(this)">
                </div>
            </td>
            <td style="text-align: center;">
                <button class="btn-row-edit" onclick="editWorker('${worker.id}')">Edit</button>
                <button class="btn-row-delete" onclick="removeWorker('${worker.id}')">Remove</button>
            </td>
        `;
        tableBody.appendChild(row);
    });

    calculateLiveStats();
}

function validate24Hours(input) {
    let val = parseInt(input.value);
    if (isNaN(val) || val < 0) input.value = "00";
    else if (val > 23) input.value = 23;
    else input.value = val < 10 ? "0" + val : val;
}

function validate12Hours(input) {
    let val = parseInt(input.value);
    if (isNaN(val) || val < 0) input.value = 0;
    else if (val > 12) input.value = 12;
    else input.value = val;
}

// Minute Validation (00 to 59 Stop logic)
function validate60Minutes(input) {
    let val = parseInt(input.value);
    if (isNaN(val) || val < 0) input.value = "00";
    else if (val > 59) input.value = 59;
    else input.value = val < 10 ? "0" + val : val;
}

function calculateLiveStats() {
    let present = 0, absent = 0, leave = 0;
    workers.forEach(worker => {
        const radioStatus = document.querySelector(`input[name="status-${worker.id}"]:checked`);
        if (radioStatus) {
            if (radioStatus.value === "Present") present++;
            else if (radioStatus.value === "Absent") absent++;
            else if (radioStatus.value === "Leave") leave++;
        }
    });
    document.getElementById('total-workers').innerText = workers.length;
    document.getElementById('total-present').innerText = present;
    document.getElementById('total-absent').innerText = absent;
    document.getElementById('total-leave').innerText = leave;
}

function addNewWorker() {
    const idVal = document.getElementById('new-id').value.trim();
    const nameVal = document.getElementById('new-name').value.trim();
    const deptVal = document.getElementById('new-dept').value.trim();

    if (!idVal || !nameVal || !deptVal) {
        alert("🚨 Please fill all fields.");
        return;
    }
    if (workers.some(w => w.id.toLowerCase() === idVal.toLowerCase())) {
        alert("⚠️ Employee ID already exists.");
        return;
    }
    workers.push({ id: idVal, name: nameVal, dept: deptVal });
    saveWorkersToStorage();
    document.getElementById('new-id').value = "";
    document.getElementById('new-name').value = "";
    document.getElementById('new-dept').value = "";
    renderAttendanceSheet();
}

function editWorker(id) {
    const worker = workers.find(w => w.id === id);
    if (worker) {
        const newName = prompt(`નવું નામ:`, worker.name);
        if (newName === null) return;
        const newDept = prompt(`નવો ડિપાર્ટમેન્ટ:`, worker.dept);
        if (newDept === null) return;

        if (newName.trim() !== "" && newDept.trim() !== "") {
            worker.name = newName.trim();
            worker.dept = newDept.trim();
            saveWorkersToStorage();
            renderAttendanceSheet();
        }
    }
}

function removeWorker(id) {
    if (confirm(`Remove worker ${id}?`)) {
        workers = workers.filter(worker => worker.id !== id);
        saveWorkersToStorage();
        renderAttendanceSheet();
    }
}

// 🔒 LOCK & SAVE BUTTON
function saveAttendance() {
    const activeDate = document.getElementById('attendance-date').value;
    const activeShift = document.getElementById('shift-select').value;

    if (!activeDate) {
        alert("🚨 મહેરબાની કરીને પહેલા તારીખ સિલેક્ટ કરો!");
        return;
    }

    // ડબલ એન્ટ્રી અટકાવવા તે દિવસનો જૂનો ડેટા રિમૂવ કરવો
    attendanceDatabase = attendanceDatabase.filter(entry => entry.Date !== activeDate);

    workers.forEach(worker => {
        const status = document.querySelector(`input[name="status-${worker.id}"]:checked`).value;
        let statusCode = "P"; 
        if (status === "Absent") statusCode = "A";
        if (status === "Leave") statusCode = "L";

        attendanceDatabase.push({
            "Date": activeDate,
            "Shift": activeShift,
            "Worker Name": worker.name,
            "Status": statusCode
        });
    });

    saveDatabaseToStorage();
    alert(`✅ તારીખ: ${activeDate} નો ડેટા સફળતાપૂર્વક સિસ્ટમમાં કાયમી સેવ થઈ ગયો છે!`);
}

// 📥 EXPORT REPORT BUTTON (Monthly Summary Report હટાવી દીધેલું વર્ઝન)
function exportToExcel() {
    if (attendanceDatabase.length === 0) {
        alert("⚠️ ડેટાબેઝ ખાલી છે! પહેલા દિવસોની એટેન્ડન્સ 'Lock & Save' કરો.");
        return;
    }

    // ૧. યુનિક તારીખો સોર્ટ કરીને કોલમ હેડર માટે કાઢવી
    const uniqueDates = [...new Set(attendanceDatabase.map(entry => entry.Date))];
    uniqueDates.sort((a, b) => new Date(a) - new Date(b));

    // ૨. હેડર રો (Monthly Summary કોલમ વગર)
    const headers = ["Worker Name", ...uniqueDates, "Total Present", "Total Absent", "Total Leave"];
    const sheetRows = [headers];

    // ૩. યુનિક સ્ટાફ મેમ્બર્સનું લિસ્ટ
    const allWorkerNames = [...new Set(workers.map(w => w.name))];

    allWorkerNames.forEach(workerName => {
        const rowData = [workerName];
        let pCount = 0, aCount = 0, lCount = 0;

        // દરેક તારીખ વાઇઝ P, A કે L એડ કરવું
        uniqueDates.forEach(date => {
            const match = attendanceDatabase.find(entry => entry["Worker Name"] === workerName && entry.Date === date);
            if (match) {
                rowData.push(match.Status);
                if (match.Status === "P") pCount++;
                if (match.Status === "A") aCount++;
                if (match.Status === "L") lCount++;
            } else {
                rowData.push("-"); 
            }
        });

        // છેલ્લે ફક્ત ટોટલ ગણતરી જ ઉમેરવી
        rowData.push(pCount, aCount, lCount);
        sheetRows.push(rowData);
    });

    // ૪. વર્કશીટ ક્રિએટ કરીને ફાઈલ સેવ કરવી
    const worksheet = XLSX.utils.aoa_to_sheet(sheetRows);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Attendance Report");

    const fileName = `Attendance_Final_Report.xlsx`;
    XLSX.writeFile(workbook, fileName);
}

window.onload = renderAttendanceSheet;