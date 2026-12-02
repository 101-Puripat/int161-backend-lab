/**
 * Offline Local Test Runner for Express.js RESTful API Practice Exam
 * Course: INT161 Basic Backend Development
 * Domain: World Countries & Cities Service
 * 
 * Total Score: 110 points (Full Score: 100 points)
 * Response Envelopes: NO timestamp
 * 
 * Usage:
 *   node tests/test-runner.mjs [studentId] [port]
 *   Example: node tests/test-runner.mjs 68130500001
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ANSI Colors
const RESET = '\x1b[0m';
const BOLD = '\x1b[1m';
const GREEN = '\x1b[32m';
const RED = '\x1b[31m';
const YELLOW = '\x1b[33m';
const CYAN = '\x1b[36m';
const GRAY = '\x1b[90m';

// Load students lookup from students.csv
function loadStudentRoster() {
  const csvPath = path.resolve(__dirname, '../students.csv');
  if (!fs.existsSync(csvPath)) return {};
  const lines = fs.readFileSync(csvPath, 'utf-8').split('\n').map(l => l.trim()).filter(Boolean);
  const map = {};
  for (let i = 1; i < lines.length; i++) {
    const parts = lines[i].split(',').map(s => s?.trim());
    const id = parts[0];
    const name = parts[1] || '';
    const secretKey = parts[2] || `68SK${id.slice(-5)}`;
    if (id) map[id] = { id, name, secretKey };
  }
  return map;
}

const studentRoster = loadStudentRoster();
let studentId = process.argv[2];
const port = process.argv[3] || 3000;
const baseUrl = `http://localhost:${port}`;

// Find student profile from student.json in current or adjacent directory
function findStudentProfile(sid) {
  const candidates = [
    path.resolve(process.cwd(), 'student.json'),
    path.resolve(process.cwd(), `exam-${sid}`, 'student.json'),
    path.resolve(__dirname, `../exam-${sid}`, 'student.json'),
    path.resolve(__dirname, '../student.json')
  ];
  for (const c of candidates) {
    if (fs.existsSync(c)) {
      try {
        const s = JSON.parse(fs.readFileSync(c, 'utf-8'));
        if (!sid || s.studentId === sid) {
          return {
            id: s.studentId,
            name: s.name,
            secretKey: s.secretKey
          };
        }
      } catch (e) {}
    }
  }
  return null;
}

if (!studentId) {
  const profile = findStudentProfile();
  if (profile) studentId = profile.id;
}

if (!studentId) {
  const firstId = Object.keys(studentRoster)[0] || '68130500001';
  studentId = firstId;
  console.log(`${YELLOW}No student ID provided. Defaulting to: ${studentId}${RESET}`);
}

const localProfile = findStudentProfile(studentId);
const expectedStudent = studentRoster[studentId] || localProfile || {
  id: studentId,
  name: '___________ _________',
  secretKey: `68SK${studentId.slice(-5)}`
};

if (expectedStudent.name === '___________ _________' && localProfile?.name) {
  expectedStudent.name = localProfile.name;
}
if ((!expectedStudent.secretKey || expectedStudent.secretKey === 'N/A') && localProfile?.secretKey) {
  expectedStudent.secretKey = localProfile.secretKey;
}

const apiPrefix = `${baseUrl}/api/${studentId}`;

class TestSuite {
  constructor() {
    this.results = [];
    this.totalScore = 0;
    this.maxScore = 110;
  }

  async runTest(name, category, points, fn) {
    process.stdout.write(`  • [${category}] ${name} ... `);
    const start = Date.now();
    try {
      await fn();
      const duration = Date.now() - start;
      this.totalScore += points;
      this.results.push({ name, category, points, maxPoints: points, passed: true, duration });
      console.log(`${GREEN}PASSED${RESET} (${points}/${points} pts) ${GRAY}[${duration}ms]${RESET}`);
    } catch (err) {
      const duration = Date.now() - start;
      this.results.push({ name, category, points: 0, maxPoints: points, passed: false, duration, error: err.message });
      console.log(`${RED}FAILED${RESET} (0/${points} pts)`);
      console.log(`    ${RED}↳ Reason: ${err.message}${RESET}`);
    }
  }

  printSummary() {
    console.log('\n' + '='.repeat(65));
    console.log(`${BOLD}               EXAM TEST RESULTS SUMMARY${RESET}`);
    console.log('='.repeat(65));
    console.log(`Student ID : ${CYAN}${expectedStudent.id}${RESET}`);
    console.log(`Name       : ${CYAN}${expectedStudent.name}${RESET}`);
    console.log(`Secret Key : ${GRAY}${expectedStudent.secretKey}${RESET}`);
    console.log(`Tested URL : ${GRAY}${apiPrefix}${RESET}`);
    console.log('-'.repeat(65));

    const categories = [...new Set(this.results.map(r => r.category))];
    for (const cat of categories) {
      const catResults = this.results.filter(r => r.category === cat);
      const catScore = catResults.reduce((acc, r) => acc + r.points, 0);
      const catMax = catResults.reduce((acc, r) => acc + r.maxPoints, 0);
      const catColor = catScore === catMax ? GREEN : catScore > 0 ? YELLOW : RED;
      console.log(`  ${cat.padEnd(35)} : ${catColor}${catScore}/${catMax} pts${RESET}`);
    }

    console.log('-'.repeat(65));
    const finalColor = this.totalScore >= 80 ? GREEN : this.totalScore >= 50 ? YELLOW : RED;
    console.log(`${BOLD}TOTAL SCORE${RESET}                    : ${finalColor}${BOLD}${this.totalScore} / ${this.maxScore} points (Max: 100)${RESET}`);
    console.log('='.repeat(65));

    const reportPath = path.resolve(__dirname, `test-report-${studentId}.json`);
    const reportData = {
      timestamp: new Date().toISOString(),
      student: expectedStudent,
      totalScore: this.totalScore,
      maxScore: this.maxScore,
      results: this.results
    };
    fs.writeFileSync(reportPath, JSON.stringify(reportData, null, 2), 'utf-8');
    console.log(`${GRAY}Detailed report saved to: ${reportPath}${RESET}\n`);
  }
}

async function verifyServerIsRunning() {
  try {
    await fetch(`${baseUrl}/`, { signal: AbortSignal.timeout(3000) });
    return true;
  } catch (err) {
    try {
      await fetch(`${apiPrefix}/student-info`, { signal: AbortSignal.timeout(3000) });
      return true;
    } catch (e) {
      return false;
    }
  }
}

async function main() {
  console.log(`\n${BOLD}============================================================${RESET}`);
  console.log(`${BOLD} 🌍 INT161 Offline Exam Evaluator - World Countries Service ${RESET}`);
  console.log(`${BOLD}============================================================${RESET}`);
  console.log(`Checking connection to: ${CYAN}${baseUrl}${RESET} ...`);

  const serverOnline = await verifyServerIsRunning();
  if (!serverOnline) {
    console.log(`\n${RED}${BOLD}ERROR: Cannot connect to Express server at ${baseUrl}${RESET}`);
    console.log(`${YELLOW}Please make sure your server is running before executing this test!${RESET}`);
    console.log(`Steps:`);
    console.log(`  1. cd exam-${studentId}`);
    console.log(`  2. npm start`);
    console.log(`  3. Run this tester again: node tests/test-runner.mjs ${studentId}\n`);
    process.exit(1);
  }

  console.log(`${GREEN}Server is responding! Starting evaluation suite...${RESET}\n`);

  const suite = new TestSuite();
  let createdCountryId = null;
  const testTimestamp = Date.now().toString().slice(-4);
  const testCode = `T${testTimestamp.slice(-2)}`;
  const testName = `Testland_${testTimestamp}`;

  // -------------------------------------------------------------
  // PART 2.1: Student Identity (10 pts)
  // -------------------------------------------------------------
  await suite.runTest('Student Identity Endpoint', '2.1 Identity', 10, async () => {
    const testIp = '127.0.0.1';
    const testTime = new Date().toISOString();
    const res = await fetch(`${apiPrefix}/student-info?ip=${testIp}&time=${testTime}`);
    if (res.status !== 200) throw new Error(`Expected HTTP 200, got ${res.status}`);
    const json = await res.json();
    if (!json.success && json.success !== undefined) throw new Error(`Envelope 'success' must be true`);
    if (json.timestamp !== undefined) throw new Error(`Response body should NOT include 'timestamp'`);
    const data = json.data || json;
    if (String(data.studentId).trim() !== String(expectedStudent.id).trim()) {
      throw new Error(`studentId mismatch. Expected '${expectedStudent.id}', got '${data.studentId}'`);
    }
    if (expectedStudent.secretKey && expectedStudent.secretKey !== 'N/A') {
      if (String(data.secretKey).trim() !== String(expectedStudent.secretKey).trim()) {
        throw new Error(`secretKey mismatch. Expected '${expectedStudent.secretKey}', got '${data.secretKey}'`);
      }
    }
    if (data.ip !== testIp) {
      throw new Error(`IP mismatch. Expected '${testIp}', got '${data.ip}'`);
    }
    if (data.time !== testTime) {
      throw new Error(`Time mismatch. Expected '${testTime}', got '${data.time}'`);
    }
  });

  // -------------------------------------------------------------
  // PART 2.2 - ข้อ 1: GET Countries (Pagination & Summary DTO) (20 pts)
  // -------------------------------------------------------------
  await suite.runTest('Pagination (page, limit, total, totalPages)', '2.2-1 GET Countries List', 10, async () => {
    const res = await fetch(`${apiPrefix}/countries?page=1&limit=5`);
    if (res.status !== 200) throw new Error(`Expected HTTP 200, got ${res.status}`);
    const json = await res.json();
    if (!json.success) throw new Error(`Response envelope must have success: true`);
    if (json.timestamp !== undefined) throw new Error(`Response body should NOT include 'timestamp'`);
    if (!json.pagination) throw new Error(`Response must include 'pagination' object when page/limit provided`);
    
    const p = json.pagination;
    if (p.page != 1) throw new Error(`Pagination 'page' expected 1, got ${p.page}`);
    if (p.limit != 5) throw new Error(`Pagination 'limit' expected 5, got ${p.limit}`);
    if (typeof p.total !== 'number' || p.total < 20) throw new Error(`Pagination 'total' expected >= 20, got ${p.total}`);
    if (p.totalPages < 4) throw new Error(`Pagination 'totalPages' expected >= 4, got ${p.totalPages}`);

    // Verify page 2
    const resPage2 = await fetch(`${apiPrefix}/countries?page=2&limit=5`);
    if (resPage2.status === 200) {
      const json2 = await resPage2.json();
      if (json2.pagination && json2.pagination.page != 2) {
        throw new Error(`Pagination 'page' expected 2 for page=2 query, got ${json2.pagination.page}`);
      }
    }
  });

  await suite.runTest('Summary DTO (exclude detail/sensitive fields)', '2.2-1 GET Countries List', 10, async () => {
    const res = await fetch(`${apiPrefix}/countries?page=1&limit=5`);
    if (res.status !== 200) throw new Error(`Expected HTTP 200, got ${res.status}`);
    const json = await res.json();
    const items = json.data;
    if (!Array.isArray(items) || items.length === 0) throw new Error(`Data must be an array`);
    const item = items[0];
    if (!item.id || (!item.countryCode && !item.country_code) || !item.name) {
      throw new Error(`Summary DTO missing essential fields: 'id', 'countryCode', 'name'`);
    }
    if (item.continent === undefined || item.population === undefined) {
      throw new Error(`Summary DTO missing 'continent' or 'population'`);
    }
    if (item.head_of_state || item.headOfState) {
      throw new Error(`Summary DTO should NOT leak 'headOfState'`);
    }
    if (item.cities) {
      throw new Error(`Summary DTO should NOT contain 'cities' (cities belong in Detail DTO only)`);
    }
  });

  // -------------------------------------------------------------
  // PART 2.2 - ข้อ 2: GET Country by ID (Detail DTO) (20 pts)
  // -------------------------------------------------------------
  await suite.runTest('GET Country by ID & Detail DTO', '2.2-2 GET Country Detail', 15, async () => {
    const res = await fetch(`${apiPrefix}/countries/1`);
    if (res.status !== 200) throw new Error(`GET /countries/1 expected HTTP 200, got ${res.status}`);
    const json = await res.json();
    if (json.timestamp !== undefined) throw new Error(`Response body should NOT include 'timestamp'`);
    const c = json.data || json;
    if (c.id != 1) throw new Error(`Expected country ID 1, got ${c.id}`);
    if ((!c.countryCode && !c.country_code) || !c.name) throw new Error(`Detail DTO missing countryCode or name`);
    if (!c.region || !c.continent) throw new Error(`Detail DTO missing region or continent`);
  });

  await suite.runTest('GET Non-existent ID -> 404 Not Found', '2.2-2 GET Country Detail', 5, async () => {
    const notFoundRes = await fetch(`${apiPrefix}/countries/99999`);
    if (notFoundRes.status !== 404) throw new Error(`GET /countries/99999 expected HTTP 404, got ${notFoundRes.status}`);
    const json = await notFoundRes.json();
    if (json.success !== false) throw new Error(`Error response must have success: false`);
  });

  // -------------------------------------------------------------
  // PART 2.2 - ข้อ 3: POST Country & Code Duplicate Check (25 pts)
  // -------------------------------------------------------------
  await suite.runTest('POST Create Country (201 Created)', '2.2-3 POST Country', 15, async () => {
    const newCountry = {
      country_code: testCode,
      name: testName,
      continent: 'Asia',
      region: 'Southeast Asia',
      surface_area: 50000.00,
      population: 1500000,
      head_of_state: 'Test Governor'
    };

    const res = await fetch(`${apiPrefix}/countries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newCountry)
    });

    if (res.status !== 201) throw new Error(`Expected HTTP 201 Created, got ${res.status}`);
    const json = await res.json();
    if (json.timestamp !== undefined) throw new Error(`Response body should NOT include 'timestamp'`);
    const created = json.data || json.result || json;
    createdCountryId = created.id || created.insertId;
    if (!createdCountryId) {
      const listRes = await fetch(`${apiPrefix}/countries?page=1&limit=50`);
      const listJson = await listRes.json();
      const found = listJson.data?.find(x => (x.countryCode || x.country_code) === testCode);
      if (found) createdCountryId = found.id;
    }
    if (!createdCountryId) throw new Error(`Could not determine newly created country ID`);
  });

  await suite.runTest('Application Duplicate Code/Name Check (409 Conflict)', '2.2-3 POST Country', 10, async () => {
    // Attempt to insert duplicate country_code 'THA'
    const dupCountry = {
      country_code: 'THA',
      name: 'Duplicate Thailand',
      continent: 'Asia',
      region: 'Southeast Asia',
      surface_area: 513120.00,
      population: 71600000
    };

    const res = await fetch(`${apiPrefix}/countries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(dupCountry)
    });

    if (res.status !== 409 && res.status !== 400) {
      throw new Error(`Expected HTTP 409 Conflict (or 400) for duplicate country_code, got ${res.status}`);
    }
    const json = await res.json();
    if (json.success !== false) throw new Error(`Error response must have success: false`);
  });

  // -------------------------------------------------------------
  // PART 2.2 - ข้อ 4: PUT Update Country (20 pts)
  // -------------------------------------------------------------
  await suite.runTest('PUT Update Country (200 OK)', '2.2-4 PUT Country', 15, async () => {
    if (!createdCountryId) throw new Error(`Skipped: Created country ID not found`);
    const updateData = {
      population: 2000000,
      head_of_state: 'Updated Governor'
    };

    const res = await fetch(`${apiPrefix}/countries/${createdCountryId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updateData)
    });

    if (res.status !== 200) throw new Error(`Expected HTTP 200 OK, got ${res.status}`);
    const json = await res.json();
    if (json.timestamp !== undefined) throw new Error(`Response body should NOT include 'timestamp'`);
  });

  await suite.runTest('PUT Non-existent ID -> 404 Not Found', '2.2-4 PUT Country', 5, async () => {
    const res = await fetch(`${apiPrefix}/countries/99999`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ population: 1000 })
    });
    if (res.status !== 404) throw new Error(`Expected HTTP 404, got ${res.status}`);
    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
      throw new Error(`Expected JSON error response (application/json), got '${contentType}'`);
    }
    const json = await res.json();
    if (json.success !== false) throw new Error(`Error response must have success: false`);
  });

  // -------------------------------------------------------------
  // PART 2.2 - ข้อ 5: DELETE Country (15 pts)
  // -------------------------------------------------------------
  await suite.runTest('DELETE Country (204 No Content)', '2.2-5 DELETE Country', 10, async () => {
    if (!createdCountryId) throw new Error(`Skipped: Created country ID not found`);
    const res = await fetch(`${apiPrefix}/countries/${createdCountryId}`, {
      method: 'DELETE'
    });

    if (res.status !== 204 && res.status !== 200) {
      throw new Error(`Expected HTTP 204 No Content, got ${res.status}`);
    }

    const checkRes = await fetch(`${apiPrefix}/countries/${createdCountryId}`);
    if (checkRes.status !== 404) {
      throw new Error(`Deleted country should return 404, got ${checkRes.status}`);
    }
  });

  await suite.runTest('DELETE Non-existent ID -> 404 Not Found', '2.2-5 DELETE Country', 5, async () => {
    const res = await fetch(`${apiPrefix}/countries/99999`, {
      method: 'DELETE'
    });
    if (res.status !== 404) throw new Error(`Expected HTTP 404, got ${res.status}`);
    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
      throw new Error(`Expected JSON error response (application/json), got '${contentType}'`);
    }
    const json = await res.json();
    if (json.success !== false) throw new Error(`Error response must have success: false`);
  });

  suite.printSummary();
}

main().catch(err => {
  console.error(`${RED}Unexpected Tester Failure: ${err.message}${RESET}`);
  process.exit(1);
});
