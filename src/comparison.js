import { photoMetadata } from './photo-metadata.js';

export function setupComparison(photos, { open, select, dismiss }) {
  const pairData = document.querySelector('#comparison-pairs');
  if (!pairData) return null;

  const byId = new Map(photos.map(photo => [photo.id, photo]));
  const pairs = JSON.parse(pairData.textContent).map(ids => ids.map(id => byId.get(id)));
  const viewer = document.querySelector('.comparison-viewer');
  const title = viewer.querySelector('#comparison-title');
  const count = viewer.querySelector('#comparison-count');
  const close = viewer.querySelector('#comparison-close');
  const single = viewer.querySelector('#comparison-single');
  const previous = viewer.querySelector('[data-comparison-step="-1"]');
  const next = viewer.querySelector('[data-comparison-step="1"]');
  const figures = viewer.querySelectorAll('figure');
  let position = 0;
  let singleSide = 0;

  function showPair(index) {
    const pair = pairs[index];
    if (!pair) return;
    position = index;
    const number = String(index + 1).padStart(2, '0');
    title.textContent = number;
    count.textContent = `${number} / ${pairs.length}`;
    previous.disabled = index === 0;
    next.disabled = index === pairs.length - 1;
    if (document.activeElement?.disabled) close.focus();

    figures.forEach((figure, side) => {
      const photo = pair[side];
      const image = figure.querySelector('img');
      figure.querySelector('.comparison-error').hidden = true;
      image.hidden = false;
      image.alt = photo.alt;
      image.src = photo.variants.at(-1).src;
      const { camera, medium, exposure } = photoMetadata(photo);
      figure.querySelector('figcaption span').textContent = [camera, medium, exposure].filter(Boolean).join(' · ');
    });
  }

  figures.forEach((figure, side) => {
    const image = figure.querySelector('img');
    image.addEventListener('error', () => {
      image.hidden = true;
      figure.querySelector('.comparison-error').hidden = false;
    });
    figure.querySelector('button').addEventListener('click', () => select(position * 2 + side));
  });

  for (const button of document.querySelectorAll('[data-comparison-index]')) {
    button.addEventListener('click', () => {
      singleSide = 0;
      showPair(Number(button.dataset.comparisonIndex));
      open(button);
    });
  }

  const step = delta => showPair(position + delta);
  previous.addEventListener('click', () => step(-1));
  next.addEventListener('click', () => step(1));
  single.addEventListener('click', () => select(position * 2 + singleSide));
  close.addEventListener('click', dismiss);

  return {
    photos: pairs.flat(),
    close,
    step,
    showForPhoto(index) {
      singleSide = index % 2;
      showPair(Math.floor(index / 2));
      single.focus();
    },
  };
}
