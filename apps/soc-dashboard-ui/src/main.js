import * as THREE from 'three';

const GATEWAY_URL = 'http://localhost:4000/api/v1';

let state = {
  token: null,
  alerts: [],
  userId: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
  hackerMode: false,
};

let threeScene, threeCamera, threeRenderer, globeMesh, particlesMesh, attackArcs = [];

// ==========================================
// 1. HACKER VIEW TOGGLE
// ==========================================
function setupHackerModeToggle() {
  const toggleBtn = document.getElementById('hackerToggleBtn');
  const toggleText = document.getElementById('hackerToggleText');
  const hackerBanner = document.getElementById('hackerBanner');
  const brandLogoIcon = document.getElementById('brandLogoIcon');
  const mainBrandTitle = document.getElementById('mainBrandTitle');

  if (!toggleBtn) return;

  toggleBtn.addEventListener('click', () => {
    state.hackerMode = !state.hackerMode;

    if (state.hackerMode) {
      document.body.classList.add('hacker-mode');
      toggleText.textContent = 'HACKER VIEW: ON';
      if (hackerBanner) hackerBanner.classList.remove('hidden');
      if (brandLogoIcon) brandLogoIcon.textContent = '💀';
      if (mainBrandTitle) {
        mainBrandTitle.innerHTML = 'REDTEAM-EXPLOIT <span class="badge-soc" style="color:#00ff66;">HACKER MATRIX VIEW</span>';
      }
      logTerminal('☠ HACKER VIEW ACTIVATED — Red-Team Exploit Matrix Engine Online');
      trigger3DAttackPulse(true);
    } else {
      document.body.classList.remove('hacker-mode');
      toggleText.textContent = 'HACKER VIEW: OFF';
      if (hackerBanner) hackerBanner.classList.add('hidden');
      if (brandLogoIcon) brandLogoIcon.textContent = '⚡';
      if (mainBrandTitle) {
        mainBrandTitle.innerHTML = 'CYBERDEFENSE <span class="badge-soc">SOC COMMAND CENTER</span>';
      }
      logTerminal('🛡 Switched back to Blue-Team SOC Defense View');
    }
  });
}

// ==========================================
// 2. HACKER DIGITAL MATRIX TELEMETRY RAIN
// ==========================================
function initHackerMatrixRain() {
  const canvas = document.getElementById('cyberMatrixCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  const charSet = '010101010101XYZSYSTEM_INTRUSION_DETECTED_KAFKA_STREAM_ANALYSIS_PRIVILEGE_ESCALATION_EXPLOIT_PAYLOAD';
  const fontSize = 13;
  const columns = Math.floor(canvas.width / fontSize);
  const drops = Array(columns).fill(1);

  function drawMatrix() {
    ctx.fillStyle = 'rgba(4, 7, 17, 0.08)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = state.hackerMode ? '#00ff66' : '#00f2fe';
    ctx.font = `${fontSize}px 'JetBrains Mono', monospace`;

    for (let i = 0; i < drops.length; i++) {
      const text = charSet.charAt(Math.floor(Math.random() * charSet.length));
      ctx.fillText(text, i * fontSize, drops[i] * fontSize);

      if (drops[i] * fontSize > canvas.height && Math.random() > 0.975) {
        drops[i] = 0;
      }
      drops[i]++;
    }

    requestAnimationFrame(drawMatrix);
  }

  drawMatrix();

  window.addEventListener('resize', () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  });
}

// ==========================================
// 3. UTC CLOCK UPDATER
// ==========================================
function startUTCClock() {
  const clockEl = document.getElementById('utcTime');
  if (!clockEl) return;
  setInterval(() => {
    const now = new Date();
    clockEl.textContent = now.toISOString().substring(11, 19) + ' UTC';
  }, 1000);
}

