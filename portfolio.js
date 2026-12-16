'use strict';

// Indsæt egne stier og billedbeskrivelser. Relative stier regnes fra index.html.
const galleryImages = [
  {src: 'https://file.garden/aEnM9GK7YhOgwBRb/stickers%20(1).png?v=1797343747096', da: 'Pladsholder til projektets oversigtsbillede', en: 'Placeholder for the project overview'},
  {src: 'https://file.garden/aEnM9GK7YhOgwBRb/charactersdeisng.png?v=1797343753678', da: 'Pladsholder til skitser fra designprocessen', en: 'Placeholder for sketches from the design process'},
  {src: 'https://file.garden/aEnM9GK7YhOgwBRb/IMG_5438%20(1).png?v=1797345693816', da: 'Pladsholder til projektets færdige skærme', en: 'Placeholder for the final interface screens'}
];
const campaignClips = [
  {
    src: 'https://file.garden/aEnM9GK7YhOgwBRb/eclipse.mp4?v=1797343914743',
    name: 'Eclipse - 2026'
  },
  {
    src: `https://file.garden/aEnM9GK7YhOgwBRb/2017%20yato.mp4?v=1797345016262`,
    name: `Yato - 2025`
  },
  {
    src: `https://file.garden/aEnM9GK7YhOgwBRb/pepa%20edit.mp4?v=1797345070300`,
    name: `Pepa - 2022`
  },
  {
    src: `https://file.garden/aEnM9GK7YhOgwBRb/roadrat%20unlock%20it.mp4?v=1797345084975`,
    name: `Unlock it - 2023`
  },
  {
    src: `https://file.garden/aEnM9GK7YhOgwBRb/chel%20edit%20(1).mp4?v=1797432004552`,
    name: `Chel - 2022`
  },
  {
    src: `https://file.garden/aEnM9GK7YhOgwBRb/genie%20edit.mp4?v=1797345127481`,
    name: `Genie - 2022`
  },
  {
    src: `https://file.garden/aEnM9GK7YhOgwBRb/jayvik%20partners.mp4?v=1797345152954`,
    name: `Jayvik - 2024`
  },
  {
    src: `https://file.garden/aEnM9GK7YhOgwBRb/priya%20edit.mp4?v=1797345176034`,
    name: `Priya - 2022`
  },
];

const byId = id => document.getElementById(id);
let language = 'da';

// Sprogskift. Den danske tekst står i HTML, og den engelske står i data-attributter.
const translations = [
  ...Array.from(document.querySelectorAll('[data-en]'), node => [node, null, node.textContent, node.dataset.en]),
  ...Array.from(document.querySelectorAll('[data-en-alt]'), node => [node, 'alt', node.alt, node.dataset.enAlt]),
  ...Array.from(document.querySelectorAll('[data-en-label]'), node => [node, 'aria-label', node.getAttribute('aria-label'), node.dataset.enLabel])
];
function translate(nextLanguage) {
  language = nextLanguage;
  document.documentElement.lang = language;
  for (const [node, attribute, danish, english] of translations) {
    const value = language === 'da' ? danish : english;
    if (attribute) node.setAttribute(attribute, value);
    else node.textContent = value;
  }
  const toggle = byId('language-button');
  toggle.textContent = language === 'da' ? 'EN' : 'DA';
  toggle.setAttribute('aria-label', language === 'da' ? 'Skift til engelsk' : 'Switch to Danish');
  updateGallery();
  updateVideoStatus();
}
byId('language-button').addEventListener('click', () => translate(language === 'da' ? 'en' : 'da'));

// Billedgalleri. Lokale filer vises kun i den åbne fane.
const image = byId('gallery-image');

