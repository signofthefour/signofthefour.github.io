const postContents = document.querySelector('.post-contents');
const contentsToggle = postContents.querySelector('.post-contents-toggle');
const compactContents = matchMedia('(min-width: 68rem) and (min-height: 28rem) and (hover: hover) and (pointer: fine)');

const sections = Array.from(postContents.querySelectorAll('a'), (link) => {
  const marker = document.createElement('span');
  marker.className = 'post-contents-marker';
  marker.setAttribute('aria-hidden', 'true');
  contentsToggle.append(marker);
  return { link, marker, heading: document.getElementById(link.hash.slice(1)) };
});

let currentSection;
let sectionUpdatePending = false;

function updateCurrentSection() {
  sectionUpdatePending = false;
  const readingLine = window.innerHeight * .25;
  const atBottom = window.scrollY > 0
    && window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
  const index = atBottom
    ? sections.length - 1
    : sections.findLastIndex(({ heading }) => heading.getBoundingClientRect().top <= readingLine);
  const nextSection = sections[Math.max(index, 0)];
  if (nextSection === currentSection) return;

  currentSection?.link.removeAttribute('aria-current');
  currentSection?.marker.classList.remove('is-current');
  nextSection.link.setAttribute('aria-current', 'location');
  nextSection.marker.classList.add('is-current');
  currentSection = nextSection;
}

function queueSectionUpdate() {
  if (sectionUpdatePending) return;

  sectionUpdatePending = true;
  requestAnimationFrame(updateCurrentSection);
}

function setContentsExpanded(expanded) {
  contentsToggle.setAttribute('aria-expanded', String(expanded));
}

function updateContentsLayout() {
  setContentsExpanded(false);
  postContents.classList.toggle('is-compact', compactContents.matches);
}

contentsToggle.addEventListener('click', () => {
  setContentsExpanded(contentsToggle.getAttribute('aria-expanded') === 'false');
});

postContents.addEventListener('pointerenter', (event) => {
  if (compactContents.matches && event.pointerType !== 'touch') {
    setContentsExpanded(true);
  }
});

postContents.addEventListener('pointerleave', () => {
  if (!postContents.contains(document.activeElement)) {
    setContentsExpanded(false);
  }
});

postContents.addEventListener('focusout', (event) => {
  if (!postContents.contains(event.relatedTarget) && !postContents.matches(':hover')) {
    setContentsExpanded(false);
  }
});

postContents.querySelector('.post-contents-panel').addEventListener('click', (event) => {
  if (event.target.closest('a')) {
    setContentsExpanded(false);
  }
});

document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape' || contentsToggle.getAttribute('aria-expanded') !== 'true') return;

  if (postContents.contains(document.activeElement)) {
    contentsToggle.focus();
  }
  setContentsExpanded(false);
});

compactContents.addEventListener('change', updateContentsLayout);
window.addEventListener('scroll', queueSectionUpdate, { passive: true });
window.addEventListener('resize', queueSectionUpdate);
window.addEventListener('load', queueSectionUpdate);
updateContentsLayout();
queueSectionUpdate();