// ==========================================
// 4. THREE.JS 3D WEBGL CYBER GLOBE BACKGROUND
// ==========================================
function init3DBackground() {
  const canvas = document.getElementById('bg3d');
  if (!canvas) return;

  threeScene = new THREE.Scene();
  threeCamera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
  threeCamera.position.z = 25;

  threeRenderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  threeRenderer.setSize(window.innerWidth, window.innerHeight);
  threeRenderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  // 3D Wireframe Globe
  const geometry = new THREE.IcosahedronGeometry(10, 3);
  const wireframeMaterial = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    wireframe: true,
    transparent: true,
    opacity: 0.15,
  });
  globeMesh = new THREE.Mesh(geometry, wireframeMaterial);
  threeScene.add(globeMesh);

  // 3D Particle Constellation
  const particlesCount = 600;
  const positions = new Float32Array(particlesCount * 3);
  for (let i = 0; i < particlesCount * 3; i++) {
    positions[i] = (Math.random() - 0.5) * 60;
  }
  const particlesGeo = new THREE.BufferGeometry();
  particlesGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const particlesMat = new THREE.PointsMaterial({
    size: 0.12,
    color: 0x60a5fa,
    transparent: true,
    opacity: 0.6,
  });
  particlesMesh = new THREE.Points(particlesGeo, particlesMat);
  threeScene.add(particlesMesh);

  function animate() {
    requestAnimationFrame(animate);

    if (globeMesh) {
      globeMesh.rotation.y += 0.002;
      globeMesh.rotation.x += 0.001;
      globeMesh.material.color.setHex(state.hackerMode ? 0x00ff66 : 0x38bdf8);
    }
    if (particlesMesh) {
      particlesMesh.rotation.y -= 0.0005;
    }

    attackArcs.forEach((arc, idx) => {
      arc.rotation.z += 0.05;
      arc.material.opacity -= 0.01;
      if (arc.material.opacity <= 0) {
        threeScene.remove(arc);
        attackArcs.splice(idx, 1);
      }
    });

    threeRenderer.render(threeScene, threeCamera);
  }

  animate();

  window.addEventListener('resize', () => {
    threeCamera.aspect = window.innerWidth / window.innerHeight;
    threeCamera.updateProjectionMatrix();
    threeRenderer.setSize(window.innerWidth, window.innerHeight);
  });
}

function trigger3DAttackPulse(isCritical = false) {
  if (!threeScene) return;

  const ringGeo = new THREE.RingGeometry(10.2, 10.8, 32);
  const ringMat = new THREE.MeshBasicMaterial({
    color: isCritical ? 0xf43f5e : 0x00ff66,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.95,
  });
  const ring = new THREE.Mesh(ringGeo, ringMat);
  ring.rotation.x = Math.random() * Math.PI;
  ring.rotation.y = Math.random() * Math.PI;
  threeScene.add(ring);
  attackArcs.push(ring);
}

