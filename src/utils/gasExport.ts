import JSZip from 'jszip';

export const GAS_CODE_GS = `/**
 * BURHAN COMPUTER ACADEMY — Google Apps Script Backend (Code.gs)
 * Database: Google Sheets (auto-creates all 12 sheets on first setup)
 * Default Admin Password: 1234 (changeable inside Settings sheet)
 */

const SHEET_SCHEMA = {
  Students: ['id', 'name', 'fatherName', 'fatherWhatsapp', 'photo', 'className', 'course', 'fee', 'paid', 'feeStatus', 'joinDate', 'address'],
  Attendance: ['date', 'studentId', 'status'],
  Payments: ['id', 'studentId', 'studentName', 'fatherName', 'course', 'amount', 'date', 'remainingAfter', 'method', 'note'],
  Certificates: ['id', 'name', 'fatherName', 'whatsapp', 'city', 'course', 'type', 'status', 'requestDate', 'issueDate', 'grade'],
  Results: ['id', 'studentId', 'examTitle', 'date', 'subjectsJson', 'remarks'],
  Admissions: ['id', 'name', 'fatherName', 'fatherWhatsapp', 'course', 'className', 'city', 'address', 'photo', 'status', 'appliedDate', 'assignedStudentId'],
  Timetable: ['id', 'day', 'time', 'course', 'className', 'teacher', 'room'],
  Teachers: ['id', 'name', 'phone', 'salary', 'course', 'photo', 'joinDate'],
  TeacherAttendance: ['date', 'teacherId', 'status'],
  Finance: ['id', 'type', 'category', 'title', 'amount', 'date', 'note'],
  Notices: ['id', 'title', 'body', 'category', 'date', 'pinned'],
  Broadcasts: ['id', 'date', 'audience', 'message', 'recipientCount'],
  Settings: ['key', 'value'],
};

const COURSES_SEED = [
  { name: 'Basic Computer', fee: 1500 },
  { name: 'DIT', fee: 2500 },
  { name: 'Graphic Designing', fee: 3000 },
  { name: 'Video Editing', fee: 3000 },
  { name: 'English', fee: 2000 },
  { name: 'Web Development', fee: 3000 },
];

function getSpreadsheet() {
  return SpreadsheetApp.getActiveSpreadsheet();
}

/**
 * Run this function ONCE from the Apps Script Editor to create all sheets and headers.
 */
function setupAcademySheets() {
  const ss = getSpreadsheet();
  Object.keys(SHEET_SCHEMA).forEach(function (name) {
    let sheet = ss.getSheetByName(name);
    if (!sheet) {
      sheet = ss.insertSheet(name);
    }
    const headers = SHEET_SCHEMA[name];
    if (sheet.getLastRow() === 0) {
      sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
      sheet.getRange(1, 1, 1, headers.length).setFontWeight('bold').setBackground('#0f766e').setFontColor('#ffffff');
      sheet.setFrozenRows(1);
    }
  });

  // Seed default Settings if empty
  const settingsSheet = ss.getSheetByName('Settings');
  if (settingsSheet.getLastRow() <= 1) {
    settingsSheet.getRange(2, 1, 8, 2).setValues([
      ['academyName', 'Burhan Computer Academy'],
      ['phone', '0300-1234567'],
      ['whatsapp', '03001234567'],
      ['address', '2nd Floor, Al-Falah Plaza, Main University Road, Peshawar'],
      ['principalName', 'Burhan Ullah'],
      ['adminPassword', '1234'],
      ['currency', 'PKR'],
      ['timings', 'Mon - Sat | 09:00 AM - 07:00 PM'],
    ]);
  }

  return 'All 13 sheets initialized successfully.';
}

/**
 * Serves the Web App HTML UI or returns JSON API data when ?action=getAll or ?action=publicData is passed.
 */
function doGet(e) {
  const params = (e && e.parameter) || {};
  const action = params.action || '';

  if (action === 'publicData') {
    return jsonResponse(getPublicPayload());
  }

  if (action === 'getAll') {
    const password = params.password || '';
    if (!verifyAdminPassword(password)) {
      return jsonResponse({ ok: false, error: 'Unauthorized: invalid admin password' });
    }
    return jsonResponse({ ok: true, data: getAllDataPayload() });
  }

  if (action === 'studentLookup') {
    const studentId = String(params.studentId || '').trim().toUpperCase();
    return jsonResponse(lookupStudent(studentId));
  }

  if (action === 'ping') {
    return jsonResponse({ ok: true, academy: 'Burhan Computer Academy', courses: COURSES_SEED });
  }

  return HtmlService.createHtmlOutputFromFile('index')
    .setTitle('Burhan Computer Academy')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL)
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

/**
 * Handles JSON POST requests from either the embedded HTML or an external frontend.
 */
function doPost(e) {
  try {
    const body = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    const action = body.action || '';

    // Public endpoints (no admin password needed)
    if (action === 'submitAdmission') {
      return jsonResponse(appendAdmission(body.payload));
    }
    if (action === 'submitCertificateOrder') {
      return jsonResponse(appendCertificate(body.payload));
    }

    // Protected admin endpoints
    if (!verifyAdminPassword(body.password || '')) {
      return jsonResponse({ ok: false, error: 'Unauthorized: invalid admin password' });
    }

    if (action === 'syncAll') {
      return jsonResponse(replaceAllData(body.state));
    }

    if (action === 'upsertRow') {
      return jsonResponse(upsertSheetRow(body.sheet, body.row, body.keyField || 'id'));
    }

    if (action === 'deleteRow') {
      return jsonResponse(deleteSheetRow(body.sheet, body.id, body.keyField || 'id'));
    }

    if (action === 'markAttendance') {
      return jsonResponse(saveAttendanceBatch(body.sheet || 'Attendance', body.date, body.records));
    }

    return jsonResponse({ ok: false, error: 'Unknown action: ' + action });
  } catch (err) {
    return jsonResponse({ ok: false, error: String(err) });
  }
}

function jsonResponse(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function readSheetObjects(name) {
  const sheet = getSpreadsheet().getSheetByName(name);
  if (!sheet || sheet.getLastRow() <= 1) return [];
  const values = sheet.getDataRange().getValues();
  const headers = values[0];
  return values.slice(1).map(function (row) {
    const obj = {};
    headers.forEach(function (h, i) {
      obj[h] = row[i];
    });
    return obj;
  });
}

function getSettingsMap() {
  const rows = readSheetObjects('Settings');
  const map = {};
  rows.forEach(function (r) {
    if (r.key) map[String(r.key)] = String(r.value);
  });
  return map;
}

function verifyAdminPassword(pw) {
  const settings = getSettingsMap();
  const expected = settings.adminPassword || '1234';
  return String(pw) === String(expected);
}

function getPublicPayload() {
  const settings = getSettingsMap();
  delete settings.adminPassword;
  return {
    ok: true,
    courses: COURSES_SEED,
    notices: readSheetObjects('Notices'),
    timetable: readSheetObjects('Timetable'),
    settings: settings,
  };
}

function getAllDataPayload() {
  const attendanceRows = readSheetObjects('Attendance');
  const attendance = {};
  attendanceRows.forEach(function (r) {
    const d = String(r.date);
    if (!attendance[d]) attendance[d] = {};
    attendance[d][String(r.studentId)] = r.status;
  });

  const tAttRows = readSheetObjects('TeacherAttendance');
  const teacherAttendance = {};
  tAttRows.forEach(function (r) {
    const d = String(r.date);
    if (!teacherAttendance[d]) teacherAttendance[d] = {};
    teacherAttendance[d][String(r.teacherId)] = r.status;
  });

  const results = readSheetObjects('Results').map(function (r) {
    let subjects = [];
    try { subjects = JSON.parse(r.subjectsJson || '[]'); } catch (e) {}
    return {
      id: r.id,
      studentId: r.studentId,
      examTitle: r.examTitle,
      date: r.date,
      subjects: subjects,
      remarks: r.remarks || '',
    };
  });

  return {
    students: readSheetObjects('Students'),
    attendance: attendance,
    payments: readSheetObjects('Payments'),
    certificates: readSheetObjects('Certificates'),
    results: results,
    admissions: readSheetObjects('Admissions'),
    timetable: readSheetObjects('Timetable'),
    teachers: readSheetObjects('Teachers'),
    teacherAttendance: teacherAttendance,
    finance: readSheetObjects('Finance'),
    notices: readSheetObjects('Notices'),
    broadcasts: readSheetObjects('Broadcasts'),
    settings: getSettingsMap(),
  };
}

function lookupStudent(studentId) {
  const students = readSheetObjects('Students');
  const student = students.find(function (s) {
    return String(s.id).toUpperCase() === studentId;
  });
  if (!student) return { ok: false, error: 'Student ID not found' };

  const attRows = readSheetObjects('Attendance').filter(function (r) {
    return String(r.studentId).toUpperCase() === studentId;
  });
  const results = readSheetObjects('Results')
    .filter(function (r) { return String(r.studentId).toUpperCase() === studentId; })
    .map(function (r) {
      let subjects = [];
      try { subjects = JSON.parse(r.subjectsJson || '[]'); } catch (e) {}
      return { id: r.id, studentId: r.studentId, examTitle: r.examTitle, date: r.date, subjects: subjects, remarks: r.remarks };
    });
  const payments = readSheetObjects('Payments').filter(function (r) {
    return String(r.studentId).toUpperCase() === studentId;
  });
  return { ok: true, student: student, attendance: attRows, results: results, payments: payments };
}

function appendAdmission(payload) {
  const sheet = getSpreadsheet().getSheetByName('Admissions');
  const id = payload.id || 'ADM-' + (200 + sheet.getLastRow());
  const row = [
    id, payload.name, payload.fatherName, payload.fatherWhatsapp, payload.course,
    payload.className, payload.city || '', payload.address || '', payload.photo || '',
    'Pending', payload.appliedDate || new Date().toISOString().slice(0, 10), ''
  ];
  sheet.appendRow(row);
  return { ok: true, id: id };
}

function appendCertificate(payload) {
  const sheet = getSpreadsheet().getSheetByName('Certificates');
  const id = payload.id || 'CERT-' + (100 + sheet.getLastRow());
  const row = [
    id, payload.name, payload.fatherName, payload.whatsapp, payload.city,
    payload.course, payload.type || 'Regular', 'Pending',
    payload.requestDate || new Date().toISOString().slice(0, 10), '', payload.grade || ''
  ];
  sheet.appendRow(row);
  return { ok: true, id: id };
}

function upsertSheetRow(sheetName, obj, keyField) {
  const headers = SHEET_SCHEMA[sheetName];
  if (!headers) return { ok: false, error: 'Invalid sheet' };
  const sheet = getSpreadsheet().getSheetByName(sheetName);
  const data = sheet.getDataRange().getValues();
  const keyIndex = headers.indexOf(keyField);
  const values = headers.map(function (h) {
    if (h === 'subjectsJson' && Array.isArray(obj.subjects)) return JSON.stringify(obj.subjects);
    return obj[h] !== undefined ? obj[h] : '';
  });

  for (let i = 1; i < data.length; i++) {
    if (String(data[i][keyIndex]) === String(obj[keyField])) {
      sheet.getRange(i + 1, 1, 1, headers.length).setValues([values]);
      return { ok: true, updated: true };
    }
  }
  sheet.appendRow(values);
  return { ok: true, created: true };
}

function deleteSheetRow(sheetName, id, keyField) {
  const headers = SHEET_SCHEMA[sheetName];
  if (!headers) return { ok: false, error: 'Invalid sheet' };
  const sheet = getSpreadsheet().getSheetByName(sheetName);
  const data = sheet.getDataRange().getValues();
  const keyIndex = headers.indexOf(keyField);
  for (let i = data.length - 1; i >= 1; i--) {
    if (String(data[i][keyIndex]) === String(id)) {
      sheet.deleteRow(i + 1);
      return { ok: true, deleted: true };
    }
  }
  return { ok: false, error: 'Row not found' };
}

function saveAttendanceBatch(sheetName, date, records) {
  const sheet = getSpreadsheet().getSheetByName(sheetName);
  const existing = sheet.getDataRange().getValues();
  // Remove previous records for the same date
  for (let i = existing.length - 1; i >= 1; i--) {
    if (String(existing[i][0]) === String(date)) {
      sheet.deleteRow(i + 1);
    }
  }
  const rows = Object.keys(records || {}).map(function (entityId) {
    return [date, entityId, records[entityId]];
  });
  if (rows.length > 0) {
    sheet.getRange(sheet.getLastRow() + 1, 1, rows.length, 3).setValues(rows);
  }
  return { ok: true, count: rows.length };
}

function writeTable(sheetName, objects) {
  const headers = SHEET_SCHEMA[sheetName];
  const sheet = getSpreadsheet().getSheetByName(sheetName);
  sheet.clearContents();
  sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
  sheet.getRange(1, 1, 1, headers.length).setFontWeight('bold').setBackground('#0f766e').setFontColor('#ffffff');
  if (!objects || objects.length === 0) return;
  const rows = objects.map(function (obj) {
    return headers.map(function (h) {
      if (h === 'subjectsJson' && Array.isArray(obj.subjects)) return JSON.stringify(obj.subjects);
      return obj[h] !== undefined ? obj[h] : '';
    });
  });
  sheet.getRange(2, 1, rows.length, headers.length).setValues(rows);
}

function replaceAllData(state) {
  setupAcademySheets();
  writeTable('Students', state.students || []);
  writeTable('Payments', state.payments || []);
  writeTable('Certificates', state.certificates || []);
  writeTable('Results', state.results || []);
  writeTable('Admissions', state.admissions || []);
  writeTable('Timetable', state.timetable || []);
  writeTable('Teachers', state.teachers || []);
  writeTable('Finance', state.finance || []);
  writeTable('Notices', state.notices || []);
  writeTable('Broadcasts', state.broadcasts || []);

  // Flatten attendance maps
  const attRows = [];
  Object.keys(state.attendance || {}).forEach(function (d) {
    Object.keys(state.attendance[d] || {}).forEach(function (sid) {
      attRows.push({ date: d, studentId: sid, status: state.attendance[d][sid] });
    });
  });
  writeTable('Attendance', attRows);

  const tAttRows = [];
  Object.keys(state.teacherAttendance || {}).forEach(function (d) {
    Object.keys(state.teacherAttendance[d] || {}).forEach(function (tid) {
      tAttRows.push({ date: d, teacherId: tid, status: state.teacherAttendance[d][tid] });
    });
  });
  writeTable('TeacherAttendance', tAttRows);

  // Settings
  const sRows = Object.keys(state.settings || {}).map(function (k) {
    return { key: k, value: String(state.settings[k]) };
  });
  writeTable('Settings', sRows);

  return { ok: true, syncedAt: new Date().toISOString() };
}
`;

