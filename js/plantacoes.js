let apiLoaded = false;
function cls(s) { return s.includes('Crescimento') ? 'crescimento' : s.includes('Colheita') ? 'colheita' : 'colhido'; }
function getAllPlants() { return getUserStore('plantas', []); }
function renderPlants() {
  const q = $('#q').value.toLowerCase();
  const st = $('#status').value;
  const plants = getAllPlants().filter(p => {
    const text = `${p.planta || p.nome || ''} ${p.variedade || ''} ${p.local || ''}`.toLowerCase();
    return text.includes(q) && (st === 'Todos os Status' || (p.status || 'Em Crescimento') === st);
  });
  const total = getAllPlants().length;
  $('#count').textContent = total ? `Encontrados: ${plants.length} de ${total} planta(s)${apiLoaded ? ' • API GET carregada' : ''}` : `${apiLoaded ? 'API GET carregada • ' : ''}Nenhuma planta cadastrada ainda.`;
  $('#cards').innerHTML = plants.map((p, i) => `
    <article class="plant-card">
      <div class="plant-head"><h3>${p.planta || p.nome}</h3><small>${p.variedade || 'Sem variedade'}</small></div>
      <div class="plant-body">
        <span class="badge ${cls(p.status || 'Em Crescimento')}">${p.status || 'Em Crescimento'}</span>
        <span style="float:right;color:#777">ID: ${i + 1}</span>
        <p>📅 Data de Plantio<br><b>${formatDate(p.data)}</b></p>
        <p>🕘 Tempo de Colheita<br><b>${p.dias || 180} dias</b></p>
        <p>🌱 Localização<br><b>${p.local || 'Local não informado'}</b></p>
        <small>Progresso <b style="float:right">${p.status === 'Colhido' ? '100%' : 'Em acompanhamento'}</b></small>
        <div class="progress"><span style="width:${p.status === 'Colhido' ? '100' : p.status === 'Pronto para Colheita' ? '85' : '45'}%"></span></div>
      </div>
    </article>`).join('') || `<div class="empty-state"><h2>${total ? 'Nenhuma planta corresponde à busca' : 'Nenhuma planta cadastrada'}</h2><p>${total ? 'Tente limpar a busca ou selecionar outro status.' : 'Cadastre sua primeira planta/safra para que ela apareça nesta tela.'}</p><a class="btn btn-green" href="planta.html">+ Cadastrar Planta/Safra</a></div>`;
}
document.addEventListener('DOMContentLoaded', async () => {
  requireLogin();
  $('#loader').classList.remove('hidden');
  try { await apiGet('/posts?_limit=6'); apiLoaded = true; }
  catch (e) { toast('API indisponível no momento. Os dados locais continuam disponíveis.', 'error'); }
  finally { $('#loader').classList.add('hidden'); renderPlants(); }
  $('#q').oninput = renderPlants; $('#status').onchange = renderPlants;
  $('#clearFilters')?.addEventListener('click', () => { $('#q').value=''; $('#status').value='Todos os Status'; renderPlants(); });
});
