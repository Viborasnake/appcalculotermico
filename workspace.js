'use strict';

const workspaceView = document.querySelector('#workspace-view');
const dashboardView = document.querySelector('#dashboard-view');
const viewTitle = document.querySelector('#current-view');
const navLinks = [...document.querySelectorAll('.sidebar nav a')];
const storageKey = 'calculo-termico-gestion-v1';
const statusNames = {
  pendiente: 'Pendiente',
  'en-curso': 'En curso',
  bloqueado: 'Bloqueado',
  hecho: 'Hecho',
};
const priorityNames = { alta: 'Alta', media: 'Media', baja: 'Baja' };
const dependencies = new Map(project.blockers.map((item) => [item.id, item]));

function readProgress() {
  try {
    const stored = JSON.parse(localStorage.getItem(storageKey) || '{}');
    return { stages: stored.stages ?? {}, resolved: stored.resolved ?? {} };
  } catch {
    return { stages: {}, resolved: {} };
  }
}

const progress = readProgress();
const uiState = { route: '', key: '' };
const programWork = specifications.flatMap((spec) => spec.stories.flatMap((story) =>
  story.tasks.flatMap((task) => task.functions.map((definition) => {
    const [id, title, screenId, priority, baseStatus, dependency, source] = definition;
    const screen = spec.screens.find((entry) => entry.id === screenId);
    return {
      id, title, screen, priority, baseStatus, dependency, source: source || screen?.source || spec.source,
      spec, story, task,
    };
  })),
));
const setupWork = project.foundation.map((item, index) => ({
  ...item,
  spec: { code: 'base' },
  task: { title: 'Preparación del proyecto' },
  priority: index < 2 ? 'alta' : 'media',
  baseStatus: item.status,
}));
const workItems = [...setupWork, ...programWork];
const workById = new Map(workItems.map((item) => [item.id, item]));

function node(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text) element.textContent = text;
  return element;
}

function anchor(text, href, className = 'text-link') {
  const link = node('a', className, text);
  link.href = href;
  return link;
}

function control(text, className, onClick) {
  const button = node('button', className, text);
  button.type = 'button';
  button.addEventListener('click', onClick);
  return button;
}

function statusOf(item) {
  if (item.dependency && !progress.resolved[item.dependency]) return 'bloqueado';
  const savedStatus = progress.stages[item.id];
  return statusNames[savedStatus] && savedStatus !== 'bloqueado' ? savedStatus : item.baseStatus;
}

function saveProgress() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(progress));
    return true;
  } catch {
    return false;
  }
}

function routeTo(program, screen) {
  return `#explorador/${program.code.toLowerCase()}${screen ? '/' + screen.id : ''}`;
}

function opsHref(params = {}) {
  const query = new URLSearchParams(params).toString();
  return query ? '#gestion?' + query : '#gestion';
}

function badge(label, tone) {
  const result = node('span', 'badge track-badge', label);
  result.dataset.tone = tone;
  return result;
}

function makeHeader(title, description, context) {
  const header = node('header', 'view-header');
  header.append(node('span', 'view-context', context));
  const heading = node('h1', '', title);
  heading.tabIndex = -1;
  header.append(heading, node('p', '', description));
  return header;
}

function listItems(values, className = 'reading-list') {
  const list = node('ul', className);
  for (const value of values) list.append(node('li', '', value));
  return list;
}

function sourceLink(source) {
  return anchor(`Fuente v0.5 · ${wiki[source].ref}`, '#wiki/' + source);
}

