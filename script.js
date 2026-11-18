const videoElement = document.getElementById('input-video');
const canvasElement = document.getElementById('output-canvas');
const canvasCtx = canvasElement.getContext('2d', { alpha: false });

const btnToggleCam = document.getElementById('btn-toggle-cam');
const statusBadge = document.getElementById('status-badge');
const fpsBadge = document.getElementById('fps-badge');
const placeholder = document.getElementById('camera-placeholder');
const detectedLetterEl = document.getElementById('detected-letter');
const letterHintEl = document.getElementById('letter-hint');
const confidenceTagEl = document.getElementById('confidence-tag');

// Word Builder elements
const wordOutputEl = document.getElementById('word-output');
const holdProgressEl = document.getElementById('hold-progress');
const btnSpace = document.getElementById('btn-space');
const btnBackspace = document.getElementById('btn-backspace');
const btnSpeak = document.getElementById('btn-speak');
const btnClear = document.getElementById('btn-clear');

// Trainer elements
const trainSelect = document.getElementById('train-letter-select');
const btnRecordSample = document.getElementById('btn-record-sample');
const sampleCounterEl = document.getElementById('sample-counter');
const btnExportData = document.getElementById('btn-export-data');
const inputImportData = document.getElementById('input-import-data');
const btnResetSamples = document.getElementById('btn-reset-samples');

// Modal elements
const btnGuide = document.getElementById('btn-guide');
const guideModal = document.getElementById('guide-modal');
const btnCloseGuide = document.getElementById('btn-close-guide');
const alphabetGrid = document.getElementById('alphabet-grid');

const ALPHABET_INFO = {
  A: 'Nắm tay, ngón cái áp thẳng bên hông ngón trỏ',
  B: '4 ngón dài duỗi thẳng khép sát, ngón cái gập vào lòng bàn tay',
  C: 'Các ngón uốn cong tạo thành hình chữ C',
  D: 'Ngón trỏ giơ thẳng lên, ngón cái chạm đầu ngón giữa tạo vòng tròn',
  E: '4 ngón gập xuống chạm đầu ngón cái thu gọn',
  F: 'Ngón cái và trỏ chạm đầu tạo vòng tròn, 3 ngón còn lại xòe thẳng',
  G: 'Ngón trỏ và ngón cái chỉ song song sang ngang',
  H: 'Ngón trỏ và ngón giữa khép sát chỉ sang ngang',
  I: 'Nắm tay, chỉ giơ thẳng mỗi ngón út lên',
  J: 'Giơ ngón út và vẽ móc chữ J trong không khí',
  K: 'Ngón trỏ và giữa giơ chữ V, ngón cái đặt xen vào giữa',
  L: 'Ngón trỏ giơ thẳng lên, ngón cái xòe ngang tạo hình chữ L',
  M: 'Ngón cái luồn dưới 3 ngón (trỏ, giữa, áp út)',
  N: 'Ngón cái luồn dưới 2 ngón (trỏ, giữa)',
  O: 'Tất cả đầu ngón chụm lại chạm ngón cái tạo hình tròn chữ O',
  P: 'Giống chữ K nhưng chúc mũi bàn tay xuống dưới',
  Q: 'Giống chữ G nhưng chúc ngón trỏ và cái xuống dưới',
  R: 'Ngón trỏ và ngón giữa bắt chéo lên nhau',
  S: 'Nắm chặt tay, ngón cái đặt vắt ngang phía trước các ngón',
  T: 'Nắm tay, ngón cái kẹp giữa ngón trỏ và ngón giữa',
  U: 'Ngón trỏ và ngón giữa duỗi thẳng khép sát nhau',
  V: 'Ngón trỏ và ngón giữa duỗi thẳng tách hình chữ V',
  W: '3 ngón (trỏ, giữa, áp út) duỗi thẳng tách xòe ra',
  X: 'Ngón trỏ cong hình móc câu, các ngón khác nắm lại',
  Y: 'Xòe ngón cái và ngón út, 3 ngón giữa gập xuống',
  Z: 'Giơ ngón trỏ vẽ đường zíc-zắc chữ Z'
};

// Khởi tạo danh sách chọn chữ cái A-Z và bảng hướng dẫn
Object.keys(ALPHABET_INFO).forEach((letter) => {
  const opt = document.createElement('option');
  opt.value = letter;
  opt.textContent = `Chữ ${letter}`;
  trainSelect.appendChild(opt);

  const card = document.createElement('div');
  card.className = 'alpha-item';
  card.innerHTML = `<strong>${letter}</strong><span>${ALPHABET_INFO[letter]}</span>`;
  alphabetGrid.appendChild(card);
});

