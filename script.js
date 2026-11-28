const videoElement = document.getElementById('input-video');
const canvasElement = document.getElementById('output-canvas');
const canvasCtx = canvasElement.getContext('2d', { alpha: false });

const btnToggleCam = document.getElementById('btn-toggle-cam');
const btnToggleFace = document.getElementById('btn-toggle-face');

const statusBadge = document.getElementById('status-badge');
const fpsBadge = document.getElementById('fps-badge');
const liveEmotionPill = document.getElementById('live-emotion-pill');
const placeholder = document.getElementById('camera-placeholder');
const detectedLetterEl = document.getElementById('detected-letter');
const letterHintEl = document.getElementById('letter-hint');
const confidenceTagEl = document.getElementById('confidence-tag');

// Emotion UI
const emotionEmojiEl = document.getElementById('emotion-emoji');
const emotionLabelEl = document.getElementById('emotion-label');
const barHappyEl = document.getElementById('bar-happy');
const barSurpriseEl = document.getElementById('bar-surprise');
const barSadEl = document.getElementById('bar-sad');
const barAngryEl = document.getElementById('bar-angry');

// Word Builder
const wordOutputEl = document.getElementById('word-output');
const holdProgressEl = document.getElementById('hold-progress');
const btnAddEmotion = document.getElementById('btn-add-emotion');
const btnSpace = document.getElementById('btn-space');
const btnBackspace = document.getElementById('btn-backspace');
const btnSpeak = document.getElementById('btn-speak');
const btnClear = document.getElementById('btn-clear');

// Auto Video Learner UI
const dropZone = document.getElementById('drop-zone');
const inputVideoFile = document.getElementById('input-video-file');
const videoStatusBadge = document.getElementById('video-status-badge');
const autoLearnPanel = document.getElementById('auto-learn-panel');
const learnVideoEl = document.getElementById('learn-video-el');
const learnOverlayCanvas = document.getElementById('learn-overlay-canvas');
const learnOverlayCtx = learnOverlayCanvas.getContext('2d');
const scanProgressBar = document.getElementById('scan-progress-bar');
const videoLearnLog = document.getElementById('video-learn-log');

// Brain UI
const learnedPillsBox = document.getElementById('learned-pills-box');
const sampleCounterEl = document.getElementById('sample-counter');
const btnExportData = document.getElementById('btn-export-data');
const inputImportData = document.getElementById('input-import-data');
const btnResetSamples = document.getElementById('btn-reset-samples');
const learnToastEl = document.getElementById('learn-toast');

// Modal UI
const btnGuide = document.getElementById('btn-guide');
const guideModal = document.getElementById('guide-modal');
const btnCloseGuide = document.getElementById('btn-close-guide');
const alphabetGrid = document.getElementById('alphabet-grid');

const EMOTION_INFO = {
  'Vui vẻ': { emoji: '😄', desc: 'Mỉm cười tươi, khóe miệng kéo rộng lên trên', pitch: 1.15, rate: 1.05 },
  'Ngạc nhiên': { emoji: '😲', desc: 'Mở to mắt, nhướn cao lông mày và há miệng', pitch: 1.25, rate: 1.1 },
  'Buồn bã': { emoji: '😢', desc: 'Khóe miệng trễ xuống, lông mày hơi chùng', pitch: 0.85, rate: 0.88 },
  'Tức giận': { emoji: '😠', desc: 'Nhíu chặt hai đầu lông mày, mím môi', pitch: 0.8, rate: 1.12 },
  'Bình thường': { emoji: '😐', desc: 'Khuôn mặt thư giãn tự nhiên', pitch: 1.0, rate: 1.0 }
};

const LATIN_ALPHABET_INFO = {
  A: 'Nắm 4 ngón gập gọn, ngón cái dựng thẳng áp bên hông ngón trỏ',
  B: '4 ngón duỗi thẳng khép sát hướng lên, ngón cái gập vào lòng bàn tay',
  C: 'Các ngón uốn cong tạo vòng cung chữ C',
  D: 'Ngón trỏ giơ thẳng, ngón cái chạm đầu ngón giữa',
  E: '4 ngón gập chặt đầu ngón chạm vào ngón cái gập ngang',
  F: 'Ngón trỏ chạm ngón cái tạo vòng tròn, 3 ngón còn lại xòe thẳng',
  G: 'Cổ tay xoay ngang, ngón trỏ và ngón cái chỉ song song sang ngang',
  H: 'Cổ tay xoay ngang, ngón trỏ và ngón giữa chỉ song song sang ngang',
  I: 'Nắm chặt bàn tay, giơ thẳng duy nhất ngón út',
  J: 'Giơ ngón út như chữ I rồi vẽ nét móc cong chữ J',
  K: 'Ngón trỏ và ngón giữa tách hình chữ V, ngón cái đặt giữa 2 ngón',
  L: 'Ngón trỏ giơ thẳng lên, ngón cái xòe ngang 90 độ',
  M: 'Ngón cái luồn dưới 3 ngón đang gập phủ lên',
  N: 'Ngón cái luồn dưới 2 ngón đang gập phủ lên',
  O: 'Tất cả đầu ngón chụm chạm đầu ngón cái tạo vòng tròn kín',
  P: 'Tư thế như chữ K nhưng chúc cổ tay hướng xuống dưới',
  Q: 'Tư thế như chữ G nhưng chúc cổ tay hướng xuống dưới',
  R: 'Ngón trỏ và ngón giữa giơ thẳng và bắt chéo nhau',
  S: 'Nắm chặt bàn tay, ngón cái vắt ngang phía trước các ngón gập',
  T: 'Nắm tay, ngón cái luồn kẹp giữa ngón trỏ và ngón giữa',
  U: 'Ngón trỏ và ngón giữa giơ thẳng đứng khép sát',
  V: 'Ngón trỏ và ngón giữa giơ thẳng tách rộng hình chữ V',
  W: '3 ngón (trỏ, giữa, áp út) giơ thẳng tách rộng hình chữ W',
  X: 'Nắm tay, ngón trỏ co cong hình móc câu',
  Y: 'Xòe ngón cái và ngón út sang hai bên, 3 ngón giữa gập chặt',
  Z: 'Giơ ngón trỏ vẽ đường ziczac chữ Z'
};

Object.keys(LATIN_ALPHABET_INFO).forEach((letter) => {
  const card = document.createElement('div');
  card.className = 'alpha-item';
  card.innerHTML = `<strong>${letter}</strong><span>${LATIN_ALPHABET_INFO[letter]}</span>`;
  alphabetGrid.appendChild(card);
});

