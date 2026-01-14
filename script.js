// Theme Toggle
const themeToggle = document.getElementById('theme-toggle');
themeToggle.addEventListener('click', () => {
  document.body.classList.toggle('light-theme');
  document.body.classList.toggle('dark-theme');
  
  themeToggle.textContent = document.body.classList.contains('light-theme')
    ? 'Switch to Dark Mode'
    : 'Switch to Light Mode';
});

// Throttle helper
function throttle(fn, limit) {
  let waiting = false;
  return function(...args) {
    if (!waiting) {
      fn.apply(this, args);
      waiting = true;
      setTimeout(() => waiting = false, limit);
    }
  };
}

// Open folder windows
document.querySelectorAll('.folder').forEach(folder => {
  folder.addEventListener('click', () => {
    const windowId = `window-${folder.dataset.window}`;
    const win = document.getElementById(windowId);
    if (win) {
      win.style.display = 'flex';
      win.style.top = '50%';
      win.style.left = '50%';
      win.style.transform = 'translate(-50%, -50%)';

      document.querySelectorAll('.mini-window').forEach(w => {
        if (w !== win) w.style.zIndex = '10';
      });
      win.style.zIndex = '30';

      // Resize preview thumbnail now that the window is visible
      if (windowId === 'window-graphic-design') {
        resizePreviewThumbnail(graphicPreviewImg, graphicPreviewPane);
      } else if (windowId === 'window-video-editing') {
        resizePreviewThumbnail(videoPreviewImg, videoPreviewPane);
      } else if (windowId === 'window-merch') {
        resizePreviewThumbnail(merchPreviewImg, merchPreviewPane);
      }

      closeOldestWindowIfNeeded();
    }
  });
});

// Close buttons
document.addEventListener('click', (e) => {
  if (e.target.classList.contains('close-btn')) {
    const win = e.target.closest('.mini-window');
    if (win) {
      const video = win.querySelector('video');
      if (video) {
        video.pause();
        video.currentTime = 0;
        video.src = "";
        video.load();
      }
      win.style.display = 'none';
      win.style.zIndex = '10';
    }
  }
});

// Dragging
let selectedWindow = null;
let offsetX = 0;
let offsetY = 0;

document.addEventListener('mousedown', (e) => {
  const header = e.target.closest('.window-header');
  if (!header || e.target.classList.contains('close-btn')) return;

  e.preventDefault();

  selectedWindow = header.parentElement;

  const rect = selectedWindow.getBoundingClientRect();
  offsetX = e.clientX - rect.left;
  offsetY = e.clientY - rect.top;

  selectedWindow.style.transform = 'none';
  selectedWindow.style.left = `${rect.left}px`;
  selectedWindow.style.top = `${rect.top}px`;

  selectedWindow.style.zIndex = '100';
});

document.addEventListener('mousemove', throttle((e) => {
  if (!selectedWindow) return;
  e.preventDefault();
  selectedWindow.style.left = `${e.clientX - offsetX}px`;
  selectedWindow.style.top = `${e.clientY - offsetY}px`;
}, 16));

document.addEventListener('mouseup', () => {
  selectedWindow = null;
});

window.addEventListener('blur', () => { if (selectedWindow) selectedWindow = null; });
document.addEventListener('visibilitychange', () => {
  if (document.hidden && selectedWindow) selectedWindow = null;
});

// Max open windows
const MAX_OPEN_WINDOWS = 4;

function closeOldestWindowIfNeeded() {
  const openWins = [...document.querySelectorAll('.mini-window')]
    .filter(w => w.style.display !== 'none');

  if (openWins.length > MAX_OPEN_WINDOWS) {
    const oldest = openWins[0];
    oldest.style.display = 'none';
    
    const video = oldest.querySelector('video');
    if (video) {
      video.pause();
      video.src = "";
      video.load();
    }
  }
}

// Function to dynamically resize preview thumbnail to fit aspect without bezels
function resizePreviewThumbnail(previewImg, previewPane) {
  if (!previewImg.complete || !previewImg.naturalWidth || !previewImg.naturalHeight) {
    previewImg.onload = () => resizePreviewThumbnail(previewImg, previewPane);
    return;
  }

  const nw = previewImg.naturalWidth;
  const nh = previewImg.naturalHeight;
  if (!nw || !nh) return;

  const aspect = nh / nw;
  const maxHeight = 280;
  const paddingX = 32; // 16px left + 16px right in .preview-pane
  const availWidth = previewPane.offsetWidth - paddingX;

  let thumbWidth = availWidth;
  let thumbHeight = availWidth * aspect;

  if (thumbHeight > maxHeight) {
    thumbHeight = maxHeight;
    thumbWidth = maxHeight / aspect;
  }

  const thumbContainer = previewImg.parentElement; // .preview-thumbnail
  thumbContainer.style.width = `${thumbWidth}px`;
  thumbContainer.style.height = `${thumbHeight}px`;
}

