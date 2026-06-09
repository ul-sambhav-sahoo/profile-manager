/* ─── DATA ─────────────────────────────────────────────── */
const DUMMY = {
  userId: "USR_1001",
  name: "Emily Johnson",
  age: 28,
  city: "New York",
  membership: "Premium",
  profileCompletion: 85,
  photos: [
    { id: 1, url: "https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?w=500&h=667&fit=crop&crop=faces", isPrimary: true,  fileName: "profile-main.jpg" },
    { id: 2, url: "https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=500&h=667&fit=crop&crop=faces", isPrimary: false, fileName: "candid-laugh.jpg" },
    { id: 3, url: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=500&h=667&fit=crop&crop=faces", isPrimary: false, fileName: "vacation-photo.jpg" }
  ]
};

let photos = [];
let idCtr = 20;
let isDirty = false;
let replaceTargetId = null;

/* ─── INIT ─────────────────────────────────────────────── */
setTimeout(() => {
  photos = JSON.parse(JSON.stringify(DUMMY.photos));
  renderUserCard();
  renderGrid();
}, 1000);

/* ─── USER CARD ─────────────────────────────────────────── */
function renderUserCard() {
  const card = document.getElementById('userCard');
  const primary = photos.find(p => p.isPrimary) || photos[0];
  card.innerHTML = `
    <div class="avatar-wrap">
      <img class="avatar" src="${primary ? primary.url : ''}" alt="${DUMMY.name} avatar"
           onerror="this.src='https://ui-avatars.com/api/?name=${encodeURIComponent(DUMMY.name)}&background=F2637A&color=fff&size=80'">
      <span class="premium-badge">⭐ ${DUMMY.membership}</span>
    </div>
    <div class="user-info">
      <div class="user-name">${DUMMY.name}, ${DUMMY.age}</div>
      <div class="user-meta">
        <span>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/></svg>
          ${DUMMY.city}
        </span>
        <span>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>
          ${photos.length} photo${photos.length !== 1 ? 's' : ''}
        </span>
      </div>
      <div class="progress-wrap">
        <div class="progress-label">
          <span>Profile completion</span>
          <strong>${DUMMY.profileCompletion}%</strong>
        </div>
        <div class="progress-track">
          <div class="progress-fill" id="pfill"></div>
        </div>
      </div>
    </div>`;
  setTimeout(() => {
    const f = document.getElementById('pfill');
    if (f) f.style.width = DUMMY.profileCompletion + '%';
  }, 100);
}

/* ─── GRID ──────────────────────────────────────────────── */
function renderGrid() {
  const grid = document.getElementById('photoGrid');
  const empty = document.getElementById('emptyState');
  const countEl = document.getElementById('photoCount');
  grid.innerHTML = '';
  if (photos.length === 0) {
    empty.classList.add('visible');
    countEl.textContent = '0 / 6 photos';
    return;
  }
  empty.classList.remove('visible');
  countEl.textContent = `${photos.length} / 6 photos`;
  photos.forEach(p => grid.appendChild(makeCard(p)));
}

function makeCard(p) {
  const wrap = document.createElement('div');
  wrap.className = 'photo-card' + (p.isPrimary ? ' is-primary' : '');
  wrap.dataset.id = p.id;
  wrap.setAttribute('role', 'listitem');
  wrap.setAttribute('aria-label', (p.isPrimary ? 'Primary photo' : 'Photo') + ': ' + p.fileName);

  const actionBtns = `
    <button class="ov-btn" onclick="openModal(${p.id})" aria-label="View ${p.fileName} fullscreen">View</button>
    ${!p.isPrimary ? `<button class="ov-btn ov-primary-set" onclick="setPrimary(${p.id})" aria-label="Set ${p.fileName} as primary">Make primary</button>` : ''}
    <button class="ov-btn" onclick="replacePhoto(${p.id})" aria-label="Replace ${p.fileName}">Replace</button>
    ${!p.isPrimary ? `<button class="ov-btn ov-danger" onclick="removePhoto(${p.id})" aria-label="Remove ${p.fileName}">Remove</button>` : ''}`;

  wrap.innerHTML = `
    <img src="${p.url}" alt="${p.isPrimary ? 'Primary profile photo' : 'Profile photo'}: ${p.fileName}" loading="lazy"
         onerror="this.src='https://ui-avatars.com/api/?name=Photo&background=C9B8FF&color=2D1B4E&size=400'">
    ${p.isPrimary ? `<div class="primary-badge"><svg viewBox="0 0 24 24" fill="currentColor" width="10" height="10"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg> Primary</div>` : ''}
    <div class="card-overlay"><div class="overlay-actions">${actionBtns}</div></div>
    <div class="mobile-bar"><div class="overlay-actions">${actionBtns}</div></div>
    <div class="drag-hint">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" width="12" height="12"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/><line x1="5" y1="5" x2="19" y2="5"/><line x1="5" y1="19" x2="19" y2="19"/></svg>
    </div>`;
  return wrap;
}

/* ─── ACTIONS ───────────────────────────────────────────── */
function setPrimary(id) {
  photos = photos.map(p => ({ ...p, isPrimary: p.id === id }));
  markDirty();
  renderGrid();
  renderUserCard();
  showToast('Primary photo updated', 'ok');
}

function removePhoto(id) {
  if (photos.find(p => p.id === id)?.isPrimary && photos.length > 1) {
    photos = photos.filter(p => p.id !== id);
    photos[0].isPrimary = true;
  } else {
    photos = photos.filter(p => p.id !== id);
  }
  markDirty();
  renderGrid();
  renderUserCard();
  showToast('Photo removed', 'err');
}

function replacePhoto(id) {
  replaceTargetId = id;
  document.getElementById('replaceInput').click();
}

document.getElementById('replaceInput').addEventListener('change', function(e) {
  const file = e.target.files[0];
  if (!file || !validateFile(file)) return;
  const reader = new FileReader();
  reader.onload = ev => {
    photos = photos.map(p => p.id === replaceTargetId
      ? { ...p, url: ev.target.result, fileName: file.name }
      : p);
    markDirty();
    renderGrid();
    renderUserCard();
    showToast('Photo replaced', 'ok');
  };
  reader.readAsDataURL(file);
  this.value = '';
});

/* ─── UPLOAD ────────────────────────────────────────────── */
function handleFiles(files) {
  let added = 0;
  Array.from(files).forEach(file => {
    if (photos.length >= 6) { showToast('Maximum 6 photos allowed', 'err'); return; }
    if (!validateFile(file)) return;
    const reader = new FileReader();
    reader.onload = ev => {
      idCtr++;
      photos.push({ id: idCtr, url: ev.target.result, isPrimary: photos.length === 0, fileName: file.name });
      added++;
      markDirty();
      renderGrid();
      renderUserCard();
      if (added === 1) showToast(`"${file.name}" added`, 'ok');
    };
    reader.readAsDataURL(file);
  });
}

document.getElementById('fileCamera').addEventListener('change', e => handleFiles(e.target.files));
document.getElementById('fileGallery').addEventListener('change', e => handleFiles(e.target.files));

const ua = document.getElementById('uploadArea');
ua.addEventListener('dragover', e => { e.preventDefault(); ua.classList.add('drag-over'); });
ua.addEventListener('dragleave', e => { if (!ua.contains(e.relatedTarget)) ua.classList.remove('drag-over'); });
ua.addEventListener('drop', e => { e.preventDefault(); ua.classList.remove('drag-over'); handleFiles(e.dataTransfer.files); });

/* ─── VALIDATE ──────────────────────────────────────────── */
function validateFile(file) {
  const allowed = ['image/jpeg', 'image/png', 'image/webp'];
  const vm = document.getElementById('valMsg');
  const vt = document.getElementById('valText');
  if (!allowed.includes(file.type)) {
    vt.textContent = `"${file.name}" is not a supported format. Use JPG, PNG, or WEBP.`;
    vm.className = 'val-msg err';
    setTimeout(() => vm.className = 'val-msg', 4000);
    return false;
  }
  if (file.size > 10 * 1024 * 1024) {
    vt.textContent = `"${file.name}" exceeds 10 MB. Please choose a smaller file.`;
    vm.className = 'val-msg err';
    setTimeout(() => vm.className = 'val-msg', 4000);
    return false;
  }
  vm.className = 'val-msg';
  return true;
}

/* ─── DIRTY STATE ───────────────────────────────────────── */
function markDirty() {
  isDirty = true;
  document.getElementById('changesDot').classList.add('dirty');
  document.getElementById('changesLabel').textContent = 'Unsaved changes';
}
function clearDirty() {
  isDirty = false;
  document.getElementById('changesDot').classList.remove('dirty');
  document.getElementById('changesLabel').textContent = 'No unsaved changes';
}

/* ─── SAVE / CANCEL ─────────────────────────────────────── */
document.getElementById('btnSave').addEventListener('click', function() {
  const btn = this;
  const icon = document.getElementById('saveIcon');
  const txt = document.getElementById('saveBtnText');
  btn.classList.add('loading');
  icon.innerHTML = `<circle cx="12" cy="12" r="9" stroke="rgba(255,255,255,.3)" stroke-width="2.5" fill="none"/><path d="M12 3a9 9 0 019 9" stroke="white" stroke-width="2.5" fill="none" class="spinner"/>`;
  txt.textContent = 'Saving…';

  setTimeout(() => {
    const payload = {
      userId: DUMMY.userId,
      updatedPhotos: photos.map(p => ({
        photoId: p.id,
        fileName: p.fileName,
        isPrimary: p.isPrimary
      })),
      updatedAt: new Date().toISOString()
    };
    console.log('[Aura] Mock API Payload:', payload);

    // render panel
    const panel = document.getElementById('apiPanel');
    document.getElementById('apiPre').innerHTML = highlight(JSON.stringify(payload, null, 2));
    panel.classList.add('visible');
    setTimeout(() => panel.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 50);

    btn.classList.remove('loading');
    icon.innerHTML = `<path d="M19 21H5a2 2 0 01-2-2V5a2 2 0 012-2h11l5 5v11a2 2 0 01-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/>`;
    txt.textContent = 'Save Changes';
    clearDirty();
    showToast('Changes saved successfully', 'ok');
  }, 1400);
});

document.getElementById('btnCancel').addEventListener('click', () => {
  photos = JSON.parse(JSON.stringify(DUMMY.photos));
  renderGrid();
  renderUserCard();
  clearDirty();
  document.getElementById('apiPanel').classList.remove('visible');
  showToast('Changes discarded', 'info');
});

/* ─── MODAL ─────────────────────────────────────────────── */
let zoomLvl = 1, panX = 0, panY = 0, panning = false, px0, py0;

function openModal(id) {
  const p = photos.find(x => x.id === id);
  if (!p) return;
  const img = document.getElementById('modalImg');
  img.src = p.url;
  img.alt = p.fileName;
  zoomLvl = 1; panX = 0; panY = 0;
  applyZoom();
  document.getElementById('modalBg').classList.add('open');
  document.getElementById('modalBg').focus();
}

function applyZoom() {
  const img = document.getElementById('modalImg');
  img.style.transform = `scale(${zoomLvl}) translate(${panX/zoomLvl}px,${panY/zoomLvl}px)`;
  img.style.cursor = zoomLvl > 1 ? 'grab' : 'default';
  document.getElementById('zoomLevel').textContent = Math.round(zoomLvl * 100) + '%';
}

document.getElementById('zoomIn').onclick    = () => { zoomLvl = Math.min(5, zoomLvl + 0.5); applyZoom(); };
document.getElementById('zoomOut').onclick   = () => { zoomLvl = Math.max(1, zoomLvl - 0.5); if(zoomLvl===1){panX=panY=0;} applyZoom(); };
document.getElementById('zoomReset').onclick = () => { zoomLvl=1; panX=panY=0; applyZoom(); };
document.getElementById('modalClose').onclick = closeModal;

document.getElementById('modalBg').addEventListener('click', e => {
  if (e.target === document.getElementById('modalBg')) closeModal();
});

document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeModal();
  if (document.getElementById('modalBg').classList.contains('open')) {
    if (e.key === '+' || e.key === '=') { zoomLvl = Math.min(5, zoomLvl+.5); applyZoom(); }
    if (e.key === '-') { zoomLvl = Math.max(1, zoomLvl-.5); if(zoomLvl===1){panX=panY=0;} applyZoom(); }
  }
});