let isFaceEnabled = true;
btnToggleFace.addEventListener('click', () => {
  isFaceEnabled = !isFaceEnabled;
  btnToggleFace.textContent = isFaceEnabled ? '😊 Biểu cảm: BẬT' : '😐 Biểu cảm: TẮT';
  btnToggleFace.classList.toggle('active-toggle', isFaceEnabled);
  if (!isFaceEnabled) {
    latestFaceLandmarks = null;
    liveEmotionPill.classList.add('hidden');
    emotionEmojiEl.textContent = '😐';
    emotionLabelEl.textContent = 'Đang tắt';
    updateEmotionBars({ happy: 0, surprise: 0, sad: 0, angry: 0 });
  }
});

btnGuide.addEventListener('click', () => guideModal.classList.remove('hidden'));
btnCloseGuide.addEventListener('click', () => guideModal.classList.add('hidden'));
guideModal.addEventListener('click', (e) => {
  if (e.target === guideModal) guideModal.classList.add('hidden');
});

// =========================================================================
// BỘ NÃO LƯU VĨNH VIỄN (v8 - PHÂN TÍCH ĐỘ DUỖI & GÓC KHỚP CHÍNH XÁC HƠN)
// =========================================================================
const STORAGE_KEY = 'handvision_autovideo_brain_v8';
let brainData = {
  staticSamples: [],
  motionSamples: [],
  autoClusterIndex: 1
};

function showToast(msg) {
  learnToastEl.textContent = msg;
  learnToastEl.classList.remove('hidden');
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => learnToastEl.classList.add('hidden'), 2600);
}

function saveBrain() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(brainData));
  } catch (e) {
    console.warn(e);
  }
  const req = indexedDB.open('HandVisionAutoVideoBrainDB_v8', 1);
  req.onupgradeneeded = (e) => {
    const db = e.target.result;
    if (!db.objectStoreNames.contains('brain')) db.createObjectStore('brain');
  };
  req.onsuccess = (e) => {
    const db = e.target.result;
    const tx = db.transaction('brain', 'readwrite');
    tx.objectStore('brain').put(brainData, 'main_brain');
  };
  renderBrainSummary();
}

function loadBrain() {
  const req = indexedDB.open('HandVisionAutoVideoBrainDB_v8', 1);
  req.onupgradeneeded = (e) => {
    const db = e.target.result;
    if (!db.objectStoreNames.contains('brain')) db.createObjectStore('brain');
  };
  req.onsuccess = (e) => {
    const db = e.target.result;
    const tx = db.transaction('brain', 'readonly');
    const getReq = tx.objectStore('brain').get('main_brain');
    getReq.onsuccess = () => {
      if (getReq.result && (getReq.result.staticSamples || getReq.result.motionSamples)) {
        brainData = {
          staticSamples: getReq.result.staticSamples || [],
          motionSamples: getReq.result.motionSamples || [],
          autoClusterIndex: getReq.result.autoClusterIndex || 1
        };
      } else {
        const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
        if (raw) {
          brainData = {
            staticSamples: raw.staticSamples || [],
            motionSamples: raw.motionSamples || [],
            autoClusterIndex: raw.autoClusterIndex || 1
          };
        }
      }
      renderBrainSummary();
    };
  };
}

function renameLabelEverywhere(oldLabel, newLabel) {
  const clean = newLabel.trim().toUpperCase();
  if (!clean || clean === oldLabel) return;
  brainData.staticSamples.forEach((s) => {
    if (s.label === oldLabel) s.label = clean;
  });
  brainData.motionSamples.forEach((m) => {
    if (m.label === oldLabel) m.label = clean;
  });
  saveBrain();
  showToast(`✏️ Đã đổi tên "${oldLabel}" thành "${clean}"!`);
}

function renderBrainSummary() {
  const sCount = brainData.staticSamples.length;
  const mCount = brainData.motionSamples.length;
  sampleCounterEl.textContent = `${sCount} mẫu tĩnh • ${mCount} chuỗi động`;

  if (sCount === 0 && mCount === 0) {
    learnedPillsBox.innerHTML = `<small class="muted-text">Chưa có dữ liệu. Nạp bất kỳ video nào ở trên để AI tự học!</small>`;
    return;
  }

  learnedPillsBox.innerHTML = '';

  const sMap = {};
  brainData.staticSamples.forEach((s) => (sMap[s.label] = (sMap[s.label] || 0) + 1));
  Object.entries(sMap).forEach(([label, cnt]) => {
    const chip = document.createElement('span');
    chip.className = 'learned-chip';
    chip.title = 'Bấm vào thẻ này để đặt/đổi tên theo ý bạn';
    chip.innerHTML = `✋ ${label} (${cnt}) <button class="del-btn" title="Xóa">✕</button>`;
    chip.addEventListener('click', (e) => {
      if (e.target.classList.contains('del-btn')) return;
      const renamed = prompt(`Đặt tên mới cho ký hiệu "${label}":`, label);
      if (renamed) renameLabelEverywhere(label, renamed);
    });
    chip.querySelector('.del-btn').addEventListener('click', () => {
      brainData.staticSamples = brainData.staticSamples.filter((x) => x.label !== label);
      saveBrain();
    });
    learnedPillsBox.appendChild(chip);
  });

  const mMap = {};
  brainData.motionSamples.forEach((m) => (mMap[m.label] = (mMap[m.label] || 0) + 1));
  Object.entries(mMap).forEach(([label, cnt]) => {
    const chip = document.createElement('span');
    chip.className = 'learned-chip motion-chip';
    chip.title = 'Bấm vào thẻ này để đặt/đổi tên chuyển động';
    chip.innerHTML = `〰️ ${label} (${cnt}) <button class="del-btn" title="Xóa">✕</button>`;
    chip.addEventListener('click', (e) => {
      if (e.target.classList.contains('del-btn')) return;
      const renamed = prompt(`Đặt tên mới cho chuyển động "${label}":`, label);
      if (renamed) renameLabelEverywhere(label, renamed);
    });
    chip.querySelector('.del-btn').addEventListener('click', () => {
      brainData.motionSamples = brainData.motionSamples.filter((x) => x.label !== label);
      saveBrain();
    });
    learnedPillsBox.appendChild(chip);
  });
}

loadBrain();

btnResetSamples.addEventListener('click', () => {
  if (confirm('Xóa toàn bộ kiến thức AI đã tự học?')) {
    brainData = { staticSamples: [], motionSamples: [], autoClusterIndex: 1 };
    saveBrain();
    showToast('🗑️ Đã làm mới bộ nhớ AI');
  }
});

