(() => {
  const STORAGE_KEY_DATA = 'saldo_estoque_custom_data_v1';
  const STORAGE_KEY_PRIVACY = 'saldo_estoque_privacy_v1';
  const STORAGE_KEY_AUTH = 'saldo_estoque_auth_v1';
  const STORAGE_KEY_VIEW = 'saldo_estoque_view_v1';
  const STORAGE_KEY_ORDER_HIDE_VALUES = 'saldo_estoque_order_hide_values_v1';
  const STORAGE_KEY_ORDER_HIDE_STOCK = 'saldo_estoque_order_hide_stock_v1';
  const STORAGE_KEY_ORDER_HIDE_BRAND = 'saldo_estoque_order_hide_brand_v1';
  const STORAGE_KEY_CLOUD_CACHE = 'saldo_estoque_cloud_cache_v1';
  const STORAGE_KEY_USERS = 'saldo_estoque_users_v1';
  const DEFAULT_USERS = [
    { id: 'u_user', name: 'Usuário Padrão', password: '1234', role: 'user', active: true },
    { id: 'u_admin', name: 'Administrador', password: 'admin123', role: 'admin', active: true },
  ];
  const PAGE_SIZE = 50;

  const state = {
    allProducts: [],
    filtered: [],
    visibleCount: PAGE_SIZE,
    search: '',
    stockFilter: 'all', // 'all' | 'in' | 'zero'
    brandFilter: '',
    sortBy: 'codigo_asc',
    viewMode: 'cards', // 'cards' | 'table'
    role: 'user', // 'user' | 'admin'
    privacyMode: false,
    selectedProduct: null,
    selectedItems: new Map(), // codigo -> { product, orderQty }
    meta: { total: 0, updatedAt: '', source: 'tb-p.xls' },
  };

  // DOM refs
  const els = {
    lockScreen: document.getElementById('lockScreen'),
    appShell: document.getElementById('appShell'),
    lockForm: document.getElementById('lockForm'),
    lockPassword: document.getElementById('lockPassword'),
    btnToggleLockPw: document.getElementById('btnToggleLockPw'),
    lockRemember: document.getElementById('lockRemember'),
    lockError: document.getElementById('lockError'),
    btnLock: document.getElementById('btnLock'),
    btnMenu: document.getElementById('btnMenu'),
    menuBackdrop: document.getElementById('menuBackdrop'),
    btnCloseMenu: document.getElementById('btnCloseMenu'),
    privacyLabel: document.getElementById('privacyLabel'),
    roleBadge: document.getElementById('roleBadge'),
    headerSubtitle: document.getElementById('headerSubtitle'),
    btnPrivacy: document.getElementById('btnPrivacy'),
    btnRefresh: document.getElementById('btnRefresh'),
    btnImport: document.getElementById('btnImport'),
    btnAddProduct: document.getElementById('btnAddProduct'),
    btnManageUsers: document.getElementById('btnManageUsers'),
    btnEditProduct: document.getElementById('btnEditProduct'),
    // Users Modal (Admin)
    usersBackdrop: document.getElementById('usersBackdrop'),
    btnCloseUsers: document.getElementById('btnCloseUsers'),
    userForm: document.getElementById('userForm'),
    userNameInput: document.getElementById('userNameInput'),
    userPassInput: document.getElementById('userPassInput'),
    userRoleSelect: document.getElementById('userRoleSelect'),
    userActiveSelect: document.getElementById('userActiveSelect'),
    btnCancelUserEdit: document.getElementById('btnCancelUserEdit'),
    btnSaveUser: document.getElementById('btnSaveUser'),
    usersList: document.getElementById('usersList'),
    // Edit / Create Modal
    editBackdrop: document.getElementById('editBackdrop'),
    editTitle: document.getElementById('editTitle'),
    btnCloseEdit: document.getElementById('btnCloseEdit'),
    btnCancelEdit: document.getElementById('btnCancelEdit'),
    editForm: document.getElementById('editForm'),
    editCodigo: document.getElementById('editCodigo'),
    editUnidade: document.getElementById('editUnidade'),
    editDescricao: document.getElementById('editDescricao'),
    editReferencia: document.getElementById('editReferencia'),
    editMarca: document.getElementById('editMarca'),
    editQtde: document.getElementById('editQtde'),
    editCusto: document.getElementById('editCusto'),
    editVenda: document.getElementById('editVenda'),
    editTaxa: document.getElementById('editTaxa'),
    btnViewCards: document.getElementById('btnViewCards'),
    btnViewTable: document.getElementById('btnViewTable'),
    // Selection & Order
    selectionBar: document.getElementById('selectionBar'),
    selectionCount: document.getElementById('selectionCount'),
    btnClearSelection: document.getElementById('btnClearSelection'),
    btnOpenOrder: document.getElementById('btnOpenOrder'),
    orderBackdrop: document.getElementById('orderBackdrop'),
    orderSubtitle: document.getElementById('orderSubtitle'),
    btnCloseOrder: document.getElementById('btnCloseOrder'),
    orderItems: document.getElementById('orderItems'),
    orderTotalUnits: document.getElementById('orderTotalUnits'),
    orderTotalCost: document.getElementById('orderTotalCost'),
    orderTotalSale: document.getElementById('orderTotalSale'),
    chkHideOrderValues: document.getElementById('chkHideOrderValues'),
    chkHideOrderStock: document.getElementById('chkHideOrderStock'),
    chkHideOrderBrand: document.getElementById('chkHideOrderBrand'),
    btnExportOrderCsv: document.getElementById('btnExportOrderCsv'),
    btnCopyOrder: document.getElementById('btnCopyOrder'),
    btnSendWhatsApp: document.getElementById('btnSendWhatsApp'),
    searchInput: document.getElementById('searchInput'),
    btnClearSearch: document.getElementById('btnClearSearch'),
    brandSelect: document.getElementById('brandSelect'),
    sortSelect: document.getElementById('sortSelect'),
    statCount: document.getElementById('statCount'),
    statInStock: document.getElementById('statInStock'),
    statZero: document.getElementById('statZero'),
    productList: document.getElementById('productList'),
    btnLoadMore: document.getElementById('btnLoadMore'),
    endNote: document.getElementById('endNote'),
    // Detail Sheet
    detailBackdrop: document.getElementById('detailBackdrop'),
    btnCloseSheet: document.getElementById('btnCloseSheet'),
    sheetCode: document.getElementById('sheetCode'),
    sheetBrand: document.getElementById('sheetBrand'),
    sheetTitle: document.getElementById('sheetTitle'),
    sheetRef: document.getElementById('sheetRef'),
    btnCopyRef: document.getElementById('btnCopyRef'),
    sheetQty: document.getElementById('sheetQty'),
    sheetStockStatus: document.getElementById('sheetStockStatus'),
    sheetCost: document.getElementById('sheetCost'),
    sheetPrice: document.getElementById('sheetPrice'),
    sheetTax: document.getElementById('sheetTax'),
    sheetMargin: document.getElementById('sheetMargin'),
    sheetTotalCost: document.getElementById('sheetTotalCost'),
    sheetTotalSale: document.getElementById('sheetTotalSale'),
    btnCopyCode: document.getElementById('btnCopyCode'),
    btnCopySummary: document.getElementById('btnCopySummary'),
    // Import Modal
    importBackdrop: document.getElementById('importBackdrop'),
    btnCloseImport: document.getElementById('btnCloseImport'),
    fileInput: document.getElementById('fileInput'),
    importStatus: document.getElementById('importStatus'),
    btnResetData: document.getElementById('btnResetData'),
    // Toast
    toast: document.getElementById('toast'),
  };

  // Formatters
  const fmtBRL = new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });

  const fmtNum = new Intl.NumberFormat('pt-BR', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });

  const fmtPct = new Intl.NumberFormat('pt-BR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  function normalize(str) {
    return String(str || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim();
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  let toastTimer = null;
  function showToast(msg) {
    els.toast.textContent = msg;
    els.toast.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => els.toast.classList.add('hidden'), 2200);
  }

  async function copyText(text, label) {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      showToast(`${label} copiado!`);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
      showToast(`${label} copiado!`);
    }
  }

  const LIVE_API_URL = 'https://script.google.com/macros/s/AKfycbwQO1Lre08V2aR-GrrNBf5YznLQ0Rf-dnPYd3LePDlSAdyUdIl-OSEI-hFQ-AUEwVdl/exec'; // URL do Google Apps Script para sincronização instantânea

  const RAW_GITHUB_URLS = [
    'https://raw.githubusercontent.com/vhlindustriall-del/estoquevhl/main/produtos.json',
    'https://raw.githubusercontent.com/vhlindustriall-del/estoquevhl/main/data/produtos.json',
  ];

  async function tryFetchJson(url) {
    const res = await fetch(`${url}${url.includes('?') ? '&' : '?'}t=${Date.now()}`, {
      cache: 'no-store',
    });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const data = await res.json();
    if (data && data.error) throw new Error(data.error);
    if (!data || !Array.isArray(data.produtos)) throw new Error('Invalid payload');
    return data;
  }

  async function fetchRemoteDataset(force = false) {
    if (LIVE_API_URL) {
      try {
        const url = force ? `${LIVE_API_URL}?force=1` : LIVE_API_URL;
        const liveData = await tryFetchJson(url);
        return liveData;
      } catch (err) {
        console.warn('Falha na API ao vivo (Apps Script), tentando GitHub:', err);
        if (force) showToast('Erro na planilha ao vivo: ' + (err.message || 'verifique o Apps Script'));
      }
    }

    const candidates = ['data/produtos.json', 'produtos.json'];
    if (location.hostname.endsWith('github.io')) {
      candidates.unshift(...RAW_GITHUB_URLS);
    }

    let best = null;
    let bestTime = -1;

    for (const url of candidates) {
      try {
        const data = await tryFetchJson(url);
        const t = new Date(data.updatedAt || 0).getTime() || 0;
        if (!best || t > bestTime) {
          best = data;
          bestTime = t;
        }
        // If we already got a valid response from raw.githubusercontent.com, no need to wait for all
        if (url.startsWith('https://raw.githubusercontent.com/') && best) {
          break;
        }
      } catch {
        // Try next candidate
      }
    }

    if (!best) throw new Error('Nenhuma fonte remota disponível');
    return best;
  }

  // Load initial dataset (instant render from cache + background live sync)
  async function loadData() {
    let localData = null;
    try {
      const saved = localStorage.getItem(STORAGE_KEY_DATA);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed.produtos)) localData = parsed;
      }
    } catch (e) {
      console.warn('Erro ao ler dados locais:', e);
    }

    let cloudCache = null;
    try {
      const cached = localStorage.getItem(STORAGE_KEY_CLOUD_CACHE);
      if (cached) {
        const parsed = JSON.parse(cached);
        if (Array.isArray(parsed.produtos)) cloudCache = parsed;
      }
    } catch {}

    // Render immediately from the freshest available local/cached source
    const initialSource =
      localData ||
      cloudCache ||
      (window.PRODUTOS_DATA && Array.isArray(window.PRODUTOS_DATA.produtos) ? window.PRODUTOS_DATA : null);

    if (initialSource) {
      applyDataset(initialSource);
    }

    if (location.protocol.startsWith('http')) {
      els.btnRefresh.classList.add('spinning');
      try {
        const remoteData = await fetchRemoteDataset();
        try {
          localStorage.setItem(STORAGE_KEY_CLOUD_CACHE, JSON.stringify(remoteData));
        } catch {}

        const remoteTime = new Date(remoteData.updatedAt || 0).getTime();
        const localTime = localData ? new Date(localData.updatedAt || 0).getTime() : 0;
        const currentTime = new Date(state.meta.updatedAt || 0).getTime();

        if (!localData || remoteTime >= localTime) {
          localStorage.removeItem(STORAGE_KEY_DATA);
          if (!initialSource || remoteTime !== currentTime || remoteData.produtos.length !== state.allProducts.length) {
            applyDataset(remoteData);
          }
        }
        return;
      } catch (e) {
        console.warn('Falha ao buscar dados remotos, usando fallback:', e);
      } finally {
        els.btnRefresh.classList.remove('spinning');
      }
    }

    if (!initialSource) {
      els.headerSubtitle.textContent = 'Erro ao carregar planilha';
      els.productList.innerHTML = `
        <div class="empty-state">
          <strong>Não foi possível carregar os produtos</strong>
          <p>Verifique se o arquivo <code>produtos.json</code> está junto ao app ou importe a planilha manualmente.</p>
        </div>
      `;
    }
  }

  function applyDataset(payload) {
    state.meta = {
      total: payload.total || payload.produtos.length,
      updatedAt: payload.updatedAt || '',
      source: payload.source || 'tb-p.xls',
    };

    state.allProducts = payload.produtos.map((p) => ({
      ...p,
      _codigoNum: parseFloat(String(p.codigo).replace(/[^\d.-]/g, '')) || 0,
      _search: normalize(`${p.codigo} ${p.descricao} ${p.referencia} ${p.marca}`),
    }));

    populateBrandSelect();
    updateSubtitle();
    applyFilters();
  }

  function updateSubtitle() {
    const count = state.allProducts.length;
    let dateStr = '';
    if (state.meta.updatedAt) {
      const d = new Date(state.meta.updatedAt);
      if (!Number.isNaN(d.getTime())) {
        const day = d.toLocaleDateString('pt-BR');
        const time = d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
        dateStr = `${day} ${time}`;
      }
    }
    els.headerSubtitle.textContent = dateStr
      ? `${count} produtos • ${state.meta.source} (${dateStr})`
      : `${count} produtos • ${state.meta.source}`;
  }

  function populateBrandSelect() {
    const brands = Array.from(
      new Set(state.allProducts.map((p) => p.marca).filter(Boolean))
    ).sort((a, b) => a.localeCompare(b, 'pt-BR'));

    const current = state.brandFilter;
    els.brandSelect.innerHTML = '<option value="">Todas as marcas</option>';
    for (const b of brands) {
      const opt = document.createElement('option');
      opt.value = b;
      opt.textContent = b;
      els.brandSelect.appendChild(opt);
    }
    if (brands.includes(current)) {
      els.brandSelect.value = current;
    } else {
      state.brandFilter = '';
    }
  }

  function applyFilters() {
    const rawQuery = normalize(state.search);
    const hasWildcard = rawQuery.includes('%');
    let wildcardRegex = null;
    let terms = [];

    if (hasWildcard) {
      const escapedParts = rawQuery
        .split('%')
        .map((part) => part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
      wildcardRegex = new RegExp(escapedParts.join('.*'));
    } else {
      terms = rawQuery.split(/\s+/).filter(Boolean);
    }

    let list = state.allProducts.filter((p) => {
      if (state.stockFilter === 'in' && p.qtde <= 0) return false;
      if (state.stockFilter === 'zero' && p.qtde > 0) return false;
      if (state.brandFilter && p.marca !== state.brandFilter) return false;
      if (wildcardRegex) {
        if (!wildcardRegex.test(p._search)) return false;
      } else if (terms.length > 0) {
        for (const t of terms) {
          if (!p._search.includes(t)) return false;
        }
      }
      return true;
    });

    list.sort((a, b) => {
      switch (state.sortBy) {
        case 'codigo_asc':
          return a._codigoNum - b._codigoNum || String(a.codigo).localeCompare(String(b.codigo));
        case 'descricao_asc':
          return a.descricao.localeCompare(b.descricao, 'pt-BR');
        case 'qtde_desc':
          return b.qtde - a.qtde;
        case 'qtde_asc':
          return a.qtde - b.qtde;
        case 'venda_desc':
          return b.venda - a.venda;
        case 'venda_asc':
          return a.venda - b.venda;
        default:
          return 0;
      }
    });

    state.filtered = list;
    state.visibleCount = PAGE_SIZE;
    renderStats();
    renderList();
  }

  function renderStats() {
    const total = state.filtered.length;
    let inStock = 0;
    let zero = 0;
    for (const p of state.filtered) {
      if (p.qtde > 0) inStock++;
      else zero++;
    }
    els.statCount.textContent = fmtNum.format(total);
    els.statInStock.textContent = fmtNum.format(inStock);
    els.statZero.textContent = fmtNum.format(zero);
  }

  function getStockBadgeClass(qtde) {
    if (qtde <= 0) return 'zero-stock';
    if (qtde <= 2) return 'low-stock';
    return 'in-stock';
  }

  function renderList() {
    const list = state.filtered;
    if (list.length === 0) {
      els.productList.innerHTML = `
        <div class="empty-state">
          <strong>Nenhum produto encontrado</strong>
          <p>Tente buscar por outro código, descrição ou limpar os filtros.</p>
        </div>
      `;
      els.btnLoadMore.classList.add('hidden');
      els.endNote.classList.add('hidden');
      return;
    }

    const slice = list.slice(0, state.visibleCount);

    if (state.viewMode === 'table') {
      const rowsHtml = slice
        .map((p, idx) => {
          const stockClass = getStockBadgeClass(p.qtde);
          const unit = p.unidade ? ` ${escapeHtml(p.unidade)}` : '';
          const isSelected = state.selectedItems.has(p.codigo);
          return `
            <tr class="product-row ${isSelected ? 'selected' : ''}" data-idx="${idx}">
              <td>
                <input
                  type="checkbox"
                  class="item-checkbox"
                  data-select-idx="${idx}"
                  ${isSelected ? 'checked' : ''}
                  aria-label="Selecionar ${escapeHtml(p.descricao)}"
                />
              </td>
              <td><span class="badge-code">#${escapeHtml(p.codigo)}</span></td>
              <td class="col-desc">
                <div class="table-desc-title">${escapeHtml(p.descricao)}</div>
                <div class="table-desc-sub">${escapeHtml(p.marca || 'SEM MARCA')}${p.referencia ? ' • Ref: ' + escapeHtml(p.referencia) : ''}</div>
              </td>
              <td class="col-num"><span class="badge-qty ${stockClass}">${fmtNum.format(p.qtde)}${unit}</span></td>
              <td class="col-num"><strong class="price-val sale">${fmtBRL.format(p.venda)}</strong></td>
              <td class="col-num private-field"><span class="price-val">${fmtBRL.format(p.custo)}</span></td>
              <td class="col-num private-field"><span class="price-val tax">${fmtPct.format(p.taxa)}%</span></td>
            </tr>
          `;
        })
        .join('');

      els.productList.innerHTML = `
        <div class="table-wrap">
          <table class="product-table">
            <thead>
              <tr>
                <th></th>
                <th>Cód.</th>
                <th>Descrição / Marca</th>
                <th class="col-num">Saldo em Estoque</th>
                <th class="col-num">Venda</th>
                <th class="col-num private-field">Custo</th>
                <th class="col-num private-field">Taxa</th>
              </tr>
            </thead>
            <tbody>${rowsHtml}</tbody>
          </table>
        </div>
      `;
    } else {
      const html = slice
        .map((p, idx) => {
          const stockClass = getStockBadgeClass(p.qtde);
          const unit = p.unidade ? ` ${escapeHtml(p.unidade)}` : '';
          const isSelected = state.selectedItems.has(p.codigo);
          const refHtml = p.referencia
            ? `<p class="card-ref">Ref: <span>${escapeHtml(p.referencia)}</span></p>`
            : `<p class="card-ref">Ref: <span>—</span></p>`;

          return `
            <article class="product-card ${isSelected ? 'selected' : ''}" data-idx="${idx}" tabindex="0" role="button" aria-label="Ver detalhes de ${escapeHtml(p.descricao)}">
              <div class="card-top">
                <div class="card-tags">
                  <label class="select-check-wrap" title="Selecionar item">
                    <input
                      type="checkbox"
                      class="item-checkbox"
                      data-select-idx="${idx}"
                      ${isSelected ? 'checked' : ''}
                      aria-label="Selecionar ${escapeHtml(p.descricao)}"
                    />
                  </label>
                  <span class="badge-code">#${escapeHtml(p.codigo)}</span>
                  <span class="badge-brand">${escapeHtml(p.marca || 'SEM MARCA')}</span>
                </div>
                <span class="badge-qty ${stockClass}">${fmtNum.format(p.qtde)}${unit}</span>
              </div>
              <h2 class="card-desc">${escapeHtml(p.descricao)}</h2>
              ${refHtml}
              <div class="card-prices">
                <div class="price-col private-field">
                  <span class="price-label">Custo</span>
                  <span class="price-val">${fmtBRL.format(p.custo)}</span>
                </div>
                <div class="price-col center">
                  <span class="price-label">Venda</span>
                  <span class="price-val sale">${fmtBRL.format(p.venda)}</span>
                </div>
                <div class="price-col right private-field">
                  <span class="price-label">Taxa</span>
                  <span class="price-val tax">${fmtPct.format(p.taxa)}%</span>
                </div>
              </div>
            </article>
          `;
        })
        .join('');

      els.productList.innerHTML = html;
    }

    if (state.visibleCount < list.length) {
      const remaining = list.length - state.visibleCount;
      els.btnLoadMore.textContent = `Carregar mais (${Math.min(PAGE_SIZE, remaining)} de ${remaining} restantes)`;
      els.btnLoadMore.classList.remove('hidden');
      els.endNote.classList.add('hidden');
    } else {
      els.btnLoadMore.classList.add('hidden');
      els.endNote.textContent = `Mostrando todos os ${list.length} produtos`;
      els.endNote.classList.remove('hidden');
    }
  }

  // Multi-select & Order Module
  function setViewMode(mode) {
    state.viewMode = mode === 'table' ? 'table' : 'cards';
    els.btnViewCards.classList.toggle('active', state.viewMode === 'cards');
    els.btnViewTable.classList.toggle('active', state.viewMode === 'table');
    localStorage.setItem(STORAGE_KEY_VIEW, state.viewMode);
    renderList();
  }

  function updateSelectionBar() {
    const count = state.selectedItems.size;
    els.selectionBar.classList.toggle('hidden', count === 0);
    els.selectionCount.textContent = count === 1 ? '1 selecionado' : `${count} selecionados`;
    els.btnOpenOrder.textContent = `Abrir Pedido (${count})`;
  }

  function toggleSelectByIdx(idx, checked) {
    const p = state.filtered[idx];
    if (!p) return;
    if (checked) {
      if (!state.selectedItems.has(p.codigo)) {
        state.selectedItems.set(p.codigo, { product: p, orderQty: 1 });
      }
    } else {
      state.selectedItems.delete(p.codigo);
    }
    updateSelectionBar();
    const rowOrCard = els.productList.querySelector(`[data-idx="${idx}"]`);
    if (rowOrCard) rowOrCard.classList.toggle('selected', checked);
  }

  function renderOrderModal() {
    const entries = Array.from(state.selectedItems.values());
    els.orderSubtitle.textContent =
      entries.length === 1 ? '1 item selecionado' : `${entries.length} itens selecionados`;

    if (entries.length === 0) {
      closeOrderModal();
      return;
    }

    let totalUnits = 0;
    let totalCost = 0;
    let totalSale = 0;

    els.orderItems.innerHTML = entries
      .map(({ product: p, orderQty }) => {
        totalUnits += orderQty;
        totalCost += orderQty * p.custo;
        totalSale += orderQty * p.venda;
        const unit = p.unidade ? ` ${escapeHtml(p.unidade)}` : '';

        return `
          <div class="order-item-row" data-order-code="${escapeHtml(p.codigo)}">
            <div class="order-item-top">
              <div>
                <div class="order-item-title">#${escapeHtml(p.codigo)} — ${escapeHtml(p.descricao)}</div>
                <div class="order-item-meta">Marca: ${escapeHtml(p.marca || '—')} • Ref: ${escapeHtml(p.referencia || '—')} • Saldo em estoque: <strong>${fmtNum.format(p.qtde)}${unit}</strong> • Preço de custo: ${fmtBRL.format(p.custo)}</div>
              </div>
              <button type="button" class="order-remove-btn" data-remove-code="${escapeHtml(p.codigo)}" aria-label="Remover item">×</button>
            </div>
            <div class="order-item-bottom">
              <div class="order-qty-group">
                <span class="order-qty-label">Qtde do pedido</span>
                <div class="qty-stepper">
                  <button type="button" data-qty-delta="-1" data-code="${escapeHtml(p.codigo)}" aria-label="Diminuir quantidade">−</button>
                  <input type="number" min="1" step="any" value="${orderQty}" data-qty-input="${escapeHtml(p.codigo)}" aria-label="Quantidade do pedido" />
                  <button type="button" data-qty-delta="1" data-code="${escapeHtml(p.codigo)}" aria-label="Aumentar quantidade">+</button>
                </div>
              </div>
              <div class="order-item-sub private-field" data-order-sub="${escapeHtml(p.codigo)}">${fmtBRL.format(orderQty * p.custo)}</div>
            </div>
          </div>
        `;
      })
      .join('');

    els.orderTotalUnits.textContent = `${entries.length} ${entries.length === 1 ? 'item' : 'itens'} (${fmtNum.format(totalUnits)} un.)`;
    els.orderTotalCost.textContent = fmtBRL.format(totalCost);
    els.orderTotalSale.textContent = fmtBRL.format(totalSale);
  }

  function openOrderModal() {
    if (state.selectedItems.size === 0) return;
    renderOrderModal();
    els.orderBackdrop.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
  }

  function closeOrderModal() {
    els.orderBackdrop.classList.add('hidden');
    document.body.style.overflow = '';
  }

  function updateOrderTotalsUI() {
    const entries = Array.from(state.selectedItems.values());
    let totalUnits = 0;
    let totalCost = 0;
    let totalSale = 0;
    for (const { product: p, orderQty } of entries) {
      totalUnits += orderQty;
      totalCost += orderQty * p.custo;
      totalSale += orderQty * p.venda;
    }
    els.orderTotalUnits.textContent = `${entries.length} ${entries.length === 1 ? 'item' : 'itens'} (${fmtNum.format(totalUnits)} un.)`;
    els.orderTotalCost.textContent = fmtBRL.format(totalCost);
    els.orderTotalSale.textContent = fmtBRL.format(totalSale);
  }

  function buildOrderWhatsAppText() {
    const entries = Array.from(state.selectedItems.values());
    const hideValues = els.chkHideOrderValues.checked;
    const hideStock = els.chkHideOrderStock.checked;
    const hideBrand = els.chkHideOrderBrand.checked;
    let totalUnits = 0;
    let totalCost = 0;

    const itemLines = entries.map(({ product: p, orderQty }, i) => {
      totalUnits += orderQty;
      const sub = orderQty * p.custo;
      totalCost += sub;
      const unit = p.unidade ? ` ${p.unidade}` : '';
      const brandLine = !hideBrand && p.marca ? `   Marca: ${p.marca}` : null;
      const stockLine = hideStock
        ? null
        : `   Saldo em estoque: ${fmtNum.format(p.qtde)}${unit}`;
      const qtyLine = hideValues
        ? `   Qtde do pedido: *${fmtNum.format(orderQty)}${unit}*`
        : `   Qtde do pedido: *${fmtNum.format(orderQty)}${unit}* | Preço de custo: ${fmtBRL.format(p.custo)} = *${fmtBRL.format(sub)}*`;

      return [
        `${i + 1}. Código: ${p.codigo} | *${p.descricao}*`,
        brandLine,
        p.referencia ? `   Ref: ${p.referencia}` : null,
        stockLine,
        qtyLine,
      ]
        .filter(Boolean)
        .join('\n');
    });

    const footerLines = hideValues
      ? [`*Total: ${entries.length} ${entries.length === 1 ? 'item' : 'itens'} (${fmtNum.format(totalUnits)} un.)*`]
      : [
          `*Total Geral (Preço de custo): ${fmtBRL.format(totalCost)}*`,
          `_Obs.: Preço de custo baseado nas últimas compras._`,
        ];

    return [
      '*SOLICITAÇÃO / PEDIDO DE ITENS*',
      '',
      ...itemLines,
      '',
      ...footerLines,
    ].join('\n');
  }

  function exportOrderCsv() {
    const entries = Array.from(state.selectedItems.values());
    if (entries.length === 0) return;
    const hideValues = els.chkHideOrderValues.checked;
    const hideStock = els.chkHideOrderStock.checked;
    const hideBrand = els.chkHideOrderBrand.checked;

    const header = ['Codigo', 'Descricao', 'Referencia'];
    if (!hideBrand) header.push('Marca');
    header.push('Unidade');
    if (!hideStock) header.push('Saldo_Estoque');
    header.push('Qtde_Pedido');
    if (!hideValues) header.push('Custo_Unit', 'Subtotal_Custo');

    const rows = entries.map(({ product: p, orderQty }) => {
      const row = [
        p.codigo,
        `"${String(p.descricao).replace(/"/g, '""')}"`,
        `"${String(p.referencia || '').replace(/"/g, '""')}"`,
      ];
      if (!hideBrand) row.push(`"${String(p.marca || '').replace(/"/g, '""')}"`);
      row.push(p.unidade || '');
      if (!hideStock) row.push(String(p.qtde).replace('.', ','));
      row.push(String(orderQty).replace('.', ','));
      if (!hideValues) {
        row.push(
          p.custo.toFixed(2).replace('.', ','),
          (orderQty * p.custo).toFixed(2).replace('.', ',')
        );
      }
      return row;
    });

    const csv = '\uFEFF' + [header.join(';'), ...rows.map((r) => r.join(';'))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `pedido-estoque-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('CSV do pedido exportado!');
  }

  // Detail Bottom Sheet
  function openDetail(product) {
    state.selectedProduct = product;
    els.sheetCode.textContent = `#${product.codigo}`;
    els.sheetBrand.textContent = product.marca || 'SEM MARCA';
    els.sheetTitle.textContent = product.descricao;
    els.sheetRef.textContent = product.referencia || '—';

    const unit = product.unidade ? ` ${product.unidade}` : '';
    els.sheetQty.textContent = `${fmtNum.format(product.qtde)}${unit}`;

    const stockClass = getStockBadgeClass(product.qtde);
    els.sheetStockStatus.className = `stock-status-pill ${stockClass}`;
    els.sheetStockStatus.textContent =
      product.qtde <= 0 ? 'Sem estoque' : product.qtde <= 2 ? 'Estoque baixo' : 'Em estoque';

    els.sheetCost.textContent = fmtBRL.format(product.custo);
    els.sheetPrice.textContent = fmtBRL.format(product.venda);
    els.sheetTax.textContent = `${fmtPct.format(product.taxa)}%`;

    const margin = product.venda - product.custo;
    els.sheetMargin.textContent = fmtBRL.format(margin);

    els.sheetTotalCost.textContent = fmtBRL.format(product.qtde * product.custo);
    els.sheetTotalSale.textContent = fmtBRL.format(product.qtde * product.venda);

    els.detailBackdrop.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
  }

  function closeDetail() {
    els.detailBackdrop.classList.add('hidden');
    document.body.style.overflow = '';
    state.selectedProduct = null;
  }

  // Privacy Mode
  function setPrivacyMode(enabled) {
    state.privacyMode = enabled;
    document.body.classList.toggle('privacy-mode', enabled);
    els.btnPrivacy.setAttribute('aria-pressed', String(enabled));
    els.btnPrivacy.querySelector('.icon-eye-open').classList.toggle('hidden', enabled);
    els.btnPrivacy.querySelector('.icon-eye-closed').classList.toggle('hidden', !enabled);
    if (els.privacyLabel) {
      els.privacyLabel.textContent = enabled ? 'Mostrar Custo e Taxa' : 'Ocultar Custo e Taxa';
    }
    localStorage.setItem(STORAGE_KEY_PRIVACY, enabled ? '1' : '0');
  }

  // Import XLS / XLSX / CSV
  function parseNumberBR(val) {
    if (typeof val === 'number') return Number.isFinite(val) ? val : 0;
    let s = String(val ?? '').trim();
    if (!s) return 0;
    s = s.replace(/[#%\sR$]/g, '');
    if (/^-?\d+(\.\d+)?$/.test(s)) return parseFloat(s);
    s = s.replace(/\./g, '').replace(',', '.');
    const n = parseFloat(s);
    return Number.isFinite(n) ? n : 0;
  }

  function rowsToProducts(rows) {
    const products = [];
    for (let i = 0; i < rows.length; i++) {
      const r = rows[i];
      if (!Array.isArray(r) || r.length < 6) continue;
      const c0 = String(r[0] ?? '').trim();
      const c1 = String(r[1] ?? '').trim().replace(/\s+/g, ' ');
      // Skip possible header row
      if (i === 0 && normalize(c0).includes('cod') && normalize(c1).includes('desc')) continue;
      if (!c0 && !c1) continue;

      // Support both 8-column (without Unidade) and 9-column (with Unidade) layouts
      const hasUnit = r.length >= 9;
      products.push({
        codigo: c0,
        descricao: c1,
        referencia: String(r[2] ?? '').trim().replace(/\s+/g, ' '),
        marca: String(r[3] ?? '').trim().replace(/\s+/g, ' '),
        unidade: hasUnit ? String(r[4] ?? '').trim() : '',
        qtde: parseNumberBR(r[hasUnit ? 5 : 4]),
        custo: parseNumberBR(r[hasUnit ? 6 : 5]),
        venda: parseNumberBR(r[hasUnit ? 7 : 6]),
        taxa: parseNumberBR(r[hasUnit ? 8 : 7]),
      });
    }
    return products;
  }

  function parseCSV(text) {
    const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0);
    if (lines.length === 0) return [];
    const sep = lines[0].includes(';') ? ';' : ',';
    return lines.map((line) => line.split(sep).map((cell) => cell.replace(/^"|"$/g, '').trim()));
  }

  function loadSheetJS() {
    if (window.XLSX) return Promise.resolve(window.XLSX);
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'https://cdn.sheetjs.com/xlsx-0.20.3/package/dist/xlsx.full.min.js';
      script.onload = () => resolve(window.XLSX);
      script.onerror = () => reject(new Error('Falha ao carregar leitor Excel (verifique a internet).'));
      document.head.appendChild(script);
    });
  }

  async function handleFileImport(file) {
    if (!file) return;
    els.importStatus.textContent = 'Processando arquivo...';
    els.importStatus.classList.remove('hidden');

    try {
      let rows = [];
      if (file.name.toLowerCase().endsWith('.csv')) {
        const text = await file.text();
        rows = parseCSV(text);
      } else {
        const XLSX = await loadSheetJS();
        const buf = await file.arrayBuffer();
        const wb = XLSX.read(buf, { type: 'array' });
        const firstSheet = wb.Sheets[wb.SheetNames[0]];
        rows = XLSX.utils.sheet_to_json(firstSheet, { header: 1, raw: true });
      }

      const produtos = rowsToProducts(rows);
      if (produtos.length === 0) {
        throw new Error('Nenhum produto válido encontrado na planilha.');
      }

      const payload = {
        updatedAt: new Date(file.lastModified || Date.now()).toISOString(),
        source: file.name,
        total: produtos.length,
        produtos,
      };

      localStorage.setItem(STORAGE_KEY_DATA, JSON.stringify(payload));
      applyDataset(payload);
      els.importBackdrop.classList.add('hidden');
      document.body.style.overflow = '';
      showToast(`${produtos.length} produtos atualizados!`);
    } catch (err) {
      els.importStatus.textContent = err.message || 'Erro ao ler o arquivo.';
    } finally {
      els.fileInput.value = '';
    }
  }

  // Event Listeners
  let searchTimer = null;
  els.searchInput.addEventListener('input', (e) => {
    const val = e.target.value;
    els.btnClearSearch.classList.toggle('hidden', val.length === 0);
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => {
      state.search = val;
      applyFilters();
    }, 120);
  });

  els.btnClearSearch.addEventListener('click', () => {
    els.searchInput.value = '';
    els.btnClearSearch.classList.add('hidden');
    state.search = '';
    applyFilters();
    els.searchInput.focus();
  });

  document.querySelectorAll('.chip[data-stock]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.chip[data-stock]').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      state.stockFilter = btn.dataset.stock;
      applyFilters();
    });
  });

  els.brandSelect.addEventListener('change', (e) => {
    state.brandFilter = e.target.value;
    applyFilters();
  });

  els.sortSelect.addEventListener('change', (e) => {
    state.sortBy = e.target.value;
    applyFilters();
  });

  els.btnLoadMore.addEventListener('click', () => {
    state.visibleCount += PAGE_SIZE;
    renderList();
  });

  els.productList.addEventListener('click', (e) => {
    const cb = e.target.closest('.item-checkbox');
    if (cb) {
      e.stopPropagation();
      toggleSelectByIdx(Number(cb.dataset.selectIdx), cb.checked);
      return;
    }
    if (e.target.closest('.select-check-wrap')) {
      e.stopPropagation();
      return;
    }
    const itemEl = e.target.closest('.product-card, .product-row');
    if (!itemEl) return;
    const idx = Number(itemEl.dataset.idx);
    if (state.filtered[idx]) openDetail(state.filtered[idx]);
  });

  els.btnViewCards.addEventListener('click', () => setViewMode('cards'));
  els.btnViewTable.addEventListener('click', () => setViewMode('table'));

  els.btnClearSelection.addEventListener('click', () => {
    state.selectedItems.clear();
    updateSelectionBar();
    renderList();
  });

  els.btnOpenOrder.addEventListener('click', openOrderModal);
  els.btnCloseOrder.addEventListener('click', closeOrderModal);
  els.orderBackdrop.addEventListener('click', (e) => {
    if (e.target === els.orderBackdrop) closeOrderModal();
  });

  els.orderItems.addEventListener('click', (e) => {
    const removeBtn = e.target.closest('[data-remove-code]');
    if (removeBtn) {
      state.selectedItems.delete(removeBtn.dataset.removeCode);
      updateSelectionBar();
      renderOrderModal();
      renderList();
      return;
    }
    const deltaBtn = e.target.closest('[data-qty-delta]');
    if (deltaBtn) {
      const code = deltaBtn.dataset.code;
      const entry = state.selectedItems.get(code);
      if (!entry) return;
      const next = Math.max(1, entry.orderQty + Number(deltaBtn.dataset.qtyDelta));
      entry.orderQty = next;
      renderOrderModal();
    }
  });

  els.orderItems.addEventListener('input', (e) => {
    const input = e.target.closest('[data-qty-input]');
    if (!input) return;
    const code = input.dataset.qtyInput;
    const entry = state.selectedItems.get(code);
    if (!entry) return;
    const val = parseFloat(input.value);
    entry.orderQty = Number.isFinite(val) && val > 0 ? val : 0;
    const subEl = els.orderItems.querySelector(`[data-order-sub="${CSS.escape(code)}"]`);
    if (subEl) subEl.textContent = fmtBRL.format(entry.orderQty * entry.product.custo);
    updateOrderTotalsUI();
  });

  els.orderItems.addEventListener('change', (e) => {
    const input = e.target.closest('[data-qty-input]');
    if (!input) return;
    const code = input.dataset.qtyInput;
    const entry = state.selectedItems.get(code);
    if (!entry) return;
    const val = parseFloat(input.value);
    entry.orderQty = Number.isFinite(val) && val > 0 ? val : 1;
    renderOrderModal();
  });

  els.btnCopyOrder.addEventListener('click', () => {
    copyText(buildOrderWhatsAppText(), 'Pedido');
  });

  els.btnSendWhatsApp.addEventListener('click', () => {
    const text = encodeURIComponent(buildOrderWhatsAppText());
    window.open(`https://wa.me/?text=${text}`, '_blank', 'noopener');
  });

  els.btnExportOrderCsv.addEventListener('click', exportOrderCsv);

  els.chkHideOrderValues.addEventListener('change', () => {
    localStorage.setItem(STORAGE_KEY_ORDER_HIDE_VALUES, els.chkHideOrderValues.checked ? '1' : '0');
  });

  els.chkHideOrderStock.addEventListener('change', () => {
    localStorage.setItem(STORAGE_KEY_ORDER_HIDE_STOCK, els.chkHideOrderStock.checked ? '1' : '0');
  });

  els.chkHideOrderBrand.addEventListener('change', () => {
    localStorage.setItem(STORAGE_KEY_ORDER_HIDE_BRAND, els.chkHideOrderBrand.checked ? '1' : '0');
  });

  els.productList.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const card = e.target.closest('.product-card');
    if (!card) return;
    e.preventDefault();
    const idx = Number(card.dataset.idx);
    if (state.filtered[idx]) openDetail(state.filtered[idx]);
  });

  els.btnCloseSheet.addEventListener('click', closeDetail);
  els.detailBackdrop.addEventListener('click', (e) => {
    if (e.target === els.detailBackdrop) closeDetail();
  });

  els.btnCopyRef.addEventListener('click', () => {
    if (state.selectedProduct?.referencia) {
      copyText(state.selectedProduct.referencia, 'Referência');
    } else {
      showToast('Produto sem referência');
    }
  });

  els.btnCopyCode.addEventListener('click', () => {
    if (state.selectedProduct) {
      copyText(state.selectedProduct.codigo, 'Código');
    }
  });

  els.btnCopySummary.addEventListener('click', () => {
    const p = state.selectedProduct;
    if (!p) return;
    const unit = p.unidade ? ` ${p.unidade}` : '';
    const margin = p.venda - p.custo;
    const lines = [
      `Código: ${p.codigo}`,
      `*${p.descricao}*`,
      `Marca: ${p.marca || '—'}`,
      `Referência: ${p.referencia || '—'}`,
      `Saldo em Estoque: *${fmtNum.format(p.qtde)}${unit}*`,
      `Custo: *${fmtBRL.format(p.custo)}*`,
      `Venda: *${fmtBRL.format(p.venda)}*`,
      `Taxa (Markup): ${fmtPct.format(p.taxa)}%`,
      `Margem Unit.: ${fmtBRL.format(margin)}`,
    ];
    copyText(lines.join('\n'), 'Resumo');
  });

  // Hamburger Menu
  function openMenu() {
    els.menuBackdrop.classList.remove('hidden');
    els.btnMenu.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
  }

  function closeMenu() {
    els.menuBackdrop.classList.add('hidden');
    els.btnMenu.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }

  els.btnMenu.addEventListener('click', openMenu);
  els.btnCloseMenu.addEventListener('click', closeMenu);
  els.menuBackdrop.addEventListener('click', (e) => {
    if (e.target === els.menuBackdrop) closeMenu();
  });

  els.btnPrivacy.addEventListener('click', () => {
    setPrivacyMode(!state.privacyMode);
    showToast(state.privacyMode ? 'Custo e Taxa ocultos' : 'Custo e Taxa visíveis');
  });

  els.btnRefresh.addEventListener('click', async () => {
    closeMenu();
    els.btnRefresh.classList.add('spinning');
    try {
      if (location.protocol.startsWith('http')) {
        const remoteData = await fetchRemoteDataset(true);
        try {
          localStorage.setItem(STORAGE_KEY_CLOUD_CACHE, JSON.stringify(remoteData));
        } catch {}
        localStorage.removeItem(STORAGE_KEY_DATA);
        applyDataset(remoteData);
        showToast('Dados atualizados da nuvem!');
      } else {
        await loadData();
        showToast('Dados recarregados!');
      }
    } catch {
      await loadData();
      showToast('Dados locais recarregados!');
    } finally {
      setTimeout(() => els.btnRefresh.classList.remove('spinning'), 350);
    }
  });

  // Import modal events
  els.btnImport.addEventListener('click', () => {
    closeMenu();
    els.importStatus.classList.add('hidden');
    els.importBackdrop.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
  });

  els.btnCloseImport.addEventListener('click', () => {
    els.importBackdrop.classList.add('hidden');
    document.body.style.overflow = '';
  });

  els.importBackdrop.addEventListener('click', (e) => {
    if (e.target === els.importBackdrop) {
      els.importBackdrop.classList.add('hidden');
      document.body.style.overflow = '';
    }
  });

  els.fileInput.addEventListener('change', (e) => {
    handleFileImport(e.target.files[0]);
  });

  els.btnResetData.addEventListener('click', () => {
    localStorage.removeItem(STORAGE_KEY_DATA);
    els.importBackdrop.classList.add('hidden');
    document.body.style.overflow = '';
    loadData();
    showToast('Dados originais restaurados!');
  });

  // Admin Edit / Create Product
  let editingOriginalCode = null;

  function openEditModal(product) {
    if (state.role !== 'admin') return;
    editingOriginalCode = product ? product.codigo : null;
    els.editTitle.textContent = product ? `Editar #${product.codigo}` : 'Novo Produto';
    els.editCodigo.value = product ? product.codigo : '';
    els.editUnidade.value = product ? product.unidade || '' : 'PC';
    els.editDescricao.value = product ? product.descricao : '';
    els.editReferencia.value = product ? product.referencia || '' : '';
    els.editMarca.value = product ? product.marca || '' : '';
    els.editQtde.value = product ? product.qtde : 0;
    els.editCusto.value = product ? product.custo : 0;
    els.editVenda.value = product ? product.venda : 0;
    els.editTaxa.value = product ? product.taxa : 0;
    els.editBackdrop.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
  }

  function closeEditModal() {
    els.editBackdrop.classList.add('hidden');
    if (els.detailBackdrop.classList.contains('hidden')) {
      document.body.style.overflow = '';
    }
    editingOriginalCode = null;
  }

  function autoCalcEditTaxa() {
    const custo = parseFloat(els.editCusto.value) || 0;
    const venda = parseFloat(els.editVenda.value) || 0;
    if (custo > 0) {
      els.editTaxa.value = (((venda - custo) / custo) * 100).toFixed(2);
    }
  }

  els.editCusto.addEventListener('input', autoCalcEditTaxa);
  els.editVenda.addEventListener('input', autoCalcEditTaxa);
  els.btnCloseEdit.addEventListener('click', closeEditModal);
  els.btnCancelEdit.addEventListener('click', closeEditModal);
  els.editBackdrop.addEventListener('click', (e) => {
    if (e.target === els.editBackdrop) closeEditModal();
  });

  els.btnAddProduct.addEventListener('click', () => {
    closeMenu();
    openEditModal(null);
  });
  els.btnEditProduct.addEventListener('click', () => {
    if (state.selectedProduct) openEditModal(state.selectedProduct);
  });

  els.editForm.addEventListener('submit', (e) => {
    e.preventDefault();
    if (state.role !== 'admin') return;

    const updated = {
      codigo: els.editCodigo.value.trim(),
      descricao: els.editDescricao.value.trim().replace(/\s+/g, ' '),
      referencia: els.editReferencia.value.trim().replace(/\s+/g, ' '),
      marca: els.editMarca.value.trim().replace(/\s+/g, ' '),
      unidade: els.editUnidade.value.trim(),
      qtde: Math.round((parseFloat(els.editQtde.value) || 0) * 100) / 100,
      custo: Math.round((parseFloat(els.editCusto.value) || 0) * 100) / 100,
      venda: Math.round((parseFloat(els.editVenda.value) || 0) * 100) / 100,
      taxa: Math.round((parseFloat(els.editTaxa.value) || 0) * 100) / 100,
    };

    const cleanList = state.allProducts.map(({ _codigoNum, _search, ...rest }) => rest);
    if (editingOriginalCode !== null) {
      const idx = cleanList.findIndex((p) => p.codigo === editingOriginalCode);
      if (idx >= 0) cleanList[idx] = updated;
      else cleanList.unshift(updated);
    } else {
      cleanList.unshift(updated);
    }

    const payload = {
      updatedAt: new Date().toISOString(),
      source: state.meta.source || 'tb-p.xls',
      total: cleanList.length,
      produtos: cleanList,
    };

    localStorage.setItem(STORAGE_KEY_DATA, JSON.stringify(payload));
    applyDataset(payload);

    if (!els.detailBackdrop.classList.contains('hidden')) {
      const refreshed = state.allProducts.find((p) => p.codigo === updated.codigo);
      if (refreshed) openDetail(refreshed);
    }

    closeEditModal();
    showToast(editingOriginalCode !== null ? 'Produto atualizado!' : 'Produto adicionado!');
  });

  // Admin User Management & Role Auth
  let editingUserId = null;

  function getUsers() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_USERS);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {}
    return DEFAULT_USERS.map((u) => ({ ...u }));
  }

  function saveUsers(list) {
    localStorage.setItem(STORAGE_KEY_USERS, JSON.stringify(list));
  }

  function resetUserForm() {
    editingUserId = null;
    els.userNameInput.value = '';
    els.userPassInput.value = '';
    els.userRoleSelect.value = 'user';
    els.userActiveSelect.value = '1';
    els.btnSaveUser.textContent = 'Cadastrar Usuário';
    els.btnCancelUserEdit.classList.add('hidden');
  }

  function renderUsersList() {
    const users = getUsers();
    els.usersList.innerHTML = users
      .map((u) => {
        const isAdmin = u.role === 'admin';
        const isActive = u.active !== false;
        return `
          <div class="user-card ${isActive ? '' : 'inactive'}">
            <div class="user-card-info">
              <div class="user-card-name">
                <span>${escapeHtml(u.name)}</span>
                <span class="user-pill ${isAdmin ? 'admin' : ''}">${isAdmin ? 'Admin' : 'Usuário'}</span>
                ${isActive ? '' : '<span class="user-pill">Inativo</span>'}
              </div>
              <div class="user-card-meta">Senha: <code>${escapeHtml(u.password)}</code></div>
            </div>
            <div class="user-card-actions">
              <button type="button" class="btn-mini" data-edit-user="${escapeHtml(u.id)}">Alterar</button>
              <button type="button" class="btn-mini danger" data-del-user="${escapeHtml(u.id)}">Excluir</button>
            </div>
          </div>
        `;
      })
      .join('');
  }

  function openUsersModal() {
    if (state.role !== 'admin') return;
    resetUserForm();
    renderUsersList();
    els.usersBackdrop.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
  }

  function closeUsersModal() {
    els.usersBackdrop.classList.add('hidden');
    document.body.style.overflow = '';
    resetUserForm();
  }

  els.btnManageUsers.addEventListener('click', () => {
    closeMenu();
    openUsersModal();
  });
  els.btnCloseUsers.addEventListener('click', closeUsersModal);
  els.usersBackdrop.addEventListener('click', (e) => {
    if (e.target === els.usersBackdrop) closeUsersModal();
  });
  els.btnCancelUserEdit.addEventListener('click', resetUserForm);

  els.usersList.addEventListener('click', (e) => {
    const editBtn = e.target.closest('[data-edit-user]');
    if (editBtn) {
      const users = getUsers();
      const u = users.find((x) => x.id === editBtn.dataset.editUser);
      if (!u) return;
      editingUserId = u.id;
      els.userNameInput.value = u.name;
      els.userPassInput.value = u.password;
      els.userRoleSelect.value = u.role === 'admin' ? 'admin' : 'user';
      els.userActiveSelect.value = u.active === false ? '0' : '1';
      els.btnSaveUser.textContent = 'Salvar Alteração';
      els.btnCancelUserEdit.classList.remove('hidden');
      els.userNameInput.focus();
      return;
    }

    const delBtn = e.target.closest('[data-del-user]');
    if (delBtn) {
      const users = getUsers();
      const target = users.find((x) => x.id === delBtn.dataset.delUser);
      if (!target) return;
      const remainingAdmins = users.filter((x) => x.id !== target.id && x.role === 'admin' && x.active !== false);
      if (remainingAdmins.length === 0) {
        showToast('Mantenha pelo menos 1 Admin ativo!');
        return;
      }
      saveUsers(users.filter((x) => x.id !== target.id));
      if (editingUserId === target.id) resetUserForm();
      renderUsersList();
      showToast('Usuário removido!');
    }
  });

  els.userForm.addEventListener('submit', (e) => {
    e.preventDefault();
    if (state.role !== 'admin') return;

    const name = els.userNameInput.value.trim();
    const password = els.userPassInput.value.trim();
    const role = els.userRoleSelect.value === 'admin' ? 'admin' : 'user';
    const active = els.userActiveSelect.value === '1';

    if (!name || !password) return;

    const users = getUsers();
    const duplicate = users.find((u) => u.password === password && u.id !== editingUserId);
    if (duplicate) {
      showToast(`Senha já usada por ${duplicate.name}!`);
      return;
    }

    if (editingUserId) {
      const activeAdminsAfter = users.filter((u) => {
        if (u.id === editingUserId) return role === 'admin' && active;
        return u.role === 'admin' && u.active !== false;
      });
      if (activeAdminsAfter.length === 0) {
        showToast('Mantenha pelo menos 1 Admin ativo!');
        return;
      }
      const idx = users.findIndex((u) => u.id === editingUserId);
      if (idx >= 0) {
        users[idx] = { ...users[idx], name, password, role, active };
      }
      showToast('Usuário atualizado!');
    } else {
      users.push({
        id: 'u_' + Date.now(),
        name,
        password,
        role,
        active,
      });
      showToast('Usuário cadastrado!');
    }

    saveUsers(users);
    resetUserForm();
    renderUsersList();
  });

  // Lock / Login & Role Management
  function applyRole(role, userName) {
    state.role = role === 'admin' ? 'admin' : 'user';
    document.body.classList.toggle('role-user', state.role !== 'admin');
    const roleLabel = state.role === 'admin' ? 'Admin' : 'Usuário';
    els.roleBadge.textContent = userName ? `${roleLabel} • ${userName}` : roleLabel;
    els.roleBadge.classList.toggle('admin', state.role === 'admin');
  }

  function unlockApp(authObj, remember) {
    applyRole(authObj.role, authObj.name);
    const serialized = JSON.stringify({ role: state.role, name: authObj.name || '' });
    if (remember) {
      localStorage.setItem(STORAGE_KEY_AUTH, serialized);
    } else {
      sessionStorage.setItem(STORAGE_KEY_AUTH, serialized);
    }
    els.lockError.classList.add('hidden');
    els.lockPassword.value = '';
    els.lockScreen.classList.add('hidden');
    els.appShell.classList.remove('hidden');
    loadData();
  }

  function lockApp() {
    localStorage.removeItem(STORAGE_KEY_AUTH);
    sessionStorage.removeItem(STORAGE_KEY_AUTH);
    els.appShell.classList.add('hidden');
    els.lockScreen.classList.remove('hidden');
    els.lockPassword.value = '';
    els.lockError.classList.add('hidden');
    els.lockPassword.focus();
  }

  els.btnToggleLockPw.addEventListener('click', () => {
    const isPw = els.lockPassword.type === 'password';
    els.lockPassword.type = isPw ? 'text' : 'password';
  });

  els.lockForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const entered = els.lockPassword.value.trim();
    const matched = getUsers().find((u) => u.active !== false && u.password === entered);
    if (matched) {
      unlockApp(matched, els.lockRemember.checked);
    } else {
      els.lockError.classList.remove('hidden');
      els.lockPassword.select();
    }
  });

  els.btnLock.addEventListener('click', () => {
    closeMenu();
    lockApp();
  });

  // Auto-sync when app returns to foreground on smartphone
  let lastSyncCheck = Date.now();
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible') return;
    if (els.appShell.classList.contains('hidden')) return;
    if (!location.protocol.startsWith('http')) return;
    if (Date.now() - lastSyncCheck < 30000) return;
    lastSyncCheck = Date.now();
    loadData();
  });

  // Init
  setPrivacyMode(localStorage.getItem(STORAGE_KEY_PRIVACY) === '1');
  const savedView = localStorage.getItem(STORAGE_KEY_VIEW);
  if (savedView === 'table') {
    state.viewMode = 'table';
    els.btnViewCards.classList.remove('active');
    els.btnViewTable.classList.add('active');
  }
  const savedHideValues = localStorage.getItem(STORAGE_KEY_ORDER_HIDE_VALUES);
  if (savedHideValues !== null) {
    els.chkHideOrderValues.checked = savedHideValues === '1';
  }
  const savedHideStock = localStorage.getItem(STORAGE_KEY_ORDER_HIDE_STOCK);
  if (savedHideStock !== null) {
    els.chkHideOrderStock.checked = savedHideStock === '1';
  }
  const savedHideBrand = localStorage.getItem(STORAGE_KEY_ORDER_HIDE_BRAND);
  if (savedHideBrand !== null) {
    els.chkHideOrderBrand.checked = savedHideBrand === '1';
  }

  const rawAuth =
    localStorage.getItem(STORAGE_KEY_AUTH) ||
    sessionStorage.getItem(STORAGE_KEY_AUTH);

  let parsedAuth = null;
  if (rawAuth === 'admin' || rawAuth === 'user') {
    parsedAuth = { role: rawAuth, name: '' };
  } else if (rawAuth) {
    try {
      const obj = JSON.parse(rawAuth);
      if (obj && (obj.role === 'admin' || obj.role === 'user')) parsedAuth = obj;
    } catch {}
  }

  if (parsedAuth) {
    unlockApp(parsedAuth, localStorage.getItem(STORAGE_KEY_AUTH) !== null);
  } else {
    els.lockPassword.focus();
  }
})();
