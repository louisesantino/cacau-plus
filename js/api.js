const API_URL = 'https://jsonplaceholder.typicode.com';
const $ = (s) => document.querySelector(s);
const $$ = (s) => document.querySelectorAll(s);

function toast(msg, type = 'ok') {
  const t = document.createElement('div');
  t.className = 'toast ' + (type === 'error' ? 'error' : type === 'warn' ? 'warn' : '');
  t.setAttribute('role', type === 'error' ? 'alert' : 'status');
  t.textContent = msg;
  document.body.appendChild(t);
  setTimeout(() => t.remove(), 3600);
}

function setLoading(formOrBtn, isLoading, text = 'Processando...') {
  const btn = formOrBtn?.matches?.('button') ? formOrBtn : formOrBtn?.querySelector?.('button[type="submit"], .btn.full, button.btn');
  if (!btn) return;
  if (isLoading) {
    btn.dataset.originalText = btn.textContent;
    btn.textContent = text;
    btn.disabled = true;
    btn.setAttribute('aria-busy', 'true');
  } else {
    btn.textContent = btn.dataset.originalText || btn.textContent;
    btn.disabled = false;
    btn.removeAttribute('aria-busy');
  }
}

function validateForm(form, optionalNames = []) {
  let valid = true;
  form.querySelectorAll('.field-error').forEach(e => e.remove());
  form.querySelectorAll('.invalid').forEach(e => e.classList.remove('invalid'));

  [...form.querySelectorAll('[name], input[id]')].forEach(input => {
    const key = input.name || input.id;
    if (optionalNames.includes(key)) return;
    if (!String(input.value || '').trim()) {
      valid = false;
      input.classList.add('invalid');
      const msg = document.createElement('small');
      msg.className = 'field-error';
      msg.textContent = 'Campo obrigatório.';
      input.closest('.field')?.appendChild(msg);
    }
  });

  const emailInput = form.querySelector('input[type="email"], [name="email"], #email, #regEmail, #recoverEmail');
  if (emailInput && emailInput.value && emailInput.value.includes('@') === false && emailInput.id !== 'email') {
    valid = false;
    emailInput.classList.add('invalid');
    if (!emailInput.closest('.field')?.querySelector('.field-error')) {
      const msg = document.createElement('small');
      msg.className = 'field-error';
      msg.textContent = 'Informe um email válido.';
      emailInput.closest('.field')?.appendChild(msg);
    }
  }
  return valid;
}

function getStore(key, fallback = []) {
  try {
    const value = localStorage.getItem(key);
    if (!value) return fallback;
    return JSON.parse(value);
  } catch (error) { return fallback; }
}
function setStore(key, value) { localStorage.setItem(key, JSON.stringify(value)); }

function userId(user = getLoggedUser()) {
  return String(user?.email || user?.cpf || '').trim().toLowerCase();
}
function isOwned(item) {
  const id = userId();
  if (!id) return false;
  return item && item.ownerId === id;
}
function getUserStore(key, fallback = []) {
  const data = getStore(key, fallback);
  return Array.isArray(data) ? data.filter(isOwned) : fallback;
}
function setUserStore(key, value) {
  const id = userId();
  const all = getStore(key, []);
  const others = Array.isArray(all) ? all.filter(item => item?.ownerId !== id) : [];
  const owned = (Array.isArray(value) ? value : []).map(item => ({ ...item, ownerId: id }));
  setStore(key, [...others, ...owned]);
}
function addToUserStore(key, data) {
  const arr = getUserStore(key, []);
  arr.push({ ...data, ownerId: userId() });
  setUserStore(key, arr);
}
function updateUserStore(key, index, data) {
  const arr = getUserStore(key, []);
  arr[Number(index)] = { ...data, ownerId: userId() };
  setUserStore(key, arr);
}

function getLoggedUser() { return JSON.parse(localStorage.getItem('cacauLoggedUser') || 'null'); }
function setLoggedUser(user) { localStorage.setItem('cacauLogged', 'true'); localStorage.setItem('cacauLoggedUser', JSON.stringify(user)); }
function requireLogin() { if (!localStorage.getItem('cacauLogged')) location.href = 'index.html'; }
function logout() {
  if (!confirm('Deseja realmente sair da sua conta?')) return;
  localStorage.removeItem('cacauLogged');
  localStorage.removeItem('cacauLoggedUser');
  toast('Sessão encerrada com sucesso!');
  setTimeout(() => location.href = 'index.html', 500);
}
async function apiGet(path) { const r = await fetch(API_URL + path); if (!r.ok) throw new Error('Erro na API'); return r.json(); }
async function apiPost(path, data) { const r = await fetch(API_URL + path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)}); if(!r.ok) throw new Error('Erro ao enviar'); return r.json(); }
async function apiPut(path, data) { const r = await fetch(API_URL + path,{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)}); if(!r.ok) throw new Error('Erro ao atualizar'); return r.json(); }
function formatDate(date) { if(!date) return 'Não informada'; const [y,m,d]=date.split('-'); return y&&m&&d?`${d}/${m}/${y}`:date; }
function removeLegacySeedData() {
  if (localStorage.getItem('cacauSemDadosIniciaisV3')) return;
  localStorage.removeItem('cacauSemDadosIniciaisV2');
  ['fazendas','plantas','usuarios','feedbacks'].forEach(k => { if (!localStorage.getItem(k)) setStore(k, []); });
  localStorage.setItem('cacauSemDadosIniciaisV3', 'true');
}
removeLegacySeedData();