btnGuide.addEventListener('click', () => guideModal.classList.remove('hidden'));
btnCloseGuide.addEventListener('click', () => guideModal.classList.add('hidden'));
guideModal.addEventListener('click', (e) => {
  if (e.target === guideModal) guideModal.classList.add('hidden');
});

// Bộ nhớ mẫu KNN tùy chỉnh (lưu trong localStorage)
let customSamples = JSON.parse(localStorage.getItem('asl_custom_samples') || '[]');
let latestNormalizedVector = null;
let isRecording = false;
let recordFramesLeft = 0;

function updateSampleCounter() {
  sampleCounterEl.textContent = `${customSamples.length} mẫu đã lưu`;
}
updateSampleCounter();

// Word Builder logic
let stableLetter = '';
let stableStartTime = 0;
let letterCommitted = false;
const HOLD_DURATION_MS = 1200;

btnSpace.addEventListener('click', () => (wordOutputEl.value += ' '));
btnBackspace.addEventListener('click', () => (wordOutputEl.value = wordOutputEl.value.slice(0, -1)));
btnClear.addEventListener('click', () => (wordOutputEl.value = ''));
btnSpeak.addEventListener('click', () => {
  if (!wordOutputEl.value.trim()) return;
  const utter = new SpeechSynthesisUtterance(wordOutputEl.value);
  utter.lang = 'en-US';
  speechSynthesis.speak(utter);
});

// Trainer events
btnRecordSample.addEventListener('click', () => {
  if (!isCameraRunning || !latestNormalizedVector) {
    alert('Hãy bật camera và đưa bàn tay vào khung hình trước khi lưu mẫu!');
    return;
  }
  isRecording = true;
  recordFramesLeft = 5;
  btnRecordSample.disabled = true;
  btnRecordSample.textContent = 'Đang ghi...';
});

btnResetSamples.addEventListener('click', () => {
  if (confirm('Xóa toàn bộ mẫu tay tùy chỉnh đã lưu?')) {
    customSamples = [];
    localStorage.removeItem('asl_custom_samples');
    updateSampleCounter();
  }
});