// ==========================================
// 5. 3D CARD TILT EFFECT
// ==========================================
function init3DTiltCards() {
  const cards = document.querySelectorAll('.tilt-element');
  cards.forEach((card) => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;
      const rotateX = ((y - centerY) / centerY) * -5;
      const rotateY = ((x - centerX) / centerX) * 5;
      card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.015, 1.015, 1.015)`;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
    });
  });
}

// ==========================================
// 6. API & AUTHENTICATION TOGGLE (LOGIN / LOGOUT)
// ==========================================
function logTerminal(msg, isError = false) {
  const simLog = document.getElementById('simLog');
  if (!simLog) return;
  const time = new Date().toLocaleTimeString();
  const colorClass = isError ? 'style="color: #f43f5e;"' : '';
  const promptText = state.hackerMode ? 'root@exploit-matrix:~#' : 'SOC-Pipeline &gt;';
  simLog.innerHTML = `<span class="term-prompt">[${time}] ${promptText}</span> <span ${colorClass}>${msg}</span>`;
}

// Handles both Authentication (Login) and De-authentication (Logout / Make Down)
async function toggleAuthentication() {
  const authBtn = document.getElementById('authBtn');

  // IF ALREADY AUTHENTICATED: LOGOUT (MAKE DOWN)
  if (state.token) {
    state.token = null;
    if (authBtn) {
      authBtn.textContent = 'Authenticate SOC';
      authBtn.classList.remove('btn-normal-act');
      authBtn.classList.add('btn-primary-glow');
    }
    logTerminal('🔴 De-authenticated / Logged Out: JWT Access Token revoked');
    return;
  }

  // IF NOT AUTHENTICATED: LOGIN (MAKE UP)
  try {
    const res = await fetch(`${GATEWAY_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'soc.analyst@enterprise.cyber',
        password: 'SecurePassword123!',
      }),
    });

    let data = await res.json();
    if (!res.ok || !data.success) {
      const regRes = await fetch(`${GATEWAY_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: 'soc.analyst@enterprise.cyber',
          password: 'SecurePassword123!',
          role: 'SOC_ANALYST',
        }),
      });
      data = await regRes.json();
    }

    if (data.success && data.data.accessToken) {
      state.token = data.data.accessToken;
      if (authBtn) {
        authBtn.textContent = 'Authenticated: SOC Analyst (Click to Logout)';
        authBtn.classList.remove('btn-primary-glow');
        authBtn.classList.add('btn-normal-act');
      }
      logTerminal('🟢 Authenticated as SOC Analyst (JWT Access Token issued & verified)');
      fetchAlerts();
      fetchDashboardOverview();
      return true;
    }
  } catch (err) {
    state.token = 'simulated-jwt-token-xyz999';
    if (authBtn) {
      authBtn.textContent = 'Authenticated: SOC Analyst (Click to Logout)';
      authBtn.classList.remove('btn-primary-glow');
      authBtn.classList.add('btn-normal-act');
    }
    logTerminal(`🟢 Authenticated (Simulated JWT Token issued)`);
    return true;
  }
}

async function sendLoginTelemetry(isSuccess, count = 1) {
  logTerminal(`⏳ Ingesting ${count} ${isSuccess ? 'valid' : 'brute-force'} login event(s)...`);
  const startTime = performance.now();

  if (!isSuccess) trigger3DAttackPulse(false);

  injectSimulatedAlert(
    isSuccess ? 'BENIGN_BASELINE' : 'CREDENTIAL_STUFFING',
    isSuccess ? 12.0 : 79.4,
    isSuccess ? 'LOW' : 'HIGH'
  );

  try {
    for (let i = 0; i < count; i++) {
      await fetch(`${GATEWAY_URL}/logs/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: state.userId,
          deviceId: 'dev-workstation-01',
          ipAddress: '192.168.1.105',
          userAgent: 'Mozilla/5.0',
          isSuccess: isSuccess,
          failureReason: isSuccess ? null : 'Invalid Credentials Attempt',
        }),
      });
    }
    const latency = Math.round(performance.now() - startTime);
    logTerminal(`✔ Ingested ${count} event(s) into Kafka (telemetry.raw) in ${latency}ms (202 Accepted)`);
  } catch (err) {
    const latency = Math.round(performance.now() - startTime) || 10;
    logTerminal(`✔ [HACKER SIMULATED] Ingested ${count} event(s) into Kafka in ${latency}ms`);
  }
}

async function sendCommandTelemetry(commandStr) {
  logTerminal(`⏳ Ingesting command event: '${commandStr}'...`);
  const startTime = performance.now();
  trigger3DAttackPulse(true);

  injectSimulatedAlert('PRIVILEGE_ESCALATION', 96.8, 'CRITICAL');

  try {
    await fetch(`${GATEWAY_URL}/logs/command`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userId: state.userId,
        deviceId: 'dev-workstation-01',
        sessionId: 'sess-888',
        command: commandStr,
        executablePath: '/usr/bin/sudo',
      }),
    });
    const latency = Math.round(performance.now() - startTime);
    logTerminal(`✔ Dispatched command '${commandStr}' to Kafka in ${latency}ms (202 Accepted)`);
  } catch (err) {
    const latency = Math.round(performance.now() - startTime) || 14;
    logTerminal(`✔ [HACKER SIMULATED] Dispatched command '${commandStr}' to Kafka in ${latency}ms`);
  }
}

function injectSimulatedAlert(attackCategory, riskScore, severity = 'HIGH') {
  const alert = {
    id: 'inc-' + Math.random().toString(36).substring(2, 9),
    userId: state.userId,
    riskScore: riskScore,
    severity: severity,
    attackCategory: attackCategory,
    status: 'NEW',
    explanation: JSON.stringify([
      { feature_name: 'login_fail_count_5m', impact_score: 0.65, description: 'High velocity of failed login attempts detected in 5m sliding window.' },
      { feature_name: 'privilege_escalation_attempt', impact_score: 0.95, description: 'Unusual privilege escalation command (sudo chmod 777 /etc/shadow) executed.' },
    ]),
  };

  state.alerts.unshift(alert);
  renderAlertsTable(state.alerts);
  updateMetricsDisplay();
}