function renderDashboard() {
  const counts = [
    ['Prioridad alta', workItems.filter((item) => item.priority === 'alta' && statusOf(item) !== 'hecho').length, { prioridad: 'alta', abiertas: '1' }, 'active'],
    ['Pendientes', workItems.filter((item) => statusOf(item) === 'pendiente').length, { estado: 'pendiente' }, 'neutral'],
    ['En curso', workItems.filter((item) => statusOf(item) === 'en-curso').length, { estado: 'en-curso' }, 'planned'],
    ['Bloqueadas', workItems.filter((item) => statusOf(item) === 'bloqueado').length, { estado: 'bloqueado' }, 'warning'],
  ];
  const queue = document.querySelector('#execution-summary');
  queue.replaceChildren();
  for (const [label, count, params, tone] of counts) {
    const link = anchor('', opsHref(params), 'queue-card');
    link.dataset.tone = tone;
    link.append(node('strong', '', String(count)), node('span', '', label));
    queue.append(link);
  }
  const openBlockers = project.blockers.filter((item) => !progress.resolved[item.id]);
  const list = document.querySelector('#blocker-list');
  list.replaceChildren();
  for (const item of openBlockers.slice(0, 3)) {
    const row = node('li');
    const link = anchor('', opsHref({ estado: 'bloqueado', dependencia: item.id }), 'blocker-row');
    link.dataset.level = item.level;
    const indicator = node('span', 'blocker-indicator');
    indicator.setAttribute('aria-hidden', 'true');
    const text = node('span', 'row-text');
    text.append(node('strong', '', item.title), node('small', '', item.impact));
    const chevron = node('span', 'chevron');
    chevron.setAttribute('aria-hidden', 'true');
    link.append(indicator, text, chevron);
    row.append(link);
    list.append(row);
  }
  if (!openBlockers.length) list.append(node('li', 'empty-state', 'Sin dependencias abiertas.'));
  const all = node('li', 'blocker-all');
  all.append(anchor('Ver todos los bloqueos', opsHref({ estado: 'bloqueado' })));
  list.append(all);

  const foundation = document.querySelector('#foundation-list');
  foundation.replaceChildren();
  const next = setupWork.filter((item) => statusOf(item) !== 'hecho').slice(0, 2);
  for (const [index, item] of next.entries()) {
    const row = node('li', 'foundation-row');
    if (index === 0) row.dataset.primary = 'true';
    const content = node('div');
    content.append(anchor(item.title, '#base?funcion=' + item.id), node('p', '', item.summary ?? item.goal));
    row.append(content, badge(statusNames[statusOf(item)], statusOf(item)));
    foundation.append(row);
  }
  if (!next.length) foundation.append(node('li', 'empty-state', 'La base del proyecto está completa.'));
}

function readerNavigation(items, label) {
  const nav = node('nav', 'reader-nav');
  nav.setAttribute('aria-label', label);
  for (const item of items) {
    const link = anchor(item.title, item.href, 'reader-link');
    if (item.active) link.setAttribute('aria-current', 'page');
    nav.append(link);
  }
  return nav;
}

function wireframe(spec, screen, initialState) {
  const frame = node('section', 'wireframe');
  frame.setAttribute('aria-label', 'Wireframe interactivo');
  const frameTop = node('div', 'frame-top');
  frameTop.append(node('span', 'frame-dot'), node('span', '', 'Borrador de flujo'));
  const content = node('div', 'frame-content');
  content.append(node('h3', '', screen.title), node('p', '', 'Datos de ejemplo'));
  const fields = node('dl', 'frame-fields');
  const fieldValues = screen.fields.map(([title, value]) => {
    const displayValue = node('dd', '', value);
    fields.append(node('dt', '', title), displayValue);
    return displayValue;
  });
  const feedback = node('div', 'wire-feedback');
  feedback.setAttribute('aria-live', 'polite');
  const nextScreen = spec.screens[spec.screens.indexOf(screen) + 1];
  const destination = screen.next || (nextScreen ? routeTo(spec, nextScreen) : '');
  let actionState;
  const frameAction = destination ? control(screen.action, 'button button-primary', () => {
    if (actionState) selectState(actionState.next);
    else location.hash = destination;
  }) : null;
  content.append(fields, feedback);
  if (frameAction) content.append(frameAction);
  frame.append(frameTop, content);

  const inspector = node('aside', 'panel inspector');
  inspector.setAttribute('aria-label', 'Especificación de la pantalla');
  const states = node('div', 'state-list');
  const stateButtons = screen.states.map(([name], index) =>
    control(name, 'state-button', () => selectState(index)),
  );
  states.append(...stateButtons);
  inspector.append(
    node('h3', '', 'Especificación'),
    node('p', '', screen.goal),
    node('h4', '', 'Estados del wireframe'), states,
    node('h4', '', 'Referencias'),
    node('p', 'design-ref', spec.designRef),
    sourceLink(screen.source),
  );

  function selectState(index) {
    const [state, message, blocking, action, values] = screen.states[index];
    actionState = action;
    for (const [fieldIndex, field] of fieldValues.entries()) {
      field.textContent = values?.[fieldIndex] ?? screen.fields[fieldIndex][1];
    }
    feedback.replaceChildren(node('strong', '', state), node('span', '', message));
    feedback.dataset.tone = blocking ? 'warning' : 'normal';
    if (frameAction) {
      frameAction.disabled = Boolean(blocking);
      frameAction.textContent = action?.label || screen.action;
    }
    for (const [buttonIndex, button] of stateButtons.entries()) {
      button.setAttribute('aria-pressed', String(buttonIndex === index));
    }
  }

  selectState(Number.isInteger(initialState) && screen.states[initialState] ? initialState : 0);
  const display = node('div', 'canvas-grid');
  display.append(frame, inspector);
  return display;
}

