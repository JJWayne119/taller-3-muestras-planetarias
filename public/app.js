/**
 * @file Interfaz web del catálogo de muestras planetarias.
 *
 * Consume la API REST (/samples) o la API GraphQL (/graphql) según el canal
 * elegido en la cabecera. El formulario trabaja con los valores REST
 * (p. ej. "Cráter Norte"); GraphQL expone los enums por su nombre en
 * mayúsculas (p. ej. CRATER_NORTE), por eso se traducen en ambos sentidos.
 */

/** Ruta base de la API REST. */
const REST_BASE = '/samples';
/** Endpoint de la API GraphQL. */
const GQL_ENDPOINT = '/graphql';

/**
 * Equivalencias valor REST -> nombre del enum en GraphQL.
 * @type {{status: Record<string,string>, properties: Record<string,string>, sector: Record<string,string>}}
 */
const GQL_ENUMS = {
  status: {
    Quarantined: 'QUARANTINED',
    Scanning: 'SCANNING',
    Cataloged: 'CATALOGED',
    Decommissioned: 'DECOMMISSIONED',
  },
  properties: {
    Radioactive: 'RADIOACTIVE',
    Organic: 'ORGANIC',
    Crystalline: 'CRYSTALLINE',
    Volatile: 'VOLATILE',
  },
  sector: {
    'Cráter Norte': 'CRATER_NORTE',
    'Subsuelo Alpha': 'SUBSUELO_ALPHA',
    'Zona Abisal': 'ZONA_ABISAL',
  },
};

/** Campos que se piden siempre a GraphQL. */
const SAMPLE_FIELDS = 'id title description status properties collectedAt sector';

const transportSelect = document.getElementById('transportMode');
const form = document.getElementById('sampleForm');
const formTitle = document.getElementById('formTitle');
const submitBtn = document.getElementById('submitBtn');
const cancelEditBtn = document.getElementById('cancelEditBtn');
const refreshBtn = document.getElementById('refreshBtn');
const samplesList = document.getElementById('samplesList');
const feedback = document.getElementById('feedback');

const idInput = document.getElementById('sampleId');
const titleInput = document.getElementById('title');
const sectorInput = document.getElementById('sector');
const statusInput = document.getElementById('status');
const collectedAtInput = document.getElementById('collectedAt');
const descriptionInput = document.getElementById('description');

/**
 * Escapa un texto para insertarlo de forma segura dentro de HTML.
 * @param {unknown} text Texto a escapar.
 * @returns {string} Texto con &, <, >, " y ' convertidos en entidades.
 */
