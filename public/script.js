const form = document.getElementById('upload-form');
const fileInput = document.getElementById('file-input');
const dropZone = document.getElementById('drop-zone');
const dropZoneText = document.getElementById('drop-zone-text');
const submitBtn = document.getElementById('submit-btn');
const statusEl = document.getElementById('status');
const resultEl = document.getElementById('result');
const resultVideo = document.getElementById('result-video');
const tagList = document.getElementById('tag-list');

function setStatus(message, variant) {
  statusEl.hidden = !message;
  statusEl.className = variant ? `status ${variant}` : 'status';
  statusEl.innerHTML = '';

  if (variant === 'loading') {
    const spinner = document.createElement('span');
    spinner.className = 'spinner';
    statusEl.appendChild(spinner);
  }

  if (message) {
    const text = document.createElement('span');
    text.textContent = message;
    statusEl.appendChild(text);
  }
}

function updateSelectedFile(file) {
  dropZoneText.textContent = file ? file.name : 'Drag a video here, or click to choose a file';
  submitBtn.disabled = !file;
}

fileInput.addEventListener('change', () => {
  updateSelectedFile(fileInput.files[0]);
});

['dragenter', 'dragover'].forEach(eventName => {
  dropZone.addEventListener(eventName, event => {
    event.preventDefault();
    dropZone.classList.add('dragover');
  });
});

['dragleave', 'drop'].forEach(eventName => {
  dropZone.addEventListener(eventName, event => {
    event.preventDefault();
    dropZone.classList.remove('dragover');
  });
});

dropZone.addEventListener('drop', event => {
  const file = event.dataTransfer.files[0];
  if (file) {
    fileInput.files = event.dataTransfer.files;
    updateSelectedFile(file);
  }
});

form.addEventListener('submit', async event => {
  event.preventDefault();
  const file = fileInput.files[0];
  if (!file) return;

  submitBtn.disabled = true;
  resultEl.hidden = true;
  setStatus('Uploading and analyzing video… this can take up to a minute.', 'loading');

  try {
    const formData = new FormData();
    formData.append('video', file);

    const response = await fetch('/api/upload', { method: 'POST', body: formData });
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Upload failed.');
    }

    setStatus('Tagged successfully!', 'success');
    resultVideo.src = data.secure_url;
    tagList.innerHTML = '';

    if (data.tags.length === 0) {
      const li = document.createElement('li');
      li.textContent = 'No tags detected';
      tagList.appendChild(li);
    } else {
      data.tags.forEach(tag => {
        const li = document.createElement('li');
        li.textContent = tag;
        tagList.appendChild(li);
      });
    }

    resultEl.hidden = false;
  } catch (error) {
    setStatus(error.message || 'Something went wrong.', 'error');
  } finally {
    submitBtn.disabled = false;
  }
});
