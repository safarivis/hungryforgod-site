const menuToggle = document.querySelector('.menu-toggle');
const menu = document.querySelector('#site-nav');
const mobileMenu = matchMedia('(max-width: 51rem)');
const menuLinks = menu.querySelectorAll('a');

function closeMenu() {
  menuToggle.setAttribute('aria-expanded', 'false');
}

function updateCurrentLink() {
  const hashes = [...menuLinks].map(link => link.hash);
  const destination = hashes.includes(location.hash) ? location.hash : '#home';
  for (const link of menuLinks) {
    if (link.hash === destination) {
      link.setAttribute('aria-current', 'location');
    } else {
      link.removeAttribute('aria-current');
    }
  }
}

menuToggle.parentElement.setAttribute('data-menu', '');
menuToggle.hidden = false;

menuToggle.addEventListener('click', () => {
  const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
  menuToggle.setAttribute('aria-expanded', String(!isOpen));
});

menu.addEventListener('click', event => {
  if (event.target.closest('a')) closeMenu();
});

document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && mobileMenu.matches && menuToggle.getAttribute('aria-expanded') === 'true') {
    closeMenu();
    menuToggle.focus();
  }
});

function closeMenuOutside(event) {
  if (!menu.contains(event.target) && !menuToggle.contains(event.target)) closeMenu();
}

document.addEventListener('pointerdown', closeMenuOutside);
document.addEventListener('focusin', closeMenuOutside);
function onMenuMediaChange() {
  if (mobileMenu.matches && menu.contains(document.activeElement)) menuToggle.focus();
  closeMenu();
}
if (mobileMenu.addEventListener) {
  mobileMenu.addEventListener('change', onMenuMediaChange);
} else if (mobileMenu.addListener) {
  mobileMenu.addListener(onMenuMediaChange);
}
window.addEventListener('hashchange', updateCurrentLink);
updateCurrentLink();

const song = document.querySelector('.song');
const audio = document.querySelector('#theme-audio');
const play = song.querySelector('.song-play');
const mute = song.querySelector('.song-mute');
const switchTrack = song.querySelector('.song-switch');
const time = song.querySelector('.song-time');
const subtitle = song.querySelector('.song-label p');
const progressStops = song.querySelectorAll('#wave-progress stop');

const clip = {
  src: audio.getAttribute('src'),
  seconds: 20
};
const full = {
  src: 'audio/hungry-for-god-full.m4a',
  seconds: 215
};
let track = clip;

function formatTime(seconds) {
  const minutes = Math.floor(seconds / 60);
  return `${minutes}:${String(seconds % 60).padStart(2, '0')}`;
}

function updateTime() {
  const hasMetadata = audio.readyState >= HTMLMediaElement.HAVE_METADATA;
  const duration = hasMetadata && Number.isFinite(audio.duration) ? audio.duration : track.seconds;
  const current = hasMetadata ? audio.currentTime : 0;
  const elapsed = audio.ended ? Math.round(duration) : Math.floor(current);
  time.textContent = `${formatTime(elapsed)} / ${formatTime(Math.round(duration))}`;

  const progress = duration > 0 ? Math.min(1, current / duration) : 0;
  for (const stop of progressStops) {
    stop.setAttribute('offset', String(progress));
  }
}

function updatePlayback() {
  const playing = !audio.paused && !audio.ended;
  song.toggleAttribute('data-playing', playing);
  play.setAttribute('aria-label', playing ? 'Pause' : 'Play');
}

function updateMute() {
  song.toggleAttribute('data-muted', audio.muted);
  mute.setAttribute('aria-label', audio.muted ? 'Unmute' : 'Mute');
}

play.addEventListener('click', () => {
  if (audio.paused || audio.ended) {
    audio.play().catch(updatePlayback);
  } else {
    audio.pause();
  }
});

mute.addEventListener('click', () => {
  audio.muted = !audio.muted;
});

switchTrack.addEventListener('click', () => {
  audio.pause();
  track = track === clip ? full : clip;
  const isFull = track === full;
  audio.src = track.src;
  song.toggleAttribute('data-full', isFull);
  switchTrack.textContent = isFull ? 'Back to the short clip' : 'Listen to the full song';
  subtitle.textContent = isFull ? 'The full theme song' : 'Listen to our theme song';
  updatePlayback();
  updateTime();
  audio.play().catch(updatePlayback);
});

audio.addEventListener('error', () => {
  time.innerHTML = '';
  const link = document.createElement('a');
  link.href = track.src;
  link.textContent = 'Open the song';
  time.append(link);
});

for (const event of ['timeupdate', 'durationchange', 'emptied', 'ended']) {
  audio.addEventListener(event, updateTime);
}
for (const event of ['play', 'pause', 'ended', 'emptied', 'error']) {
  audio.addEventListener(event, updatePlayback);
}
audio.addEventListener('volumechange', updateMute);

if (typeof audio.play === 'function') {
  audio.controls = false;
  audio.hidden = true;
  play.hidden = false;
  mute.hidden = false;
  switchTrack.hidden = false;
  song.setAttribute('data-enhanced', '');
  updateTime();
  updatePlayback();
  updateMute();
}