function escapeHtml(text) {
  const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  return String(text ?? '').replace(/[&<>"']/g, (ch) => entities[ch]);
}

/**
 * Busca la clave de un diccionario a partir de su valor.
 * @param {Record<string,string>} map Diccionario de equivalencias.
 * @param {string} value Valor a buscar.
 * @returns {string} La clave encontrada, o el mismo valor si no existe.
 */
function keyOf(map, value) {
  return Object.keys(map).find((key) => map[key] === value) ?? value;
}

/**
 * Convierte un payload del formulario (valores REST) al formato de GraphQL.
 * @param {object} payload Datos con valores REST.
 * @returns {object} Datos con los nombres de enum de GraphQL.
 */
function toGraphQL(payload) {
  return {
    ...payload,
    status: GQL_ENUMS.status[payload.status] ?? payload.status,
    sector: GQL_ENUMS.sector[payload.sector] ?? payload.sector,
    properties: (payload.properties ?? []).map((p) => GQL_ENUMS.properties[p] ?? p),
  };
}

/**
 * Convierte una muestra recibida de GraphQL a los valores REST que usa la interfaz.
 * @param {object} sample Muestra con enums de GraphQL.
 * @returns {object} Muestra con valores legibles (p. ej. "Cráter Norte").
 */
function fromGraphQL(sample) {
  return {
    ...sample,
    status: keyOf(GQL_ENUMS.status, sample.status),
    sector: keyOf(GQL_ENUMS.sector, sample.sector),
    properties: (sample.properties ?? []).map((p) => keyOf(GQL_ENUMS.properties, p)),
  };
}

/**
 * Convierte el campo message de un error (texto o lista) en un texto legible.
 * @param {unknown} message Mensaje recibido del servidor.
 * @param {string} fallback Texto por defecto si no hay mensaje.
 * @returns {string} Mensaje para mostrar al usuario.
 */
function errorText(message, fallback) {
  if (Array.isArray(message)) return message.join(' · ');
  return typeof message === 'string' && message ? message : fallback;
}

/**
 * Muestra un mensaje de estado bajo el formulario.
 * @param {string} message Texto a mostrar.
 * @param {boolean} [isError=false] Si es un error (estilo rojo).
 * @returns {void}
 */
function setFeedback(message, isError = false) {
  feedback.textContent = message;
  feedback.className = 'feedback show ' + (isError ? 'err' : 'ok');
}

/**
 * Lee las propiedades marcadas en el formulario.
 * @returns {string[]} Valores REST de las propiedades seleccionadas.
 */
function getSelectedProperties() {
  return Array.from(
    document.querySelectorAll('#propertiesGroup input[type="checkbox"]:checked'),
  ).map((el) => el.value);
}

/**
 * Marca en el formulario las propiedades indicadas.
 * @param {string[]} [values=[]] Valores REST a marcar.
 * @returns {void}
 */
function setSelectedProperties(values = []) {
  const selected = new Set(values);
  document.querySelectorAll('#propertiesGroup input[type="checkbox"]').forEach((el) => {
    el.checked = selected.has(el.value);
  });
}

/**
 * Construye el payload a partir del formulario (sin el id: no es editable).
 * @returns {{title: string, description: string, status: string, properties: string[], collectedAt: string, sector: string}} Datos de la muestra.
 */
function getFormPayload() {
  return {
    title: titleInput.value.trim(),
    description: descriptionInput.value.trim(),
    status: statusInput.value,
    properties: getSelectedProperties(),
    collectedAt: collectedAtInput.value,
    sector: sectorInput.value,
  };
}

/**
 * Deja el formulario en modo "nueva muestra".
 * @returns {void}
 */
function resetForm() {
  idInput.value = '';
  form.reset();
  setSelectedProperties([]);
  formTitle.textContent = 'Nueva muestra';
  submitBtn.textContent = 'Guardar muestra';
  cancelEditBtn.hidden = true;
}

/**
 * Carga una muestra en el formulario para editarla.
 * @param {object} sample Muestra a editar (valores REST).
 * @returns {void}
 */
function startEdit(sample) {
  idInput.value = sample.id;
  titleInput.value = sample.title ?? '';
  sectorInput.value = sample.sector ?? 'Cráter Norte';
  statusInput.value = sample.status ?? 'Quarantined';
  collectedAtInput.value = (sample.collectedAt ?? '').slice(0, 10);
  descriptionInput.value = sample.description ?? '';
  setSelectedProperties(sample.properties ?? []);
  formTitle.textContent = 'Editar muestra ' + sample.id;
  submitBtn.textContent = 'Actualizar muestra';
  cancelEditBtn.hidden = false;
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

/**
 * Indica si el canal activo es GraphQL.
 * @returns {boolean} true si se usa GraphQL, false si se usa REST.
 */
function usingGraphQL() {
  return transportSelect.value === 'graphql';
}

/**
 * Envía una operación a la API GraphQL.
 * @param {string} query Consulta o mutación.
 * @param {object} [variables={}] Variables de la operación.
 * @returns {Promise<object>} El campo data de la respuesta.
 * @throws {Error} Si la respuesta trae errores.
 */
async function gqlRequest(query, variables = {}) {
  const res = await fetch(GQL_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query, variables }),
  });
  const json = await res.json();
  if (!res.ok || json.errors?.length) {
    const first = json.errors?.[0];
    throw new Error(errorText(first?.extensions?.message, first?.message || 'Error en la petición GraphQL'));
  }
  return json.data;
}

/**
 * Envía una petición a la API REST.
 * @param {string} path Ruta relativa a /samples (p. ej. "" o "/SMP-001").
 * @param {string} [method='GET'] Método HTTP.
 * @param {object} [body] Cuerpo JSON opcional.
 * @returns {Promise<any>} Respuesta JSON.
 * @throws {Error} Si el servidor responde con un error.
 */
async function restRequest(path, method = 'GET', body) {
  const res = await fetch(REST_BASE + path, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(errorText(data.message, 'Error ' + res.status + ' en la API REST'));
  }
  return data;
}

/**
 * Obtiene todas las muestras por el canal activo.
 * @returns {Promise<object[]>} Muestras con valores REST.
 */
async function fetchSamples() {
  if (usingGraphQL()) {
    const data = await gqlRequest('query { samples { ' + SAMPLE_FIELDS + ' } }');
    return (data.samples ?? []).map(fromGraphQL);
  }
  return restRequest('');
}

/**
 * Crea una muestra por el canal activo.
 * @param {object} payload Datos del formulario.
 * @returns {Promise<object>} Muestra creada.
 */
async function createSample(payload) {
  if (usingGraphQL()) {
    const data = await gqlRequest(
      'mutation CreateSample($input: CreateSampleDto!) { createSample(input: $input) { ' + SAMPLE_FIELDS + ' } }',
      { input: toGraphQL(payload) },
    );
    return fromGraphQL(data.createSample);
  }
  return restRequest('', 'POST', payload);
}

