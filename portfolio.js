'use strict';

// Indsæt egne stier og billedbeskrivelser. Relative stier regnes fra index.html.
const galleryImages = [
  {src: 'https://placehold.co/1120x700/E7DDF4/352549/webp?text=World+of+Music', da: 'Pladsholder til projektets oversigtsbillede', en: 'Placeholder for the project overview'},
  {src: 'https://placehold.co/1120x700/EFEAF2/352549/webp?text=Skitser', da: 'Pladsholder til skitser fra designprocessen', en: 'Placeholder for sketches from the design process'},
  {src: 'https://placehold.co/1120x700/DCCBEF/352549/webp?text=Faerdige+skaerme', da: 'Pladsholder til projektets færdige skærme', en: 'Placeholder for the final interface screens'}
];
const campaignClips = [
  // {src: 'images/normal-klip-1.mp4', name: 'Klip 1'},
  // {src: 'images/normal-klip-2.mp4', name: 'Klip 2'}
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
  imageIndex = (imageIndex + offset + images.length) % images.length;
  updateGallery();
}
byId('gallery-prev').addEventListener('click', () => moveGallery(-1));
byId('gallery-next').addEventListener('click', () => moveGallery(1));
byId('gallery-files').addEventListener('change', event => {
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
  const text = videoError
    ? (language === 'da' ? 'Klip kunne ikke afspilles. Prøv en MP4-fil med H.264.' : 'This clip could not play. Try an H.264 MP4 file.')
    : (clip?.name ?? (language === 'da' ? 'Vælg dine videoer for at afspille dem.' : 'Choose your videos to play them.'));
  byId('video-status').textContent = text;
  byId('video-count').textContent = clip ? (videoIndex + 1) + ' / ' + videos.length : '0 / 0';
  byId('video-prev').disabled = videoIndex === 0;
  byId('video-next').disabled = videoIndex >= videos.length - 1;
}
function loadVideo(index) {
  const clip = videos[index];
  if (!clip) return;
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
byId('video-files').addEventListener('change', event => {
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
