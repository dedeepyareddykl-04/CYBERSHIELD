// --- State & LocalStorage Persistence ---
const defaultStats = {
  linksChecked: 0,
  assessmentsDone: 0,
  scenariosSolved: 0,
  completedChapters: [], // Tracks Module 1 through Module 8
  detectiveXp: 0,
  solvedCases: []
};

let stats = JSON.parse(localStorage.getItem('cs_stats')) || { ...defaultStats };
if (!Array.isArray(stats.completedChapters)) stats.completedChapters = [];
if (!Array.isArray(stats.solvedCases)) stats.solvedCases = [];
if (typeof stats.assessmentsDone !== 'number') stats.assessmentsDone = 0;
if (typeof stats.detectiveXp !== 'number') stats.detectiveXp = 0;

let currentUser = JSON.parse(localStorage.getItem('cs_currentUser')) || null;
let generatedCode = null;
let forgotResetCode = null;

function saveStats() {
  localStorage.setItem('cs_stats', JSON.stringify(stats));
  updateDashboard();
  renderChaptersGrid();
}

// --- Login-First Gate, Forgot Password & Change Password Logic ---
const loginGate = document.getElementById('loginGate');
const appShell = document.getElementById('appShell');

function checkAuthState() {
  if (!loginGate || !appShell) return;
  if (currentUser) {
    loginGate.classList.add('hidden');
    appShell.classList.remove('hidden');
    updateDashboard();
  } else {
    loginGate.classList.remove('hidden');
    appShell.classList.add('hidden');
  }
}

function showGateForm(which) {
  const loginForm = document.getElementById('loginForm');
  const registerForm = document.getElementById('registerForm');
  const forgotForm = document.getElementById('forgotForm');
  const loginTabBtn = document.getElementById('loginTabBtn');
  const registerTabBtn = document.getElementById('registerTabBtn');

  if (loginForm) loginForm.classList.toggle('hidden', which !== 'login');
  if (registerForm) registerForm.classList.toggle('hidden', which !== 'register');
  if (forgotForm) forgotForm.classList.toggle('hidden', which !== 'forgot');

  if (loginTabBtn) loginTabBtn.classList.toggle('active', which === 'login');
  if (registerTabBtn) registerTabBtn.classList.toggle('active', which === 'register');
}

document.getElementById('loginTabBtn')?.addEventListener('click', () => showGateForm('login'));
document.getElementById('registerTabBtn')?.addEventListener('click', () => showGateForm('register'));
document.getElementById('openForgotBtn')?.addEventListener('click', () => showGateForm('forgot'));
document.getElementById('backToLoginBtn')?.addEventListener('click', () => showGateForm('login'));

document.getElementById('sendCodeBtn')?.addEventListener('click', () => {
  generatedCode = Math.floor(100000 + Math.random() * 900000).toString();
  const banner = document.getElementById('demoCodeBanner');
  if (banner) {
    banner.textContent = `Verification Code: ${generatedCode}`;
    banner.classList.remove('hidden');
  }
});

document.getElementById('sendForgotCodeBtn')?.addEventListener('click', () => {
  forgotResetCode = Math.floor(100000 + Math.random() * 900000).toString();
  const banner = document.getElementById('forgotCodeBanner');
  if (banner) {
    banner.textContent = `Reset Verification Code: ${forgotResetCode}`;
    banner.classList.remove('hidden');
  }
});

document.getElementById('registerForm')?.addEventListener('submit', (e) => {
  e.preventDefault();
  const name = document.getElementById('regName').value.trim();
  const email = document.getElementById('regEmail').value.trim().toLowerCase();
  const password = document.getElementById('regPassword').value;
  const code = document.getElementById('regCode').value.trim();
  const msg = document.getElementById('regMsg');

  if (!generatedCode || code !== generatedCode) {
    if (msg) msg.textContent = 'Please click "Get Code" and enter the 6-digit code.';
    return;
  }

  const users = JSON.parse(localStorage.getItem('cs_users')) || [];
  if (users.find(u => u.email === email)) {
    if (msg) msg.textContent = 'An account with this email already exists.';
    return;
  }

  const newUser = { name, email, password };
  users.push(newUser);
  localStorage.setItem('cs_users', JSON.stringify(users));
  currentUser = newUser;
  localStorage.setItem('cs_currentUser', JSON.stringify(currentUser));
  checkAuthState();
});

document.getElementById('loginForm')?.addEventListener('submit', (e) => {
  e.preventDefault();
  const email = document.getElementById('loginEmail').value.trim().toLowerCase();
  const password = document.getElementById('loginPassword').value;
  const msg = document.getElementById('loginMsg');

  const users = JSON.parse(localStorage.getItem('cs_users')) || [];
  const found = users.find(u => u.email === email && u.password === password);
  if (!found) {
    if (msg) msg.textContent = 'Invalid email or password (or use Forgot Password / Create Profile).';
    return;
  }

  currentUser = found;
  localStorage.setItem('cs_currentUser', JSON.stringify(currentUser));
  checkAuthState();
});

document.getElementById('forgotForm')?.addEventListener('submit', (e) => {
  e.preventDefault();
  const email = document.getElementById('forgotEmail').value.trim().toLowerCase();
  const code = document.getElementById('forgotCode').value.trim();
  const newPass = document.getElementById('forgotNewPassword').value;
  const msg = document.getElementById('forgotMsg');

  if (!forgotResetCode || code !== forgotResetCode) {
    if (msg) msg.textContent = 'Please click "Get Code" and enter the 6-digit reset code.';
    return;
  }

  const users = JSON.parse(localStorage.getItem('cs_users')) || [];
  const userIdx = users.findIndex(u => u.email === email);
  if (userIdx === -1) {
    if (msg) msg.textContent = 'No account found with that email. Please create a profile first.';
    return;
  }

  users[userIdx].password = newPass;
  localStorage.setItem('cs_users', JSON.stringify(users));
  currentUser = users[userIdx];
  localStorage.setItem('cs_currentUser', JSON.stringify(currentUser));
  if (msg) msg.textContent = '';
  showGateForm('login');
  checkAuthState();
});

document.getElementById('demoQuickLoginBtn')?.addEventListener('click', () => {
  const demoUser = { name: 'Dedeepya Reddy', email: 'citizen@cybershield.in', password: 'password123' };
  const users = JSON.parse(localStorage.getItem('cs_users')) || [];
  if (!users.find(u => u.email === demoUser.email)) {
    users.push(demoUser);
    localStorage.setItem('cs_users', JSON.stringify(users));
  }
  currentUser = users.find(u => u.email === demoUser.email) || demoUser;
  localStorage.setItem('cs_currentUser', JSON.stringify(currentUser));
  checkAuthState();
});

// Change Password Modal
function openChangePasswordModal() {
  closeProfileMenu();
  const form = document.getElementById('changePassForm');
  const msg = document.getElementById('changePassMsg');
  const modal = document.getElementById('changePassModal');
  if (form) form.reset();
  if (msg) msg.textContent = '';
  if (modal) modal.classList.remove('hidden');
}

document.getElementById('closeChangePassBtn')?.addEventListener('click', () => {
  document.getElementById('changePassModal')?.classList.add('hidden');
});

document.getElementById('changePassForm')?.addEventListener('submit', (e) => {
  e.preventDefault();
  const oldPass = document.getElementById('oldPasswordInput').value;
  const newPass = document.getElementById('newPasswordInput').value;
  const confirmPass = document.getElementById('confirmNewPasswordInput').value;
  const msg = document.getElementById('changePassMsg');

  if (!currentUser) return;

  if (currentUser.password && oldPass !== currentUser.password) {
    if (msg) {
      msg.style.color = '#dc2626';
      msg.textContent = 'Current password is incorrect.';
    }
    return;
  }

  if (newPass !== confirmPass) {
    if (msg) {
      msg.style.color = '#dc2626';
      msg.textContent = 'New passwords do not match.';
    }
    return;
  }

  currentUser.password = newPass;
  localStorage.setItem('cs_currentUser', JSON.stringify(currentUser));

  const users = JSON.parse(localStorage.getItem('cs_users')) || [];
  const idx = users.findIndex(u => u.email === currentUser.email);
  if (idx !== -1) {
    users[idx].password = newPass;
    localStorage.setItem('cs_users', JSON.stringify(users));
  }

  if (msg) {
    msg.style.color = '#16a34a';
    msg.textContent = '✅ Password updated successfully!';
  }
  setTimeout(() => {
    document.getElementById('changePassModal')?.classList.add('hidden');
  }, 1100);
});

function logout() {
  currentUser = null;
  localStorage.removeItem('cs_currentUser');
  closeProfileMenu();
  showGateForm('login');
  checkAuthState();
}

// --- Top-Right Profile Menu ---
const profileMenuBtn = document.getElementById('profileMenuBtn');
const profileDropdown = document.getElementById('profileDropdown');

profileMenuBtn?.addEventListener('click', (e) => {
  e.stopPropagation();
  profileDropdown?.classList.toggle('hidden');
});

function closeProfileMenu() {
  profileDropdown?.classList.add('hidden');
}

document.addEventListener('click', () => closeProfileMenu());

