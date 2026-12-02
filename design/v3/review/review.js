const direction = new URLSearchParams(location.search).get('direction') === 'ledger' ? 'ledger' : 'stage';
if (direction === 'stage') {
  location.replace(new URL('../index.html#overview', location.href));
} else {
  document.documentElement.dataset.direction = direction;
  for (const link of document.querySelectorAll('[data-direction-link]')) {
    if (link.dataset.directionLink === direction) {
      link.setAttribute('aria-current', 'true');
    } else {
      link.removeAttribute('aria-current');
    }
  }
  document.querySelector('#review-note').textContent = direction === 'stage'
    ? 'Recommended direction'
    : 'Alternative direction';

  const segments = document.querySelector('[data-segments]');
  for (let index = 0; index < 24; index++) {
    const segment = document.createElement('span');
    segment.className = index < 8 ? 'submitted' : index === 8 ? 'draft' : 'remaining';
    segments.append(segment);
  }
}