function closeModal() {
  document.getElementById('modalBg').classList.remove('open');
}

// Mouse wheel zoom
const mImg = document.getElementById('modalImg');
mImg.addEventListener('wheel', e => {
  e.preventDefault();
  zoomLvl = Math.max(1, Math.min(5, zoomLvl - e.deltaY * 0.001));
  if (zoomLvl === 1) { panX = panY = 0; }
  applyZoom();
}, { passive: false });

// Mouse pan
mImg.addEventListener('mousedown', e => {
  if (zoomLvl <= 1) return;
  panning = true; px0 = e.clientX - panX; py0 = e.clientY - panY;
  mImg.style.cursor = 'grabbing';
});
document.addEventListener('mousemove', e => {
  if (!panning) return;
  panX = e.clientX - px0; panY = e.clientY - py0;
  applyZoom();
});
document.addEventListener('mouseup', () => { panning = false; if(mImg) mImg.style.cursor = zoomLvl>1?'grab':'default'; });

// Touch pinch
let lastPinch = null;
mImg.addEventListener('touchstart', e => {
  if (e.touches.length === 2) {
    lastPinch = { d: dist(e.touches), z: zoomLvl };
  }
}, { passive: true });
mImg.addEventListener('touchmove', e => {
  if (e.touches.length === 2 && lastPinch) {
    e.preventDefault();
    const d = dist(e.touches);
    zoomLvl = Math.max(1, Math.min(5, lastPinch.z * (d / lastPinch.d)));
    if (zoomLvl === 1) { panX = panY = 0; }
    applyZoom();
  }
}, { passive: false });