// Hold det forrige motiv synligt, indtil det næste er klar.
const activeSlides = new WeakMap();
function prepareSlide(media, direction) {
  activeSlides.get(media)?.();
  if (!direction || !media.animate || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const isVideo = media instanceof HTMLVideoElement;
  const frame = document.createElement('canvas');
  frame.width = isVideo ? media.videoWidth : media.naturalWidth;
  frame.height = isVideo ? media.videoHeight : media.naturalHeight;
  const context = frame.getContext('2d');
  if (!context) return;
  if (isVideo ? media.readyState >= 2 : media.complete && media.naturalWidth) {
    context.drawImage(media, 0, 0);
  }
  frame.style.backgroundColor = getComputedStyle(media).backgroundColor;
  frame.setAttribute('aria-hidden', 'true');
  media.after(frame);

  const ready = isVideo ? 'loadeddata' : 'load';
  const timeout = setTimeout(cleanup, 4000);
  let incoming;
  function cleanup() {
    clearTimeout(timeout);
    media.removeEventListener(ready, slide);
    media.removeEventListener('error', cleanup);
    if (incoming) {
      incoming.onfinish = null;
      incoming.cancel();
    }
    frame.remove();
    activeSlides.delete(media);
  }
  function slide() {
    clearTimeout(timeout);
    const options = {duration: 420, easing: 'cubic-bezier(.22,.7,.25,1)', fill: 'both'};
    const position = offset => ({transform: 'translateX(' + offset * 100 + '%)'});
    frame.animate([position(0), position(-direction)], options);
    incoming = media.animate([position(direction), position(0)], options);
    incoming.onfinish = cleanup;
  }
  activeSlides.set(media, cleanup);
  media.addEventListener(ready, slide, {once: true});
  media.addEventListener('error', cleanup, {once: true});
}
let images = galleryImages;
let imageIndex = 0;
let uploadedImages = [];
function updateGallery() {
  const item = images[imageIndex];
  if (image.getAttribute('src') !== item.src) image.src = item.src;
  image.alt = item[language];
  byId('gallery-status').textContent = (imageIndex + 1) + ' / ' + images.length;
  byId('gallery-prev').disabled = images.length < 2;
  byId('gallery-next').disabled = images.length < 2;
}
function moveGallery(offset) {
  prepareSlide(image, offset);
  imageIndex = (imageIndex + offset + images.length) % images.length;
  updateGallery();
}
byId('gallery-prev').addEventListener('click', () => moveGallery(-1));
byId('gallery-next').addEventListener('click', () => moveGallery(1));
byId('gallery-files')?.addEventListener('change', event => {
  const files = Array.from(event.target.files);
  if (!files.length) return;
  uploadedImages.forEach(URL.revokeObjectURL);
  uploadedImages = files.map(file => URL.createObjectURL(file));
  images = files.map((file, index) => ({src: uploadedImages[index], da: file.name, en: file.name}));
  imageIndex = 0;
  updateGallery();
});

// Videoafspiller. Browserens kontroller giver afspilning, pause og tidslinje.
const video = byId('campaign-video');
const volume = byId('video-volume');
const selector = byId('video-select');
let videos = campaignClips;
let videoIndex = 0;
let uploadedVideos = [];
let videoError = false;
function updateVideoStatus() {
  const clip = videos[videoIndex];
  byId('video-status').textContent = videoError
    ? (language === 'da' ? 'Klip kunne ikke afspilles. Prøv en MP4-fil med H.264.' : 'This clip could not play. Try an H.264 MP4 file.')
    : (clip?.name ?? (language === 'da' ? 'Vælg dine videoer for at afspille dem.' : 'Choose your videos to play them.'));
  byId('video-count').textContent = clip ? (videoIndex + 1) + ' / ' + videos.length : '0 / 0';
  byId('video-prev').disabled = videoIndex === 0;
  byId('video-next').disabled = videoIndex >= videos.length - 1;
}
function loadVideo(index) {
  const clip = videos[index];
  if (!clip) return;
  prepareSlide(video, Math.sign(index - videoIndex));
  if (index !== videoIndex) video.preload = 'auto';
  videoIndex = index;
  videoError = false;
  video.pause();
  video.src = clip.src;
  video.load();
  selector.value = String(index);
  updateVideoStatus();
}
function setVideoList() {
  selector.replaceChildren(...videos.map((clip, index) => new Option(clip.name, index)));
  selector.closest('label').hidden = videos.length < 2;
  if (videos.length) loadVideo(0);
  else updateVideoStatus();
}
byId('video-prev').addEventListener('click', () => loadVideo(videoIndex - 1));
byId('video-next').addEventListener('click', () => loadVideo(videoIndex + 1));
selector.addEventListener('change', () => loadVideo(Number(selector.value)));
byId('video-files')?.addEventListener('change', event => {
  const files = Array.from(event.target.files);
  if (!files.length) return;
  video.pause();
  uploadedVideos.forEach(URL.revokeObjectURL);
  uploadedVideos = files.map(file => URL.createObjectURL(file));
  videos = files.map((file, index) => ({src: uploadedVideos[index], name: file.name}));
  setVideoList();
});
video.addEventListener('error', () => {
  videoError = true;
  updateVideoStatus();
});
function updateVolume() {
  const level = video.muted ? 0 : Math.round(video.volume * 100);
  volume.value = level;
  byId('volume-value').value = level + ' %';
}
volume.addEventListener('input', () => {
  video.muted = Number(volume.value) === 0;
  if (!video.muted) video.volume = Number(volume.value) / 100;
  updateVolume();
});
video.addEventListener('volumechange', updateVolume);

updateGallery();
setVideoList();

// Besøgende sender selv beskeden fra deres mailprogram.
byId('contact-form').addEventListener('submit', event => {
  event.preventDefault();
  const fields = new FormData(event.currentTarget);
  const subject = language === 'da' ? 'Kontakt via portfolio' : 'Portfolio enquiry';
  const body = [
    fields.get('message').trim(), '',
    fields.get('sender').trim(), fields.get('email'), fields.get('phone').trim()
  ].join('\r\n').trim();
  window.location.href = byId('contact-email').href
    + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
});