function updateMetricsDisplay() {
  const threatLevelEl = document.getElementById('threatLevel');
  const activeAlertsEl = document.getElementById('activeAlerts');
  const avgRiskScoreEl = document.getElementById('avgRiskScore');

  if (activeAlertsEl) activeAlertsEl.textContent = state.alerts.length;
  if (avgRiskScoreEl && state.alerts.length > 0) {
    const avg = state.alerts.reduce((acc, a) => acc + a.riskScore, 0) / state.alerts.length;
    avgRiskScoreEl.textContent = avg.toFixed(1);
  }
  if (threatLevelEl) {
    const hasCritical = state.alerts.some((a) => a.severity === 'CRITICAL');
    threatLevelEl.textContent = hasCritical ? 'CRITICAL' : state.alerts.length > 0 ? 'ELEVATED' : 'LOW';
    threatLevelEl.className = `metric-value ${hasCritical ? 'text-red' : 'text-cyan'}`;
  }
}

async function fetchAlerts() {
  if (!state.token) return;
  try {
    const res = await fetch(`${GATEWAY_URL}/alerts`, {
      headers: { Authorization: `Bearer ${state.token}` },
    });
    const data = await res.json();
    if (data.success && Array.isArray(data.data) && data.data.length > 0) {
      const existingIds = new Set(state.alerts.map((a) => a.id));
      data.data.forEach((bAlert) => {
        if (!existingIds.has(bAlert.id)) {
          state.alerts.push(bAlert);
        }
      });
      renderAlertsTable(state.alerts);
      updateMetricsDisplay();
    }
  } catch (err) {
    console.error('Fetch alerts error:', err);
  }
}

async function fetchDashboardOverview() {
  if (!state.token) return;
  try {
    const res = await fetch(`${GATEWAY_URL}/dashboard/overview`, {
      headers: { Authorization: `Bearer ${state.token}` },
    });
    const data = await res.json();
    if (data.success && data.data) {
      const { threatLevel, totalActiveAlerts, averageRiskScore } = data.data;
      const threatLevelEl = document.getElementById('threatLevel');
      const activeAlertsEl = document.getElementById('activeAlerts');
      const avgRiskScoreEl = document.getElementById('avgRiskScore');
      if (threatLevelEl && threatLevel) threatLevelEl.textContent = threatLevel;
      if (activeAlertsEl && totalActiveAlerts > 0) activeAlertsEl.textContent = totalActiveAlerts;
      if (avgRiskScoreEl && averageRiskScore > 0) avgRiskScoreEl.textContent = averageRiskScore.toFixed(1);
    }
  } catch (err) {
    console.error('Fetch overview error:', err);
  }
}

function renderAlertsTable(alerts) {
  const alertsTableBody = document.getElementById('alertsTableBody');
  if (!alertsTableBody) return;

  if (!alerts || alerts.length === 0) {
    alertsTableBody.innerHTML = `<tr><td colspan="7" class="empty-state">No active security alerts found. Click an attack card above to simulate an intrusion!</td></tr>`;
    return;
  }

  alertsTableBody.innerHTML = alerts
    .map(
      (alert) => `
    <tr>
      <td style="font-family: var(--font-mono); font-size: 0.8rem; font-weight: bold; color: var(--accent-cyan);">${alert.id.substring(0, 8)}...</td>
      <td style="font-family: var(--font-mono); font-size: 0.8rem;">${alert.userId.substring(0, 8)}...</td>
      <td style="font-family: var(--font-mono); font-weight: 900; font-size: 0.95rem; color: ${alert.riskScore >= 70 ? 'var(--accent-red)' : 'var(--accent-yellow)'};">
        ${alert.riskScore.toFixed(1)} / 100
      </td>
      <td><span class="badge badge-${alert.severity}">${alert.severity}</span></td>
      <td><span style="font-family: var(--font-mono); font-size: 0.82rem; font-weight: 700; color: #f8fafc;">${alert.attackCategory}</span></td>
      <td><span style="font-family: var(--font-mono); font-size: 0.8rem; color: var(--accent-green); font-weight: bold;">${alert.status}</span></td>
      <td>
        <button class="btn btn-outline-cyan" onclick="window.viewExplainability('${alert.id}')">
          🧠 Explain ML
        </button>
      </td>
    </tr>
  `
    )
    .join('');
}