// Video Editing file selection
const videoPreviewImg = document.querySelector('#window-video-editing .preview-img');
const videoPreviewPane = document.querySelector('#window-video-editing .preview-pane');

document.querySelectorAll('#window-video-editing .file-item').forEach(item => {
  item.addEventListener('click', () => {
    document.querySelectorAll('#window-video-editing .file-item').forEach(i => i.classList.remove('selected'));
    item.classList.add('selected');

    document.getElementById('preview-title').textContent = item.dataset.title;
    document.getElementById('preview-description').textContent = item.dataset.description;

    if (item.dataset.thumb) {
      videoPreviewImg.src = item.dataset.thumb;
      resizePreviewThumbnail(videoPreviewImg, videoPreviewPane);
    }
  });
});

// Graphic Design file selection
const graphicPreviewImg = document.querySelector('#window-graphic-design .preview-img');
const graphicPreviewPane = document.querySelector('#window-graphic-design .preview-pane');

document.querySelectorAll('#window-graphic-design .file-item').forEach(item => {
  item.addEventListener('click', () => {
    document.querySelectorAll('#window-graphic-design .file-item').forEach(i => i.classList.remove('selected'));
    item.classList.add('selected');

    document.getElementById('preview-title-graphic').textContent = item.dataset.title;
    document.getElementById('preview-description-graphic').textContent = item.dataset.description;

    if (item.dataset.thumb) {
      graphicPreviewImg.src = item.dataset.thumb;
      resizePreviewThumbnail(graphicPreviewImg, graphicPreviewPane);
    }
  });
});

// Graphic Design: Open full-size image viewer
document.getElementById('preview-click-graphic')?.addEventListener('click', function(e) {
  e.stopPropagation();
  e.preventDefault();

  const selectedItem = document.querySelector('#window-graphic-design .file-item.selected');
  if (!selectedItem) return;

  const src = selectedItem.dataset.src;
  const title = selectedItem.dataset.title || 'Graphic Design';

  const id = `image-window-${Date.now()}`;
  const win = document.createElement('div');
  win.className = 'mini-window';
  win.id = id;
  win.style.visibility = 'hidden';
  win.style.opacity = '0';
  win.style.transition = 'opacity 0.4s ease';

  win.innerHTML = `
    <div class="window-header">
      <button class="close-btn"></button>
      <p>${title}</p>
    </div>
    <div class="window-content image-viewer-content" style="position: relative; background: #000;">
      <img src="${src}" alt="${title}" id="image-${id}">
    </div>
  `;

  document.body.appendChild(win);

  win.style.display = 'flex';
  win.style.top = '50%';
  win.style.left = '55%';
  win.style.transform = 'translate(-50%, -50%)';
  win.style.zIndex = '30';

  const img = win.querySelector('img');
  let sized = false;

  img.addEventListener('load', () => {
    let w = 640;
    let h = Math.round(w * img.naturalHeight / img.naturalWidth);

    if (h > 720) { h = 720; w = Math.round(h * img.naturalWidth / img.naturalHeight); }
    if (h < 360) { h = 360; w = Math.round(h * img.naturalWidth / img.naturalHeight); }

    win.style.width = `${w}px`;
    win.style.height = `${h + 34}px`;
    win.style.top = '50%';
    win.style.left = '55%';
    win.style.transform = 'translate(-50%, -50%)';

    sized = true;
    win.style.visibility = 'visible';
    setTimeout(() => win.style.opacity = '1', 20);
  });

  // Handle load error (e.g., bad path)
  img.onerror = () => {
    console.error(`Failed to load image: ${src}`);
    win.remove(); // Auto-close the window
  };

  setTimeout(() => {
    if (!sized) {
      win.style.visibility = 'visible';
      setTimeout(() => win.style.opacity = '1', 20);
    }
  }, 800);

  closeOldestWindowIfNeeded();
});