function backlogTree(spec, screen, focusedItem) {
  const section = node('section', 'backlog-section');
  const heading = node('div', 'section-heading heading-with-action');
  const titles = node('div');
  titles.append(node('h2', '', 'Épica, historias y tareas'), node('p', '', 'Las funciones del programa aparecen dentro de la tarea que las origina.'));
  heading.append(titles, anchor('Ver avance del programa', opsHref({ programa: spec.code })));
  section.append(heading);
  for (const [index, story] of spec.stories.entries()) {
    const group = node('details', 'story');
    group.open = focusedItem ? focusedItem.story === story : index === 0 ||
      story.tasks.some((task) => task.functions.some((item) => item[2] === screen?.id));
    group.append(node('summary', '', story.title), node('p', 'story-need', story.need));
    for (const task of story.tasks) {
      const taskBlock = node('div', 'task');
      taskBlock.append(node('h3', '', task.title));
      const functions = node('ul', 'function-list');
      for (const definition of task.functions) {
        const item = workById.get(definition[0]);
        const row = node('li', 'function-row');
        if (item === focusedItem) row.dataset.focused = 'true';
        const link = anchor(item.title, routeTo(spec, item.screen) + '?funcion=' + item.id);
        row.append(
          link, badge(statusNames[statusOf(item)], statusOf(item)),
          anchor('Gestionar', opsHref({ funcion: item.id }), 'button button-text'),
        );
        functions.append(row);
      }
      taskBlock.append(functions);
      group.append(taskBlock);
    }
    section.append(group);
  }
  return section;
}

function renderExplorer(program, step, params) {
  const spec = specifications.find((item) => item.code.toLowerCase() === program) || specifications[0];
  const programInfo = project.programs.find((item) => item.code === spec.code);
  const screen = spec.screens.find((item) => item.id === step) || spec.screens[0];
  const focusedItem = workById.get(params.get('funcion'));
  const header = makeHeader(
    'Programas',
    'Consulta el alcance de cada programa y los borradores de flujo preparados a partir de la fuente.',
    'Propuesta inicial · Especificación v0.1',
  );
  header.append(control('Ficha de la especificación', 'button button-outline', (event) => {
    openDetail(project.documents[1], event.currentTarget);
  }));
  workspaceView.append(header);
  workspaceView.append(readerNavigation(project.programs.map((item) => ({
    title: item.code + ' · ' + item.title,
    href: '#explorador/' + item.code.toLowerCase(),
    active: item.code === spec.code,
  })), 'Programas de diseño'));

  const epic = node('div', 'panel epic-card');
  const epicText = node('div');
  epicText.append(node('span', 'view-context', 'Épica · ' + programInfo.title), node('h2', '', spec.epic), node('p', '', spec.goal));
  epic.append(epicText, sourceLink(spec.source));
  workspaceView.append(epic);

  if (screen) {
    const flow = node('section', 'flow-section');
    const heading = node('div', 'section-heading');
    heading.append(node('h2', '', 'Borrador de flujo y pantallas'));
    flow.append(heading, readerNavigation(spec.screens.map((item) => ({
      title: item.title, href: routeTo(spec, item), active: item === screen,
    })), 'Pantallas del flujo'));
    flow.append(wireframe(spec, screen, Number.parseInt(params.get('estado'), 10)));
    workspaceView.append(flow);
  } else {
    const pending = node('div', 'panel discovery');
    pending.append(node('h2', '', 'Alcance por definir'), node('p', '', 'El programa es opcional. Los wireframes dependen de que CAD confirme sus entradas, salidas y reglas.'));
    workspaceView.append(pending);
  }

  workspaceView.append(backlogTree(spec, screen, focusedItem));
}

