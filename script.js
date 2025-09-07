let cds = JSON.parse(localStorage.getItem('cds')) || [];

function saveCDs() {
  localStorage.setItem('cds', JSON.stringify(cds));
}

function createTrackInput(index = null, name = '', score = '') {
  const trackDiv = document.createElement('div');
  trackDiv.classList.add('track');

  const nameInput = document.createElement('input');
  nameInput.placeholder = `Track ${index !== null ? index + 1 : ''}`;
  nameInput.value = name;

  const scoreInput = document.createElement('input');
  scoreInput.type = 'number';
  scoreInput.step = '0.1';
  scoreInput.min = '0';
  scoreInput.max = '10';
  scoreInput.placeholder = 'Score /10';
  scoreInput.value = score;

  const deleteBtn = document.createElement('button');
  deleteBtn.type = 'button';
  deleteBtn.innerText = '🗑️';
  deleteBtn.onclick = () => trackDiv.remove();

  trackDiv.appendChild(nameInput);
  trackDiv.appendChild(scoreInput);
  trackDiv.appendChild(deleteBtn);

  return trackDiv;
}

function renderTrackInputs(tracks) {
  const container = document.getElementById('tracksContainer');
  container.innerHTML = '';
  tracks.forEach((track, i) => {
    container.appendChild(createTrackInput(i, track.name, track.score));
  });
}

function renderCDs(list = cds) {
  const cdList = document.getElementById('cdList');
  cdList.innerHTML = '';
  list.forEach((cd, index) => {
    const div = document.createElement('div');
    div.classList.add('cd');

    div.innerHTML = `
      <h3>${cd.title} (${cd.year}) - ${cd.artist}</h3>
      ${cd.cover ? `<img src="${cd.cover}" alt="CD Cover">` : ''}
      <ul>
        ${cd.tracks.map((t, i) => `<li>Track ${i + 1}: ${t.name} - ${t.score}/10</li>`).join('')}
      </ul>
      <p>Gemiddelde score: ${(cd.tracks.reduce((acc, t) => acc + parseFloat(t.score || 0), 0) / cd.tracks.length || 0).toFixed(1)}/10</p>
      <button onclick="editCD(${index})">📝 Bewerken</button>
      <button onclick="deleteCD(${index})">🗑️ Verwijderen</button>
    `;
    cdList.appendChild(div);
  });
}

function editCD(index) {
  const cd = cds[index];
  document.getElementById('title').value = cd.title;
  document.getElementById('artist').value = cd.artist;
  document.getElementById('year').value = cd.year;
  document.getElementById('cover').dataset.index = index;

  renderTrackInputs(cd.tracks);
  document.getElementById('cdForm').dataset.editIndex = index;
}

function deleteCD(index) {
  if (confirm('Weet je zeker dat je deze CD wil verwijderen?')) {
    cds.splice(index, 1);
    saveCDs();
    renderCDs();
  }
}

function scrollToLibrary() {
  document.getElementById('cdList').scrollIntoView({ behavior: 'smooth' });
}

document.getElementById('cdForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const title = document.getElementById('title').value;
  const artist = document.getElementById('artist').value;
  const year = document.getElementById('year').value;
  const coverInput = document.getElementById('cover');
  const coverFile = coverInput.files[0];

  const trackInputs = document.querySelectorAll('#tracksContainer .track');
  const tracks = Array.from(trackInputs).map(div => {
    return {
      name: div.children[0].value,
      score: div.children[1].value
    };
  });

  const reader = new FileReader();
  reader.onload = () => {
    const coverData = coverFile ? reader.result : cds[coverInput.dataset.index]?.cover || null;
    const cd = { title, artist, year, tracks, cover: coverData };

    const editIndex = e.target.dataset.editIndex;
    if (editIndex !== undefined) {
      cds[editIndex] = cd;
      delete e.target.dataset.editIndex;
    } else {
      cds.push(cd);
    }

    saveCDs();
    e.target.reset();
    document.getElementById('tracksContainer').innerHTML = '';
    renderCDs();
  };

  if (coverFile) {
    reader.readAsDataURL(coverFile);
  } else {
    reader.onload();
  }
});

document.getElementById('addTrackBtn').addEventListener('click', () => {
  const container = document.getElementById('tracksContainer');
  const newIndex = container.children.length;
  container.appendChild(createTrackInput(newIndex));
});

document.getElementById('search').addEventListener('input', e => {
  const query = e.target.value.toLowerCase();
  const filtered = cds.filter(cd =>
    cd.title.toLowerCase().includes(query) ||
    cd.artist.toLowerCase().includes(query) ||
    cd.tracks.some(t => t.name.toLowerCase().includes(query))
  );
  renderCDs(filtered);
});

document.getElementById('filter').addEventListener('change', e => {
  const val = e.target.value;
  const sorted = [...cds];
  switch (val) {
    case 'title-asc': sorted.sort((a, b) => a.title.localeCompare(b.title)); break;
    case 'title-desc': sorted.sort((a, b) => b.title.localeCompare(a.title)); break;
    case 'artist-asc': sorted.sort((a, b) => a.artist.localeCompare(b.artist)); break;
    case 'artist-desc': sorted.sort((a, b) => b.artist.localeCompare(a.artist)); break;
    case 'year-asc': sorted.sort((a, b) => a.year - b.year); break;
    case 'year-desc': sorted.sort((a, b) => b.year - a.year); break;
  }
  renderCDs(sorted);
});

document.getElementById('randomBtn').addEventListener('click', () => {
  if (cds.length === 0) return;
  const random = cds[Math.floor(Math.random() * cds.length)];
  alert(`🎵 ${random.title} - ${random.artist}`);
});

document.getElementById('backupBtn').addEventListener('click', () => {
  const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(cds));
  const dlAnchor = document.createElement('a');
  dlAnchor.setAttribute("href", dataStr);
  dlAnchor.setAttribute("download", "cd-backup.json");
  dlAnchor.click();
});

document.getElementById('importBackupBtn').addEventListener('click', () => {
  document.getElementById('importBackup').click();
});

document.getElementById('importBackup').addEventListener('change', function () {
  const file = this.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = e => {
    try {
      cds = JSON.parse(e.target.result);
      saveCDs();
      renderCDs();
    } catch (err) {
      alert("Back-up is ongeldig.");
    }
  };
  reader.readAsText(file);
});

renderCDs();