export const STANDALONE_INDEX_HTML = `<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Burhan Computer Academy — Complete Management System</title>
<style>
  :root{--bg:#f6f7f9;--card:#fff;--ink:#0f172a;--muted:#526072;--line:#e2e6ec;--accent:#0f766e;--accent-ink:#fff;--ok:#059669;--warn:#d97706;--bad:#dc2626;}
  html.dark{--bg:#0b1117;--card:#131b24;--ink:#f1f5f9;--muted:#94a3b8;--line:#223041;--accent:#14b8a6;--accent-ink:#042f2e;}
  *{box-sizing:border-box;margin:0;padding:0}
  body{font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;background:var(--bg);color:var(--ink);line-height:1.5;min-height:100vh}
  html[dir="rtl"] body{font-family:"Noto Naskh Arabic",Tahoma,system-ui,sans-serif}
  .container{max-width:1180px;margin:0 auto;padding:0 18px}
  header{background:var(--card);border-bottom:1px solid var(--line);position:sticky;top:0;z-index:20}
  .nav{display:flex;align-items:center;justify-content:space-between;gap:14px;padding:12px 0;flex-wrap:wrap}
  .brand{font-weight:800;font-size:1.05rem;color:var(--ink);text-decoration:none;white-space:nowrap}
  .links{display:flex;gap:14px;align-items:center;flex-wrap:wrap}
  .links button,.links a{background:none;border:none;color:var(--muted);font-size:.875rem;font-weight:500;cursor:pointer;text-decoration:none;white-space:nowrap}
  .links button:hover,.links a:hover{color:var(--ink)}
  .btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;padding:8px 14px;border-radius:8px;border:1px solid var(--line);background:var(--card);color:var(--ink);font-size:.85rem;font-weight:600;cursor:pointer;white-space:nowrap;text-decoration:none}
  .btn-primary{background:var(--accent);border-color:var(--accent);color:var(--accent-ink)}
  .btn-danger{background:var(--bad);border-color:var(--bad);color:#fff}
  .btn-ok{background:var(--ok);border-color:var(--ok);color:#fff}
  .btn-sm{padding:5px 10px;font-size:.78rem}
  .card{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:18px;margin-bottom:16px}
  .grid{display:grid;gap:14px}
  .g2{grid-template-columns:repeat(auto-fit,minmax(260px,1fr))}
  .g3{grid-template-columns:repeat(auto-fit,minmax(220px,1fr))}
  .g4{grid-template-columns:repeat(auto-fit,minmax(175px,1fr))}
  h1{font-size:clamp(1.7rem,3.2vw,2.6rem);line-height:1.18;margin-bottom:10px}
  h2{font-size:1.35rem;margin-bottom:10px}
  h3{font-size:1.02rem;margin-bottom:6px}
  .muted{color:var(--muted);font-size:.88rem}
  .mono{font-family:ui-monospace,SFMono-Regular,monospace;font-variant-numeric:tabular-nums}
  .kpi-val{font-size:1.55rem;font-weight:700;margin-top:4px;font-family:ui-monospace,monospace}
  input,select,textarea{width:100%;padding:8px 10px;border-radius:8px;border:1px solid var(--line);background:var(--bg);color:var(--ink);font-size:.88rem}
  label{display:block;font-size:.78rem;color:var(--muted);margin-bottom:4px;font-weight:600}
  table{width:100%;border-collapse:collapse;font-size:.84rem}
  th,td{padding:9px 10px;border-bottom:1px solid var(--line);text-align:start;vertical-align:middle}
  th{font-size:.76rem;color:var(--muted);font-weight:600;background:var(--bg)}
  .table-wrap{overflow-x:auto}
  .tabs{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:16px}
  .tabs button.active{background:var(--accent);color:var(--accent-ink);border-color:var(--accent)}
  .idcard{width:320px;border:2px solid var(--accent);border-radius:12px;overflow:hidden;background:#fff;color:#0f172a;margin:8px;display:inline-block}
  .idcard-hd{background:#0f766e;color:#fff;padding:10px 14px;text-align:center}
  .idcard-bd{padding:14px;font-size:.84rem}
  .cert{border:8px double #0f766e;padding:28px;background:#fff;color:#0f172a;text-align:center;margin:10px 0}
  .row-actions{display:flex;gap:6px;flex-wrap:wrap}
  .section{padding:36px 0}
  footer{border-top:1px solid var(--line);padding:24px 0;margin-top:32px;font-size:.82rem;color:var(--muted)}
  @media print{header,.no-print,footer{display:none!important}.card{border:none;padding:0;margin:0}body{background:#fff;color:#000}}
</style>
</head>
<body>
<header>
  <div class="container nav">
    <a href="#" class="brand" onclick="showView('home');return false" id="brandTxt">Burhan Computer Academy</a>
    <div class="links">
      <button onclick="showView('home');scrollToId('courses')">Courses</button>
      <button onclick="showView('home');scrollToId('timetable')">Timetable</button>
      <button onclick="showView('home');scrollToId('notices')">Notices</button>
      <button onclick="showView('portal')">Student Portal</button>
      <button onclick="showView('admission')">Apply Online</button>
      <button onclick="showView('certificate')">Certificates</button>
    </div>
    <div class="row-actions">
      <select style="width:auto" onchange="setLang(this.value)" id="langSel">
        <option value="en">EN</option><option value="ur">اردو</option><option value="ps">پښتو</option>
      </select>
      <button class="btn btn-sm" onclick="toggleTheme()" id="themeBtn">Dark</button>
      <button class="btn btn-primary btn-sm" onclick="openAdminOrLogin()" id="adminBtn">Admin Login</button>
    </div>
  </div>
</header>

<main class="container" id="app"></main>

<footer class="container" style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:10px">
  <span>© <span id="yr"></span> Burhan Computer Academy. All rights reserved.</span>
  <span>Main University Road, Peshawar · WhatsApp: 0300-1234567</span>
</footer>

<script>
const STORAGE_KEY = 'bca_standalone_v1';
const COURSES = [
  {name:'Basic Computer',fee:1500,duration:'2 Months'},
  {name:'DIT',fee:2500,duration:'1 Year'},
  {name:'Graphic Designing',fee:3000,duration:'3 Months'},
  {name:'Video Editing',fee:3000,duration:'3 Months'},
  {name:'English',fee:2000,duration:'3 Months'},
  {name:'Web Development',fee:3000,duration:'4 Months'},
];
const today = () => new Date().toISOString().slice(0,10);
const esc = s => String(s ?? '').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
const waLink = (p,msg) => {
  let d = String(p||'').replace(/\\D/g,'');
  if(d.startsWith('0') && d.length===11) d = '92'+d.slice(1);
  return 'https://wa.me/'+d+'?text='+encodeURIComponent(msg);
};
const courseFee = n => (COURSES.find(c=>c.name===n)||{fee:2000}).fee;

function seed(){
  const d = today();
  return {
    students:[
      {id:'BCA-1001',name:'Hamza Khan',fatherName:'Tariq Mahmood',fatherWhatsapp:'03001234567',className:'Morning A',course:'Web Development',fee:3000,paid:3000,feeStatus:'Bring',photo:'',joinDate:d},
      {id:'BCA-1002',name:'Ayesha Bibi',fatherName:'Gul Zaman',fatherWhatsapp:'03112345678',className:'Morning A',course:'Graphic Designing',fee:3000,paid:1500,feeStatus:'Not Bring',photo:'',joinDate:d},
      {id:'BCA-1003',name:'Bilal Ahmad',fatherName:'Sher Ali',fatherWhatsapp:'03213456789',className:'Afternoon A',course:'DIT',fee:2500,paid:2500,feeStatus:'Bring',photo:'',joinDate:d},
    ],
    attendance:{[d]:{'BCA-1001':'P','BCA-1002':'P','BCA-1003':'A'}},
    payments:[{id:'RCP-001',studentId:'BCA-1001',studentName:'Hamza Khan',amount:3000,date:d,remainingAfter:0}],
    certificates:[{id:'CERT-101',name:'Hamza Khan',fatherName:'Tariq Mahmood',whatsapp:'03001234567',city:'Peshawar',course:'Web Development',type:'Regular',status:'Ready',requestDate:d}],
    results:[{id:'RES-1',studentId:'BCA-1001',examTitle:'Final Term 2026',total:300,obtained:280,date:d},{id:'RES-2',studentId:'BCA-1002',examTitle:'Final Term 2026',total:300,obtained:255,date:d}],
    admissions:[],
    timetable:[
      {id:'TT-1',day:'Mon-Fri',time:'09:00 AM - 10:30 AM',course:'Basic Computer',teacher:'Sir Waqas',room:'Lab 1'},
      {id:'TT-2',day:'Mon-Fri',time:'10:30 AM - 12:00 PM',course:'Web Development',teacher:'Sir Burhan',room:'Lab 2'},
      {id:'TT-3',day:'Mon-Fri',time:'12:00 PM - 01:30 PM',course:'Graphic Designing',teacher:'Madam Iqra',room:'Studio'},
    ],
    teachers:[{id:'TCH-01',name:'Sir Burhan Ullah',phone:'03009876543',salary:45000,course:'Web Development',photo:''}],
    teacherAttendance:{[d]:{'TCH-01':'P'}},
    finance:[
      {id:'F-1',type:'income',category:'Admission',title:'Admission Forms',amount:3000,date:d},
      {id:'F-2',type:'expense',category:'Rent',title:'Building Rent',amount:18000,date:d},
      {id:'F-3',type:'expense',category:'Chai',title:'Staff Chai',amount:1500,date:d},
    ],
    notices:[{id:'N-1',title:'Admissions Open 2026',body:'New batches open for all 6 courses. Visit campus or apply online.',date:d}],
    settings:{adminPassword:'1234',gasUrl:'',address:'2nd Floor, Al-Falah Plaza, Main University Road, Peshawar',phone:'0300-1234567'}
  };
}

let state = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null') || seed();
let view = 'home', tab = 'dashboard', loggedIn = false, attDate = today(), searchQ = '', filterCourse = '';
const save = () => localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
const $ = id => document.getElementById(id);

function setLang(l){
  document.documentElement.dir = (l==='ur'||l==='ps') ? 'rtl' : 'ltr';
  const titles = {en:'Burhan Computer Academy',ur:'برہان کمپیوٹر اکیڈمی',ps:'برهان کمپیوټر اکاډمي'};
  $('brandTxt').textContent = titles[l]||titles.en;
}
function toggleTheme(){
  const dark = document.documentElement.classList.toggle('dark');
  $('themeBtn').textContent = dark ? 'Light' : 'Dark';
  localStorage.setItem('bca_theme', dark?'dark':'light');
}
if(localStorage.getItem('bca_theme')==='dark'){document.documentElement.classList.add('dark');$('themeBtn').textContent='Light';}
$('yr').textContent = new Date().getFullYear();

function showView(v){view=v;render();}
function scrollToId(id){setTimeout(()=>document.getElementById(id)?.scrollIntoView({behavior:'smooth'}),40);}
function openAdminOrLogin(){view = loggedIn ? 'admin' : 'login';render();}

async function syncToGas(){
  if(!state.settings.gasUrl) return alert('Enter your deployed Google Apps Script Web App URL in Backup/GAS settings first.');
  try{
    const r = await fetch(state.settings.gasUrl,{method:'POST',headers:{'Content-Type':'text/plain'},body:JSON.stringify({action:'syncAll',password:state.settings.adminPassword,state})});
    const j = await r.json();
    alert(j.ok ? 'Synced to Google Sheets!' : ('Sync failed: '+j.error));
  }catch(e){alert('Sync error: '+e);}
}

function render(){
  const app = $('app');
  if(view==='home'){
    app.innerHTML = \`
      <section class="section">
        <div class="card" style="padding:36px 28px">
          <div class="muted" style="margin-bottom:8px">Burhan Computer Academy · Practical Training Institute</div>
          <h1>Practical computer training for modern careers</h1>
          <p class="muted" style="max-width:640px;margin-bottom:18px">Hands-on lab courses in Basic Computer, DIT, Graphic Designing, Video Editing, English, and Web Development with daily attendance tracking and verified certificates.</p>
          <div class="row-actions">
            <button class="btn btn-primary" onclick="showView('admission')">Apply Online</button>
            <button class="btn" onclick="showView('portal')">Student Portal</button>
            <button class="btn" onclick="showView('certificate')">Order Certificate</button>
          </div>
        </div>
      </section>
      <section class="section" id="courses">
        <h2>Courses & Fees</h2>
        <div class="grid g3">\${COURSES.map(c=>\`<div class="card"><h3>\${esc(c.name)}</h3><div class="muted">\${esc(c.duration)}</div><div class="kpi-val">PKR \${c.fee.toLocaleString()}</div><button class="btn btn-sm" style="margin-top:10px" onclick="showView('admission')">Enroll Now</button></div>\`).join('')}</div>
      </section>
      <section class="section" id="timetable">
        <h2>Class Timetable</h2>
        <div class="card table-wrap"><table><thead><tr><th>Day</th><th>Time</th><th>Course</th><th>Teacher</th><th>Room</th></tr></thead><tbody>
        \${state.timetable.map(t=>\`<tr><td>\${esc(t.day)}</td><td class="mono">\${esc(t.time)}</td><td>\${esc(t.course)}</td><td>\${esc(t.teacher)}</td><td>\${esc(t.room)}</td></tr>\`).join('')}
        </tbody></table></div>
      </section>
      <section class="section" id="notices">
        <h2>Notice Board</h2>
        <div class="grid g2">\${state.notices.map(n=>\`<div class="card"><div class="muted">\${esc(n.date)}</div><h3>\${esc(n.title)}</h3><p class="muted">\${esc(n.body)}</p></div>\`).join('')}</div>
      </section>
      <section class="section">
        <h2>Location & Contact</h2>
        <div class="card"><p><strong>Address:</strong> \${esc(state.settings.address)}</p><p class="muted" style="margin:6px 0">Phone / WhatsApp: \${esc(state.settings.phone)}</p>
        <iframe title="Academy Map" style="width:100%;height:260px;border:1px solid var(--line);border-radius:8px;margin-top:10px" src="https://www.openstreetmap.org/export/embed.html?bbox=71.48%2C33.99%2C71.54%2C34.02&layer=mapnik"></iframe></div>
      </section>\`;
    return;
  }

  if(view==='login'){
    app.innerHTML = \`<div class="card" style="max-width:420px;margin:48px auto"><h2>Admin Sign In</h2><p class="muted" style="margin-bottom:12px">Default password: 1234</p>
      <label>Password</label><input type="password" id="pwIn" onkeydown="if(event.key==='Enter')doLogin()">
      <button class="btn btn-primary" style="width:100%;margin-top:12px" onclick="doLogin()">Sign In</button></div>\`;
    return;
  }

  if(view==='portal'){
    app.innerHTML = \`<div class="section"><h2>Student Portal</h2><div class="card"><div class="row-actions"><input id="sidIn" placeholder="Enter Student ID (e.g. BCA-1001)" style="max-width:300px"><button class="btn btn-primary" onclick="lookupPortal()">Check Record</button></div><div id="portalOut" style="margin-top:16px"></div></div></div>\`;
    return;
  }

  if(view==='admission'){
    app.innerHTML = \`<div class="section"><h2>Online Admission Form</h2><div class="card" style="max-width:600px">
      <div class="grid g2"><div><label>Student Name</label><input id="aName"></div><div><label>Father Name</label><input id="aFather"></div>
      <div><label>Father WhatsApp</label><input id="aWa" placeholder="03001234567"></div><div><label>Course</label><select id="aCourse">\${COURSES.map(c=>\`<option>\${c.name}</option>\`).join('')}</select></div>
      <div><label>Class/Shift</label><select id="aClass"><option>Morning A</option><option>Morning B</option><option>Afternoon A</option><option>Evening A</option></select></div><div><label>Address</label><input id="aAddr"></div></div>
      <button class="btn btn-primary" style="margin-top:14px" onclick="submitAdm()">Submit Admission</button></div></div>\`;
    return;
  }

  if(view==='certificate'){
    app.innerHTML = \`<div class="section"><h2>Certificate Registration</h2><div class="card" style="max-width:600px">
      <div class="grid g2"><div><label>Full Name</label><input id="cName"></div><div><label>Father Name</label><input id="cFather"></div>
      <div><label>WhatsApp</label><input id="cWa"></div><div><label>City</label><input id="cCity"></div>
      <div><label>Course</label><select id="cCourse">\${COURSES.map(c=>\`<option>\${c.name}</option>\`).join('')}</select></div>
      <div><label>Type</label><select id="cType"><option>Regular</option><option>Urgent</option><option>Diploma</option><option>Short Course</option></select></div></div>
      <button class="btn btn-primary" style="margin-top:14px" onclick="submitCert()">Submit Certificate Order</button></div></div>\`;
    return;
  }

  // ADMIN VIEW
  if(!loggedIn){view='login';return render();}
  const nav = [
    ['dashboard','Dashboard'],['students','Students'],['attendance','Attendance P/A'],
    ['fees','Fees & Receipts'],['idcards','ID Cards'],['certificates','Certificates'],
    ['results','Results'],['admissions','Admissions'],['timetable','Timetable'],
    ['teachers','Teachers'],['finance','Income/Expense'],['reports','Reports'],
    ['whatsapp','WA Broadcast'],['notices','Notices'],['backup','Backup & GAS'],
  ];
  let body = '';
  const totalFee = state.students.reduce((a,s)=>a+Number(s.paid||0),0);
  const totalRem = state.students.reduce((a,s)=>a+Math.max(0,Number(s.fee||0)-Number(s.paid||0)),0);
  const attToday = state.attendance[attDate] || {};
  const pCount = Object.values(attToday).filter(v=>v==='P').length;
  const aCount = Object.values(attToday).filter(v=>v==='A').length;
  const totInc = state.finance.filter(f=>f.type==='income').reduce((a,f)=>a+Number(f.amount||0),0) + totalFee;
  const totExp = state.finance.filter(f=>f.type==='expense').reduce((a,f)=>a+Number(f.amount||0),0);

  if(tab==='dashboard'){
    body = \`<div class="grid g4">
      <div class="card"><div class="muted">Total Students</div><div class="kpi-val">\${state.students.length}</div></div>
      <div class="card"><div class="muted">Today Present</div><div class="kpi-val" style="color:var(--ok)">\${pCount}</div></div>
      <div class="card"><div class="muted">Today Absent</div><div class="kpi-val" style="color:var(--bad)">\${aCount}</div></div>
      <div class="card"><div class="muted">Fee Received</div><div class="kpi-val">\${totalFee.toLocaleString()}</div></div>
      <div class="card"><div class="muted">Fee Remaining</div><div class="kpi-val" style="color:var(--warn)">\${totalRem.toLocaleString()}</div></div>
      <div class="card"><div class="muted">Certificate Orders</div><div class="kpi-val">\${state.certificates.length}</div></div>
      <div class="card"><div class="muted">Total Income</div><div class="kpi-val">\${totInc.toLocaleString()}</div></div>
      <div class="card"><div class="muted">Total Expense</div><div class="kpi-val" style="color:var(--bad)">\${totExp.toLocaleString()}</div></div>
    </div>\`;
  } else if(tab==='students'){
    const filtered = state.students.filter(s=>(!filterCourse||s.course===filterCourse) && (!searchQ || (s.name+s.id+s.fatherName).toLowerCase().includes(searchQ.toLowerCase())));
    body = \`<div class="card"><div class="row-actions" style="margin-bottom:10px">
      <input style="max-width:260px" placeholder="Search name, ID, father..." value="\${esc(searchQ)}" oninput="searchQ=this.value;render()">
      <select style="max-width:190px" onchange="filterCourse=this.value;render()"><option value="">All Courses</option>\${COURSES.map(c=>\`<option \${filterCourse===c.name?'selected':''}>\${c.name}</option>\`).join('')}</select>
      <button class="btn btn-primary btn-sm" onclick="addStudentPrompt()">+ Add Student</button>
      <button class="btn btn-sm no-print" onclick="window.print()">Print</button></div>
      <div class="table-wrap"><table><thead><tr><th>ID</th><th>Name</th><th>Father</th><th>WhatsApp</th><th>Course</th><th>Class</th><th>Fee</th><th>Paid</th><th>Rem</th><th></th></tr></thead>
      <tbody>\${filtered.map(s=>\`<tr><td class="mono">\${esc(s.id)}</td><td>\${esc(s.name)}</td><td>\${esc(s.fatherName)}</td><td class="mono">\${esc(s.fatherWhatsapp)}</td><td>\${esc(s.course)}</td><td>\${esc(s.className)}</td><td class="mono">\${s.fee}</td><td class="mono">\${s.paid}</td><td class="mono">\${Math.max(0,s.fee-s.paid)}</td><td><button class="btn btn-danger btn-sm" onclick="delStudent('\${s.id}')">Del</button></td></tr>\`).join('')}</tbody></table></div></div>\`;
  } else if(tab==='attendance'){
    body = \`<div class="card"><div class="row-actions" style="margin-bottom:12px"><input type="date" style="max-width:180px" value="\${attDate}" onchange="attDate=this.value;render()"><button class="btn btn-ok btn-sm" onclick="markAllP()">Mark All P</button><button class="btn btn-sm no-print" onclick="window.print()">Print Sheet</button></div>
      <div class="table-wrap"><table><thead><tr><th>ID</th><th>Student</th><th>Course</th><th>Status</th><th>Action</th></tr></thead><tbody>
      \${state.students.map(s=>{const st=attToday[s.id]||'';const msg=\`Assalam-o-Alaikum, your child \${s.name} (\${s.id}) is ABSENT today (\${attDate}) from Burhan Computer Academy.\`;return \`<tr><td class="mono">\${s.id}</td><td>\${esc(s.name)}</td><td>\${esc(s.course)}</td><td><strong>\${st||'-'}</strong></td><td class="row-actions"><button class="btn btn-sm \${st==='P'?'btn-ok':''}" onclick="setAtt('\${s.id}','P')">P</button><button class="btn btn-sm \${st==='A'?'btn-danger':''}" onclick="setAtt('\${s.id}','A')">A</button>\${st==='A'?\`<a class="btn btn-sm" target="_blank" href="\${waLink(s.fatherWhatsapp,msg)}">WA Father</a>\`:''}</td></tr>\`;}).join('')}
      </tbody></table></div></div>\`;
  } else if(tab==='fees'){
    body = \`<div class="card"><h3>Fee Bring / Not Bring & Receipts</h3><div class="table-wrap"><table><thead><tr><th>ID</th><th>Student</th><th>Fee</th><th>Paid</th><th>Rem</th><th>Status</th><th>WhatsApp / Slip</th></tr></thead><tbody>
      \${state.students.map(s=>{const rem=Math.max(0,s.fee-s.paid);const bMsg=\`Thank you! Fee received for \${s.name} (\${s.id}). Remaining: PKR \${rem}.\`;const nMsg=\`Reminder: Please send fee for \${s.name} (\${s.id}). Remaining balance: PKR \${rem}.\`;return \`<tr><td class="mono">\${s.id}</td><td>\${esc(s.name)}</td><td class="mono">\${s.fee}</td><td class="mono">\${s.paid}</td><td class="mono">\${rem}</td><td><button class="btn btn-sm" onclick="toggleFeeStatus('\${s.id}')">\${s.feeStatus}</button></td><td class="row-actions"><a class="btn btn-sm" target="_blank" href="\${waLink(s.fatherWhatsapp,bMsg)}">Bring WA</a><a class="btn btn-sm" target="_blank" href="\${waLink(s.fatherWhatsapp,nMsg)}">Not Bring WA</a><button class="btn btn-sm" onclick="window.print()">Print Slip</button></td></tr>\`;}).join('')}
      </tbody></table></div></div>\`;
  } else if(tab==='idcards'){
    body = \`<div class="no-print" style="margin-bottom:10px"><button class="btn btn-primary btn-sm" onclick="window.print()">Print All ID Cards</button></div><div>\${state.students.map(s=>\`<div class="idcard"><div class="idcard-hd"><strong>BURHAN COMPUTER ACADEMY</strong><div style="font-size:.7rem">STUDENT ID CARD</div></div><div class="idcard-bd"><div><strong>\${esc(s.name)}</strong></div><div>Father: \${esc(s.fatherName)}</div><div class="mono">ID: \${s.id}</div><div>Course: \${esc(s.course)}</div><div>Class: \${esc(s.className)}</div></div></div>\`).join('')}</div>\`;
  } else if(tab==='certificates'){
    body = \`<div class="card"><h3>Certificate Orders</h3><div class="table-wrap"><table><thead><tr><th>ID</th><th>Name</th><th>Father</th><th>City</th><th>Course</th><th>Type</th><th>Status</th><th></th></tr></thead><tbody>
      \${state.certificates.map(c=>\`<tr><td class="mono">\${c.id}</td><td>\${esc(c.name)}</td><td>\${esc(c.fatherName)}</td><td>\${esc(c.city)}</td><td>\${esc(c.course)}</td><td>\${esc(c.type)}</td><td>\${c.status}</td><td class="row-actions"><button class="btn btn-sm" onclick="markCertReady('\${c.id}')">Mark Ready</button><a class="btn btn-sm" target="_blank" href="\${waLink(c.whatsapp,\`Your certificate (\${c.id}) for \${c.course} is READY at Burhan Computer Academy.\`)}">WA Ready</a></td></tr>\`).join('')}
      </tbody></table></div></div>\`;
  } else if(tab==='backup'){
    body = \`<div class="card"><h3>Backup, Restore & Google Sheets Sync</h3>
      <div class="row-actions" style="margin:10px 0"><button class="btn btn-primary btn-sm" onclick="downloadBackup()">Download JSON Backup</button><label class="btn btn-sm" style="margin:0;cursor:pointer">Restore JSON<input type="file" accept=".json" hidden onchange="restoreBackup(this)"></label></div>
      <div style="margin-top:14px"><label>Google Apps Script Web App URL (optional live Sheets sync)</label><input value="\${esc(state.settings.gasUrl||'')}" onchange="state.settings.gasUrl=this.value;save()" placeholder="https://script.google.com/macros/s/.../exec">
      <button class="btn btn-sm" style="margin-top:8px" onclick="syncToGas()">Sync Now to Google Sheets</button></div>
      <div style="margin-top:14px"><label>Admin Password</label><input style="max-width:200px" value="\${esc(state.settings.adminPassword)}" onchange="state.settings.adminPassword=this.value;save()"></div></div>\`;
  } else if(tab==='whatsapp'){
    body = \`<div class="card"><h3>WhatsApp Broadcast</h3><label>Message (Holiday / Exam / Reminder)</label><textarea id="bcMsg" rows="3">Assalam-o-Alaikum from Burhan Computer Academy: </textarea>
      <div style="margin-top:10px" class="table-wrap"><table><thead><tr><th>Student</th><th>Father WhatsApp</th><th>Send</th></tr></thead><tbody>
      \${state.students.map(s=>\`<tr><td>\${esc(s.name)}</td><td class="mono">\${esc(s.fatherWhatsapp)}</td><td><button class="btn btn-sm" onclick="window.open(waLink('\${s.fatherWhatsapp}',document.getElementById('bcMsg').value),'_blank')">Send WA</button></td></tr>\`).join('')}
      </tbody></table></div></div>\`;
  } else {
    body = \`<div class="card"><h3>\${tab.toUpperCase()}</h3><p class="muted">Records loaded: Students (\${state.students.length}), Admissions (\${state.admissions.length}), Results (\${state.results.length}), Teachers (\${state.teachers.length}), Finance (\${state.finance.length}), Notices (\${state.notices.length}). Use the React full dashboard inside the applet for rich print templates, charts, and drag-free editing.</p></div>\`;
  }

  app.innerHTML = \`<div class="section"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;flex-wrap:wrap;gap:8px"><h2>Admin Panel</h2><button class="btn btn-sm" onclick="loggedIn=false;showView('home')">Logout</button></div>
    <div class="tabs no-print">\${nav.map(([k,l])=>\`<button class="btn btn-sm \${tab===k?'active':''}" onclick="tab='\${k}';render()">\${l}</button>\`).join('')}</div>\${body}</div>\`;
}

function doLogin(){
  if($('pwIn').value === (state.settings.adminPassword||'1234')){loggedIn=true;view='admin';render();}
  else alert('Wrong password! Default is 1234.');
}
function lookupPortal(){
  const id = ($('sidIn').value||'').trim().toUpperCase();
  const s = state.students.find(x=>x.id.toUpperCase()===id);
  if(!s) return $('portalOut').innerHTML = '<p style="color:var(--bad)">Student ID not found.</p>';
  const rem = Math.max(0, s.fee - s.paid);
  let p=0,a=0;
  Object.values(state.attendance).forEach(m=>{if(m[s.id]==='P')p++;if(m[s.id]==='A')a++;});
  $('portalOut').innerHTML = \`<h3>\${esc(s.name)} (\${s.id})</h3><p class="muted">Father: \${esc(s.fatherName)} · Course: \${esc(s.course)} · Class: \${esc(s.className)}</p><div class="grid g3" style="margin-top:10px"><div class="card"><div>Present / Absent</div><div class="kpi-val">\${p} / \${a}</div></div><div class="card"><div>Fee Paid</div><div class="kpi-val">PKR \${s.paid}</div></div><div class="card"><div>Remaining</div><div class="kpi-val" style="color:\${rem>0?'var(--warn)':'var(--ok)'}">PKR \${rem}</div></div></div>\`;
}
function submitAdm(){
  const name = $('aName').value.trim(); if(!name) return alert('Enter name');
  state.admissions.push({id:'ADM-'+(200+state.admissions.length+1),name,fatherName:$('aFather').value,fatherWhatsapp:$('aWa').value,course:$('aCourse').value,className:$('aClass').value,address:$('aAddr').value,status:'Pending',appliedDate:today()});
  save(); alert('Admission application submitted!'); showView('home');
}
function submitCert(){
  const name = $('cName').value.trim(); if(!name) return alert('Enter name');
  state.certificates.push({id:'CERT-'+(100+state.certificates.length+1),name,fatherName:$('cFather').value,whatsapp:$('cWa').value,city:$('cCity').value,course:$('cCourse').value,type:$('cType').value,status:'Pending',requestDate:today()});
  save(); alert('Certificate order submitted!'); showView('home');
}
function addStudentPrompt(){
  const name = prompt('Student Name:'); if(!name) return;
  const fatherName = prompt('Father Name:')||'';
  const fatherWhatsapp = prompt('Father WhatsApp (03xxxxxxxxx):')||'';
  const course = prompt('Course (Basic Computer, DIT, Graphic Designing, Video Editing, English, Web Development):','Basic Computer')||'Basic Computer';
  const id = 'BCA-'+(1001+state.students.length);
  const fee = courseFee(course);
  state.students.push({id,name,fatherName,fatherWhatsapp,course,className:'Morning A',fee,paid:0,feeStatus:'Not Bring',joinDate:today()});
  save(); render();
}
function delStudent(id){if(!confirm('Delete '+id+'?'))return;state.students=state.students.filter(s=>s.id!==id);save();render();}
function setAtt(id,st){if(!state.attendance[attDate])state.attendance[attDate]={};state.attendance[attDate][id]=st;save();render();}
function markAllP(){if(!state.attendance[attDate])state.attendance[attDate]={};state.students.forEach(s=>state.attendance[attDate][s.id]='P');save();render();}
function toggleFeeStatus(id){const s=state.students.find(x=>x.id===id);if(s){s.feeStatus=s.feeStatus==='Bring'?'Not Bring':'Bring';save();render();}}
function markCertReady(id){const c=state.certificates.find(x=>x.id===id);if(c){c.status='Ready';save();render();}}
function downloadBackup(){
  const blob = new Blob([JSON.stringify(state,null,2)],{type:'application/json'});
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='burhan-academy-backup-'+today()+'.json';a.click();
}
function restoreBackup(inp){
  const f=inp.files[0];if(!f)return;
  const r=new FileReader();r.onload=()=>{try{state=JSON.parse(r.result);save();render();alert('Backup restored!');}catch(e){alert('Invalid JSON');}};r.readAsText(f);
}

render();
</script>
</body>
</html>
`;