function renderWiki(topic) {
  const topicId = Object.hasOwn(wiki, topic) ? topic : 'arquitectura';
  const entry = wiki[topicId];
  const header = makeHeader(
    'Wiki técnica',
    'Consulta las reglas de la fuente y encuentra las pantallas en las que se aplican.',
    'Documento de trabajo · v0.5',
  );
  header.append(control('Ficha del Word original', 'button button-outline', (event) => {
    openDetail(project.documents[0], event.currentTarget);
  }));
  workspaceView.append(header);
  const layout = node('div', 'wiki-layout');
  layout.append(readerNavigation(Object.entries(wiki).map(([id, topicEntry]) => ({
    title: topicEntry.title, href: '#wiki/' + id, active: id === topicId,
  })), 'Temas de la fuente técnica'));

  const article = node('article', 'panel wiki-article');
  article.append(node('span', 'view-context', entry.ref), node('h2', '', entry.title));
  article.append(listItems(entry.points));
  const links = node('div', 'wiki-related');
  links.append(node('h3', '', 'En el explorador'));
  for (const spec of specifications) {
    for (const screen of spec.screens.filter((item) => item.source === topicId)) {
      links.append(anchor(`${spec.code} · ${screen.title}`, routeTo(spec, screen)));
    }
    if (spec.source === topicId && !spec.screens.some((screen) => screen.source === topicId)) {
      links.append(anchor(`${spec.code} · ${spec.epic}`, routeTo(spec)));
    }
  }
  for (const item of workItems.filter((workItem) => workItem.source === topicId && workItem.screen?.source !== topicId)) {
    links.append(anchor(`${item.spec.code} · ${item.title}`, opsHref({ funcion: item.id })));
  }
  article.append(links);
  layout.append(article);
  workspaceView.append(layout);
}

function makeFilter(label, key, options, params) {
  const wrapper = node('label', 'filter');
  wrapper.append(node('span', '', label));
  const select = node('select');
  select.name = key;
  for (const [value, caption] of options) {
    const option = node('option', '', caption);
    option.value = value;
    select.append(option);
  }
  select.value = options.some(([value]) => value === params.get(key)) ? params.get(key) : '';
  select.addEventListener('change', () => {
    const next = new URLSearchParams(params);
    if (select.value) next.set(key, select.value);
    else next.delete(key);
    if (key === 'estado') {
      next.delete('abiertas');
      if (select.value !== 'bloqueado') next.delete('dependencia');
    }
    location.hash = opsHref(next);
  });
  wrapper.append(select);
  return wrapper;
}

function displayProgressUpdate(message, focusId) {
  renderRoute(false);
  document.querySelector('#progress-feedback').textContent = message;
  if (focusId) document.getElementById(focusId)?.focus({ preventScroll: true });
}

function dependencyPanel(params) {
  const section = node('section', 'dependencies');
  const header = node('div', 'section-heading heading-with-action');
  header.append(node('h2', '', 'Dependencias de CAD'));
  if (params.has('dependencia')) {
    const reset = new URLSearchParams(params);
    reset.delete('dependencia');
    header.append(anchor('Ver todas', opsHref(reset)));
  }
  section.append(header);
  const dependencyGrid = node('div', 'dependency-grid');
  const visible = params.has('dependencia')
    ? project.blockers.filter((item) => item.id === params.get('dependencia'))
    : project.blockers;

  for (const item of visible) {
    const isResolved = Boolean(progress.resolved[item.id]);
    const card = node('details', 'panel dependency-card');
    card.open = visible.length === 1 || !isResolved;
    const title = node('summary');
    title.append(node('strong', '', item.title), badge(isResolved ? 'Resuelta' : 'Abierta', isResolved ? 'hecho' : 'warning'));
    const count = workItems.filter((work) => work.dependency === item.id).length;
    const content = node('div', 'dependency-content');
    content.append(
      node('p', '', item.description),
      node('p', 'work-context', `CAD Ingeniería · ${count} ${count === 1 ? 'función vinculada' : 'funciones vinculadas'}`),
      sourceLink(item.source),
    );
    const actions = node('div', 'dependency-actions');
    const toggle = control(isResolved ? 'Reabrir dependencia' : 'Marcar resuelta', 'button button-outline', () => {
      progress.resolved[item.id] = !isResolved;
      const saved = saveProgress();
      displayProgressUpdate(
        saved ? (isResolved ? 'Dependencia reabierta.' : 'Dependencia marcada como resuelta.') :
          'El navegador mantiene el cambio hasta que se recargue la página.',
        'dependency-toggle-' + item.id,
      );
    });
    toggle.id = 'dependency-toggle-' + item.id;
    actions.append(toggle);
    if (!isResolved && !params.has('dependencia')) {
      actions.append(anchor('Ver funciones', opsHref({ estado: 'bloqueado', dependencia: item.id })));
    }
    content.append(actions);
    card.append(title, content);
    dependencyGrid.append(card);
  }
  section.append(dependencyGrid);
  return section;
}

