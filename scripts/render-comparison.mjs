import { escapeHtml as e, scriptJson } from './lib.mjs';

export function renderComparison(collection, photos, image) {
  const { pairs, supplementTitle } = collection.comparison;
  const byId = new Map(photos.map(photo => [photo.id, photo]));
  const number = index => String(index + 1).padStart(2, '0');
  const renderPair = (pair, index) => {
    const sizes = '(max-width: 700px) 45vw, (max-width: 1795px) 39vw, 700px';
    const frames = [pair.film, pair.simulation].map(id => `<span class="comparison-image">${image(byId.get(id), { sizes })}</span>`).join('');
    return `<figure class="comparison-pair">
      <button type="button" class="comparison-open" data-comparison-index="${index}" aria-haspopup="dialog"
        aria-label="放大对照 ${number(index)} · ${e(pair.title)}">${frames}<span class="photo-expand" aria-hidden="true">↗</span></button>
      <figcaption class="comparison-caption">${number(index)}</figcaption>
    </figure>`;
  };
  return `<section class="collection-gallery comparison-grid" id="comparison-gallery" aria-label="胶片对比">
    ${supplementTitle ? '<h2 class="collection-section-title">胶片对比</h2>' : ''}
    ${pairs.map(renderPair).join('')}
  </section>
  <script type="application/json" id="comparison-pairs">${scriptJson(pairs.map(({ film, simulation }) => [film, simulation]))}</script>`;
}

export function renderComparisonViewer() {
  return `<div class="comparison-viewer">
    <header><h2 id="comparison-title"></h2><button id="comparison-single" class="comparison-mode" type="button">单张</button><button id="comparison-close" type="button" aria-label="关闭对照">×</button></header>
    <div class="comparison-viewer-images">${['胶片实拍', 'Gloam 模拟'].map(label => `<figure>
      <button type="button" class="comparison-viewer-image" aria-label="单张查看${label}"><img alt=""><span class="comparison-error" hidden>图片暂时无法加载</span></button>
      <figcaption><strong>${label}</strong><span></span></figcaption>
    </figure>`).join('')}</div>
    <nav aria-label="浏览对照组">
      <button type="button" data-comparison-step="-1">← 上一组</button>
      <span id="comparison-count" aria-live="polite"></span>
      <button type="button" data-comparison-step="1">下一组 →</button>
    </nav>
  </div>`;
}