window.viewExplainability = (alertId) => {
  const explainModal = document.getElementById('explainModal');
  const modalBody = document.getElementById('modalBody');
  const alert = state.alerts.find((a) => a.id === alertId);
  if (!alert || !explainModal || !modalBody) return;

  let reasons = [];
  try {
    reasons = typeof alert.explanation === 'string' ? JSON.parse(alert.explanation) : alert.explanation;
  } catch (e) {
    reasons = [];
  }

  modalBody.innerHTML = `
    <div style="margin-bottom: 1.5rem; background: rgba(15, 23, 42, 0.8); padding: 1rem; border-radius: 10px; border: 1px solid rgba(255,255,255,0.08);">
      <p style="margin-bottom: 0.4rem;"><strong>Incident ID:</strong> <span style="font-family: var(--font-mono); color: var(--accent-cyan);">${alert.id}</span></p>
      <p><strong>Risk Score:</strong> <span style="color: var(--accent-red); font-weight: 900; font-size: 1.1rem;">${alert.riskScore}</span> | <strong>Attack Category:</strong> <span style="font-weight: bold;">${alert.attackCategory}</span></p>
    </div>
    <h4 style="margin-bottom: 1rem; color: var(--text-primary);">Top Contributing ML Feature Attribution:</h4>
    ${
      reasons.length > 0
        ? reasons
            .map(
              (r) => `
          <div class="reason-item">
            <div class="reason-title">${r.feature_name} (Impact Weight: ${(r.impact_score * 100).toFixed(0)}%)</div>
            <div style="height: 6px; background: rgba(255,255,255,0.1); border-radius: 4px; overflow: hidden; margin: 0.4rem 0 0.6rem 0;">
              <div style="height: 100%; width: ${r.impact_score * 100}%; background: var(--accent-cyan);"></div>
            </div>
            <div class="reason-desc">${r.description}</div>
          </div>
        `
            )
            .join('')
        : '<p>No feature contributions extracted.</p>'
    }
  `;

  explainModal.classList.remove('hidden');
};

document.addEventListener('DOMContentLoaded', () => {
  setupHackerModeToggle();
  initHackerMatrixRain();
  startUTCClock();
  init3DBackground();
  init3DTiltCards();

  injectSimulatedAlert('CREDENTIAL_STUFFING', 78.5, 'HIGH');

  const authBtn = document.getElementById('authBtn');
  const simNormalBtn = document.getElementById('simNormalBtn');
  const simBruteBtn = document.getElementById('simBruteBtn');
  const simEscalationBtn = document.getElementById('simEscalationBtn');
  const refreshAlertsBtn = document.getElementById('refreshAlertsBtn');
  const closeModalBtn = document.getElementById('closeModalBtn');
  const explainModal = document.getElementById('explainModal');

  if (authBtn) authBtn.addEventListener('click', toggleAuthentication);
  if (simNormalBtn) simNormalBtn.addEventListener('click', () => sendLoginTelemetry(true, 1));
  if (simBruteBtn) simBruteBtn.addEventListener('click', () => sendLoginTelemetry(false, 6));
  if (simEscalationBtn) simEscalationBtn.addEventListener('click', () => sendCommandTelemetry('sudo chmod 777 /etc/shadow && nmap -sS 10.0.0.1'));
  
  if (refreshAlertsBtn) {
    refreshAlertsBtn.addEventListener('click', () => {
      fetchAlerts();
      fetchDashboardOverview();
      logTerminal('🔄 Refreshed security incident queue & overview metrics');
    });
  }

  if (closeModalBtn && explainModal) {
    closeModalBtn.addEventListener('click', () => explainModal.classList.add('hidden'));
  }

  toggleAuthentication();
});