btnExportData.addEventListener('click', () => {
  const blob = new Blob([JSON.stringify(customSamples, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'asl-hand-samples.json';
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
      if (Array.isArray(parsed)) {
        customSamples = customSamples.concat(parsed);
        localStorage.setItem('asl_custom_samples', JSON.stringify(customSamples));
        updateSampleCounter();
        alert(`Đã nạp thành công ${parsed.length} mẫu!`);
      }
    } catch {
      alert('File JSON không hợp lệ!');
    }
  };
  reader.readAsText(file);
});

// Camera & MediaPipe setup
let isCameraRunning = false;
let isProcessingFrame = false;
let animationFrameId = null;
let mediaStream = null;
let frameCounter = 0;
let lastFpsTime = performance.now();

const hands = new Hands({
  locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`
});

hands.setOptions({
  maxNumHands: 1,
  modelComplexity: 0,
  minDetectionConfidence: 0.65,
  minTrackingConfidence: 0.6
});

hands.onResults(onResults);

btnToggleCam.addEventListener('click', async () => {
  if (isCameraRunning) {
    stopCamera();
  } else {
    await startCamera();
  }
});

async function startCamera() {
  try {
    btnToggleCam.disabled = true;
    btnToggleCam.textContent = 'Đang khởi động...';

    mediaStream = await navigator.mediaDevices.getUserMedia({
      video: { width: { ideal: 640 }, height: { ideal: 480 }, frameRate: { ideal: 30 } },
      audio: false
    });

    videoElement.srcObject = mediaStream;
    await videoElement.play();

    isCameraRunning = true;
    placeholder.style.display = 'none';
    statusBadge.textContent = '● Đang nhận diện A–Z';
    statusBadge.className = 'status-pill online';
    btnToggleCam.textContent = 'Tắt Camera';
    btnToggleCam.classList.add('danger');
    btnToggleCam.disabled = false;

    lastFpsTime = performance.now();
    frameCounter = 0;
    processVideoLoop();
  } catch (err) {
    alert('Không thể truy cập webcam. Vui lòng kiểm tra quyền camera!');
    btnToggleCam.disabled = false;
    btnToggleCam.textContent = 'Bật Camera';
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
  statusBadge.textContent = '● Camera đang tắt';
  statusBadge.className = 'status-pill offline';
  fpsBadge.textContent = '0 FPS';
  btnToggleCam.textContent = 'Bật Camera';
  btnToggleCam.classList.remove('danger');
  detectedLetterEl.textContent = '-';
  letterHintEl.textContent = 'Hãy đưa 1 bàn tay vào khung hình';
  holdProgressEl.style.width = '0%';
}

async function processVideoLoop() {
  if (!isCameraRunning) return;
  if (!isProcessingFrame && videoElement.readyState >= 2) {
    isProcessingFrame = true;
    try {
      await hands.send({ image: videoElement });
    } catch (e) {
      console.error(e);
    }
    isProcessingFrame = false;
  }
  animationFrameId = requestAnimationFrame(processVideoLoop);
}

// Chuẩn hóa 21 điểm khớp theo cổ tay (landmark 0) và tỷ lệ kích thước bàn tay
function normalizeLandmarks(landmarks) {
  const wrist = landmarks[0];
  let maxDist = 0;
  const relative = landmarks.map((lm) => {
    const dx = lm.x - wrist.x;
    const dy = lm.y - wrist.y;
    const dz = lm.z - wrist.z;
    const dist = Math.hypot(dx, dy);
    if (dist > maxDist) maxDist = dist;
    return [dx, dy, dz];
  });
  const scale = maxDist || 1;
  return relative.flat().map((v) => v / scale);
}

function euclideanDistance(a, b) {
  let sum = 0;
  for (let i = 0; i < a.length; i++) {
    const diff = a[i] - b[i];
    sum += diff * diff;
  }
  return Math.sqrt(sum);
}

// Phân loại KNN từ mẫu người dùng đã lưu
function classifyWithCustomSamples(vector) {
  if (customSamples.length === 0) return null;
  const scored = customSamples
    .map((s) => ({ label: s.label, dist: euclideanDistance(vector, s.vector) }))
    .sort((a, b) => a.dist - b.dist);

  // Ngưỡng khoảng cách chuẩn hóa
  if (scored[0].dist < 1.35) {
    const topK = scored.slice(0, 3);
    const votes = {};
    topK.forEach((item) => {
      votes[item.label] = (votes[item.label] || 0) + 1;
    });
    const best = Object.entries(votes).sort((a, b) => b[1] - a[1])[0][0];
    return { letter: best, source: 'Mẫu tùy chỉnh KNN' };
  }
  return null;
}

// Phân loại hình học 26 chữ cái ASL cơ bản
function classifyGeometricASL(lm) {
  const dist = (i, j) => Math.hypot(lm[i].x - lm[j].x, lm[i].y - lm[j].y);
  const palmSize = dist(0, 9) || 0.1;

  // Trạng thái duỗi thẳng của 4 ngón dài
  const indexOpen = lm[8].y < lm[6].y && dist(8, 0) > dist(6, 0);
  const middleOpen = lm[12].y < lm[10].y && dist(12, 0) > dist(10, 0);
  const ringOpen = lm[16].y < lm[14].y && dist(16, 0) > dist(14, 0);
  const pinkyOpen = lm[20].y < lm[18].y && dist(20, 0) > dist(18, 0);

  // Ngón cái xòe xa lòng bàn tay
  const thumbOut = dist(4, 17) > palmSize * 0.85;
  const thumbIndexTouch = dist(4, 8) < palmSize * 0.28;
  const thumbMiddleTouch = dist(4, 12) < palmSize * 0.28;
  const indexMiddleClose = dist(8, 12) < palmSize * 0.24;

  // Hướng chỉ ngang (G, H) hoặc chúc xuống (P, Q)
  const indexHorizontal = Math.abs(lm[8].x - lm[5].x) > Math.abs(lm[8].y - lm[5].y) * 1.2;
  const indexDown = lm[8].y > lm[5].y + palmSize * 0.4;

  if (indexDown && thumbOut) return 'Q';
  if (indexDown && middleOpen) return 'P';

  if (indexHorizontal && !middleOpen && !ringOpen && !pinkyOpen) return 'G';
  if (indexHorizontal && middleOpen && !ringOpen && !pinkyOpen) return 'H';

  // Nhóm xòe 4 ngón
  if (indexOpen && middleOpen && ringOpen && pinkyOpen) {
    return thumbOut ? 'B' : 'B';
  }

  // Nhóm 3 ngón (F, W)
  if (!indexOpen && middleOpen && ringOpen && pinkyOpen && thumbIndexTouch) return 'F';
  if (indexOpen && middleOpen && ringOpen && !pinkyOpen) return 'W';

  // Nhóm 2 ngón trỏ + giữa (K, R, U, V)
  if (indexOpen && middleOpen && !ringOpen && !pinkyOpen) {
    // R: ngón trỏ và giữa bắt chéo
    if ((lm[8].x - lm[12].x) * (lm[5].x - lm[9].x) < 0) return 'R';
    if (dist(4, 10) < palmSize * 0.25) return 'K';
    return indexMiddleClose ? 'U' : 'V';
  }

  // Nhóm 1 ngón (D, I, L, X, Y, Z)
  if (!indexOpen && !middleOpen && !ringOpen && pinkyOpen) {
    return thumbOut ? 'Y' : 'I';
  }

  if (indexOpen && !middleOpen && !ringOpen && !pinkyOpen) {
    if (thumbOut) return 'L';
    if (thumbMiddleTouch) return 'D';
    return 'Z';
  }

  // X: ngón trỏ cong hình móc
  if (!indexOpen && lm[8].y < lm[5].y && dist(8, 5) > palmSize * 0.45 && !middleOpen && !ringOpen && !pinkyOpen) {
    return 'X';
  }

  // Nhóm nắm tay / vòng tròn (A, C, E, M, N, O, S, T)
  if (!indexOpen && !middleOpen && !ringOpen && !pinkyOpen) {
    if (thumbIndexTouch && dist(4, 16) < palmSize * 0.35) return 'O';
    if (dist(8, 4) > palmSize * 0.3 && dist(8, 4) < palmSize * 0.65 && lm[8].y < lm[6].y + palmSize * 0.2) {
      return 'C';
    }
    if (thumbOut && lm[4].y < lm[6].y) return 'A';
    if (dist(4, 14) < palmSize * 0.25) return 'M';
    if (dist(4, 10) < palmSize * 0.25) return 'N';
    if (dist(4, 6) < palmSize * 0.22 && lm[4].y < lm[8].y) return 'T';
    if (lm[4].y > lm[8].y) return 'E';
    return 'S';
  }

  return '?';
}

function onResults(results) {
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
  canvasCtx.drawImage(results.image, 0, 0, canvasElement.width, canvasElement.height);

  if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
    const lm = results.multiHandLandmarks[0];
    drawConnectors(canvasCtx, lm, HAND_CONNECTIONS, { color: '#38bdf8', lineWidth: 3 });
    drawLandmarks(canvasCtx, lm, { color: '#f43f5e', lineWidth: 1, radius: 3 });

    latestNormalizedVector = normalizeLandmarks(lm);

    // Ghi mẫu nếu đang bật chế độ dạy AI
    if (isRecording && recordFramesLeft > 0) {
      customSamples.push({
        label: trainSelect.value,
        vector: latestNormalizedVector
      });
      recordFramesLeft--;
      if (recordFramesLeft === 0) {
        isRecording = false;
        localStorage.setItem('asl_custom_samples', JSON.stringify(customSamples));
        updateSampleCounter();
        btnRecordSample.disabled = false;
        btnRecordSample.textContent = '➕ Lưu mẫu (5 frame)';
      }
    }

    // Ưu tiên mẫu tùy chỉnh KNN, nếu không khớp thì dùng bộ nhận diện hình học A-Z
    const customMatch = classifyWithCustomSamples(latestNormalizedVector);
    const detected = customMatch ? customMatch.letter : classifyGeometricASL(lm);
    const sourceText = customMatch ? customMatch.source : 'Nhận diện hình học 21 khớp';

    detectedLetterEl.textContent = detected;
    letterHintEl.textContent = ALPHABET_INFO[detected] || 'Giữ rõ bàn tay hoặc dùng nút Lưu mẫu bên dưới';
    confidenceTagEl.textContent = `Nguồn: ${sourceText}`;

    // Xử lý giữ yên 1.2s để ghép chữ vào từ
    if (detected !== '?' && detected === stableLetter) {
      const elapsed = now - stableStartTime;
      const pct = Math.min(100, (elapsed / HOLD_DURATION_MS) * 100);
      holdProgressEl.style.width = `${pct}%`;

      if (elapsed >= HOLD_DURATION_MS && !letterCommitted) {
        wordOutputEl.value += detected;
        letterCommitted = true;
      }
    } else {
      stableLetter = detected;
      stableStartTime = now;
      letterCommitted = false;
      holdProgressEl.style.width = '0%';
    }
  } else {
    latestNormalizedVector = null;
    detectedLetterEl.textContent = '-';
    letterHintEl.textContent = 'Hãy đưa 1 bàn tay vào khung hình';
    stableLetter = '';
    holdProgressEl.style.width = '0%';
  }

  canvasCtx.restore();
}
