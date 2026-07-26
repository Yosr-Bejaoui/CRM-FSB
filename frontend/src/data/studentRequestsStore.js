const KEYS = {
  reclamations: 'fsb_reclamations',
  documentRequests: 'fsb_document_requests',
  absenceJustifications: 'fsb_absence_justifications',
  documentUploads: 'fsb_document_uploads',
  accountProfiles: 'fsb_account_profiles',
};

const read = (key) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

const write = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage unavailable.
  }
};

const GATEWAY = import.meta.env.VITE_API_URL || 'http://localhost:4000';

let _getToken = null;

export const setTokenGetter = (getter) => {
  _getToken = getter;
};

async function tryApi(method, path, body) {
  try {
    const headers = { 'Content-Type': 'application/json' };
    const token = _getToken?.();
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    const res = await fetch(`${GATEWAY}${path}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });
    if (!res.ok) return null;
    return res.json();
  } catch {
    return null;
  }
}

export async function fetchReclamations(studentId) {
  const apiData = await tryApi('GET', `/api/reclamations?studentId=${studentId}`);
  if (Array.isArray(apiData)) return apiData;
  return read(KEYS.reclamations).filter((r) => r.studentId === String(studentId));
}

export async function addReclamation(reclamation) {
  const apiResult = await tryApi('POST', '/api/reclamations', reclamation);
  if (apiResult) return apiResult;

  const all = read(KEYS.reclamations);
  const entry = { ...reclamation, id: reclamation.id ?? `rec-${Date.now()}` };
  write(KEYS.reclamations, [entry, ...all]);
  return entry;
}

export async function fetchDocumentRequests(studentId) {
  const apiData = await tryApi('GET', `/api/document-requests?studentId=${studentId}`);
  if (Array.isArray(apiData)) return apiData;

  const legacyRaw = localStorage.getItem('fsb_student_document_requests');
  if (legacyRaw) {
    try {
      const legacy = JSON.parse(legacyRaw);
      const bucket = legacy[String(studentId)] ?? [];
      if (bucket.length > 0) return bucket;
    } catch {
      // Ignore legacy parse errors.
    }
  }

  return read(KEYS.documentRequests).filter((r) => r.studentId === String(studentId));
}

export async function addDocumentRequest(request) {
  const apiResult = await tryApi('POST', '/api/document-requests', request);
  if (apiResult) return apiResult;

  const all = read(KEYS.documentRequests);
  const entry = { ...request, id: request.id ?? `req-${Date.now()}` };
  write(KEYS.documentRequests, [entry, ...all]);
  return entry;
}

export async function fetchAbsenceJustifications(studentId) {
  const apiData = await tryApi('GET', `/api/absence-justifications?studentId=${studentId}`);
  if (Array.isArray(apiData)) return apiData;
  return read(KEYS.absenceJustifications).filter((j) => j.studentId === String(studentId));
}

export async function addAbsenceJustification(justification) {
  const apiResult = await tryApi('POST', '/api/absence-justifications', justification);
  if (apiResult) return apiResult;

  const all = read(KEYS.absenceJustifications);
  const entry = { ...justification, id: justification.id ?? `just-${Date.now()}` };
  write(KEYS.absenceJustifications, [entry, ...all]);
  return entry;
}

export async function fetchDocumentUploads(studentId) {
  const apiData = await tryApi('GET', `/api/document-uploads?studentId=${studentId}`);
  if (Array.isArray(apiData)) return apiData;
  return read(KEYS.documentUploads).filter((u) => u.studentId === String(studentId));
}

export async function addDocumentUpload(upload) {
  const apiResult = await tryApi('POST', '/api/document-uploads', upload);
  if (apiResult) return apiResult;

  const all = read(KEYS.documentUploads);
  const entry = { ...upload, id: upload.id ?? `upload-${Date.now()}` };
  write(KEYS.documentUploads, [entry, ...all]);
  return entry;
}

export function getJustificationForAbsence(justifications, date, matiere) {
  return justifications.find(
    (j) => j.date === date && j.matiere === matiere
  );
}

export async function fetchAccountProfile(userId) {
  const apiData = await tryApi('GET', `/api/account-profiles/${userId}`);
  if (apiData) return apiData;

  const all = read(KEYS.accountProfiles);
  return all.find((p) => p.userId === String(userId)) ?? null;
}

export async function saveAccountProfile(userId, data) {
  const payload = { userId: String(userId), ...data, updatedAt: new Date().toISOString() };
  const apiResult = await tryApi('PUT', `/api/account-profiles/${userId}`, payload);
  if (apiResult) return apiResult;

  const all = read(KEYS.accountProfiles).filter((p) => p.userId !== String(userId));
  write(KEYS.accountProfiles, [payload, ...all]);
  return payload;
}