// Video player
document.getElementById('preview-click')?.addEventListener('click', function(e) {
  e.stopPropagation();
  e.preventDefault();

  const item = document.querySelector('#window-video-editing .file-item.selected');
  if (!item) return;

  const src = item.dataset.src;
  const title = item.dataset.title || 'Video';

  const id = `video-window-${Date.now()}`;
  const win = document.createElement('div');
  win.className = 'mini-window';
  win.id = id;
  win.style.visibility = 'hidden';
  win.style.opacity = '0';
  win.style.transition = 'opacity 0.4s ease';

  win.innerHTML = `
    <div class="window-header">
      <button class="close-btn"></button>
      <p>${title}</p>
    </div>
    <div class="window-content video-player-content" style="position: relative; background: #000;">
      <video autoplay playsinline controls preload="metadata" id="video-${id}">
        <source src="${src}" type="video/mp4">
        Your browser does not support the video tag.
      </video>
    </div>
  `;

  document.body.appendChild(win);

  win.style.display = 'flex';
  win.style.top = '50%';
  win.style.left = '55%';
  win.style.transform = 'translate(-50%, -50%)';
  win.style.zIndex = '30';

  const video = win.querySelector('video');
  video.volume = 0.5;

  let sized = false;

  video.addEventListener('loadedmetadata', () => {
    let w = 640;
    let h = Math.round(w * video.videoHeight / video.videoWidth);

    if (h > 720) { h = 720; w = Math.round(h * video.videoWidth / video.videoHeight); }
    if (h < 360) { h = 360; w = Math.round(h * video.videoWidth / video.videoHeight); }

    win.style.width = `${w}px`;
    win.style.height = `${h + 34}px`;
    win.style.top = '50%';
    win.style.left = '55%';
    win.style.transform = 'translate(-50%, -50%)';

    sized = true;
    win.style.visibility = 'visible';
    setTimeout(() => win.style.opacity = '1', 20);
  });

  setTimeout(() => {
    if (!sized) {
      win.style.visibility = 'visible';
      setTimeout(() => win.style.opacity = '1', 20);
    }
  }, 800);

  video.addEventListener('canplay', () => {
    video.play().catch(() => {});
  });

  // Handle video load error (optional, but add if needed)
  video.addEventListener('error', () => {
    console.error(`Failed to load video: ${src}`);
    win.remove();
  });

  closeOldestWindowIfNeeded();
});

// Custom Cursor
const cursor = document.querySelector('.custom-cursor');
if (cursor) {
  document.addEventListener('mousemove', throttle(e => {
    cursor.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
  }, 16));

  document.addEventListener('mouseleave', () => cursor.style.opacity = '0');
  document.addEventListener('mouseenter', () => cursor.style.opacity = '1');
}

// Merch file selection
const merchPreviewImg = document.querySelector('#window-merch .preview-img');
const merchPreviewPane = document.querySelector('#window-merch .preview-pane');

document.querySelectorAll('#window-merch .file-item').forEach(item => {
  item.addEventListener('click', () => {
    document.querySelectorAll('#window-merch .file-item').forEach(i => i.classList.remove('selected'));
    item.classList.add('selected');

    document.getElementById('preview-title-merch').textContent = item.dataset.title;
    document.getElementById('preview-description-merch').textContent = item.dataset.description;

    if (item.dataset.thumb) {
      merchPreviewImg.src = item.dataset.thumb;
      resizePreviewThumbnail(merchPreviewImg, merchPreviewPane);
    }
  });
});

// Merch: Open full-size image viewer
document.getElementById('preview-click-merch')?.addEventListener('click', function(e) {
  e.stopPropagation();
  e.preventDefault();

  const selectedItem = document.querySelector('#window-merch .file-item.selected');
  if (!selectedItem) return;

  const src = selectedItem.dataset.src;
  const title = selectedItem.dataset.title || 'Merch';

  const id = `image-window-${Date.now()}`;
  const win = document.createElement('div');
  win.className = 'mini-window';
  win.id = id;
  win.style.visibility = 'hidden';
  win.style.opacity = '0';
  win.style.transition = 'opacity 0.4s ease';

  win.innerHTML = `
    <div class="window-header">
      <button class="close-btn"></button>
      <p>${title}</p>
    </div>
    <div class="window-content image-viewer-content" style="position: relative; background: #000;">
      <img src="${src}" alt="${title}" id="image-${id}">
    </div>
  `;

  document.body.appendChild(win);

  win.style.display = 'flex';
  win.style.top = '50%';
  win.style.left = '55%';
  win.style.transform = 'translate(-50%, -50%)';
  win.style.zIndex = '30';

  const img = win.querySelector('img');
  let sized = false;

  img.addEventListener('load', () => {
    let w = 640;
    let h = Math.round(w * img.naturalHeight / img.naturalWidth);

    if (h > 720) { h = 720; w = Math.round(h * img.naturalWidth / img.naturalHeight); }
    if (h < 360) { h = 360; w = Math.round(h * img.naturalWidth / img.naturalHeight); }

    win.style.width = `${w}px`;
    win.style.height = `${h + 34}px`;
    win.style.top = '50%';
    win.style.left = '55%';
    win.style.transform = 'translate(-50%, -50%)';

    sized = true;
    win.style.visibility = 'visible';
    setTimeout(() => win.style.opacity = '1', 20);
  });

  // Handle load error (e.g., bad path)
  img.onerror = () => {
    console.error(`Failed to load image: ${src}`);
    win.remove(); // Auto-close the window
  };

  setTimeout(() => {
    if (!sized) {
      win.style.visibility = 'visible';
      setTimeout(() => win.style.opacity = '1', 20);
    }
  }, 800);

  closeOldestWindowIfNeeded();
});