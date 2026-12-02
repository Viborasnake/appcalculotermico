'use strict';

const dialog = document.querySelector('#detail-dialog');
const detailTitle = document.querySelector('#detail-title');
const detailMeta = document.querySelector('#detail-meta');
const detailDescription = document.querySelector('#detail-description');
const detailFacts = document.querySelector('#detail-facts');
const detailFile = document.querySelector('#detail-file');

const localHttp = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
let dialogRequest;
let detailTrigger;

function openDetail(item, trigger) {
  dialogRequest?.abort();
  detailTrigger = trigger;
  detailTitle.textContent = item.title;
  detailMeta.textContent = item.meta;
  detailDescription.textContent = item.detail ?? item.description;
  detailFacts.replaceChildren();

  for (const [term, value] of item.facts) {
    const label = document.createElement('dt');
    const description = document.createElement('dd');
    label.textContent = term;
    description.textContent = value;
    detailFacts.append(label, description);
  }

  detailFile.hidden = true;
  detailFile.removeAttribute('href');
  dialog.showModal();
  detailTitle.focus();

  if (!localHttp || !item.localFile) return;

  dialogRequest = new AbortController();
  const href = new URL(`documentos-locales/${encodeURIComponent(item.localFile)}`, location.href);
  fetch(href, { method: 'HEAD', signal: dialogRequest.signal }).then((response) => {
    const contentType = response.headers.get('content-type') || '';
    if (response.ok && !contentType.includes('text/html')) {
      detailFile.href = href.href;
      detailFile.hidden = false;
    }
  }).catch(() => {});
}

dialog.addEventListener('close', () => {
  dialogRequest?.abort();
  detailTrigger?.focus();
});

dialog.addEventListener('click', (event) => {
  if (event.target === dialog) dialog.close();
});

function renderItems(items, templateId, list, customize) {
  const template = document.getElementById(templateId);
  list.replaceChildren();
  for (const item of items) {
    const view = template.content.cloneNode(true);
    for (const field of view.querySelectorAll('[data-field]')) {
      field.textContent = item[field.dataset.field];
    }
    const button = view.querySelector('button');
    if (button) {
      button.setAttribute('aria-label', `${button.textContent.trim() || 'Ver detalle de'} ${item.title}`);
      button.addEventListener('click', () => openDetail(item, button));
    }
    customize?.(view, item);
    list.append(view);
  }
}

document.querySelector('#basis-version').textContent = project.basis;
document.querySelector('#project-phase').textContent = project.phase;

const programsByStage = new Map();
for (const program of project.programs) {
  if (!programsByStage.has(program.status)) programsByStage.set(program.status, []);
  programsByStage.get(program.status).push(program);
}

const timeline = document.getElementById('program-list');
for (const [status, programs] of programsByStage) {
  const stage = document.createElement('li');
  stage.className = 'program-stage';
  stage.style.setProperty('--program-count', programs.length);
  stage.toggleAttribute('data-optional', programs.every((program) => program.optional));
  const heading = document.createElement('h3');
  heading.className = 'program-stage-title';
  heading.textContent = status;
  const cards = document.createElement('div');
  cards.className = 'program-stage-cards';
  renderItems(programs, 'program-template', cards, (view, item) => {
    const link = view.querySelector('a');
    link.href = `#explorador/${item.code.toLowerCase()}`;
    link.setAttribute('aria-label', `Ver alcance de ${item.title}`);
  });
  stage.append(heading, cards);
  timeline.append(stage);
}

renderItems(project.documents, 'document-template', document.getElementById('document-list'), (view, item) => {
  view.querySelector('a').href = item.route;
});