function dist(ts) {
  return Math.hypot(ts[0].clientX - ts[1].clientX, ts[0].clientY - ts[1].clientY);
}

/* ─── TOAST ─────────────────────────────────────────────── */
function showToast(msg, type = 'info') {
  const container = document.getElementById('toast-container');
  const t = document.createElement('div');
  t.className = `toast toast-${type}`;
  const icons = {
    ok:   '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" width="16" height="16"><polyline points="20 6 9 17 4 12"/></svg>',
    err:  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" width="16" height="16"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>',
    info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" width="16" height="16"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>'
  };
  t.innerHTML = (icons[type] || icons.info) + `<span>${msg}</span>`;
  container.appendChild(t);
  requestAnimationFrame(() => requestAnimationFrame(() => t.classList.add('show')));
  setTimeout(() => {
    t.classList.add('hiding');
    setTimeout(() => t.remove(), 350);
  }, 3000);
}

/* ─── JSON HIGHLIGHT ────────────────────────────────────── */
function highlight(json) {
  return json.replace(/("(\\u[a-zA-Z0-9]{4}|\\[^u]|[^\\"])*"(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d*)?(?:[eE][+\-]?\d+)?)/g, m => {
    if (/^"/.test(m)) return /:$/.test(m) ? `<span class="jk">${m}</span>` : `<span class="js">${m}</span>`;
    if (/true|false/.test(m)) return `<span class="jb">${m}</span>`;
    return `<span class="jn">${m}</span>`;
  });
}