export const SETUP_INSTRUCTIONS_MD = `# BURHAN COMPUTER ACADEMY — Setup Instructions (Google Apps Script + Google Sheets)

This package contains:
1. \`Code.gs\` — Complete Google Apps Script backend for Google Sheets (creates all 13 sheets automatically).
2. \`index.html\` — Standalone single-file HTML/CSS/JavaScript web application using \`localStorage\` with optional live Google Sheets sync.
3. \`SETUP_INSTRUCTIONS.md\` — This step-by-step guide.

## Option A: Run Immediately Offline (No Google Account Needed)
1. Double-click \`index.html\` to open it in Chrome, Edge, or any mobile browser.
2. Click **Admin Login** and enter default password: \`1234\`.
3. All records save automatically inside your browser's \`localStorage\`.
4. Use **Backup & GAS → Download JSON Backup** regularly to keep a safe copy.

## Option B: Deploy with Google Sheets + Google Apps Script (Cloud Database)
1. Go to [Google Sheets](https://sheets.google.com) and create a **New Blank Spreadsheet**.
2. Rename the spreadsheet to **Burhan Computer Academy DB**.
3. Open **Extensions → Apps Script**.
4. Delete any existing code in \`Code.gs\` and paste the full contents of our \`Code.gs\`.
5. Click **File (+)** → **HTML**, name it \`index\` (creates \`index.html\`), and paste the full contents of our \`index.html\`.
6. Click **Save** (Ctrl+S).
7. In the Apps Script toolbar dropdown, select **\`setupAcademySheets\`** and click **Run**.
   - Grant permissions when Google asks (Review Permissions → Choose Account → Advanced → Go to project → Allow).
   - Check your Google Sheet — all 13 tabs (\`Students\`, \`Attendance\`, \`Payments\`, \`Certificates\`, \`Results\`, \`Admissions\`, \`Timetable\`, \`Teachers\`, \`TeacherAttendance\`, \`Finance\`, \`Notices\`, \`Broadcasts\`, \`Settings\`) are now created with formatted headers!
8. Click **Deploy → New deployment**:
   - Select type: **Web app**
   - Execute as: **Me**
   - Who has access: **Anyone** (so students and parents can submit admissions, certificate orders, and check the public site)
   - Click **Deploy** and copy the **Web App URL**.
9. Open your deployed Web App URL, sign in to Admin (\`1234\`), go to **Backup & GAS**, paste the Web App URL, and click **Sync Now to Google Sheets**.

## Courses & Tuition Fees Included
- Basic Computer — PKR 1,500
- DIT — PKR 2,500
- Graphic Designing — PKR 3,000
- Video Editing — PKR 3,000
- English — PKR 2,000
- Web Development — PKR 3,000

## اردو مختصر رہنمائی
1. Google Sheets میں نئی اسپریڈشیٹ بنائیں۔
2. **Extensions → Apps Script** کھولیں اور \`Code.gs\` کا کوڈ پیسٹ کریں۔
3. نئی HTML فائل \`index\` بنائیں اور \`index.html\` کا کوڈ پیسٹ کریں۔
4. \`setupAcademySheets\` منتخب کر کے **Run** کریں — تمام شیٹس خود بن جائیں گی۔
5. **Deploy → New Deployment → Web App (Anyone)** سے لنک حاصل کریں۔ ڈیفالٹ ایڈمن پاس ورڈ: **1234**۔
`;

export function downloadTextFile(filename: string, content: string, mime = 'text/plain;charset=utf-8'): void {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function downloadGasZip(): Promise<void> {
  const zip = new JSZip();
  zip.file('Code.gs', GAS_CODE_GS);
  zip.file('index.html', STANDALONE_INDEX_HTML);
  zip.file('SETUP_INSTRUCTIONS.md', SETUP_INSTRUCTIONS_MD);
  const blob = await zip.generateAsync({ type: 'blob' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'BURHAN_COMPUTER_ACADEMY_GAS.zip';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}