btnExportData.addEventListener('click', () => {
  const blob = new Blob([JSON.stringify(brainData, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'handvision-brain-v8.json';
  a.click();
  URL.revokeObjectURL(url);
});

inputImportData.addEventListener('change', (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (ev) => {
    try {
      const parsed = JSON.parse(ev.target.result);
      brainData.staticSamples = brainData.staticSamples.concat(parsed.staticSamples || []);
      brainData.motionSamples = brainData.motionSamples.concat(parsed.motionSamples || []);
      saveBrain();
      showToast('📂 Đã nạp não bộ JSON!');
    } catch {
      alert('File JSON không hợp lệ!');
    }
  };
  reader.readAsText(file);
});

// =========================================================================
// ĐẶC TRƯNG HÌNH HỌC + BỘ PHÂN LOẠI A–Z (ỔN ĐỊNH THEO GÓC KHỚP & HƯỚNG TAY)
// =========================================================================
function dist2D(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function dist3D(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y, (a.z || 0) - (b.z || 0));
}

// Trả về góc tại điểm B tính theo radian (0..PI) và độ (0..180)
function angleDeg(a, b, c) {
  const v1x = a.x - b.x;
  const v1y = a.y - b.y;
  const v2x = c.x - b.x;
  const v2y = c.y - b.y;
  const dot = v1x * v2x + v1y * v2y;
  const mag = Math.hypot(v1x, v1y) * Math.hypot(v2x, v2y) || 1e-6;
  const cosVal = Math.max(-1, Math.min(1, dot / mag));
  return (Math.acos(cosVal) * 180) / Math.PI;
}

function computeAngle(a, b, c) {
  return angleDeg(a, b, c) / 180;
}

// Đánh giá chi tiết từng ngón tay:
// - state: 'extended' (duỗi thẳng), 'curled' (gập chặt), 'hooked' (móc cong chữ X)
function inspectFinger(lm, mcpIdx, pipIdx, dipIdx, tipIdx, palm) {
  const angPip = angleDeg(lm[mcpIdx], lm[pipIdx], lm[dipIdx]);
  const angDip = angleDeg(lm[pipIdx], lm[dipIdx], lm[tipIdx]);

  const direct = dist2D(lm[mcpIdx], lm[tipIdx]);
  const segSum =
    dist2D(lm[mcpIdx], lm[pipIdx]) +
    dist2D(lm[pipIdx], lm[dipIdx]) +
    dist2D(lm[dipIdx], lm[tipIdx]) || 1e-6;
  const straightRatio = direct / segSum;

  const tipToWrist = dist2D(lm[0], lm[tipIdx]) / palm;
  const pipToWrist = dist2D(lm[0], lm[pipIdx]) / palm;
  const mcpToWrist = dist2D(lm[0], lm[mcpIdx]) / palm;

  // Duỗi thẳng: góc PIP và DIP mở rộng, tỷ lệ thẳng cao, đầu ngón xa cổ tay hơn khớp PIP
  const isExtended =
    angPip > 142 &&
    angDip > 142 &&
    straightRatio > 0.84 &&
    tipToWrist > pipToWrist * 1.03;

  // Gập chặt: góc PIP gập rõ (< 115 độ) hoặc đầu ngón gập vào lòng bàn tay / gần khớp MCP
  const tipToMcp = dist2D(lm[mcpIdx], lm[tipIdx]) / palm;
  const isCurled =
    !isExtended &&
    (angPip < 118 || tipToWrist < mcpToWrist * 1.15 || tipToMcp < 0.72);

  // Móc cong (X): gốc/PIP duỗi hoặc hơi gập nhưng đầu ngón gập góc rõ
  const isHooked =
    !isExtended &&
    !isCurled &&
    angPip >= 115 &&
    angDip < 145 &&
    tipToWrist >= pipToWrist * 0.92;

  return {
    angPip,
    angDip,
    straightRatio,
    tipToWrist,
    pipToWrist,
    isExtended,
    isCurled,
    isHooked
  };
}

function inspectThumb(lm, palm) {
  const angCmc = angleDeg(lm[0], lm[1], lm[2]);
  const angMcp = angleDeg(lm[1], lm[2], lm[3]);
  const angIp = angleDeg(lm[2], lm[3], lm[4]);

  const direct = dist2D(lm[2], lm[4]);
  const segSum = dist2D(lm[2], lm[3]) + dist2D(lm[3], lm[4]) || 1e-6;
  const straight = direct / segSum > 0.85 && angIp > 135;

  const dIdxBase = dist2D(lm[4], lm[5]) / palm;
  const dMidBase = dist2D(lm[4], lm[9]) / palm;
  const dPinkyBase = dist2D(lm[4], lm[17]) / palm;
  const dIdxPip = dist2D(lm[4], lm[6]) / palm;

  // Ngón cái duỗi tách sang ngang / ra ngoài lòng bàn tay (dùng cho L, Y, G, K)
  const extendedOut =
    angMcp > 132 &&
    straight &&
    (dIdxBase > 0.56 || dPinkyBase > 0.95) &&
    dMidBase > 0.42;

  return {
    angCmc,
    angMcp,
    angIp,
    straight,
    extendedOut,
    dIdxBase,
    dMidBase,
    dPinkyBase,
    dIdxPip
  };
}

// Tính điểm khớp từng chữ cái (0..100) dựa trên nhiều đặc trưng hình học
function scoreAllLetters(lm) {
  const palm = dist2D(lm[0], lm[9]);
  if (!palm || palm < 0.03) return [];

  const idx = inspectFinger(lm, 5, 6, 7, 8, palm);
  const mid = inspectFinger(lm, 9, 10, 11, 12, palm);
  const rng = inspectFinger(lm, 13, 14, 15, 16, palm);
  const pnk = inspectFinger(lm, 17, 18, 19, 20, palm);
  const th = inspectThumb(lm, palm);

  const dThumbIdxTip = dist2D(lm[4], lm[8]) / palm;
  const dThumbMidTip = dist2D(lm[4], lm[12]) / palm;
  const dThumbRngTip = dist2D(lm[4], lm[16]) / palm;
  const dThumbPnkTip = dist2D(lm[4], lm[20]) / palm;

  const dThumbIdxPip = dist2D(lm[4], lm[6]) / palm;
  const dThumbMidPip = dist2D(lm[4], lm[10]) / palm;
  const dThumbRngPip = dist2D(lm[4], lm[14]) / palm;

  const dIdxMidTip = dist2D(lm[8], lm[12]) / palm;
  const dMidRngTip = dist2D(lm[12], lm[16]) / palm;
  const dRngPnkTip = dist2D(lm[16], lm[20]) / palm;

  const clamp01 = (v) => Math.max(0, Math.min(1, v));
  const extScore = (f) =>
    clamp01((f.angPip - 125) / 40) * 0.4 +
    clamp01((f.angDip - 125) / 40) * 0.3 +
    clamp01((f.straightRatio - 0.72) / 0.24) * 0.3;
  const curlScore = (f) =>
    clamp01((135 - f.angPip) / 45) * 0.55 +
    clamp01((1.25 - f.tipToWrist) / 0.55) * 0.45;

  const eI = extScore(idx), cI = curlScore(idx);
  const eM = extScore(mid), cM = curlScore(mid);
  const eR = extScore(rng), cR = curlScore(rng);
  const eP = extScore(pnk), cP = curlScore(pnk);

  const scores = [];
  const push = (letter, s) => {
    if (s >= 55) scores.push({ letter, score: Math.min(99, Math.round(s)) });
  };

  // B: 4 ngón duỗi thẳng khép sát, ngón cái không xòe ngang
  push(
    'B',
    ((eI + eM + eR + eP) / 4) * 78 +
      (th.extendedOut ? -22 : 12) +
      clamp01((0.45 - dIdxMidTip) / 0.3) * 6 +
      clamp01((0.45 - dMidRngTip) / 0.3) * 4
  );

  // W: 3 ngón (trỏ, giữa, áp út) duỗi, ngón út gập
  push('W', ((eI + eM + eR) / 3) * 72 + cP * 24 + (dIdxMidTip > 0.2 ? 4 : 0));

  // F: giữa, áp út, út duỗi; trỏ gập/chạm cái tạo vòng tròn
  push(
    'F',
    ((eM + eR + eP) / 3) * 68 +
      clamp01((0.42 - dThumbIdxTip) / 0.32) * 24 +
      (idx.isExtended ? -25 : 8)
  );

  // U & V: 2 ngón trỏ & giữa duỗi, áp út & út gập
  const twoFingerBase = ((eI + eM) / 2) * 66 + ((cR + cP) / 2) * 24;
  push('U', twoFingerBase + clamp01((0.32 - dIdxMidTip) / 0.22) * 10);
  push('V', twoFingerBase + clamp01((dIdxMidTip - 0.24) / 0.28) * 10);

  // R: 2 ngón trỏ & giữa duỗi, gần nhau và có bắt chéo
  const vBaseX = lm[9].x - lm[5].x;
  const vBaseY = lm[9].y - lm[5].y;
  const vTipX = lm[12].x - lm[8].x;
  const vTipY = lm[12].y - lm[8].y;
  const crossMag = Math.abs(vBaseX * vTipY - vBaseY * vTipX);
  push(
    'R',
    twoFingerBase * 0.92 +
      clamp01((0.28 - dIdxMidTip) / 0.2) * 8 +
      clamp01(crossMag / 0.008) * 10
  );

  // K & P: 2 ngón trỏ & giữa duỗi, ngón cái đưa lên giữa
  const kBase =
    twoFingerBase * 0.85 +
    clamp01(th.straightRatio || (th.straight ? 0.92 : 0.6)) * 10 +
    clamp01((0.62 - dThumbMidPip) / 0.35) * 8;
  const pointingDown = lm[9].y - lm[0].y > palm * 0.35;
  push('K', kBase + (pointingDown ? -12 : 6));
  push('P', kBase + (pointingDown ? 6 : -12));

  // D, L, G, Q: 1 ngón trỏ duỗi, 3 ngón còn lại gập
  const oneIdxBase = eI * 62 + ((cM + cR + cP) / 3) * 28;
  const idxDx = Math.abs(lm[8].x - lm[5].x);
  const idxDy = Math.abs(lm[8].y - lm[5].y);
  const horizFactor = clamp01((idxDx - idxDy * 1.1) / (palm * 0.8));
  push('G', oneIdxBase * 0.9 + horizFactor * 14 + (pointingDown ? -10 : 4));
  push('Q', oneIdxBase * 0.9 + horizFactor * 14 + (pointingDown ? 4 : -10));
  push('L', oneIdxBase * 0.92 + (th.extendedOut ? 10 : -15) + clamp01((th.dIdxBase - 0.5) / 0.4) * 6);
  push('D', oneIdxBase * 0.92 + (1 - horizFactor) * 6 + clamp01((0.65 - dThumbMidTip) / 0.45) * 6);

  // X: ngón trỏ móc cong, 3 ngón kia gập
  push(
    'X',
    (idx.isHooked ? 35 : clamp01((155 - idx.angDip) / 40) * 25) +
      ((cM + cR + cP) / 3) * 42 +
      clamp01((155 - idx.angPip) / 45) * 12
  );

  // I & Y: 1 ngón út duỗi, 3 ngón kia gập
  const onePnkBase = eP * 65 + ((cI + cM + cR) / 3) * 28;
  push('I', onePnkBase + (!th.extendedOut ? 7 : -12));
  push('Y', onePnkBase + (th.extendedOut ? 9 : -15));

  // Nhóm 4 ngón gập / cong: O, C, T, M, N, A, E, S
  const allCurled = (cI + cM + cR + cP) / 4;

  // O: đầu trỏ & cái chạm nhau vòng tròn
  push('O', allCurled * 55 + clamp01((0.38 - dThumbIdxTip) / 0.28) * 28 + clamp01((0.55 - dThumbMidTip) / 0.35) * 12);

  // C: vòng cung chữ C mở vừa phải
  const cSpan = dist2D(lm[5], lm[8]) / palm;
  push(
    'C',
    clamp01((0.95 - Math.abs(dThumbIdxTip - 0.65)) / 0.65) * 35 +
      clamp01((cSpan - 0.42) / 0.5) * 32 +
      clamp01((165 - idx.angPip) / 50) * 22
  );

  // T: ngón cái kẹp giữa trỏ & giữa
  push(
    'T',
    allCurled * 58 +
      clamp01((0.42 - dThumbIdxPip) / 0.25) * 15 +
      clamp01((0.42 - dThumbMidPip) / 0.25) * 15 +
      clamp01((dThumbRngPip - 0.35) / 0.25) * 8
  );

  // M: ngón cái luồn qua dưới cả 3 ngón (gần áp út)
  push(
    'M',
    allCurled * 56 +
      clamp01((0.42 - dThumbRngPip) / 0.26) * 22 +
      clamp01((dThumbIdxPip - 0.3) / 0.3) * 12
  );

  // N: ngón cái luồn dưới 2 ngón (gần giữa, tách khỏi áp út)
  push(
    'N',
    allCurled * 56 +
      clamp01((0.42 - dThumbMidPip) / 0.26) * 20 +
      clamp01((dThumbRngPip - 0.32) / 0.25) * 14
  );

  // A: ngón cái dựng dọc bên hông bàn tay
  push(
    'A',
    allCurled * 56 +
      (th.straight ? 14 : -10) +
      clamp01((th.angMcp - 115) / 55) * 12 +
      clamp01((th.dIdxBase - 0.32) / 0.35) * 12
  );

  // E: đầu các ngón gập chạm ngón cái nằm ngang trước mặt
  push(
    'E',
    allCurled * 58 +
      (!th.straight ? 12 : -8) +
      clamp01((0.5 - dThumbIdxTip) / 0.35) * 14 +
      clamp01((0.48 - th.dIdxBase) / 0.32) * 10
  );

  // S: nắm chặt, ngón cái vắt ngang phía trước ngón giữa/trỏ
  push(
    'S',
    allCurled * 62 +
      clamp01((0.52 - dThumbMidPip) / 0.32) * 16 +
      (!th.extendedOut ? 8 : -15)
  );

  scores.sort((a, b) => b.score - a.score);
  return scores;
}

// Trả về { letter, confidence } hoặc null nếu dáng tay chưa rõ ràng hoặc quá mơ hồ
function classifyBuiltInLetterWithConfidence(lm) {
  const ranked = scoreAllLetters(lm);
  if (!ranked || ranked.length === 0) return null;

  const top1 = ranked[0];
  const top2 = ranked[1];

  // Nếu dáng tay nằm lưng chừng giữa 2 chữ quá sát nhau (< 6 điểm chênh lệch) và top1 chưa vượt trội (>= 82)
  if (top2 && top1.score - top2.score < 6 && top1.score < 82) {
    return null;
  }

  // Nếu điểm thấp hơn ngưỡng an toàn
  if (top1.score < 68) {
    return null;
  }

  return { letter: top1.letter, confidence: top1.score };
}

function classifyBuiltInLetter(lm) {
  const res = classifyBuiltInLetterWithConfidence(lm);
  return res ? res.letter : '?';
}

function extractStaticVector(landmarks) {
  const wrist = landmarks[0];
  let maxDist = 0;
  const rel = landmarks.map((lm) => {
    const dx = lm.x - wrist.x;
    const dy = lm.y - wrist.y;
    const dz = (lm.z || 0) - (wrist.z || 0);
    const d = Math.hypot(dx, dy);
    if (d > maxDist) maxDist = d;
    return [dx, dy, dz];
  });
  const scale = maxDist || 1;
  const coords = rel.flat().map((v) => v / scale);

  const joints = [
    [1, 2, 3], [2, 3, 4],
    [5, 6, 7], [6, 7, 8],
    [9, 10, 11], [10, 11, 12],
    [13, 14, 15], [14, 15, 16],
    [17, 18, 19], [18, 19, 20]
  ];
  const angles = joints.map(([i, j, k]) => computeAngle(landmarks[i], landmarks[j], landmarks[k]) * 1.5);
  return coords.concat(angles);
}

function normalizeTrajectory(rawPoints, targetLen = 16) {
  if (!rawPoints || rawPoints.length < 4) return null;
  const start = rawPoints[0];
  const palm = start.palmSize || 0.12;

  const resampled = [];
  for (let i = 0; i < targetLen; i++) {
    const pos = (i / (targetLen - 1)) * (rawPoints.length - 1);
    const idx0 = Math.floor(pos);
    const idx1 = Math.min(rawPoints.length - 1, idx0 + 1);
    const frac = pos - idx0;
    const x = rawPoints[idx0].x + (rawPoints[idx1].x - rawPoints[idx0].x) * frac;
    const y = rawPoints[idx0].y + (rawPoints[idx1].y - rawPoints[idx0].y) * frac;
    resampled.push([(x - start.x) / palm, (y - start.y) / palm]);
  }

  const last = resampled[resampled.length - 1];
  const netMove = Math.hypot(last[0], last[1]);
  let pathLen = 0;
  for (let i = 1; i < resampled.length; i++) {
    pathLen += Math.hypot(resampled[i][0] - resampled[i - 1][0], resampled[i][1] - resampled[i - 1][1]);
  }
  if (pathLen < 0.45 && netMove < 0.35) return null;
  return resampled;
}

function trajectoryDistance(trajA, trajB) {
  const len = Math.min(trajA.length, trajB.length);
  let sum = 0;
  for (let i = 0; i < len; i++) {
    const dx = trajA[i][0] - trajB[i][0];
    const dy = trajA[i][1] - trajB[i][1];
    sum += dx * dx + dy * dy;
  }
  return Math.sqrt(sum / len);
}

function euclideanDistance(a, b) {
  const len = Math.min(a.length, b.length);
  let sum = 0;
  for (let i = 0; i < len; i++) {
    const d = a[i] - b[i];
    sum += d * d;
  }
  return Math.sqrt(sum);
}

function autoDescribeMotion(traj) {
  const start = traj[0];
  const end = traj[traj.length - 1];
  const dx = end[0] - start[0];
  const dy = end[1] - start[1];

  let yFlips = 0;
  let prevDy = 0;
  for (let i = 1; i < traj.length; i++) {
    const stepY = traj[i][1] - traj[i - 1][1];
    if (Math.abs(stepY) > 0.035) {
      if (prevDy !== 0 && Math.sign(stepY) !== Math.sign(prevDy)) yFlips++;
      prevDy = stepY;
    }
  }

  if (yFlips >= 2 && Math.abs(dx) > 0.35) return 'DONG_LUON_SONG (~)';
  if (dy > 0.45 && dx < -0.25) return 'DONG_CHEO_XUONG (\\)';
  if (dy < -0.45 && dx > 0.25) return 'DONG_CHEO_LEN (/)';
  if (dy > 0.55 && Math.abs(dx) <= 0.25) return 'DONG_DI_XUONG (.)';
  if (dy < -0.55 && Math.abs(dx) <= 0.25) return 'DONG_DI_LEN (^)';
  if (dx > 0.55 && Math.abs(dy) <= 0.25) return 'DONG_SANG_PHAI';
  if (dx < -0.55 && Math.abs(dy) <= 0.25) return 'DONG_SANG_TRAI';
  return null;
}

// =========================================================================
// PIPELINE TỰ ĐỘNG HỌC TOÀN BỘ NỘI DUNG VIDEO (ZERO-LABEL)
// =========================================================================
const videoHands = new Hands({
  locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`
});
videoHands.setOptions({
  maxNumHands: 1,
  modelComplexity: 1,
  minDetectionConfidence: 0.6,
  minTrackingConfidence: 0.6
});

let latestVideoHandLm = null;
videoHands.onResults((res) => {
  latestVideoHandLm = res.multiHandLandmarks && res.multiHandLandmarks.length > 0 ? res.multiHandLandmarks[0] : null;
});

dropZone.addEventListener('dragover', (e) => {
  e.preventDefault();
  dropZone.classList.add('dragover');
});
dropZone.addEventListener('dragleave', () => dropZone.classList.remove('dragover'));
dropZone.addEventListener('drop', (e) => {
  e.preventDefault();
  dropZone.classList.remove('dragover');
  if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
    autoLearnFromVideoFiles(Array.from(e.dataTransfer.files));
  }
});

inputVideoFile.addEventListener('change', (e) => {
  if (e.target.files && e.target.files.length > 0) {
    autoLearnFromVideoFiles(Array.from(e.target.files));
  }
});

async function autoLearnFromVideoFiles(files) {
  autoLearnPanel.classList.remove('hidden');

  for (let fIdx = 0; fIdx < files.length; fIdx++) {
    const file = files[fIdx];
    const baseName = file.name.replace(/\.[^/.]+$/, '').trim().toUpperCase();
    const isGenericFileName = /^(VID|IMG|WIN|MOV|REC|SCREEN|VIDEO|CLIP|\d+)[-_0-9]*$/i.test(baseName);

    videoStatusBadge.textContent = `Đang tự học (${fIdx + 1}/${files.length}): ${file.name.slice(0, 16)}`;
    const url = URL.createObjectURL(file);
    learnVideoEl.src = url;

    await new Promise((resolve) => {
      if (learnVideoEl.readyState >= 1) resolve();
      else learnVideoEl.onloadedmetadata = () => resolve();
    });

    const duration = learnVideoEl.duration || 1;
    learnOverlayCanvas.width = learnVideoEl.videoWidth || 480;
    learnOverlayCanvas.height = learnVideoEl.videoHeight || 270;

    const numSteps = Math.min(160, Math.max(12, Math.floor(duration * 8)));
    const stepSec = duration / numSteps;
    const timeline = [];

    for (let i = 0; i < numSteps; i++) {
      const t = Math.min(duration - 0.03, i * stepSec);
      await seekVideoTo(learnVideoEl, t);
      learnOverlayCtx.drawImage(learnVideoEl, 0, 0, learnOverlayCanvas.width, learnOverlayCanvas.height);

      latestVideoHandLm = null;
      await videoHands.send({ image: learnOverlayCanvas });

      if (latestVideoHandLm) {
        const palmSize = dist2D(latestVideoHandLm[0], latestVideoHandLm[9]) || 0.12;
        const guessLetter = classifyBuiltInLetter(latestVideoHandLm);
        timeline.push({
          t,
          vec: extractStaticVector(latestVideoHandLm),
          tip: { x: latestVideoHandLm[8].x, y: latestVideoHandLm[8].y, palmSize },
          guess: guessLetter !== '?' ? guessLetter : null
        });
      } else {
        timeline.push(null);
      }

      const pct = Math.round(((i + 1) / numSteps) * 100);
      scanProgressBar.style.width = `${pct}%`;
      videoLearnLog.textContent = `🤖 AI đang tự quét & phân tích "${file.name}"... ${pct}% (${i + 1}/${numSteps})`;
    }

    const stats = segmentAndLearnTimeline(timeline, isGenericFileName ? null : baseName);
    URL.revokeObjectURL(url);
    videoLearnLog.textContent = `✅ Hoàn tất "${file.name}": AI tự trích xuất ${stats.staticAdded} mẫu tĩnh & ${stats.motionAdded} quỹ đạo động!`;
  }

  videoStatusBadge.textContent = '✅ Đã tự học xong!';
  showToast('🎉 AI đã tự học xong toàn bộ nội dung video!');
}

function segmentAndLearnTimeline(timeline, fileHintName) {
  const segments = [];
  let currentSeg = [];

  for (const item of timeline) {
    if (item) {
      currentSeg.push(item);
    } else if (currentSeg.length > 0) {
      if (currentSeg.length >= 3) segments.push(currentSeg);
      currentSeg = [];
    }
  }
  if (currentSeg.length >= 3) segments.push(currentSeg);

  const refinedSegments = [];
  for (const seg of segments) {
    let sub = [seg[0]];
    for (let i = 1; i < seg.length; i++) {
      const d = euclideanDistance(seg[i].vec, seg[i - 1].vec);
      if (d > 1.45 && sub.length >= 4) {
        refinedSegments.push(sub);
        sub = [seg[i]];
      } else {
        sub.push(seg[i]);
      }
    }
    if (sub.length >= 3) refinedSegments.push(sub);
  }

  let staticAdded = 0;
  let motionAdded = 0;

  refinedSegments.forEach((seg) => {
    // Ưu tiên bầu chọn chữ cái chuẩn nhiều nhất trong phân đoạn
    const guessCounts = {};
    seg.forEach((item) => {
      if (item.guess) guessCounts[item.guess] = (guessCounts[item.guess] || 0) + 1;
    });
    const topGuessEntry = Object.entries(guessCounts).sort((a, b) => b[1] - a[1])[0];
    const majorityGuess = topGuessEntry && topGuessEntry[1] >= Math.ceil(seg.length * 0.4) ? topGuessEntry[0] : null;

    const traj = normalizeTrajectory(seg.map((x) => x.tip), 16);
    if (traj) {
      let matchedMotionLabel = null;
      for (const existing of brainData.motionSamples) {
        if (trajectoryDistance(traj, existing.trajectory) < 0.5) {
          matchedMotionLabel = existing.label;
          break;
        }
      }
      if (!matchedMotionLabel) {
        matchedMotionLabel =
          fileHintName && refinedSegments.length === 1
            ? fileHintName
            : autoDescribeMotion(traj) || `CHUYEN_DONG_${brainData.autoClusterIndex++}`;
      }
      brainData.motionSamples.push({ label: matchedMotionLabel, trajectory: traj });
      motionAdded++;
    }

    const midItem = seg[Math.floor(seg.length / 2)];
    let staticLabel = majorityGuess;

    if (!staticLabel) {
      for (const existing of brainData.staticSamples) {
        if (euclideanDistance(midItem.vec, existing.vector) < 0.95) {
          staticLabel = existing.label;
          break;
        }
      }
    }

    if (!staticLabel) {
      staticLabel =
        fileHintName && refinedSegments.length === 1
          ? fileHintName
          : `KY_HIEU_${brainData.autoClusterIndex++}`;
    }

    const pickIndices = [
      Math.max(0, Math.floor(seg.length * 0.25)),
      Math.floor(seg.length * 0.5),
      Math.min(seg.length - 1, Math.floor(seg.length * 0.75))
    ];
    pickIndices.forEach((idx) => {
      brainData.staticSamples.push({ label: staticLabel, vector: seg[idx].vec });
      staticAdded++;
    });
  });

  saveBrain();
  return { staticAdded, motionAdded };
}

function seekVideoTo(vid, timeSec) {
  return new Promise((resolve) => {
    if (Math.abs(vid.currentTime - timeSec) < 0.015) {
      resolve();
      return;
    }
    const onSeeked = () => {
      vid.removeEventListener('seeked', onSeeked);
      resolve();
    };
    vid.addEventListener('seeked', onSeeked);
    vid.currentTime = timeSec;
  });
}

// =========================================================================
// WEBCAM REALTIME CLASSIFICATION (KẾT HỢP QUY TẮC HÌNH HỌC + MẪU ĐÃ HỌC)
// =========================================================================
function matchLearnedBrain(staticVec, currentTraj, ruleLetter) {
  // 1. Khớp quỹ đạo chuyển động khi tay di chuyển rõ ràng
  if (currentTraj && brainData.motionSamples.length > 0) {
    const mScored = brainData.motionSamples
      .map((m) => ({ label: m.label, dist: trajectoryDistance(currentTraj, m.trajectory) }))
      .sort((a, b) => a.dist - b.dist);

    if (mScored[0].dist < 0.55) {
      const conf = Math.max(65, Math.min(99, Math.round((1 - mScored[0].dist / 0.65) * 100)));
      return { token: mScored[0].label, isMotion: true, confidence: conf };
    }
  }

  // 2. Khớp mẫu tĩnh đã học CHỈ khi khoảng cách thật sự gần (< 1.15) và không mâu thuẫn nặng với chữ cái chuẩn
  if (staticVec && brainData.staticSamples.length > 0) {
    const sScored = brainData.staticSamples
      .map((s) => ({ label: s.label, dist: euclideanDistance(staticVec, s.vector) }))
      .sort((a, b) => a.dist - b.dist);

    if (sScored[0].dist < 0.85) {
      const topK = sScored.slice(0, Math.min(5, sScored.length));
      const votes = {};
      let totalW = 0;
      topK.forEach((item) => {
        const w = 1 / (item.dist * item.dist + 0.02);
        votes[item.label] = (votes[item.label] || 0) + w;
        totalW += w;
      });
      const [bestLabel, bestW] = Object.entries(votes).sort((a, b) => b[1] - a[1])[0];
      const conf = Math.min(99, Math.round((bestW / (totalW || 1)) * 100));

      if (bestLabel.startsWith('KY_HIEU_') && ruleLetter && ruleLetter !== '?') {
        return null;
      }

      if (conf >= 72) {
        return { token: bestLabel, isMotion: false, confidence: conf };
      }
    }
  }

  return null;
}

let isCameraRunning = false;
let isProcessingFrame = false;
let animationFrameId = null;
let mediaStream = null;
let frameCounter = 0;
let lastFpsTime = performance.now();
let loopTick = 0;

let latestHandsLandmarks = [];
let latestFaceLandmarks = null;
const liveMotionBuffer = [];
const MAX_LIVE_MOTION = 18;

const hands = new Hands({
  locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`
});
hands.setOptions({
  maxNumHands: 2,
  modelComplexity: 1,
  minDetectionConfidence: 0.7,
  minTrackingConfidence: 0.65
});
hands.onResults((results) => {
  latestHandsLandmarks = results.multiHandLandmarks || [];
});

const faceMesh = new FaceMesh({
  locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/${file}`
});
faceMesh.setOptions({
  maxNumFaces: 1,
  refineLandmarks: false,
  minDetectionConfidence: 0.65,
  minTrackingConfidence: 0.6
});
faceMesh.onResults((results) => {
  latestFaceLandmarks =
    results.multiFaceLandmarks && results.multiFaceLandmarks.length > 0
      ? results.multiFaceLandmarks[0]
      : null;
});

btnToggleCam.addEventListener('click', async () => {
  if (isCameraRunning) stopCamera();
  else await startCamera();
});

async function startCamera() {
  try {
    btnToggleCam.disabled = true;
    btnToggleCam.textContent = 'Đang bật...';
    mediaStream = await navigator.mediaDevices.getUserMedia({
      video: { width: { ideal: 640 }, height: { ideal: 480 }, frameRate: { ideal: 30 } },
      audio: false
    });
    videoElement.srcObject = mediaStream;
    await videoElement.play();

    isCameraRunning = true;
    placeholder.style.display = 'none';
    statusBadge.textContent = '● Webcam đang bật';
    statusBadge.className = 'status-pill online';
    btnToggleCam.textContent = 'Tắt Webcam';
    btnToggleCam.classList.add('danger');
    btnToggleCam.disabled = false;

    lastFpsTime = performance.now();
    frameCounter = 0;
    processVideoLoop();
  } catch {
    alert('Không thể mở webcam. Kiểm tra quyền truy cập camera!');
    btnToggleCam.disabled = false;
    btnToggleCam.textContent = 'Bật Webcam';
  }
}

function stopCamera() {
  isCameraRunning = false;
  if (animationFrameId) cancelAnimationFrame(animationFrameId);
  if (mediaStream) {
    mediaStream.getTracks().forEach((t) => t.stop());
    mediaStream = null;
  }
  videoElement.srcObject = null;
  canvasCtx.clearRect(0, 0, canvasElement.width, canvasElement.height);

  placeholder.style.display = 'flex';
  statusBadge.textContent = '● Webcam đang tắt';
  statusBadge.className = 'status-pill offline';
  liveEmotionPill.classList.add('hidden');
  fpsBadge.textContent = '0 FPS';
  btnToggleCam.textContent = 'Bật Webcam';
  btnToggleCam.classList.remove('danger');

  detectedLetterEl.textContent = '-';
  letterHintEl.textContent = 'Đưa tay vào webcam';
  holdProgressEl.style.width = '0%';
  liveMotionBuffer.length = 0;
}

async function processVideoLoop() {
  if (!isCameraRunning) return;
  if (!isProcessingFrame && videoElement.readyState >= 2) {
    isProcessingFrame = true;
    loopTick++;
    try {
      const tasks = [hands.send({ image: videoElement })];
      if (isFaceEnabled && loopTick % 2 === 0) {
        tasks.push(faceMesh.send({ image: videoElement }));
      }
      await Promise.all(tasks);
      renderFrame();
    } catch (e) {
      console.error(e);
    }
    isProcessingFrame = false;
  }
  animationFrameId = requestAnimationFrame(processVideoLoop);
}

function analyzeFaceEmotion(face) {
  const dist = (i, j) => Math.hypot(face[i].x - face[j].x, face[i].y - face[j].y);
  const faceWidth = dist(234, 454) || 0.2;
  const faceHeight = dist(10, 152) || 0.25;

  const mouthWidth = dist(61, 291) / faceWidth;
  const mouthOpen = dist(13, 14) / faceHeight;
  const mouthCornersAvgY = (face[61].y + face[291].y) / 2;
  const mouthCenterY = (face[13].y + face[14].y) / 2;
  const smileLift = (mouthCenterY - mouthCornersAvgY) / faceHeight;

  const leftBrowRaise = (face[159].y - face[105].y) / faceHeight;
  const rightBrowRaise = (face[386].y - face[334].y) / faceHeight;
  const avgBrowRaise = (leftBrowRaise + rightBrowRaise) / 2;
  const browInnerDist = dist(107, 336) / faceWidth;

  let happyScore = Math.max(0, Math.min(100, smileLift * 1800 + (mouthWidth - 0.36) * 280));
  let surpriseScore = Math.max(0, Math.min(100, (mouthOpen - 0.04) * 750 + (avgBrowRaise - 0.075) * 1400));
  let sadScore = Math.max(0, Math.min(100, -smileLift * 2200 + (0.36 - mouthWidth) * 180));
  let angryScore = Math.max(0, Math.min(100, (0.072 - avgBrowRaise) * 1800 + (0.21 - browInnerDist) * 700));

  if (smileLift > 0.015 && mouthWidth > 0.41) surpriseScore *= 0.45;

  const scores = {
    happy: Math.round(happyScore),
    surprise: Math.round(surpriseScore),
    sad: Math.round(sadScore),
    angry: Math.round(angryScore)
  };

  let dominant = 'Bình thường';
  let maxVal = 38;
  if (scores.happy > maxVal) { dominant = 'Vui vẻ'; maxVal = scores.happy; }
  if (scores.surprise > maxVal) { dominant = 'Ngạc nhiên'; maxVal = scores.surprise; }
  if (scores.sad > maxVal) { dominant = 'Buồn bã'; maxVal = scores.sad; }
  if (scores.angry > maxVal) { dominant = 'Tức giận'; maxVal = scores.angry; }

  return { dominant, scores };
}

function updateEmotionBars(scores) {
  barHappyEl.style.width = `${scores.happy}%`;
  barSurpriseEl.style.width = `${scores.surprise}%`;
  barSadEl.style.width = `${scores.sad}%`;
  barAngryEl.style.width = `${scores.angry}%`;
}

// Làm mượt đa số (cửa sổ 7 khung hình, cần ít nhất 4 khung trùng nhau)
const recentTokens = [];
function smooth(tok) {
  recentTokens.push(tok);
  while (recentTokens.length > 7) recentTokens.shift();
  const counts = {};
  for (const t of recentTokens) counts[t] = (counts[t] || 0) + 1;
  const [best, cnt] = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];
  return cnt >= 4 ? best : '?';
}

let stableToken = '';
let stableStart = 0;
let committed = false;
const HOLD_MS = 1100;
let currentEmotionName = 'Bình thường';

btnAddEmotion.addEventListener('click', () => {
  const info = EMOTION_INFO[currentEmotionName] || EMOTION_INFO['Bình thường'];
  wordOutputEl.value += `[${info.emoji} ${currentEmotionName}] `;
});
btnSpace.addEventListener('click', () => (wordOutputEl.value += ' '));
btnBackspace.addEventListener('click', () => (wordOutputEl.value = wordOutputEl.value.slice(0, -1)));
btnClear.addEventListener('click', () => (wordOutputEl.value = ''));
btnSpeak.addEventListener('click', () => {
  const txt = wordOutputEl.value.replace(/\[.*?\]/g, '').trim();
  if (!txt) return;
  const u = new SpeechSynthesisUtterance(txt);
  u.lang = 'vi-VN';
  const emo = EMOTION_INFO[currentEmotionName] || EMOTION_INFO['Bình thường'];
  u.pitch = emo.pitch;
  u.rate = emo.rate;
  speechSynthesis.speak(u);
});

function renderFrame() {
  if (!isCameraRunning) return;
  frameCounter++;
  const now = performance.now();
  if (now - lastFpsTime >= 500) {
    fpsBadge.textContent = `${Math.round((frameCounter * 1000) / (now - lastFpsTime))} FPS`;
    frameCounter = 0;
    lastFpsTime = now;
  }

  canvasCtx.save();
  canvasCtx.clearRect(0, 0, canvasElement.width, canvasElement.height);
  canvasCtx.translate(canvasElement.width, 0);
  canvasCtx.scale(-1, 1);
  canvasCtx.drawImage(videoElement, 0, 0, canvasElement.width, canvasElement.height);

  if (isFaceEnabled && latestFaceLandmarks) {
    drawConnectors(canvasCtx, latestFaceLandmarks, FACEMESH_FACE_OVAL, { color: 'rgba(251, 191, 36, 0.35)', lineWidth: 1 });
    drawConnectors(canvasCtx, latestFaceLandmarks, FACEMESH_LIPS, { color: '#fbbf24', lineWidth: 1.5 });
    const { dominant, scores } = analyzeFaceEmotion(latestFaceLandmarks);
    currentEmotionName = dominant;
    const emo = EMOTION_INFO[dominant];
    emotionEmojiEl.textContent = emo.emoji;
    emotionLabelEl.textContent = dominant;
    liveEmotionPill.textContent = `${emo.emoji} ${dominant}`;
    liveEmotionPill.classList.remove('hidden');
    updateEmotionBars(scores);
  }

  if (latestHandsLandmarks.length > 0) {
    const lm = latestHandsLandmarks[0];
    latestHandsLandmarks.forEach((hand, i) => {
      drawConnectors(canvasCtx, hand, HAND_CONNECTIONS, { color: i === 0 ? '#38bdf8' : '#4ade80', lineWidth: 3 });
      drawLandmarks(canvasCtx, hand, { color: '#f43f5e', lineWidth: 1, radius: 3 });
    });

    const palmSize = dist2D(lm[0], lm[9]) || 0.12;
    liveMotionBuffer.push({ x: lm[8].x, y: lm[8].y, palmSize });
    while (liveMotionBuffer.length > MAX_LIVE_MOTION) liveMotionBuffer.shift();

    const staticVec = extractStaticVector(lm);
    const liveTraj = normalizeTrajectory(liveMotionBuffer, 16);
    const ruleResult = classifyBuiltInLetterWithConfidence(lm);
    const ruleLetter = ruleResult ? ruleResult.letter : '?';

    let rawToken = '?';
    let isMotionOrPhrase = false;
    let srcLabel = 'Đang phân tích...';

    const learned = matchLearnedBrain(staticVec, liveTraj, ruleLetter);
    if (learned && learned.isMotion) {
      rawToken = learned.token;
      isMotionOrPhrase = true;
      srcLabel = `Chuyển động • ${learned.confidence}%`;
    } else if (ruleResult) {
      rawToken = ruleResult.letter;
      isMotionOrPhrase = false;
      srcLabel = `Chữ cái chuẩn • ${ruleResult.confidence}%`;
    } else if (learned) {
      rawToken = learned.token;
      isMotionOrPhrase = learned.token.length > 1;
      srcLabel = `Mẫu đã học • ${learned.confidence}%`;
    } else {
      rawToken = '?';
      srcLabel = 'Chưa rõ dáng tay — giữ thẳng ngón';
    }

    const token = smooth(rawToken);
    detectedLetterEl.textContent = token;
    detectedLetterEl.classList.toggle('is-phrase', isMotionOrPhrase || token.length > 1);
    letterHintEl.textContent =
      LATIN_ALPHABET_INFO[token] ||
      (isMotionOrPhrase ? `Chuyển động "${token}"` : 'Giữ yên tay để ghép từ');
    confidenceTagEl.textContent = srcLabel;

    if (token !== '?' && token === stableToken) {
      const elapsed = now - stableStart;
      holdProgressEl.style.width = `${Math.min(100, (elapsed / HOLD_MS) * 100)}%`;
      if (elapsed >= HOLD_MS && !committed) {
        wordOutputEl.value += isMotionOrPhrase || token.length > 1 ? `${token} ` : token;
        committed = true;
      }
    } else {
      stableToken = token;
      stableStart = now;
      committed = false;
      holdProgressEl.style.width = '0%';
    }
  } else {
    liveMotionBuffer.length = 0;
    recentTokens.length = 0;
    detectedLetterEl.textContent = '-';
    detectedLetterEl.classList.remove('is-phrase');
    letterHintEl.textContent = 'Đưa tay vào webcam';
    confidenceTagEl.textContent = 'Sẵn sàng';
    stableToken = '';
    holdProgressEl.style.width = '0%';
  }

  canvasCtx.restore();
}
