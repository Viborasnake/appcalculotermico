'use strict';

const workspaceView = document.querySelector('#workspace-view');
const dashboardView = document.querySelector('#dashboard-view');
const viewTitle = document.querySelector('#current-view');
const audienceLinks = [...document.querySelectorAll('#dashboard-audience a')];
const audiences = new Map(audienceLinks.map((link) => [link.dataset.audience, link.querySelector('.audience-role').textContent]));
for (const link of audienceLinks) {
  const member = project.team.find((person) => person.audience === link.dataset.audience);
  link.querySelector('.audience-member').textContent = member?.name ?? '';
}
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
    return { stages: stored.stages ?? {}, resolved: stored.resolved ?? {}, assignees: stored.assignees ?? {} };
  } catch {
    return { stages: {}, resolved: {}, assignees: {} };
  }
}

const progress = readProgress();
const audienceKey = 'calculo-termico-vista-v1';
const defaultAudience = 'mandante';
const uiState = { route: '', key: '', location: '', audience: readAudience() };

function readAudience() {
  try {
    const saved = localStorage.getItem(audienceKey);
    return audiences.has(saved) ? saved : defaultAudience;
  } catch {
    return defaultAudience;
  }
}

function selectAudience(audience) {
  uiState.audience = audience;
  try {
    localStorage.setItem(audienceKey, audience);
  } catch {
    // El enlace sigue identificando la vista aunque no se pueda guardar la preferencia.
  }
}
const programWork = specifications.flatMap((spec) => spec.stories.flatMap((story) =>
  story.tasks.flatMap((task) => task.functions.map((definition) => {
    const [id, title, requirementId, priority, baseStatus, dependency] = definition;
    const requirement = spec.requirements.find((entry) => entry.id === requirementId);
    return {
      id, title, requirement, priority, baseStatus, dependency, source: requirement?.source ?? spec.source,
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
const boardProjects = [{ id: project.id, name: project.name, items: [...setupWork, ...programWork] }];
const workItems = boardProjects.flatMap((entry) => entry.items);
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

function saveProgress(group, id) {
  try {
    const latest = readProgress();
    latest[group][id] = progress[group][id];
    localStorage.setItem(storageKey, JSON.stringify(latest));
    Object.assign(progress, latest);
    return true;
  } catch {
    return false;
  }
}

function routeTo(program, requirement) {
  return `#explorador/${program.code.toLowerCase()}${requirement ? '/' + requirement.id : ''}`;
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
  const remaining = setupWork.filter((item) => statusOf(item) !== 'hecho');
  renderProfilePanel(openBlockers);
  const mandante = uiState.audience === 'mandante';
  const next = remaining.slice(0, 2);
  for (const [index, item] of next.entries()) {
    const row = node('li', 'foundation-row');
    if (index === 0) row.dataset.primary = 'true';
    const content = node('div');
    const title = mandante ? node('strong', '', item.title) : anchor(item.title, '#base?funcion=' + item.id);
    content.append(title, node('p', '', item.summary ?? item.goal));
    row.append(content, badge(statusNames[statusOf(item)], statusOf(item)));
    foundation.append(row);
  }
  if (!next.length) foundation.append(node('li', 'empty-state', 'La base del proyecto está completa.'));
}

function renderProfilePanel(openBlockers) {
  const owner = uiState.audience === 'product-owner';
  const mandante = uiState.audience === 'mandante';
  const overview = document.querySelector('#overview-panels');
  const foundation = document.querySelector('#siguiente');
  const tracking = document.querySelector('#tracking-panel');
  const profile = document.querySelector('#profile-panel');
  const references = document.querySelector('#dashboard-references');

  tracking.hidden = !owner;
  profile.hidden = owner;
  references.hidden = mandante;
  document.querySelector('#foundation-title').textContent = mandante ? 'Avance y próximo hito' : 'Qué sigue';
  const foundationLink = document.querySelector('#foundation-link');
  foundationLink.href = mandante ? '#wiki/producto/forma-de-trabajo' : '#base';
  foundationLink.textContent = mandante ? 'Forma de trabajo' : 'Ver plan';

  const programs = document.querySelector('#programas');
  dashboardView.insertBefore(owner ? references : programs, owner ? programs : references);
  if (owner) {
    overview.append(tracking, foundation, profile);
    return;
  }

  overview.append(foundation, profile, tracking);
  profile.replaceChildren();
  const header = node('div', 'section-heading');
  const title = node('h2', '', mandante ? 'Decisiones de CAD Ingeniería' : 'Definición de producto');
  title.id = 'profile-panel-title';
  header.append(title);
  profile.append(header);

  if (mandante && !openBlockers.length) {
    profile.append(node('p', 'empty-state', 'Sin decisiones pendientes.'));
    return;
  }

  const entries = mandante
    ? openBlockers.slice(0, 3).map((item) => [item.title, '#wiki/' + item.source, item.impact])
    : [
      ['Requisitos de Geometría', '#explorador/1a', 'Alcance y criterios de la primera etapa.'],
      ['Wiki de producto', '#wiki/producto', 'Propósito, equipo y decisiones.'],
      ['Criterios de aceptación', '#wiki/producto/requisitos', 'Cómo verificar los requisitos.'],
    ];
  const list = node('ul', 'profile-links');
  for (const [label, href, context] of entries) {
    const item = node('li');
    item.append(anchor(label, href), node('p', '', context));
    list.append(item);
  }
  profile.append(list);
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

function assigneePicker(item) {
  const picker = node('details', 'assignee-picker');
  const summary = node('summary');
  const names = node('span', 'assignee-names');
  summary.append(node('span', '', 'Responsables'), ' ', names);

  const assigned = progress.assignees[item.id];
  const selected = new Set(Array.isArray(assigned) ? assigned : []);
  const choices = node('fieldset', 'assignee-choices');
  choices.append(node('legend', 'sr-only', 'Responsables de ' + item.title));
  const feedback = node('p', 'work-context');
  feedback.setAttribute('role', 'status');

  function updateNames() {
    const members = project.team.filter((member) => selected.has(member.id));
    names.textContent = members.map((member) => member.name).join(', ') || 'Sin asignar';
  }

  for (const member of project.team) {
    const label = node('label');
    const checkbox = node('input');
    checkbox.type = 'checkbox';
    checkbox.checked = selected.has(member.id);
    checkbox.addEventListener('change', () => {
      if (checkbox.checked) selected.add(member.id);
      else selected.delete(member.id);
      progress.assignees[item.id] = [...selected];
      const saved = saveProgress('assignees', item.id);
      feedback.textContent = saved ? '' : 'El cambio se perderá si se recarga la página.';
      updateNames();
    });
    label.append(checkbox, node('span', '', member.name));
    choices.append(label);
  }
  updateNames();
  picker.append(summary, choices, feedback);
  return picker;
}

function functionalRequirements(spec, selectedRequirement) {
  const section = node('section', 'requirements');
  const heading = node('div', 'section-heading');
  heading.append(node('h2', '', 'Requisitos funcionales'));
  section.append(heading);
  if (!spec.requirements.length) {
    section.append(node('p', 'panel discovery', 'Pendientes de definir con CAD. El alcance del módulo es opcional.'));
    return section;
  }

  for (const requirement of spec.requirements) {
    const details = node('details', 'panel requirement');
    details.open = requirement === selectedRequirement;
    const title = node('summary');
    title.append(node('span', 'requirement-code', requirement.code), node('strong', '', requirement.title));
    const content = node('div', 'requirement-content');
    const links = node('div', 'requirement-links');
    links.append(sourceLink(requirement.source),
      anchor('Ver trabajo asociado', opsHref({ programa: spec.code, requisito: requirement.id })));
    content.append(listItems(requirement.rules), node('h3', '', 'Criterio de aceptación'),
      node('p', '', requirement.criterion), links);
    details.append(title, content);
    section.append(details);
  }
  return section;
}

function backlogTree(spec, requirement, focusedItem) {
  const section = node('section', 'backlog-section');
  const heading = node('div', 'section-heading heading-with-action');
  const titles = node('div');
  titles.append(node('h2', '', 'Épica, historias y tareas'), node('p', '', 'Las funciones del programa aparecen dentro de la tarea que las origina.'));
  heading.append(titles, anchor('Ver avance del programa', opsHref({ programa: spec.code })));
  section.append(heading);
  for (const [index, story] of spec.stories.entries()) {
    const group = node('details', 'story');
    group.open = focusedItem ? focusedItem.story === story : index === 0 ||
      story.tasks.some((task) => task.functions.some((item) => item[2] === requirement?.id));
    group.append(node('summary', '', story.title), node('p', 'story-need', story.need));
    for (const task of story.tasks) {
      const taskBlock = node('div', 'task');
      const taskHeading = node('div', 'task-heading');
      taskHeading.append(node('h3', '', task.title), assigneePicker(task));
      taskBlock.append(taskHeading);
      const functions = node('ul', 'function-list');
      for (const definition of task.functions) {
        const item = workById.get(definition[0]);
        const row = node('li', 'function-row');
        if (item === focusedItem) row.dataset.focused = 'true';
        const link = anchor(item.title, routeTo(spec, item.requirement) + '?funcion=' + item.id);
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
  const requirement = spec.requirements.find((item) => item.id === step) ?? spec.requirements[0];
  const focusedItem = workById.get(params.get('funcion'));
  workspaceView.append(makeHeader(
    'Programas',
    'Alcance, requisitos funcionales y trabajo asociado de cada programa.',
    'Definición de producto',
  ));
  workspaceView.append(readerNavigation(project.programs.map((item) => ({
    title: item.code + ' · ' + item.title,
    href: '#explorador/' + item.code.toLowerCase(),
    active: item.code === spec.code,
  })), 'Programas del proyecto'));

  const epic = node('div', 'panel epic-card');
  const epicText = node('div');
  epicText.append(node('span', 'view-context', 'Épica · ' + programInfo.title), node('h2', '', spec.epic), node('p', '', spec.goal));
  epic.append(epicText, sourceLink(spec.source));
  workspaceView.append(epic);

  const scope = node('dl', 'panel program-scope');
  for (const [label, value] of programInfo.facts) {
    if (label !== 'Fuente') scope.append(node('dt', '', label === 'Flujo' ? 'Proceso' : label), node('dd', '', value));
  }
  workspaceView.append(scope, functionalRequirements(spec, requirement), backlogTree(spec, requirement, focusedItem));
  updateProgramDetails(step || focusedItem);
}

function updateProgramDetails(explicitDetails) {
  const show = uiState.audience !== 'mandante' || Boolean(explicitDetails);
  workspaceView.querySelector('.view-header p').textContent = show
    ? 'Alcance, requisitos funcionales y trabajo asociado de cada programa.'
    : 'Propósito y alcance de cada programa.';
  for (const section of workspaceView.querySelectorAll('.requirements, .backlog-section')) {
    section.hidden = !show;
  }
}

function wikiReferences(topicId) {
  const links = [];
  for (const spec of specifications) {
    const requirements = spec.requirements.filter((item) => item.source === topicId);
    for (const requirement of requirements) {
      links.push([`${requirement.code} · ${requirement.title}`, routeTo(spec, requirement)]);
    }
    if (spec.source === topicId && !requirements.length) {
      links.push([`${spec.code} · ${spec.epic}`, routeTo(spec)]);
    }
  }
  return links;
}

function teamList() {
  return listItems(project.team.map((member) =>
    audiences.has(member.audience) ? `${member.name} · ${audiences.get(member.audience)}` : member.name,
  ), 'team-list');
}

function renderWiki(section, topic) {
  const technical = Boolean(section && section !== 'producto');
  const baseRoute = technical ? '#wiki/' : '#wiki/producto/';
  const entries = technical ? wiki : productWiki;
  const requested = technical ? section : topic;
  const topicId = Object.hasOwn(entries, requested) ? requested : Object.keys(entries)[0];
  const entry = entries[topicId];
  const header = makeHeader(
    technical ? 'Wiki técnica' : 'Wiki de producto',
    technical ? 'Reglas de la fuente y requisitos que las aplican.' : 'Propósito, equipo, requisitos y decisiones de producto.',
    technical ? 'Documento de trabajo · ' + project.basis : 'Proyecto de cálculo térmico',
  );
  if (technical) {
    header.append(control('Ficha del documento fuente', 'button button-outline', (event) => {
      openDetail(project.documents[0], event.currentTarget);
    }));
  }
  workspaceView.append(header, readerNavigation([
    { title: 'Producto', href: '#wiki/producto', active: !technical },
    { title: 'Técnica', href: '#wiki/arquitectura', active: technical },
  ], 'Secciones de la wiki'));
  const layout = node('div', 'wiki-layout');
  layout.append(readerNavigation(Object.entries(entries).map(([id, topicEntry]) => ({
    title: topicEntry.title, href: baseRoute + id, active: id === topicId,
  })), 'Temas de la wiki'));

  const article = node('article', 'panel wiki-article');
  if (entry.ref) article.append(node('span', 'view-context', entry.ref));
  article.append(node('h2', '', entry.title));
  if (!technical && topicId === 'equipo') article.append(teamList());
  if (entry.sections) {
    const prose = node('div', 'wiki-prose');
    for (const { title, body } of entry.sections) {
      const section = node('section');
      section.append(node('h3', '', title), node('p', '', body));
      prose.append(section);
    }
    article.append(prose);
  } else {
    article.append(listItems(entry.points));
  }
  const related = technical ? wikiReferences(topicId) : entry.links;
  if (related.length) {
    const links = node('div', 'wiki-related');
    links.append(node('h3', '', technical ? 'Requisitos relacionados' : 'Ver también'));
    for (const [label, href] of related) links.append(anchor(label, href));
    article.append(links);
  }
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
    if (key === 'programa') next.delete('requisito');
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

function dependencyHref(id, projectId) {
  return opsHref({ ...(projectId ? { proyecto: projectId } : {}), estado: 'bloqueado', dependencia: id });
}

function dependencyPanel(params, projectItems) {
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
  const visible = project.blockers.filter((item) =>
    (!params.has('dependencia') || item.id === params.get('dependencia')) &&
    projectItems.some((work) => work.dependency === item.id),
  );
  if (!visible.length) return null;

  for (const item of visible) {
    const isResolved = Boolean(progress.resolved[item.id]);
    const card = node('details', 'panel dependency-card');
    card.open = visible.length === 1 || !isResolved;
    const title = node('summary');
    title.append(node('strong', '', item.title), badge(isResolved ? 'Resuelta' : 'Abierta', isResolved ? 'hecho' : 'warning'));
    const count = projectItems.filter((work) => work.dependency === item.id).length;
    const content = node('div', 'dependency-content');
    content.append(
      node('p', '', item.description),
      node('p', 'work-context', `CAD Ingeniería · ${count} ${count === 1 ? 'función vinculada' : 'funciones vinculadas'}`),
      sourceLink(item.source),
    );
    const actions = node('div', 'dependency-actions');
    const toggle = control(isResolved ? 'Reabrir dependencia' : 'Marcar resuelta', 'button button-outline', () => {
      progress.resolved[item.id] = !isResolved;
      const saved = saveProgress('resolved', item.id);
      displayProgressUpdate(
        saved ? (isResolved ? 'Dependencia reabierta.' : 'Dependencia marcada como resuelta.') :
          'El navegador mantiene el cambio hasta que se recargue la página.',
        'dependency-toggle-' + item.id,
      );
    });
    toggle.id = 'dependency-toggle-' + item.id;
    actions.append(toggle);
    if (!isResolved && !params.has('dependencia')) {
      actions.append(anchor('Ver funciones', dependencyHref(item.id, params.get('proyecto'))));
    }
    content.append(actions);
    card.append(title, content);
    dependencyGrid.append(card);
  }
  section.append(dependencyGrid);
  return section;
}

function workCard(item, compact, projectId) {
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
    : anchor('Ver historia', routeTo(item.spec, item.requirement) + '?funcion=' + item.id));
  if (item.source) links.append(anchor('Fuente', '#wiki/' + item.source));
  card.append(links, assigneePicker(item));

  if (status === 'bloqueado') {
    card.append(anchor(dependencies.get(item.dependency).title, dependencyHref(item.dependency, projectId), 'work-dependency'));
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
      const saved = saveProgress('stages', item.id);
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
  const selectedProject = boardProjects.find((entry) => entry.id === params.get('proyecto'));
  const projectItems = selectedProject?.items ?? workItems;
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
    makeFilter('Proyecto', 'proyecto', [['', 'Todos'], ...boardProjects.map((entry) => [entry.id, entry.name])], params),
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

  const visible = projectItems.filter((item) =>
    (!params.has('programa') || params.get('programa') === item.spec.code) &&
    (!params.has('prioridad') || params.get('prioridad') === item.priority) &&
    (!params.has('estado') || params.get('estado') === statusOf(item)) &&
    (!params.has('dependencia') || selectedDependency === item.dependency) &&
    (!params.has('funcion') || params.get('funcion') === item.id) &&
    (!params.has('requisito') || params.get('requisito') === item.requirement?.id) &&
    (!params.has('abiertas') || statusOf(item) !== 'hecho')
  ).sort((left, right) => Object.keys(priorityNames).indexOf(left.priority) - Object.keys(priorityNames).indexOf(right.priority));
  const statusBar = node('div', 'board-status');
  statusBar.append(node('span', '', `${visible.length} ${visible.length === 1 ? 'elemento' : 'elementos'}`));
  if (params.has('proyecto') || params.has('programa') || params.has('prioridad') || params.has('estado') ||
      params.has('dependencia') || params.has('funcion') || params.has('requisito') || params.has('abiertas')) {
    statusBar.append(anchor('Limpiar filtros', opsHref(isList ? { vista: 'lista' } : {})));
  }
  statusBar.append(node('span', 'local-note', 'Avance y responsables guardados en este navegador'));
  const feedback = node('span', 'sr-only');
  feedback.id = 'progress-feedback';
  feedback.setAttribute('role', 'status');
  statusBar.append(feedback);
  workspaceView.append(statusBar);

  if (params.get('estado') === 'bloqueado' || selectedDependency) {
    const panel = dependencyPanel(params, projectItems);
    if (panel) workspaceView.append(panel);
  }
  if (visible.length === 0) {
    workspaceView.append(node('p', 'panel empty-state', 'No hay funciones que coincidan con estos filtros.'));
    return;
  }
  if (isList) {
    const rows = node('div', 'operations-list');
    rows.append(...visible.map((item) => workCard(item, true, selectedProject?.id)));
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
    for (const item of items) column.append(workCard(item, false, selectedProject?.id));
    board.append(column);
  }
  workspaceView.append(board);
}

function renderRoute(moveFocus = true) {
  const [path, query] = location.hash.slice(1).split('?');
  const params = new URLSearchParams(query);
  const [section, argument, step] = path.split('/');
  const route = ['explorador', 'wiki', 'gestion', 'base'].includes(section) ? section : 'resumen';
  const legacyAudience = section === 'resumen' && audiences.has(argument) ? argument : null;
  const currentPath = legacyAudience ? 'resumen' : path || 'resumen';
  const nextAudience = params.get('perfil') ?? legacyAudience;
  params.delete('perfil');
  const currentLocation = `${currentPath}?${params}`;
  const previousAudience = uiState.audience;
  if (audiences.has(nextAudience) && nextAudience !== previousAudience) selectAudience(nextAudience);
  const sameLocation = moveFocus && uiState.location === currentLocation;
  uiState.location = currentLocation;
  for (const link of audienceLinks) {
    const linkParams = new URLSearchParams(params);
    linkParams.set('perfil', link.dataset.audience);
    link.href = `#${currentPath}?${linkParams}`;
    if (link.dataset.audience === uiState.audience) link.setAttribute('aria-current', 'true');
    else link.removeAttribute('aria-current');
  }
  const changedView = uiState.route !== route;
  const changedPage = changedView || uiState.key !== argument;
  uiState.route = route;
  uiState.key = argument;
  for (const link of navLinks) {
    link.hidden = uiState.audience === 'mandante' && ['#gestion', '#base'].includes(link.hash) && link.hash !== '#' + route;
    if (link.hash === '#' + route) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
  dashboardView.hidden = route !== 'resumen';
  workspaceView.hidden = route === 'resumen';
  viewTitle.textContent = { resumen: 'Vista general', explorador: 'Programas', wiki: 'Wiki', gestion: 'Gestión', base: 'Base del proyecto' }[route];
  if (sameLocation) {
    if (previousAudience !== uiState.audience && (route === 'resumen' || route === 'explorador')) {
      const top = window.scrollY;
      if (route === 'resumen') renderDashboard();
      if (route === 'explorador') updateProgramDetails(step || workById.has(params.get('funcion')));
      window.scrollTo({ top, behavior: 'instant' });
    }
    return;
  }
  workspaceView.replaceChildren();
  if (route === 'resumen') {
    renderDashboard();
    if (changedView && moveFocus) window.scrollTo(0, 0);
    return;
  }
  if (route === 'explorador') renderExplorer(argument, step, params);
  if (route === 'wiki') renderWiki(argument, step);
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
  const header = makeHeader(
    'Base del proyecto',
    'Prepara el entorno, delimita los programas y define el diseño antes de traspasar el detalle técnico.',
    'Plan de trabajo',
  );
  header.append(anchor('Forma de trabajo', '#wiki/producto/forma-de-trabajo', 'button button-outline'));
  workspaceView.append(header);

  const team = node('section', 'panel team-panel');
  team.append(node('h2', '', 'Equipo'), teamList(), anchor('Ver responsabilidades', '#wiki/producto/equipo'));
  const plan = node('ol', 'foundation-plan');
  for (const item of setupWork) {
    const row = node('li', 'panel foundation-task');
    if (item.id === selected) row.dataset.focused = 'true';
    const top = node('div', 'heading-with-action');
    top.append(node('h2', '', item.title), badge(statusNames[statusOf(item)], statusOf(item)));
    const acceptance = node('p', 'work-context', item.acceptance);
    row.append(top, node('p', 'foundation-goal', item.goal), acceptance,
      assigneePicker(item), anchor('Gestionar tarea', opsHref({ funcion: item.id }), 'button button-text'));
    plan.append(row);
  }
  workspaceView.append(team, plan);
}

window.addEventListener('hashchange', () => renderRoute());
renderRoute(false);