function workCard(item, compact = false) {
  const status = statusOf(item);
  const card = node('article', compact ? 'work-card compact-work-card' : 'work-card');
  const meta = node('div', 'work-card-meta');
  const setup = item.spec.code === 'base';
  meta.append(node('span', '', setup ? 'Base del proyecto' : 'Programa ' + item.spec.code), badge('Prioridad ' + priorityNames[item.priority].toLowerCase(), item.priority));
  card.append(meta, node('h3', '', item.title), node('p', 'work-context', item.task.title));
  if (compact) card.append(badge(statusNames[status], status));
  const links = node('div', 'work-links');
  links.append(setup
    ? anchor('Ver tarea', '#base?funcion=' + item.id)
    : anchor('Ver historia', routeTo(item.spec, item.screen) + '?funcion=' + item.id));
  if (item.source) links.append(anchor('Fuente', '#wiki/' + item.source));
  card.append(links);

  if (status === 'bloqueado') {
    card.append(anchor(dependencies.get(item.dependency).title, opsHref({ estado: 'bloqueado', dependencia: item.dependency }), 'work-dependency'));
  } else {
    const controlLabel = node('label', 'work-status');
    controlLabel.append(node('span', '', 'Mover a'));
    const select = node('select');
    select.id = 'status-' + item.id;
    select.setAttribute('aria-label', 'Estado de ' + item.title);
    for (const key of ['pendiente', 'en-curso', 'hecho']) {
      const option = node('option', '', statusNames[key]);
      option.value = key;
      select.append(option);
    }
    select.value = status;
    select.addEventListener('change', () => {
      const next = select.value;
      progress.stages[item.id] = next;
      const saved = saveProgress();
      displayProgressUpdate(
        saved ? item.title + ' pasó a «' + statusNames[next] + '».' :
          'El navegador mantiene el cambio hasta que se recargue la página.',
        select.id,
      );
    });
    controlLabel.append(select);
    card.append(controlLabel);
  }
  return card;
}

function renderOperations(params) {
  const selectedDependency = params.get('dependencia');
  const isList = params.get('vista') === 'lista';
  workspaceView.append(makeHeader(
    'Tablero de trabajo',
    'Sigue la preparación del proyecto y el trabajo por programa.',
    'Tablero de ejecución',
  ));
  const controls = node('section', 'panel operations-controls');
  controls.setAttribute('aria-label', 'Filtros del tablero');
  const filters = node('div', 'filters');
  filters.append(
    makeFilter('Área', 'programa', [['', 'Todas'], ['base', 'Base del proyecto'], ...project.programs.map((item) => [item.code, item.code + ' · ' + item.title])], params),
    makeFilter('Prioridad', 'prioridad', [['', 'Todas'], ...Object.entries(priorityNames)], params),
    makeFilter('Estado', 'estado', [['', 'Todos'], ...Object.entries(statusNames)], params),
  );
  const views = node('div', 'board-switch');
  for (const [label, list] of [['Kanban', false], ['Lista', true]]) {
    const next = new URLSearchParams(params);
    if (list) next.set('vista', 'lista');
    else next.delete('vista');
    const link = anchor(label, opsHref(next));
    if (list === isList) link.setAttribute('aria-current', 'page');
    views.append(link);
  }
  controls.append(filters, views);
  workspaceView.append(controls);

  const visible = workItems.filter((item) =>
    (!params.has('programa') || params.get('programa') === item.spec.code) &&
    (!params.has('prioridad') || params.get('prioridad') === item.priority) &&
    (!params.has('estado') || params.get('estado') === statusOf(item)) &&
    (!params.has('dependencia') || selectedDependency === item.dependency) &&
    (!params.has('funcion') || params.get('funcion') === item.id) &&
    (!params.has('abiertas') || statusOf(item) !== 'hecho')
  ).sort((left, right) => Object.keys(priorityNames).indexOf(left.priority) - Object.keys(priorityNames).indexOf(right.priority));
  const statusBar = node('div', 'board-status');
  statusBar.append(node('span', '', `${visible.length} ${visible.length === 1 ? 'elemento' : 'elementos'}`));
  if (params.has('programa') || params.has('prioridad') || params.has('estado') ||
      params.has('dependencia') || params.has('funcion') || params.has('abiertas')) {
    statusBar.append(anchor('Limpiar filtros', opsHref(isList ? { vista: 'lista' } : {})));
  }
  statusBar.append(node('span', 'local-note', 'Cambios de avance guardados en este navegador'));
  const feedback = node('span', 'sr-only');
  feedback.id = 'progress-feedback';
  feedback.setAttribute('role', 'status');
  statusBar.append(feedback);
  workspaceView.append(statusBar);

  if (params.get('estado') === 'bloqueado' || selectedDependency) {
    workspaceView.append(dependencyPanel(params));
  }
  if (visible.length === 0) {
    workspaceView.append(node('p', 'panel empty-state', 'No hay funciones que coincidan con estos filtros.'));
    return;
  }
  if (isList) {
    const rows = node('div', 'operations-list');
    rows.append(...visible.map((item) => workCard(item, true)));
    workspaceView.append(rows);
    return;
  }
  const board = node('div', 'kanban');
  const stages = params.has('estado') ? [params.get('estado')] : ['pendiente', 'en-curso', 'bloqueado', 'hecho'];
  for (const stage of stages) {
    const items = visible.filter((item) => statusOf(item) === stage);
    const column = node('section', 'kanban-column');
    column.dataset.stage = stage;
    const header = node('header', 'kanban-heading');
    header.append(node('h2', '', statusNames[stage]), node('span', 'kanban-count', String(items.length)));
    column.append(header);
    if (!items.length) column.append(node('p', 'empty-state', 'Sin funciones'));
    for (const item of items) column.append(workCard(item));
    board.append(column);
  }
  workspaceView.append(board);
}

