const audioElement = document.getElementById('main-audio-engine');
const masterPlayBtn = document.getElementById('master-play-btn');
const playIcon = document.getElementById('play-icon');
const currentTitle = document.getElementById('current-title');
const currentDesc = document.getElementById('current-desc');
const playerDiscIcon = document.getElementById('player-disc-icon');
const seekSlider = document.getElementById('seek-slider');
const volumeSlider = document.getElementById('volume-slider');
const currTimeSpan = document.getElementById('curr-time');
const totalTimeSpan = document.getElementById('total-time');
const prevBtn = document.getElementById('prev-btn');
const nextBtn = document.getElementById('next-btn');

let isPlaying = false;
let trackList = [];
let currentTrackIndex = 0;

// Initialize track list from DOM
function initTracks() {
  trackList = Array.from(document.querySelectorAll('.track-card')).map((card) => {
    return {
      element: card,
      title: card.getAttribute('data-title'),
      artist: card.getAttribute('data-artist'),
      audio: card.getAttribute('data-audio'),
      desc: card.getAttribute('data-desc'),
      fullDesc: card.getAttribute('data-full-desc'),
      tech: card.getAttribute('data-tech'),
      liveLink: card.getAttribute('data-live-link'),
      githubLink: card.getAttribute('data-github-link'),
      gallery: card.getAttribute('data-gallery')
    };
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initTracks();
});
initTracks();

// 1. PROJECT TRACK CLICK HANDLER (OPENS ALBUM DETAILS VIEW & TRIGGERS AUDIO)
document.querySelectorAll('.track-card').forEach((card) => {
  card.addEventListener('click', (e) => {
    // Prevent triggering if clicked on inner direct anchor tag
    if (e.target.tagName === 'A') return;

    const title = card.getAttribute('data-title');
    const desc = card.getAttribute('data-desc');
    const fullDesc = card.getAttribute('data-full-desc') || desc;
    const audioSrc = card.getAttribute('data-audio');
    const techStr = card.getAttribute('data-tech') || '';
    const liveLink = card.getAttribute('data-live-link') || '';
    const githubLink = card.getAttribute('data-github-link') || '';
    const galleryStr = card.getAttribute('data-gallery') || '';

    // Update index
    const foundIndex = trackList.findIndex(t => t.audio === audioSrc || t.title === title);
    if (foundIndex !== -1) currentTrackIndex = foundIndex;

    // Update Text Info inside Persistent Player
    currentTitle.innerText = title;
    currentDesc.innerText = desc;

    // Populate Project Detail View (Album Page)
    document.getElementById('detail-title').innerText = title;
    document.getElementById('detail-desc').innerText = fullDesc;

    // Tech badges injection
    const techContainer = document.getElementById('detail-tech-container');
    techContainer.innerHTML = '';
    if (techStr) {
      techStr.split(',').forEach(tech => {
        const badge = document.createElement('span');
        badge.className = 'badge';
        badge.style.padding = '4px 10px';
        badge.style.fontSize = '0.78rem';
        badge.innerText = tech.trim();
        techContainer.appendChild(badge);
      });
    }

    // Action buttons injection
    const actionsContainer = document.getElementById('detail-actions-container');
    actionsContainer.innerHTML = '';
    if (liveLink) {
      const liveBtn = document.createElement('a');
      liveBtn.href = liveLink;
      liveBtn.target = '_blank';
      liveBtn.className = 'btn-action-primary';
      liveBtn.innerHTML = '<i class="fas fa-external-link-alt"></i> Visit Live Platform';
      actionsContainer.appendChild(liveBtn);
    }
    if (githubLink) {
      const ghBtn = document.createElement('a');
      ghBtn.href = githubLink;
      ghBtn.target = '_blank';
      ghBtn.className = 'btn-action-secondary';
      ghBtn.innerHTML = '<i class="fab fa-github"></i> View GitHub Repository';
      actionsContainer.appendChild(ghBtn);
    }

    // Gallery images injection
    const galleryGrid = document.getElementById('detail-gallery-grid');
    galleryGrid.innerHTML = '';
    if (galleryStr) {
      galleryStr.split(',').forEach(imgUrl => {
        const cardDiv = document.createElement('div');
        cardDiv.className = 'gallery-card';
        cardDiv.innerHTML = `<img src="${imgUrl.trim()}" alt="${title} Screenshot" class="gallery-img">`;
        galleryGrid.appendChild(cardDiv);
      });
    }

    // Switch view to project-detail-view
    switchSection('project-detail-view');

    // Load and Play Audio Track
    if (audioSrc) {
      audioElement.src = audioSrc;
      playAudio();
    } else {
      togglePlayState(true);
    }
  });
});

// 2. PLAY AUDIO FUNCTION WITH VINYL SPIN CONTROLLER
function playAudio() {
  audioElement.play().then(() => {
    togglePlayState(true);
  }).catch(err => {
    console.log("Audio play simulation:", err);
    togglePlayState(true);
  });
}

// 3. TOGGLE PLAY/PAUSE AND VINYL ROTATION
function togglePlayState(playState) {
  isPlaying = playState;
  const allDiscs = document.querySelectorAll('.vinyl-disc');
  if (isPlaying) {
    playIcon.className = "fas fa-pause";
    allDiscs.forEach(disc => disc.classList.add('is-playing'));
  } else {
    playIcon.className = "fas fa-play";
    allDiscs.forEach(disc => disc.classList.remove('is-playing'));
  }
}

// MASTER PLAY/PAUSE BUTTON
masterPlayBtn.addEventListener('click', () => {
  if (isPlaying) {
    audioElement.pause();
    togglePlayState(false);
  } else {
    if (audioElement.src && !audioElement.src.endsWith('/')) {
      playAudio();
    } else {
      if (trackList.length > 0) {
        const firstTrack = trackList[0];
        currentTitle.innerText = firstTrack.title;
        currentDesc.innerText = firstTrack.desc;
        audioElement.src = firstTrack.audio;
        playAudio();
      } else {
        togglePlayState(true);
      }
    }
  }
});

// PREVIOUS AND NEXT BUTTONS
prevBtn.addEventListener('click', () => {
  if (trackList.length === 0) return;
  currentTrackIndex = (currentTrackIndex - 1 + trackList.length) % trackList.length;
  loadTrackByIndex(currentTrackIndex);
});

nextBtn.addEventListener('click', () => {
  if (trackList.length === 0) return;
  currentTrackIndex = (currentTrackIndex + 1) % trackList.length;
  loadTrackByIndex(currentTrackIndex);
});

function loadTrackByIndex(index) {
  const track = trackList[index];
  if (!track) return;
  currentTitle.innerText = track.title;
  currentDesc.innerText = track.desc;
  audioElement.src = track.audio;
  playAudio();
}

// TIMELINE & AUDIO EVENTS
audioElement.addEventListener('timeupdate', () => {
  if (audioElement.duration && !isNaN(audioElement.duration)) {
    const progress = (audioElement.currentTime / audioElement.duration) * 100;
    seekSlider.value = progress;
    currTimeSpan.innerText = formatTime(audioElement.currentTime);
    totalTimeSpan.innerText = formatTime(audioElement.duration);
  }
});

audioElement.addEventListener('ended', () => {
  togglePlayState(false);
  nextBtn.click();
});

seekSlider.addEventListener('input', () => {
  if (audioElement.duration && !isNaN(audioElement.duration)) {
    audioElement.currentTime = (seekSlider.value / 100) * audioElement.duration;
  }
});

volumeSlider.addEventListener('input', () => {
  audioElement.volume = volumeSlider.value / 100;
});

function formatTime(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
}

// SPA SECTION SWITCHER
function switchSection(sectionId) {
  document.querySelectorAll('.content-section').forEach(sec => {
    sec.classList.remove('active');
  });
  const targetSec = document.getElementById(sectionId);
  if (targetSec) targetSec.classList.add('active');

  const navItems = document.querySelectorAll('.nav-item');
  navItems.forEach(item => item.classList.remove('active'));
  
  if (sectionId === 'home-section' && navItems[0]) {
    navItems[0].classList.add('active');
  } else if (sectionId === 'projects-section' && navItems[1]) {
    navItems[1].classList.add('active');
  } else if (sectionId === 'skills-section' && navItems[2]) {
    navItems[2].classList.add('active');
  } else if (sectionId === 'about-section' && navItems[3]) {
    navItems[3].classList.add('active');
  }
}

// OPEN ARTIST PROFILE / BIO AUDIO
function openArtistProfile() {
  switchSection('about-section');
  currentTitle.innerText = "Aditya Sharma - Full Stack & IoT Portfolio Intro";
  currentDesc.innerText = "Computer Science Engineering Student | Amity University Greater Noida";
  audioElement.src = "assets/audio/track1.mp3";
  playAudio();
}