// --- Navigation ---
function switchSection(viewId) {
  document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
  document.querySelectorAll('.nav-btn').forEach(btn => btn.classList.remove('active'));

  const targetView = document.getElementById(viewId);
  if (targetView) targetView.classList.add('active');

  const activeNav = document.querySelector(`.nav-btn[data-section="${viewId}"]`);
  if (activeNav) activeNav.classList.add('active');

  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function openDashboardTool(toolId) {
  switchSection('dashboard');
  switchTool(toolId);
}

function switchTool(toolId) {
  document.querySelectorAll('.tool-panel').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.tool-btn').forEach(b => b.classList.remove('active'));

  const panel = document.getElementById(toolId);
  if (panel) panel.classList.add('active');

  const btn = document.querySelector(`.tool-btn[data-tool="${toolId}"]`);
  if (btn) btn.classList.add('active');
}

document.querySelectorAll('.tool-btn').forEach(btn => {
  if (btn.dataset.tool) {
    btn.addEventListener('click', () => switchTool(btn.dataset.tool));
  }
});

// --- Home Knowledge Hub Tab Switcher ---
function switchHomeHub(panelId) {
  document.querySelectorAll('.hub-panel').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.hub-tab-btn').forEach(b => b.classList.remove('active'));

  const targetPanel = document.getElementById(panelId);
  if (targetPanel) targetPanel.classList.add('active');

  const activeBtn = document.querySelector(`.hub-tab-btn[data-hub="${panelId}"]`);
  if (activeBtn) activeBtn.classList.add('active');

  const hubCard = document.getElementById('homeKnowledgeHub');
  if (hubCard) hubCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

// --- Update Stats & Profile UI ---
function updateDashboard() {
  const completedCount = Math.min(8, stats.completedChapters.length);
  const statModulesEl = document.getElementById('statModules');
  if (statModulesEl) statModulesEl.textContent = `${completedCount} / 8`;

  const badge = document.getElementById('chapterProgressBadge');
  if (badge) badge.textContent = `${completedCount} / 8`;

  const statLinksEl = document.getElementById('statLinks');
  if (statLinksEl) statLinksEl.textContent = stats.linksChecked;

  const statQuizzesEl = document.getElementById('statQuizzes');
  if (statQuizzesEl) statQuizzesEl.textContent = stats.assessmentsDone;

  const totalSolved = stats.scenariosSolved + stats.solvedCases.length;
  const statScenariosEl = document.getElementById('statScenarios');
  if (statScenariosEl) statScenariosEl.textContent = totalSolved;

  const moduleScore = (completedCount / 8) * 65;
  const toolScore = Math.min(35, (totalSolved * 5) + (stats.linksChecked * 3));
  const readiness = Math.min(100, Math.round(moduleScore + toolScore));
  const statScoreEl = document.getElementById('statScore');
  if (statScoreEl) statScoreEl.textContent = `${readiness}%`;

  const xpEl = document.getElementById('detectiveXp');
  if (xpEl) xpEl.textContent = `${stats.detectiveXp} XP`;

  if (currentUser) {
    const initialEl = document.getElementById('profileInitial');
    const nameLabelEl = document.getElementById('profileNameLabel');
    const dropNameEl = document.getElementById('dropFullName');
    const dropEmailEl = document.getElementById('dropEmail');
    const welcomeEl = document.getElementById('welcomeText');
    const fbNameInput = document.getElementById('fbName');

    if (initialEl) initialEl.textContent = currentUser.name.charAt(0).toUpperCase();
    if (nameLabelEl) nameLabelEl.textContent = currentUser.name.split(' ')[0];
    if (dropNameEl) dropNameEl.textContent = currentUser.name;
    if (dropEmailEl) dropEmailEl.textContent = currentUser.email;
    if (welcomeEl) welcomeEl.textContent = `Welcome back, ${currentUser.name}! Explore Modules 1 to 8 or play the animated Cyber Detective scam game.`;
    if (fbNameInput && !fbNameInput.value) fbNameInput.value = currentUser.name;
  }
}

// =========================================================
// ANIMATED REAL-LIFE CYBER DETECTIVE INVESTIGATION GAME (4 SCENARIOS)
// =========================================================
const detectiveCases = [
  {
    id: 'case_rohan_deepfake',
    code: 'CASE #01 • AI DEEPFAKE VIDEO CALL',
    title: 'Rohan’s Evening Walk & Urgent "Father" Video Call',
    victim: 'Rohan (2nd Year Engineering Student)',
    steps: [
      {
        sceneLocation: '🌆 MG Road Footpath • 08:15 PM',
        walkerEmoji: '🚶‍♂️',
        walkerName: 'Rohan (Walking)',
        callerAvatar: '🧔',
        callerTitle: 'Incoming Video Call: +91-93XXX-81209',
        callerSub: 'Video shows a man looking like Rohan’s Father in a hospital hallway',
        evidenceHeader: '📹 Live Video Call Transcript (Audio Slightly Glitchy)',
        evidenceText: 'Rohan was walking home when an unknown number started a WhatsApp video call. On screen, a man who looks and sounds just like his father whispers: "Rohan, my phone fell and broke—I am borrowing a doctor’s phone! I met with a minor accident and need ₹18,000 transferred immediately to UPI ID doctor.care@ybl before they start treatment. Don’t call your mom, she will panic!"',
        clues: [
          'The video call came from an unknown +91 number, not his father’s saved contact.',
          'Lip movements on the video lag slightly behind the voice (classic real-time AI Deepfake / face-swap filter).',
          'Caller demands urgent UPI transfer to an unknown personal ID ("doctor.care@ybl") and warns him NOT to call his mother.'
        ],
        question: 'Rohan stops walking and looks at his phone. What should Rohan do right now?',
        options: [
          {
            text: 'Transfer ₹18,000 immediately to doctor.care@ybl so his "father" gets treated fast.',
            correct: false,
            damage: 60,
            feedback: '🚨 AI Deepfake Trap! Scammers clone faces and voices from public social media videos to stage fake emergencies. ₹18,000 would be gone forever!'
          },
          {
            text: 'Disconnect the unknown video call and directly dial his father’s actual saved phone number (or call his mother) to verify.',
            correct: true,
            xp: 60,
            feedback: '🕵️ Brilliant Detective Instinct! Calling his father’s real number reveals his father is safely sitting at home having dinner—the video call was an AI deepfake!'
          },
          {
            text: 'Share his ATM card number and OTP on the video call so the "hospital" can deduct the fee.',
            correct: false,
            damage: 80,
            feedback: '🚨 Never share card details or OTPs on any call!'
          }
        ]
      },
      {
        sceneLocation: '🏠 Safe at Home • 08:22 PM',
        walkerEmoji: '🧑🏽‍💻',
        walkerName: 'Rohan (Reporting)',
        callerAvatar: '🚫',
        callerTitle: 'Number Blocked: +91-93XXX-81209',
        callerSub: 'Preserving call log & UPI ID evidence',
        evidenceHeader: '📲 Follow-Up Action',
        evidenceText: 'The scammers tried calling again from another number and sent a threatening voice note.',
        clues: [
          'Reporting suspect fraud numbers on Chakshu (sancharsaathi.gov.in) or 1930 helps block scammer SIMs nationwide.'
        ],
        question: 'Step 2: How should Rohan wrap up and protect his family?',
        options: [
          {
            text: 'Set a secret family "Safe Word" for real emergencies, lock social media photos to Private, and report the number on Chakshu / 1930.',
            correct: true,
            xp: 70,
            feedback: '🏆 Case 01 Solved! A family safe word defeats AI voice/video clones every single time.'
          },
          {
            text: 'Post his father’s real phone number publicly online to warn people.',
            correct: false,
            damage: 25,
            feedback: '⚠️ Never post private family phone numbers publicly online!'
          }
        ]
      }
    ]
  },
  {
    id: 'case_ananya_police',
    code: 'CASE #02 • FAKE POLICE VIDEO CALL',
    title: 'Ananya’s Campus Walk & "Mumbai Cyber Police" Call',
    victim: 'Ananya (CSE Student, Bengaluru)',
    steps: [
      {
        sceneLocation: '🌳 College Hostel Lane • 04:40 PM',
        walkerEmoji: '🚶‍♀️',
        walkerName: 'Ananya (Walking)',
        callerAvatar: '👮‍♂️',
        callerTitle: 'Incoming Video Call: "IPS Vikram Rathore"',
        callerSub: 'Caller wears a khaki police uniform with fake station backdrop',
        evidenceHeader: '🎥 Live Video Call Threat',
        evidenceText: 'While walking back from class, Ananya receives a call claiming a FedEx parcel in her name contained illegal passports. The caller switches to video in a police uniform: "You are under Digital Arrest! Stay on this video call and transfer ₹35,000 to our RBI Verification Account within 10 minutes or a police jeep will arrest you at your hostel gate!"',
        clues: [
          'Indian Police and CBI NEVER conduct arrests or interrogations via WhatsApp or Skype video calls.',
          'Government agencies NEVER ask citizens to transfer money to "verify" bank accounts or clear criminal charges.'
        ],
        question: 'Ananya freezes on the sidewalk in panic. What is the right move?',
        options: [
          {
            text: 'Stay on the video call and transfer ₹35,000 from her savings to avoid arrest.',
            correct: false,
            damage: 65,
            feedback: '🚨 Digital Arrest Scam! There is no such thing as "Digital Arrest" in Indian law—the police backdrop is a fake studio.'
          },
          {
            text: 'Immediately hang up the video call, walk to her hostel/parents, and dial 1930 to report the extortion attempt.',
            correct: true,
            xp: 65,
            feedback: '🕵️ Spot On! Hanging up breaks the scammer’s psychological control immediately.'
          }
        ]
      }
    ]
  },
  {
    id: 'case_karthik_upi',
    code: 'CASE #03 • QR CODE & COLLECT TRAP',
    title: 'Karthik at the Metro Station & "Wrong UPI Transfer"',
    victim: 'Karthik (Intern, Hyderabad)',
    steps: [
      {
        sceneLocation: '🚇 Metro Station Exit • 06:55 PM',
        walkerEmoji: '🚶',
        walkerName: 'Karthik (Walking)',
        callerAvatar: '📲',
        callerTitle: 'SMS + Call: +91-78XXX-11904',
        callerSub: 'UPI App Popup: "PAY ₹6,000 to medical-help@oksbi"',
        evidenceHeader: '💬 Urgent Call + UPI Collect Request',
        evidenceText: 'Walking out of the metro station, Karthik gets a frantic call: "Sir, I sent ₹6,000 to your number by mistake! I just sent a refund button on your GPay—please enter your UPI PIN so the ₹6,000 comes back to me!"',
        clues: [
          'Karthik’s own bank app shows ₹0 received.',
          'Entering a UPI PIN ONLY sends money out of your account—it is NEVER required to receive money.'
        ],
        question: 'What should Karthik tap on his UPI screen?',
        options: [
          {
            text: 'Tap "Decline / Block" on the UPI request—no money was ever credited to his bank.',
            correct: true,
            xp: 60,
            feedback: '🏆 Case 03 Solved! Karthik blocked the collect request and kept his ₹6,000 safe.'
          },
          {
            text: 'Enter his UPI PIN to "accept" the incoming money.',
            correct: false,
            damage: 60,
            feedback: '🚨 Trap Triggered! Entering your UPI PIN always deducts money from your bank.'
          }
        ]
      }
    ]
  },
  {
    id: 'case_priya_goldenhour',
    code: 'CASE #04 • 1930 GOLDEN HOUR RESCUE',
    title: 'Priya’s Fake Electricity SMS & 30-Minute Rescue',
    victim: 'Priya (Final Year Student, Chennai)',
    steps: [
      {
        sceneLocation: '🏪 Local Market Street • 09:10 PM',
        walkerEmoji: '🏃‍♀️',
        walkerName: 'Priya (Rushing)',
        callerAvatar: '⚡',
        callerTitle: 'SMS Alert: "Power Cut Tonight at 9:30 PM"',
        callerSub: 'Clicked link & lost ₹12,000 via UPI 20 minutes ago',
        evidenceHeader: '🧾 Post-Fraud Emergency Window (20 Mins Elapsed)',
        evidenceText: 'Priya accidentally entered her details on a fake electricity bill link 20 minutes ago and ₹12,000 was debited (UTR: 429105837412). She is still within the 1–2 hour "Golden Hour"!',
        clues: [
          'Transaction occurred only 20 minutes ago—funds can still be frozen in the scammer’s bank account.',
          'Priya has the 12-digit UTR number (429105837412).'
        ],
        question: 'What is the fastest way to freeze that ₹12,000 before the scammer withdraws it?',
        options: [
          {
            text: 'Dial 1930 immediately with the 12-digit UTR number and file a complaint on https://cybercrime.gov.in.',
            correct: true,
            xp: 75,
            feedback: '🏆 Case 04 Solved! Calling 1930 within 20 minutes placed an immediate bank lien hold on the ₹12,000!'
          },
          {
            text: 'Wait 3 days to see if the electricity board refunds it automatically.',
            correct: false,
            damage: 60,
            feedback: '🚨 Waiting allows scammers to empty the mule bank account within hours!'
          }
        ]
      }
    ]
  }
];

let activeCaseIdx = 0;
let activeStepIdx = 0;
let currentHp = 100;
let unlockedClues = false;

function renderDetectiveGame() {
  const tabsRow = document.getElementById('detectiveCaseTabs');
  const board = document.getElementById('detectiveBoard');
  if (!tabsRow || !board) return;

  tabsRow.innerHTML = detectiveCases.map((c, idx) => {
    const isSolved = stats.solvedCases.includes(c.id);
    return `
      <button type="button" class="case-tab-btn ${idx === activeCaseIdx ? 'active' : ''}" onclick="selectDetectiveCase(${idx})">
        ${isSolved ? '✅' : '🕵️'} Case 0${idx + 1}: ${c.victim.split(' ')[0]}
      </button>
    `;
  }).join('');

  const curCase = detectiveCases[activeCaseIdx];
  const hpEl = document.getElementById('detectiveHp');
  if (hpEl) {
    hpEl.textContent = `${currentHp}%`;
    hpEl.style.color = currentHp > 50 ? '#86efac' : '#fca5a5';
  }

  if (currentHp <= 0) {
    board.innerHTML = `
      <div class="result-box danger">
        <h4>💥 Investigation Failed — Safety HP Reached 0%</h4>
        <p style="margin:0.5rem 0;">The scammer successfully tricked <strong>${curCase.victim}</strong>. Replay the scene and inspect the forensic clues!</p>
        <button type="button" class="btn-primary" style="margin-top:0.75rem;" onclick="selectDetectiveCase(${activeCaseIdx})">🔄 Replay Case 0${activeCaseIdx + 1}</button>
      </div>
    `;
    return;
  }

  if (activeStepIdx >= curCase.steps.length) {
    if (!stats.solvedCases.includes(curCase.id)) {
      stats.solvedCases.push(curCase.id);
      saveStats();
    }
    const nextCase = activeCaseIdx + 1 < detectiveCases.length ? activeCaseIdx + 1 : 0;
    board.innerHTML = `
      <div class="result-box safe">
        <h4>🏆 Case Solved: ${curCase.title}</h4>
        <p style="margin:0.5rem 0;">Great job! You protected <strong>${curCase.victim}</strong> with <strong>${currentHp}% Safety HP</strong> remaining.</p>
        <div style="display:flex;gap:0.75rem;flex-wrap:wrap;margin-top:0.85rem;">
          <button type="button" class="btn-primary" onclick="selectDetectiveCase(${nextCase})">Next Animated Scenario →</button>
          <button type="button" class="btn-secondary" onclick="selectDetectiveCase(${activeCaseIdx})">Replay Scene</button>
        </div>
      </div>
    `;
    return;
  }

  const step = curCase.steps[activeStepIdx];
  board.innerHTML = `
    <div class="case-dossier">
      <div class="dossier-header">
        <span class="dossier-code">${curCase.code} • Scene ${activeStepIdx + 1} of ${curCase.steps.length}</span>
        <span style="color:#94a3b8;font-size:0.86rem;">Character: <strong>${curCase.victim}</strong></span>
      </div>
      <h4 style="font-size:1.2rem;margin-bottom:0.75rem;">${curCase.title}</h4>

      <!-- Animated Walking Street + Incoming Call/SMS Stage -->
      <div class="scene-stage">
        <div class="scene-sky-badges">
          <span>${step.sceneLocation}</span>
          <span>🎬 Live Scenario Replay</span>
        </div>

        <div class="street-track">
          <div class="street-lamps">
            <span>🏮</span><span>🏢</span><span>🌳</span><span>🏮</span>
          </div>
          <div class="walker-actor">
            <div class="walker-sprite">${step.walkerEmoji}</div>
            <span class="walker-name-tag">${step.walkerName}</span>
          </div>
        </div>

        <div class="incoming-alert-bubble">
          <div class="call-screen-header">
            <div class="caller-avatar-ring">${step.callerAvatar}</div>
            <div>
              <span class="live-badge">INCOMING ALERT</span>
              <div style="font-weight:700;font-size:0.9rem;color:#f8fafc;margin-top:0.15rem;">${step.callerTitle}</div>
              <div style="font-size:0.78rem;color:#fca5a5;">${step.callerSub}</div>
            </div>
          </div>
        </div>
      </div>

      <div class="chat-evidence-box">
        <div style="color:#fbbf24;font-size:0.84rem;font-weight:700;margin-bottom:0.35rem;">${step.evidenceHeader}</div>
        <p>${step.evidenceText}</p>
      </div>

      <div class="clue-drawer">
        ${!unlockedClues
          ? `<button type="button" class="btn-secondary" style="padding:0.45rem 0.9rem;font-size:0.86rem;" onclick="revealDetectiveClues()">🔍 Inspect Forensic Clues (${step.clues.length} Red Flags)</button>`
          : `<strong style="color:#38bdf8;font-size:0.9rem;">🔍 Forensic Clues Unlocked:</strong>
             <ul class="clue-list">${step.clues.map(cl => `<li>${cl}</li>`).join('')}</ul>`
        }
      </div>

      <p style="margin:1rem 0 0.65rem;font-size:1.03rem;"><strong>${step.question}</strong></p>
      ${step.options.map((opt, idx) => `<button type="button" class="option-btn" onclick="chooseDetectiveOption(${idx})">${opt.text}</button>`).join('')}
      <div id="detectiveStepFeedback" class="result-box hidden"></div>
    </div>
  `;
}

function selectDetectiveCase(idx) {
  activeCaseIdx = idx;
  activeStepIdx = 0;
  currentHp = 100;
  unlockedClues = false;
  renderDetectiveGame();
}

function revealDetectiveClues() {
  unlockedClues = true;
  renderDetectiveGame();
}

function chooseDetectiveOption(optIdx) {
  const curCase = detectiveCases[activeCaseIdx];
  const step = curCase.steps[activeStepIdx];
  const chosen = step.options[optIdx];
  const fb = document.getElementById('detectiveStepFeedback');

  if (chosen.correct) {
    stats.detectiveXp += chosen.xp || 50;
    saveStats();
    fb.classList.remove('hidden', 'danger');
    fb.classList.add('safe');
    fb.innerHTML = `
      <p>${chosen.feedback} <strong>(+${chosen.xp || 50} XP)</strong></p>
      <button type="button" class="btn-primary" style="margin-top:0.75rem;" onclick="advanceDetectiveStep()">Continue Story →</button>
    `;
  } else {
    currentHp = Math.max(0, currentHp - (chosen.damage || 50));
    const hpEl = document.getElementById('detectiveHp');
    if (hpEl) {
      hpEl.textContent = `${currentHp}%`;
      hpEl.style.color = '#fca5a5';
    }
    fb.classList.remove('hidden', 'safe');
    fb.classList.add('danger');
    fb.innerHTML = `
      <p>${chosen.feedback} <strong>(-${chosen.damage || 50}% Safety HP)</strong></p>
      ${currentHp <= 0
        ? `<button type="button" class="btn-danger" style="margin-top:0.75rem;" onclick="renderDetectiveGame()">View Outcome</button>`
        : `<p style="font-size:0.86rem;margin-top:0.4rem;color:#cbd5e1;">Choose a safer action above to help ${curCase.victim.split(' ')[0]}!</p>`
      }
    `;
  }
}

function advanceDetectiveStep() {
  activeStepIdx++;
  unlockedClues = false;
  renderDetectiveGame();
}

// =========================================================
// MODULES 1 TO 8 (Module Content + Single Combined 8-Question Assessment)
// =========================================================
const learningModules = [
  {
    id: 1,
    label: 'Module 1',
    title: 'UPI & Digital Payment Safety',
    summary: 'How QR code traps, collect requests, and fake payment screenshots work.',
    lesson: {
      heading: 'Module 1 Content: How UPI Fraud Happens & How to Stay Safe',
      points: [
        'A UPI PIN is ONLY required when money is leaving your bank account—never when receiving money.',
        'Scammers send "Collect Requests" disguised as cashback or refunds; approving them deducts your balance.',
        'Always verify credited amounts inside your own bank/UPI app rather than trusting a buyer’s screenshot.'
      ],
      tip: 'Golden Rule: Never scan a QR code or enter your UPI PIN to receive money.'
    },
    assessment: [
      {
        q: 'If someone wants to send you ₹1,000 via UPI, what do you need to do?',
        options: ['Scan their QR code and enter your UPI PIN', 'Nothing—money arrives directly without entering your PIN', 'Click a WhatsApp refund link'],
        answer: 1
      },
      {
        q: 'What happens if you approve an unknown UPI "Collect Request"?',
        options: ['Money is added to your bank', 'Money is deducted from your bank account', 'Your KYC gets updated'],
        answer: 1
      },
      {
        q: 'Can a scammer steal money just by knowing your public UPI ID (e.g., name@okaxis)?',
        options: ['Yes, immediately without PIN', 'No—receiving a UPI ID alone cannot debit funds unless you approve a request or share your PIN', 'Only at night'],
        answer: 1
      },
      {
        q: 'Where should you check to confirm that a UPI payment has truly arrived?',
        options: ['The buyer’s WhatsApp screenshot', 'Your own bank passbook/SMS or official UPI app history', 'A forwarded SMS from an unknown 10-digit mobile number'],
        answer: 1
      },
      {
        q: 'A buyer sends a QR code asking you to scan it to receive an advance payment. What is happening?',
        options: ['Standard business payment', 'A scam attempt to deduct money from your account', 'Bank verification'],
        answer: 1
      },
      {
        q: 'A customer shows a "Payment Successful" screenshot, but your bank SMS has not arrived. What should you do?',
        options: ['Hand over the item immediately', 'Check your actual bank/UPI transaction history inside your own app first', 'Ask for another screenshot'],
        answer: 1
      },
      {
        q: 'You receive a UPI notification saying "Enter PIN to claim ₹2,500 Cashback Reward". What is this?',
        options: ['A legitimate bank reward', 'A malicious collect request trying to debit ₹2,500 from you', 'UPI system maintenance'],
        answer: 1
      },
      {
        q: 'A stranger calls claiming they accidentally sent ₹3,000 to your UPI and sends a link to "return it". What is the safe response?',
        options: ['Click their link and enter your PIN', 'Check your actual bank balance first; if money truly arrived, verify independently without using links', 'Share your ATM card CVV'],
        answer: 1
      }
    ]
  },
  {
    id: 2,
    label: 'Module 2',
    title: 'Phishing Links & Fake Domains',
    summary: 'Spot lookalike bank URLs, SMS lures, and malicious top-level domains.',
    lesson: {
      heading: 'Module 2 Content: Anatomy of a Phishing Link',
      points: [
        'Attackers register lookalike domains (such as sbi-kyc-alert.xyz) to steal net-banking passwords and OTPs.',
        'Always read the domain right before the first single "/" — subdomains like "sbi.verify-login.tk" belong to verify-login.tk, not SBI.',
        'Urgent threats ("Your electricity will be cut tonight" or "Account blocked") are classic social engineering triggers.'
      ],
      tip: 'Golden Rule: Never click banking or KYC links inside SMS/WhatsApp—open the official app directly.'
    },
    assessment: [
      {
        q: 'Which of these URLs is the genuine Government of India cybercrime portal?',
        options: ['http://cybercrime-help.xyz', 'https://cybercrime.gov.in', 'https://gov-in-verify.tk'],
        answer: 1
      },
      {
        q: 'Does the HTTPS padlock icon guarantee that a website is not a scam?',
        options: ['Yes, 100% safe', 'No—scammers also use free SSL certificates on fake domains', 'Only on mobile phones'],
        answer: 1
      },
      {
        q: 'What is "Smishing"?',
        options: ['Phishing attacks carried out through deceptive SMS text messages', 'Creating strong passwords', 'Updating phone software'],
        answer: 0
      },
      {
        q: 'Why do phishing messages often say "Action required within 2 hours or account will be blocked"?',
        options: ['To create panic so you click without checking the URL carefully', 'Because bank servers delete accounts every 2 hours', 'Legal requirement'],
        answer: 0
      },
      {
        q: 'In the URL "https://hdfc-bank.update-kyc.top/login", who actually owns the website?',
        options: ['HDFC Bank', 'update-kyc.top', 'Reserve Bank of India'],
        answer: 1
      },
      {
        q: 'You receive an SMS warning that your electricity will be disconnected tonight unless you click a link. What is the safe action?',
        options: ['Click and pay ₹10 immediately', 'Ignore the link and check your official electricity board app/bill directly', 'Reply with your consumer ID'],
        answer: 1
      },
      {
        q: 'What does an "@" symbol inside a URL like "https://google.com@malicious-site.xyz" do?',
        options: ['Everything before "@" is ignored by the browser, sending you to malicious-site.xyz', 'It sends an email to Google', 'It makes the connection safer'],
        answer: 0
      },
      {
        q: 'Which top-level domain extension is strictly reserved for official Indian government websites?',
        options: ['.gov.in', '.gov-india.xyz', '.in-gov.tk'],
        answer: 0
      }
    ]
  },
  {
    id: 3,
    label: 'Module 3',
    title: '"Digital Arrest" & Impersonation Scams',
    summary: 'Recognize fake police, CBI, customs, and courier extortion video calls.',
    lesson: {
      heading: 'Module 3 Content: How Fake Police & Courier Scams Operate',
      points: [
        'Scammers call claiming a parcel in your name contains illegal items and transfer you to a fake police studio on video call.',
        'They threaten arrest unless you stay on camera and transfer "verification" or "bail" funds to an RBI/court account.',
        'No government agency ever asks citizens to transfer money online to prove innocence.'
      ],
      tip: 'Golden Rule: Disconnect the video call immediately, block the number, and report on 1930.'
    },
    assessment: [
      {
        q: 'Can Indian Police or CBI place you under "Digital Arrest" over a Skype or WhatsApp video call?',
        options: ['Yes, for parcel cases', 'No—Indian law enforcement never conducts arrests or collects money via video call', 'Only on weekends'],
        answer: 1
      },
      {
        q: 'Do real courts or RBI ever ask citizens to transfer money to "verify" innocence?',
        options: ['Never', 'Yes, via UPI', 'Only for students'],
        answer: 0
      },
      {
        q: 'How do most Digital Arrest scams begin?',
        options: ['An automated IVR call claiming a courier/parcel in your name was seized by customs', 'An in-person bank visit', 'A university exam portal'],
        answer: 0
      },
      {
        q: 'If a caller claims a SIM card registered on your Aadhaar is being used for crime, should you transfer money to clear it?',
        options: ['No—it is an extortion script; hang up and verify via official portals like Sanchar Saathi', 'Yes, immediately', 'Only half the amount'],
        answer: 0
      },
      {
        q: 'A caller in a police uniform on WhatsApp video warns you not to tell anyone and demands ₹50,000 to clear a fake courier case. What should you do?',
        options: ['Transfer the money quickly', 'Hang up immediately—it is a Digital Arrest scam—and report it on 1930', 'Share your Aadhaar card on video'],
        answer: 1
      },
      {
        q: 'Why do Digital Arrest scammers order victims to stay on camera without informing family?',
        options: ['To isolate the victim so nobody alerts them that it is a scam', 'Standard police rule', 'To record attendance'],
        answer: 0
      },
      {
        q: 'What should you do if scammers send a fake "CBI Arrest Warrant" PDF on WhatsApp?',
        options: ['Do not panic or pay—real warrants are never served on WhatsApp with payment demands', 'Send them your bank balance screenshot', 'Join a Skype call with them'],
        answer: 0
      },
      {
        q: 'Which helpline should you call if someone attempts a Digital Arrest extortion call on you?',
        options: ['1930 (National Cybercrime Helpline)', '198 (Mobile Network Complaint)', '139 (Railway Enquiry)'],
        answer: 0
      }
    ]
  },
  {
    id: 4,
    label: 'Module 4',
    title: 'Strong Passwords & 2FA Defense',
    summary: 'Protect email, banking, and social accounts from credential stuffing.',
    lesson: {
      heading: 'Module 4 Content: Building Unbreakable Account Security',
      points: [
        'Use a unique 12+ character passphrase for every critical account (primary email, banking, GitHub, Instagram).',
        'Enable Two-Factor Authentication (2FA) using an Authenticator app or SMS OTP so a stolen password alone cannot log in.',
        'Never share 6-digit WhatsApp or email verification codes with anyone—even friends whose accounts may be hacked.'
      ],
      tip: 'Golden Rule: Turn on 2FA on your primary email first, because email controls password resets for everything else.'
    },
    assessment: [
      {
        q: 'Why is using the same password across multiple websites risky?',
        options: ['It slows down your browser', 'If one site suffers a data breach, hackers can unlock all your other accounts', 'Websites block repeated passwords'],
        answer: 1
      },
      {
        q: 'What does 2FA (Two-Factor Authentication) add to your login?',
        options: ['A second verification step beyond just your password', 'Faster Wi-Fi', 'Automatic password sharing'],
        answer: 0
      },
      {
        q: 'Which password is the hardest for automated tools to crack?',
        options: ['Dedeepya2005', 'BlueTiger$Climbs#92River', '12345678'],
        answer: 1
      },
      {
        q: 'Is it safe to save passwords inside an unencrypted text file on a shared computer?',
        options: ['No—anyone using that PC can read them; use a trusted password manager instead', 'Yes, always', 'Only on Desktop'],
        answer: 0
      },
      {
        q: 'A friend messages you on WhatsApp asking for a 6-digit code sent to your SMS by mistake. What is happening?',
        options: ['They are trying to hijack your WhatsApp account', 'They are backing up their photos', 'Normal network check'],
        answer: 0
      },
      {
        q: 'Which account should you secure with 2FA first?',
        options: ['Your primary email account, since it resets passwords for all other services', 'A random gaming forum', 'None'],
        answer: 0
      },
      {
        q: 'What is "Credential Stuffing"?',
        options: ['Hackers testing leaked username/password pairs from one site across banking and email sites', 'Backing up contacts', 'Encrypting a hard drive'],
        answer: 0
      },
      {
        q: 'What is WhatsApp "Two-Step Verification"?',
        options: ['A custom 6-digit PIN required whenever your phone number is registered on a new device', 'Sending two messages at once', 'Changing your profile picture'],
        answer: 0
      }
    ]
  },
  {
    id: 5,
    label: 'Module 5',
    title: 'Safe Apps & Remote Access Traps',
    summary: 'Why unknown APK files and screen-sharing apps drain bank accounts.',
    lesson: {
      heading: 'Module 5 Content: Protecting Your Device from Malware & Screen Spying',
      points: [
        'Malicious APK files disguised as wedding invites, challans, or bank rewards silently forward your incoming OTP SMS to attackers.',
        'Remote desktop apps (AnyDesk, TeamViewer, QuickSupport) let strangers watch your screen in real time.',
        'Keep Google Play Protect enabled and install apps strictly from official app stores.'
      ],
      tip: 'Golden Rule: Never install AnyDesk/TeamViewer on instructions from customer care callers.'
    },
    assessment: [
      {
        q: 'Should you install an ".apk" file sent on WhatsApp to view a wedding invite or traffic challan?',
        options: ['Yes, if it looks urgent', 'No—sideloaded APKs can read your SMS OTPs and steal banking credentials', 'Only on Android'],
        answer: 1
      },
      {
        q: 'What does a screen-sharing app like AnyDesk allow a caller to do?',
        options: ['View everything on your phone screen including OTPs and banking apps', 'Only change wallpaper', 'Boost battery life'],
        answer: 0
      },
      {
        q: 'Where is the safest place to download mobile banking or payment apps?',
        options: ['Official Google Play Store or Apple App Store', 'Links sent in Telegram groups', 'Unknown third-party websites'],
        answer: 0
      },
      {
        q: 'Why is granting "SMS Read Permission" to an unknown utility app dangerous?',
        options: ['It allows the app to silently read your bank OTPs', 'It uses too much screen brightness', 'It deletes your photos'],
        answer: 0
      },
      {
        q: 'Why do scammers ask victims to install AnyDesk during a fake customer support call?',
        options: ['To fix battery drain', 'To mirror the victim’s screen and capture banking logins and OTPs', 'To update Android OS'],
        answer: 1
      },
      {
        q: 'If you accidentally installed a suspicious APK from WhatsApp, what should you do immediately?',
        options: ['Turn on Airplane Mode, uninstall the app, and check bank activity', 'Forward it to friends', 'Leave it installed'],
        answer: 0
      },
      {
        q: 'You receive a file named "RTO_eChallan_Receipt.apk" on WhatsApp. Why is this a trap?',
        options: ['Real traffic challan receipts are PDFs or official parivahan.gov.in links—never an installable .apk app', 'All government receipts are .apk files', 'It is a video file'],
        answer: 0
      },
      {
        q: 'Do genuine bank customer care executives ever ask you to share a 9-digit AnyDesk/TeamViewer code?',
        options: ['Never', 'Yes, for KYC updates', 'Only on Sundays'],
        answer: 0
      }
    ]
  },
  {
    id: 6,
    label: 'Module 6',
    title: 'Social Media Privacy & Identity Theft',
    summary: 'Prevent profile cloning, morphed images, and oversharing risks.',
    lesson: {
      heading: 'Module 6 Content: Locking Down Your Digital Footprint',
      points: [
        'Public photos, birthdates, and college/workplace details make it easy for scammers to impersonate you or guess security questions.',
        'Set personal social media accounts to Private and hide your friend/follower list from strangers.',
        'Verify via a phone call before sending money to a friend who messages asking for an "emergency loan" on social media.'
      ],
      tip: 'Golden Rule: Always call your friend on their real phone number before transferring emergency money.'
    },
    assessment: [
      {
        q: 'What is profile cloning on Instagram or Facebook?',
        options: ['Creating a backup account', 'Scammers copying your public photos and name to ask your friends for urgent money', 'Syncing contacts'],
        answer: 1
      },
      {
        q: 'Who can see your photos and friend list if your social profile is set to Public?',
        options: ['Anyone on the internet, including scammers', 'Only your family', 'Nobody'],
        answer: 0
      },
      {
        q: 'Why should you avoid posting photos of boarding passes, ID cards, or full birthdates publicly?',
        options: ['Attackers can use personal details for identity theft and password/account recovery attacks', 'It lowers image resolution', 'Social media bans ID photos'],
        answer: 0
      },
      {
        q: 'What should you do if you discover a fake account impersonating you?',
        options: ['Report the account for impersonation immediately and alert your friends via status/story', 'Ignore it for months', 'Send them your password'],
        answer: 0
      },
      {
        q: 'Your friend DMs you on Instagram asking for ₹5,000 urgently for a hospital bill via a new UPI ID. What should you do first?',
        options: ['Send the money immediately', 'Call your friend directly on their saved phone number to verify', 'Reply with your bank details'],
        answer: 1
      },
      {
        q: 'Which setting helps stop scammers from messaging all your contacts from a fake clone account?',
        options: ['Hiding your follower/friend list and setting your profile to Private', 'Posting your phone number in bio', 'Using weak passwords'],
        answer: 0
      },
      {
        q: 'A stranger on social media threatens to leak edited/morphed photos unless you pay money ("Sextortion"). What is the right step?',
        options: ['Do not pay; preserve screenshots, block them, and report on cybercrime.gov.in / 1930', 'Transfer money immediately', 'Delete all evidence'],
        answer: 0
      },
      {
        q: 'Why is using your pet’s name or birth year as a password unsafe if you share them on social media?',
        options: ['Attackers can easily guess your password from your public posts', 'Websites forbid pet names', 'It expires in 24 hours'],
        answer: 0
      }
    ]
  },
  {
    id: 7,
    label: 'Module 7',
    title: 'Part-Time Job & Task Scam Awareness',
    summary: 'How "like YouTube videos / rate hotels" Telegram scams steal lakhs.',
    lesson: {
      heading: 'Module 7 Content: How Prepaid Task & Investment Scams Work',
      points: [
        'Scammers reach out via WhatsApp/Telegram offering easy money for liking videos or rating hotels.',
        'After paying a small initial amount to gain trust, they move victims to "prepaid crypto/merchant tasks" requiring ₹10,000 to ₹2,00,000.',
        'When the victim tries to withdraw, the scammers demand "taxes" or "unlock fees" and block them.'
      ],
      tip: 'Golden Rule: A real job pays you for your work—it never asks you to deposit your own money to unlock earnings.'
    },
    assessment: [
      {
        q: 'Why do Telegram "work-from-home task" scammers pay ₹150–₹500 at the very beginning?',
        options: ['Because it is a genuine company', 'To build false trust before demanding large "prepaid VIP deposits" they never return', 'Government stipend'],
        answer: 1
      },
      {
        q: 'Should a legitimate employer ever ask you to deposit money to unlock your salary?',
        options: ['Never', 'Yes, always', 'Only for remote jobs'],
        answer: 0
      },
      {
        q: 'Where do most fake part-time task scams recruit victims?',
        options: ['Unsolicited WhatsApp messages and Telegram groups', 'Official university placement cells', 'Government employment portals'],
        answer: 0
      },
      {
        q: 'What does a fake "dashboard balance" showing ₹85,000 profit on a scam website represent?',
        options: ['Fake numbers controlled by scammers to trick you into paying withdrawal "taxes"', 'Real bank balance', 'RBI-insured funds'],
        answer: 0
      },
      {
        q: 'What is the biggest red flag of an online part-time job offer?',
        options: ['Asking for a resume', 'Asking you to deposit money first to complete "prepaid tasks" or withdraw earnings', 'Conducting an interview'],
        answer: 1
      },
      {
        q: 'If you already lost money in a prepaid Telegram task group, what should you do?',
        options: ['Pay more "tax" to get a refund', 'Stop paying immediately, save screenshots/UTR IDs, and report on 1930', 'Delete Telegram'],
        answer: 1
      },
      {
        q: 'Why do other members inside a scam Telegram group post screenshots claiming they earned ₹50,000?',
        options: ['They are fake accomplice accounts run by the scammers to pressure you into depositing', 'They are real employees', 'They are bank auditors'],
        answer: 0
      },
      {
        q: 'What is the golden rule to verify any online earning opportunity?',
        options: ['Real work pays you; any platform demanding money upfront to earn or withdraw is a scam', 'Higher deposit always guarantees profit', 'If it has a Telegram group, it is safe'],
        answer: 0
      }
    ]
  },
  {
    id: 8,
    label: 'Module 8',
    title: 'The 1930 "Golden Hour" Emergency Protocol',
    summary: 'Exact steps to freeze stolen money within the first 2 hours of fraud.',
    lesson: {
      heading: 'Module 8 Content: Immediate Action Plan When Cyber Fraud Strikes',
      points: [
        'Act within the first 1–2 hours ("Golden Hour"): dial 1930 immediately so the Citizen Financial Cyber Fraud Reporting System can put a lien/freeze on the scammer’s account.',
        'File a detailed complaint on https://cybercrime.gov.in with screenshots of the transaction, UTR number, and scammer’s UPI/phone details.',
        'Call your bank’s official toll-free number to block compromised cards, UPI, or internet banking.'
      ],
      tip: 'Golden Rule: Speed saves money—report on 1930 first before visiting a police station.'
    },
    assessment: [
      {
        q: 'What is the most important 12-digit identifier needed when reporting a fraudulent UPI/bank transfer?',
        options: ['Your Wi-Fi MAC address', 'The 12-digit UTR (Unique Transaction Reference) number', 'Your phone serial number'],
        answer: 1
      },
      {
        q: 'What is the 24x7 National Cybercrime Helpline number in India?',
        options: ['1930', '108', '1999'],
        answer: 0
      },
      {
        q: 'Which official website allows citizens to file cybercrime complaints online in India?',
        options: ['https://cybercrime.gov.in', 'http://cyber-complaint.xyz', 'https://report-fraud-fast.tk'],
        answer: 0
      },
      {
        q: 'Besides calling 1930, who else should you notify immediately if your card or net banking was compromised?',
        options: ['Your bank’s official customer care to block the compromised card/UPI', 'Random social media pages', 'Nobody'],
        answer: 0
      },
      {
        q: 'If someone loses money to a cyber scammer, what should be their very first step?',
        options: ['Wait 3 days to see if the bank refunds it automatically', 'Call 1930 immediately with the 12-digit UTR number and file at cybercrime.gov.in', 'Delete all chat messages'],
        answer: 1
      },
      {
        q: 'Why is reporting within the first 1–2 hours called the "Golden Hour"?',
        options: ['Banks can freeze the stolen funds before the scammer withdraws or moves them', 'Helpline is only open for 2 hours', 'It gives extra interest'],
        answer: 0
      },
      {
        q: 'Which set of details should you keep ready before dialing 1930?',
        options: ['12-digit UTR number, exact transaction amount, date/time, and scammer’s UPI ID/phone number', 'Only your home Wi-Fi password', 'Your favorite movie'],
        answer: 0
      },
      {
        q: 'Should you delete scammer chats, call logs, or fake payment screenshots after losing money?',
        options: ['No—preserve all screenshots, UTR receipts, and call logs as official investigation evidence', 'Yes, clear everything immediately', 'Only delete the UTR number'],
        answer: 0
      }
    ]
  }
];

let activeModuleId = null;
let activeModuleStep = 'lesson';
let modQuizIdx = 0;
let modQuizScore = 0;

function renderChaptersGrid() {
  const grid = document.getElementById('chaptersGrid');
  if (!grid) return;

  grid.innerHTML = learningModules.map(mod => {
    const isDone = stats.completedChapters.includes(mod.id);
    return `
      <div class="chapter-card ${isDone ? 'completed-chap' : ''}" onclick="openChapter(${mod.id})">
        <div>
          <div class="chap-top">
            <span class="chap-num">${mod.label}</span>
            <span class="chap-status ${isDone ? 'done' : 'pending'}">${isDone ? '✅ Completed' : 'Open Module'}</span>
          </div>
          <h4>${mod.title}</h4>
          <p>${mod.summary}</p>
        </div>
        <button type="button" class="btn-secondary" style="width:100%;padding:0.5rem;">
          ${isDone ? 'Review Module' : 'Start Module →'}
        </button>
      </div>
    `;
  }).join('');
}

function openChapter(moduleId) {
  activeModuleId = moduleId;
  const mod = learningModules.find(m => m.id === moduleId);
  if (!mod) return;

  const reader = document.getElementById('chapterReaderCard');
  if (reader) reader.classList.remove('hidden');

  const tagEl = document.getElementById('readerChapterTag');
  const titleEl = document.getElementById('readerTitle');
  const subEl = document.getElementById('readerSubtitle');

  if (tagEl) tagEl.textContent = `${mod.label} of ${learningModules.length}`;
  if (titleEl) titleEl.textContent = `${mod.label}: ${mod.title}`;
  if (subEl) subEl.textContent = mod.summary;

  switchChapterStep('lesson');
  reader?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function closeChapterReader() {
  document.getElementById('chapterReaderCard')?.classList.add('hidden');
  activeModuleId = null;
}

function switchChapterStep(step) {
  activeModuleStep = step;
  modQuizIdx = 0;
  modQuizScore = 0;

  document.getElementById('chapTabLesson')?.classList.toggle('active', step === 'lesson');
  document.getElementById('chapTabAssessment')?.classList.toggle('active', step === 'assessment');

  renderModuleStep();
}

function renderModuleStep() {
  const mod = learningModules.find(m => m.id === activeModuleId);
  const box = document.getElementById('chapterStepContent');
  if (!mod || !box) return;

  if (activeModuleStep === 'lesson') {
    box.innerHTML = `
      <div class="lesson-body">
        <h4>${mod.lesson.heading}</h4>
        <ul class="lesson-points">
          ${mod.lesson.points.map(pt => `<li>${pt}</li>`).join('')}
        </ul>
        <div class="lesson-tip-box">🛡️ <strong>${mod.lesson.tip}</strong></div>
        <button type="button" class="btn-primary" onclick="switchChapterStep('assessment')">📝 Start ${mod.label} Assessment (${mod.assessment.length} Questions) →</button>
      </div>
    `;
    return;
  }

  const questions = mod.assessment;
  if (modQuizIdx >= questions.length) {
    const passed = modQuizScore >= 6; // Pass with at least 6/8 (75%)
    if (passed) {
      if (!stats.completedChapters.includes(mod.id)) {
        stats.completedChapters.push(mod.id);
      }
      stats.assessmentsDone++;
      saveStats();
    }

    const nextId = mod.id < learningModules.length ? mod.id + 1 : null;
    box.innerHTML = `
      <div class="result-box ${passed ? 'safe' : 'warn'}">
        <h4>${passed ? `🎉 ${mod.label} Assessment Passed!` : `⚠️ ${mod.label} Assessment Score: ${modQuizScore}/${questions.length}`}</h4>
        <p style="margin:0.5rem 0;">You scored <strong>${modQuizScore} out of ${questions.length}</strong>${!passed ? ' (Score at least 6/8 to mark this module complete).' : '.'}</p>
        <div style="display:flex;gap:0.75rem;flex-wrap:wrap;margin-top:0.85rem;">
          ${passed
            ? (nextId
              ? `<button type="button" class="btn-primary" onclick="openChapter(${nextId})">Open Module ${nextId} →</button>`
              : `<button type="button" class="btn-primary" onclick="switchSection('dashboard')">All 8 Modules Completed! View Dashboard →</button>`)
            : `<button type="button" class="btn-secondary" onclick="switchChapterStep('lesson')">← Review Module Content</button>
               <button type="button" class="btn-primary" onclick="switchChapterStep('assessment')">Retry Assessment</button>`
          }
        </div>
      </div>
    `;
    return;
  }

  const qObj = questions[modQuizIdx];
  box.innerHTML = `
    <div style="color:#38bdf8;font-size:0.88rem;font-weight:600;margin-bottom:0.35rem;">${mod.label} — Assessment (Question ${modQuizIdx + 1} of ${questions.length})</div>
    <p style="margin-bottom:0.75rem;font-size:1.05rem;"><strong>${qObj.q}</strong></p>
    ${qObj.options.map((opt, idx) => `<button type="button" class="option-btn" onclick="answerModuleQuestion(${idx})">${opt}</button>`).join('')}
  `;
}

function answerModuleQuestion(choice) {
  const mod = learningModules.find(m => m.id === activeModuleId);
  if (!mod) return;
  if (choice === mod.assessment[modQuizIdx].answer) {
    modQuizScore++;
  }
  modQuizIdx++;
  renderModuleStep();
}

// --- Myths vs. Facts & Cybercrime Stories Content ---
const mythsAndFacts = [
  {
    myth: '“I need to enter my UPI PIN or scan a QR code to receive money.”',
    fact: 'Entering a UPI PIN or scanning a QR code ONLY deducts money from your account—never to receive funds.'
  },
  {
    myth: '“Only people with lots of money in their bank get targeted by hackers.”',
    fact: 'Automated phishing SMS and fake job/parcel links target everyone indiscriminately—students are among the most targeted groups.'
  },
  {
    myth: '“If a website has a padlock icon (HTTPS), it is 100% safe and genuine.”',
    fact: 'HTTPS only encrypts traffic; scammers also register fake domains with free SSL certificates (e.g., https://bank-kyc-update.xyz).'
  },
  {
    myth: '“Police or CBI officers conduct ‘Digital Arrests’ over WhatsApp/Skype video calls.”',
    fact: 'Indian law enforcement NEVER conducts arrests or demands bail transfers over video calls. Hang up immediately and dial 1930.'
  }
];

const cyberStories = [
  {
    tag: 'Case Study #1 • Fake Courier & Digital Arrest',
    title: 'The Parcel With Illegal Items Call',
    story: 'A Bengaluru engineering student received an IVR call claiming a FedEx parcel in her name contained illegal drugs. She was transferred to a fake “cyber officer” on Skype who demanded ₹45,000 for “account verification.”',
    lesson: 'Takeaway: Courier companies and police never demand money over video calls to clear your name.'
  },
  {
    tag: 'Case Study #2 • Marketplace QR Code Trap',
    title: 'Selling a Used Study Table Online',
    story: 'While selling furniture online, a buyer sent a QR code saying “Scan this to receive ₹3,500 advance.” The seller entered their UPI PIN and lost ₹3,500 instead of receiving it.',
    lesson: 'Takeaway: Never scan a QR code or enter your UPI PIN when you are the one receiving payment.'
  },
  {
    tag: 'Case Study #3 • Golden Hour 1930 Recovery',
    title: 'How Reporting Within 40 Minutes Saved ₹28,000',
    story: 'A victim clicked a fake electricity bill SMS link and lost ₹28,000. Instead of waiting until the next day, they called 1930 within 40 minutes with the 12-digit UTR number, freezing the funds before withdrawal.',
    lesson: 'Takeaway: Dial 1930 immediately within the first 1–2 hours ("Golden Hour") to block fraudulent transfers.'
  }
];

function renderMythsAndStories() {
  const mythsGrid = document.getElementById('mythsGrid');
  if (mythsGrid) {
    mythsGrid.innerHTML = mythsAndFacts.map(item => `
      <div class="myth-card">
        <span class="myth-tag">❌ MYTH</span>
        <p><strong>${item.myth}</strong></p>
        <div class="fact-box">
          <strong>✅ FACT</strong>
          <span>${item.fact}</span>
        </div>
      </div>
    `).join('');
  }

  const storiesGrid = document.getElementById('storiesGrid');
  if (storiesGrid) {
    storiesGrid.innerHTML = cyberStories.map(s => `
      <div class="story-card">
        <span class="story-badge">${s.tag}</span>
        <h4>${s.title}</h4>
        <p>${s.story}</p>
        <div class="story-lesson">🛡️ ${s.lesson}</div>
      </div>
    `).join('');
  }
}

// --- Separate Feedback Page Logic ---
function renderRecentFeedback() {
  const allFeedback = JSON.parse(localStorage.getItem('cs_feedback')) || [];
  const box = document.getElementById('recentFeedbackBox');
  const list = document.getElementById('recentFeedbackList');
  if (!box || !list) return;

  if (allFeedback.length === 0) {
    box.classList.add('hidden');
    return;
  }

  box.classList.remove('hidden');
  list.innerHTML = allFeedback.slice().reverse().map(item => `
    <div class="fb-entry">
      <div class="fb-entry-meta">
        <span><strong>${item.category}</strong> • ${item.rating || ''}</span>
        <span>${item.date}</span>
      </div>
      <p>${item.message}</p>
    </div>
  `).join('');
}

document.getElementById('feedbackForm')?.addEventListener('submit', (e) => {
  e.preventDefault();
  const name = document.getElementById('fbName').value.trim();
  const email = document.getElementById('fbEmail').value.trim();
  const category = document.getElementById('fbCategory').value;
  const rating = document.getElementById('fbRating').value;
  const message = document.getElementById('fbMessage').value.trim();

  const allFeedback = JSON.parse(localStorage.getItem('cs_feedback')) || [];
  allFeedback.push({ name, email, category, rating, message, date: new Date().toLocaleString() });
  localStorage.setItem('cs_feedback', JSON.stringify(allFeedback));

  const statusEl = document.getElementById('fbStatus');
  if (statusEl) {
    statusEl.textContent = `✅ Thank you, ${name}! Your "${category}" submission has been recorded.`;
    statusEl.classList.remove('hidden');
  }
  document.getElementById('feedbackForm')?.reset();
  if (currentUser) {
    const fbNameInput = document.getElementById('fbName');
    if (fbNameInput) fbNameInput.value = currentUser.name;
  }
  renderRecentFeedback();
});

// --- Victim Crime Reporting Helpers ---
function copyHelpline() {
  navigator.clipboard.writeText('1930');
  const notice = document.getElementById('copyNotice');
  if (notice) {
    notice.classList.remove('hidden');
    setTimeout(() => notice.classList.add('hidden'), 3000);
  }
}

function toggleChecklist() {
  document.getElementById('victimPrepBox')?.scrollIntoView({ behavior: 'smooth' });
}

// --- Tool 1: Suspicious Link Checker + Example URLs ---
function analyzeUrl(rawUrl) {
  const resultBox = document.getElementById('urlResult');
  if (!rawUrl || !resultBox) return;

  let riskScore = 0;
  const flags = [];
  const lower = rawUrl.toLowerCase();

  if (!lower.startsWith('https://')) {
    riskScore += 30;
    flags.push('Does not use HTTPS encryption.');
  }
  if (/https?:\/\/\d+\.\d+\.\d+\.\d+/.test(lower)) {
    riskScore += 40;
    flags.push('Uses a raw IP address instead of a legitimate domain name.');
  }
  if (/\.(xyz|tk|ml|ga|cf|top|click)(\/|$)/.test(lower)) {
    riskScore += 30;
    flags.push('Uses a high-risk/commonly abused top-level domain.');
  }
  if (lower.includes('@')) {
    riskScore += 35;
    flags.push('Contains "@" symbol, which masks the real destination server.');
  }
  if (/(login|verify|update|bank|secure|free-gift|prize|kyc|alert)/.test(lower)) {
    riskScore += 20;
    flags.push('Contains common phishing urgency/trigger keywords.');
  }

  resultBox.classList.remove('hidden', 'safe', 'warn', 'danger');
  if (riskScore >= 50) {
    resultBox.classList.add('danger');
    resultBox.innerHTML = `<strong>🚨 High Risk (${riskScore}/100)</strong><ul>${flags.map(f => `<li>${f}</li>`).join('')}</ul>`;
  } else if (riskScore >= 20) {
    resultBox.classList.add('warn');
    resultBox.innerHTML = `<strong>⚠️ Moderate Risk (${riskScore}/100)</strong><ul>${flags.map(f => `<li>${f}</li>`).join('')}</ul>`;
  } else {
    resultBox.classList.add('safe');
    resultBox.innerHTML = `<strong>✅ Looks Safe (Low Risk)</strong><p>Uses HTTPS and no suspicious phishing patterns were found.</p>`;
  }

  stats.linksChecked++;
  saveStats();
}

document.getElementById('checkUrlBtn')?.addEventListener('click', () => {
  const input = document.getElementById('urlInput');
  if (input) analyzeUrl(input.value.trim());
});

function testExampleUrl(sampleUrl) {
  const input = document.getElementById('urlInput');
  if (input) input.value = sampleUrl;
  analyzeUrl(sampleUrl);
}

// --- Tool 2: Scam Scenarios ---
const scenarios = [
  {
    title: 'The "Wrongly Sent Money" UPI Call',
    text: 'A stranger calls claiming they accidentally sent ₹5,000 to your UPI ID and begs you to click a "Refund" link they just sent on WhatsApp.',
    options: [
      { text: 'Click the WhatsApp link and enter your UPI PIN to return it.', safe: false, feedback: 'Never enter your UPI PIN to receive or "refund" via an unknown link—that is a collect request!' },
      { text: 'Check your actual bank/UPI app balance first; never use external links.', safe: true, feedback: 'Correct! Always verify inside your official banking app.' }
    ]
  },
  {
    title: 'Fake Tech Support Pop-Up',
    text: 'A loud browser pop-up says your PC is infected and tells you to call a toll-free number and install AnyDesk.',
    options: [
      { text: 'Close the browser tab (Alt+F4 or Task Manager) and run Windows Defender.', safe: true, feedback: 'Correct! Legitimate companies never lock your browser and demand remote access.' },
      { text: 'Call the number and let them connect.', safe: false, feedback: 'Scammers use remote access tools to steal banking details.' }
    ]
  }
];

let scenIdx = 0;

function renderScenario() {
  const container = document.getElementById('scenarioContainer');
  if (!container) return;
  const s = scenarios[scenIdx % scenarios.length];
  container.innerHTML = `<h4>${s.title}</h4><p style="margin:0.75rem 0;">${s.text}</p>` +
    s.options.map((o, i) => `<button class="option-btn" onclick="chooseScenario(${i})">${o.text}</button>`).join('') +
    `<div id="scenFeedback" class="result-box hidden"></div>`;
}

function chooseScenario(i) {
  const s = scenarios[scenIdx % scenarios.length];
  const chosen = s.options[i];
  const fb = document.getElementById('scenFeedback');
  if (!fb) return;
  fb.classList.remove('hidden', 'safe', 'danger');
  fb.classList.add(chosen.safe ? 'safe' : 'danger');
  fb.innerHTML = `<p>${chosen.feedback}</p><button class="btn-secondary" style="margin-top:0.75rem;" onclick="nextScenario()">Next Scenario</button>`;
  if (chosen.safe) {
    stats.scenariosSolved++;
    saveStats();
  }
}

function nextScenario() {
  scenIdx++;
  renderScenario();
}

// --- Tool 3: Fake Payment Screenshot Quiz ---
const paymentCases = [
  {
    app: 'PayQuick UPI',
    amount: '₹2,500.00',
    status: 'PAID SUCCESSFULLY',
    txnId: 'TXN_000000000',
    upi: 'customer@okaxis',
    time: 'Today, 25:61 PM',
    isFake: true,
    reason: 'Impossible timestamp ("25:61 PM") and placeholder transaction ID ("TXN_000000000") prove this receipt was edited.'
  },
  {
    app: 'PayQuick UPI',
    amount: '₹850.00',
    status: 'Completed',
    txnId: '419283746510',
    upi: 'shopkeeper@sbi',
    time: '24 Nov, 04:15 PM',
    isFake: false,
    reason: 'Valid 12-digit UTR number and realistic timestamp—though you should always still confirm the credit in your own bank app.'
  },
  {
    app: 'BharatPay Wallet',
    amount: '₹12,000.00',
    status: 'PAYMENT CREDITED ✅✅',
    txnId: '12345',
    upi: 'merchant-store@ybl',
    time: '32 Nov 2026, 11:10 AM',
    isFake: true,
    reason: 'Notice the non-existent date ("32 Nov"), 5-digit fake Txn ID ("12345"), and informal double-check emojis.'
  },
  {
    app: 'InstaBank IMPS',
    amount: '₹3,200.00',
    status: 'Settled',
    txnId: '632910485721',
    upi: 'traders.blr@icici',
    time: '25 Nov 2026, 02:42 PM',
    isFake: false,
    reason: 'Consistent 12-digit reference ID, clean typography, and valid timestamp.'
  },
  {
    app: 'G-Transfer UPI',
    amount: '₹1,499.00',
    status: 'Processing... (Money Will Arrive in 24 Hrs)',
    txnId: 'PENDING_9988',
    upi: 'buyer99@oksbi',
    time: '25 Nov 2026, 06:18 PM',
    isFake: true,
    reason: 'Scammers use fake "Processing" screens to trick sellers into handing over goods before any money actually leaves their account.'
  }
];

let payIdx = 0;

function renderPaymentQuiz() {
  const container = document.getElementById('paymentContainer');
  if (!container) return;
  const p = paymentCases[payIdx % paymentCases.length];
  container.innerHTML = `
    <div style="text-align:center;color:#94a3b8;font-size:0.88rem;">Receipt ${(payIdx % paymentCases.length) + 1} of ${paymentCases.length}</div>
    <div class="receipt-box">
      <div class="receipt-header"><strong>${p.app}</strong><div style="color:#16a34a;font-weight:700;">${p.status}</div></div>
      <div class="receipt-row"><span>Amount:</span><strong>${p.amount}</strong></div>
      <div class="receipt-row"><span>To:</span><span>${p.upi}</span></div>
      <div class="receipt-row"><span>Txn ID:</span><span>${p.txnId}</span></div>
      <div class="receipt-row"><span>Time:</span><span>${p.time}</span></div>
    </div>
    <div style="display:flex;gap:1rem;justify-content:center;">
      <button class="btn-primary" onclick="checkPayment(false)">✅ Genuine</button>
      <button class="btn-secondary" onclick="checkPayment(true)">🚨 Fake Screenshot</button>
    </div>
    <div id="payFeedback" class="result-box hidden"></div>`;
}

function checkPayment(userSaidFake) {
  const p = paymentCases[payIdx % paymentCases.length];
  const fb = document.getElementById('payFeedback');
  if (!fb) return;
  const correct = userSaidFake === p.isFake;
  fb.classList.remove('hidden', 'safe', 'danger');
  fb.classList.add(correct ? 'safe' : 'danger');
  fb.innerHTML = `<strong>${correct ? '✅ Correct!' : '❌ Incorrect!'}</strong><p>${p.reason}</p>
    <button class="btn-secondary" style="margin-top:0.75rem;" onclick="payIdx++;renderPaymentQuiz();">Next Receipt →</button>`;
}

// --- Tool 4: Interactive Simulator ---
const simMessages = [
  {
    sender: '+91-98XXX-XXXXX (Unknown)',
    body: 'CONGRATS! Your number won ₹50,000 in Lucky Draw. Click http://claim-prize-now.tk to claim within 10 mins.',
    isPhishing: true
  },
  {
    sender: 'GitHub',
    body: 'A new SSH key was added to your account. If this was you, no action is needed.',
    isPhishing: false
  }
];

let simIdx = 0;

function renderSimulator() {
  const container = document.getElementById('simulatorContainer');
  if (!container) return;
  const m = simMessages[simIdx % simMessages.length];
  container.innerHTML = `
    <div style="background:#0b1120;padding:1rem;border-radius:8px;border:1px solid #334155;margin-bottom:1rem;">
      <div style="color:#94a3b8;font-size:0.85rem;">From: ${m.sender}</div>
      <p style="margin-top:0.5rem;">${m.body}</p>
    </div>
    <div style="display:flex;gap:1rem;">
      <button class="btn-primary" onclick="checkSim(true)">🚩 Report Phishing</button>
      <button class="btn-secondary" onclick="checkSim(false)">✅ Trust Message</button>
    </div>
    <div id="simFeedback" class="result-box hidden"></div>`;
}

function checkSim(reported) {
  const m = simMessages[simIdx % simMessages.length];
  const fb = document.getElementById('simFeedback');
  if (!fb) return;
  const correct = reported === m.isPhishing;
  fb.classList.remove('hidden', 'safe', 'danger');
  fb.classList.add(correct ? 'safe' : 'danger');
  fb.innerHTML = `<strong>${correct ? '✅ Good eye!' : '❌ Watch out!'}</strong>
    <p>${m.isPhishing ? 'This is a classic phishing lure using urgency and a suspicious .tk domain.' : 'This is a standard security notification with no suspicious links.'}</p>
    <button class="btn-secondary" style="margin-top:0.75rem;" onclick="simIdx++;renderSimulator();">Next Message</button>`;
}

// --- Tool 5: Security Checkup (10 Items) ---
const checkupItems = [
  'I use unique passwords for every important email, banking, and social account.',
  'Two-Factor Authentication (2FA) is enabled on my email, WhatsApp, and bank apps.',
  'My phone and laptop OS are updated to the latest security patches.',
  'I never share OTPs, CVV numbers, or UPI PINs with anyone over call or chat.',
  'I check URLs for HTTPS and exact domain spelling before logging in.',
  'I never install remote screen-sharing apps (AnyDesk, TeamViewer) for strangers.',
  'I verify UPI payment credits inside my own bank app rather than trusting screenshots.',
  'I only download apps from official Google Play Store / Apple App Store (no unknown APK files).',
  'My social media profiles have privacy locks enabled to prevent photo/identity cloning.',
  'I have saved the National Cybercrime Helpline (1930) in my emergency contacts.'
];

function renderCheckup() {
  const list = document.getElementById('checkupList');
  if (!list) return;
  list.innerHTML = checkupItems.map((item) => `
    <label class="checklist-item">
      <input type="checkbox" class="hygiene-cb" onchange="updateHygiene()" />
      <span>${item}</span>
    </label>
  `).join('');
}

function updateHygiene() {
  const cbs = document.querySelectorAll('.hygiene-cb');
  const checked = Array.from(cbs).filter(c => c.checked).length;
  const countEl = document.getElementById('hygieneCount');
  const scoreEl = document.getElementById('hygieneScore');
  if (countEl) countEl.textContent = `${checked} / ${cbs.length}`;
  if (scoreEl) scoreEl.textContent = `${Math.round((checked / cbs.length) * 100)}%`;
}

// --- Initialize ---
checkAuthState();
renderDetectiveGame();
renderChaptersGrid();
renderMythsAndStories();
renderRecentFeedback();
renderScenario();
renderPaymentQuiz();
renderSimulator();
renderCheckup();