function renderRoute(moveFocus = true) {
  const [path, query] = location.hash.slice(1).split('?');
  const [section, argument, step] = path.split('/');
  const params = new URLSearchParams(query);
  const route = ['explorador', 'wiki', 'gestion', 'base'].includes(section) ? section : 'resumen';
  const changedView = uiState.route !== route;
  const changedPage = changedView || uiState.key !== argument;
  uiState.route = route;
  uiState.key = argument;
  for (const link of navLinks) {
    if (link.hash === '#' + route) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
  dashboardView.hidden = route !== 'resumen';
  workspaceView.hidden = route === 'resumen';
  viewTitle.textContent = { resumen: 'Vista general', explorador: 'Programas', wiki: 'Wiki técnica', gestion: 'Gestión', base: 'Base del proyecto' }[route];
  workspaceView.replaceChildren();
  if (route === 'resumen') {
    renderDashboard();
    if (changedView && moveFocus) window.scrollTo(0, 0);
    return;
  }
  if (route === 'explorador') renderExplorer(argument, step, params);
  if (route === 'wiki') renderWiki(argument);
  if (route === 'gestion') renderOperations(params);
  if (route === 'base') renderFoundation(params);
  if (route === 'explorador' && moveFocus && params.has('funcion')) {
    const item = workspaceView.querySelector('.function-row[data-focused]');
    if (item) {
      item.scrollIntoView({ block: 'center' });
      item.querySelector('a').focus({ preventScroll: true });
      return;
    }
  }
  if (changedPage && moveFocus) {
    window.scrollTo(0, 0);
    workspaceView.querySelector('h1').focus({ preventScroll: true });
  }
}

function renderFoundation(params) {
  const selected = params.get('funcion');
  workspaceView.append(makeHeader(
    'Base del proyecto',
    'Prepara el entorno, delimita los programas y define el diseño antes de traspasar el detalle técnico.',
    'Plan de trabajo',
  ));

  const plan = node('ol', 'foundation-plan');
  for (const item of setupWork) {
    const row = node('li', 'panel foundation-task');
    if (item.id === selected) row.dataset.focused = 'true';
    const top = node('div', 'heading-with-action');
    top.append(node('h2', '', item.title), badge(statusNames[statusOf(item)], statusOf(item)));
    const acceptance = node('p', 'work-context', item.acceptance);
    row.append(top, node('p', 'foundation-goal', item.goal), acceptance,
      anchor('Gestionar tarea', opsHref({ funcion: item.id }), 'button button-text'));
    plan.append(row);
  }
  workspaceView.append(plan);
}

window.addEventListener('hashchange', () => renderRoute());
renderRoute(false);
