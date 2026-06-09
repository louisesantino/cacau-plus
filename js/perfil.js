function switchProfile(tab) {
  $$('.profile-tabs button').forEach(b => b.classList.toggle('active', b.dataset.tab === tab));
  $$('.profile-section').forEach(s => s.classList.toggle('hidden', s.id !== tab));
}
function del(key, i) {
  if (!confirm('Tem certeza que deseja excluir este item? Esta ação não pode ser desfeita.')) return;
  const arr = getUserStore(key, []); arr.splice(i, 1); setUserStore(key, arr); loadLists(); toast('Item removido com sucesso.');
}
function loadProfile() {
  const user = getLoggedUser(); const form = $('#profileForm'); if (!form || !user) return;
  Object.entries(user).forEach(([key, value]) => { const input = form.querySelector(`[name="${key}"]`); if (input) input.value = value; });
}
function saveProfile() {
  const form = $('#profileForm');
  if (!validateForm(form, ['idade','cep','rua','numero','bairro','cidade','estado'])) return toast('Revise os campos obrigatórios do perfil.', 'error');
  const data = Object.fromEntries(new FormData(form).entries());
  const users = getStore('usuarios', []); const logged = getLoggedUser();
  const idx = users.findIndex(u => u.email === logged?.email || u.cpf === logged?.cpf);
  if (idx >= 0) users[idx] = { ...users[idx], ...data }; else users.push(data);
  setStore('usuarios', users); setLoggedUser({ ...(logged || {}), ...data }); toast('Alterações salvas com sucesso!');
}
function loadLists() {
  const farms = getUserStore('fazendas', []);
  $('#farmList').innerHTML = farms.map((f, i) => `
    <div class="list-item"><div><h3>${f.fazenda || 'Fazenda sem nome'}</h3><p>📍 ${f.endereco || 'Endereço não informado'}<br>📏 Área: ${f.area || '0'} hectares<br>🌱 Responsável: ${f.responsavel || 'Não informado'}</p></div><div><a class="icon-btn" title="Editar fazenda" href="fazenda.html?edit=${i}">✎</a><button class="icon-btn" title="Excluir fazenda" onclick="del('fazendas',${i})">🗑</button></div></div>`).join('') || '<div class="empty-state small-empty"><h3>Nenhuma fazenda cadastrada</h3><p>Cadastre a primeira fazenda para personalizar o dashboard.</p><a class="btn btn-black" href="fazenda.html">+ Nova Fazenda</a></div>';
  const plants = getUserStore('plantas', []);
  $('#plantList').innerHTML = plants.map((p, i) => `
    <div class="list-item"><div><h3>${p.planta || 'Planta sem nome'}</h3><p><i>${p.variedade || ''}</i><br>🔢 Quantidade: ${p.quantidade || '0'} unidades/kg<br>🗓 Plantio: ${formatDate(p.data)}<br>🏷 Status: ${p.status || 'Em Crescimento'}</p></div><div><a class="icon-btn" title="Editar planta" href="planta.html?edit=${i}">✎</a><button class="icon-btn" title="Excluir planta" onclick="del('plantas',${i})">🗑</button></div></div>`).join('') || '<div class="empty-state small-empty"><h3>Nenhuma planta cadastrada</h3><p>Cadastre uma planta/safra para acompanhar pela tela de pesquisa.</p><a class="btn btn-black" href="planta.html">+ Nova Planta</a></div>';
}
document.addEventListener('DOMContentLoaded', () => {
  requireLogin(); loadProfile(); loadLists();
  $$('.profile-tabs button').forEach(b => b.onclick = () => switchProfile(b.dataset.tab));
  $('#saveProfile').onclick = saveProfile;
});