/**
 * Actualiza una muestra por el canal activo (el id no se envía en el cuerpo).
 * @param {string} id Identificador de la muestra.
 * @param {object} payload Datos del formulario.
 * @returns {Promise<object>} Muestra actualizada.
 */
async function updateSample(id, payload) {
  if (usingGraphQL()) {
    const data = await gqlRequest(
      'mutation UpdateSample($id: ID!, $input: UpdateSampleDto!) { updateSample(id: $id, input: $input) { ' + SAMPLE_FIELDS + ' } }',
      { id, input: toGraphQL(payload) },
    );
    return fromGraphQL(data.updateSample);
  }
  return restRequest('/' + encodeURIComponent(id), 'PATCH', payload);
}

/**
 * Elimina una muestra por el canal activo.
 * @param {string} id Identificador de la muestra.
 * @returns {Promise<void>}
 */
async function deleteSample(id) {
  if (usingGraphQL()) {
    await gqlRequest('mutation RemoveSample($id: ID!) { removeSample(id: $id) { id } }', { id });
    return;
  }
  await restRequest('/' + encodeURIComponent(id), 'DELETE');
}

/**
 * Crea la tarjeta HTML de una muestra (todos los datos van escapados).
 * @param {object} item Muestra a mostrar.
 * @returns {HTMLElement} Elemento article listo para insertar.
 */
function buildCard(item) {
  const card = document.createElement('article');
  card.className = 'sample-card';
  const tags = (item.properties ?? [])
    .map((prop) => '<span class="tag">' + escapeHtml(prop) + '</span>')
    .join('');
  card.innerHTML =
    '<div>' +
    '<h3>' + escapeHtml(item.title) + '</h3>' +
    '<p class="meta">ID: <strong>' + escapeHtml(item.id) + '</strong></p>' +
    '<p class="meta">Sector: <strong>' + escapeHtml(item.sector) + '</strong> | Estado: <strong>' + escapeHtml(item.status) + '</strong></p>' +
    '<p class="meta">Fecha: ' + escapeHtml((item.collectedAt ?? '').slice(0, 10)) + '</p>' +
    '<p class="meta">' + escapeHtml(item.description) + '</p>' +
    '<div class="tags">' + tags + '</div>' +
    '</div>' +
    '<div class="card-actions">' +
    '<button type="button" class="btn btn-secondary edit-btn">Editar</button>' +
    '<button type="button" class="btn btn-danger delete-btn">Eliminar</button>' +
    '</div>';

  card.querySelector('.edit-btn').addEventListener('click', () => startEdit(item));
  card.querySelector('.delete-btn').addEventListener('click', async () => {
    try {
      await deleteSample(item.id);
      setFeedback('Muestra eliminada.');
      await loadAndRender();
    } catch (err) {
      setFeedback(err.message, true);
    }
  });
  return card;
}

/**
 * Pinta la lista de muestras.
 * @param {object[]} items Muestras a mostrar.
 * @returns {void}
 */
function renderSamples(items) {
  samplesList.replaceChildren();
  if (!Array.isArray(items) || items.length === 0) {
    const empty = document.createElement('p');
    empty.className = 'meta';
    empty.textContent = 'No hay muestras registradas todavía.';
    samplesList.appendChild(empty);
    return;
  }
  items.forEach((item) => samplesList.appendChild(buildCard(item)));
}

/**
 * Recarga las muestras desde el servidor y las pinta.
 * @returns {Promise<void>}
 */
async function loadAndRender() {
  try {
    renderSamples(await fetchSamples());
  } catch (err) {
    setFeedback(err.message, true);
  }
}

/**
 * Maneja el envío del formulario: crea o actualiza según haya id en edición.
 * @param {SubmitEvent} event Evento de envío.
 * @returns {Promise<void>}
 */
async function handleSubmit(event) {
  event.preventDefault();
  const payload = getFormPayload();
  if (payload.properties.length === 0) {
    setFeedback('Selecciona al menos una propiedad detectada.', true);
    return;
  }
  const id = idInput.value;
  try {
    if (id) {
      await updateSample(id, payload);
      setFeedback('Muestra actualizada correctamente.');
    } else {
      await createSample(payload);
      setFeedback('Muestra registrada correctamente.');
    }
    resetForm();
    await loadAndRender();
  } catch (err) {
    setFeedback(err.message, true);
  }
}

form.addEventListener('submit', handleSubmit);
cancelEditBtn.addEventListener('click', resetForm);
refreshBtn.addEventListener('click', loadAndRender);
transportSelect.addEventListener('change', loadAndRender);

loadAndRender();
