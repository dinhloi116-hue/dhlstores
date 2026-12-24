/* Bill Studio 2.3 — fast entry. Reuse the draft, history and pricing engine. */
(() => {
  'use strict';
  const pricing = window.BillV216;
  const body = $('rows'), items = body.closest('section'), info = $('customer').closest('section');
  const priceMode = $('v20PriceMode');
  const editable = () => ready && !busy && !$('stockCommit').value;
  const setText = (node, text) => { if (node.textContent !== text) node.textContent = text };
  const selectInput = input => { input?.focus(); input?.select() };
  const multiplier = value => '×' + String(value).replace('.', ',');
  const total = el('div', undefined, 'entry-total');
  total.innerHTML = '<span>Tổng thanh toán</span><strong>0 đ</strong>';
  document.querySelector('.top .actions').prepend(total);
  info.classList.add('entry-order');
  items.classList.add('entry-items');
  const title = document.querySelector('.bill-workspace > .workspace-title');
  title.querySelector('h1').after($('saveStatus'));
  info.querySelector('.heading').remove();
  info.querySelector('.fields').prepend($('customer').closest('.field'));
  const orderBody = el('div', undefined, 'entry-fields');
  orderBody.append(...info.querySelectorAll(':scope > .fields'));
  info.prepend(orderBody);
  const orderTools = info.querySelector(':scope > .actions');
  orderTools.classList.add('entry-tools');
  orderTools.append($('v220OrderMeta'));
  $('pickCustomer').textContent = 'Danh bạ';
  $('saveCustomerFromBill').textContent = 'Lưu khách';
  $('v220OrderMeta').querySelector('summary').textContent = 'Mã đơn & tên bill';
  const payment = info.querySelector('.v217-payment');
  orderTools.append(payment);

  // On narrow screens a draft starts with just the customer field and the order shortcut.
  const orderShortcuts = el('div',undefined,'entry-shortcuts');
  const expandOrder = el('button','Cửa hàng, ngày & thanh toán');
  const goItems = el('button','Nhập SP ↓');
  expandOrder.type = goItems.type = 'button';
  orderBody.id = 'entryOrderFields';
  orderTools.id = 'entryOrderTools';
  expandOrder.setAttribute('aria-controls','entryOrderFields entryOrderTools');
  function showOrder(open) {
    info.classList.toggle('entry-expanded',open);
    expandOrder.setAttribute('aria-expanded',String(open));
    setText(expandOrder, open ? 'Thu gọn thông tin đơn' : 'Cửa hàng, ngày & thanh toán');
  }
  expandOrder.onclick = () => showOrder(!info.classList.contains('entry-expanded'));
  goItems.onclick = () => {
    if (!editable()) return;
    const index = rows.findIndex(r => !r.name.trim() && !r.image && !r.price && !r.comboId);
    const tr = body.children[Math.max(index,0)];
    tr?.scrollIntoView({block:'center'});
    selectInput(tr?.querySelector('.bill-name-cell input'));
  };
  orderShortcuts.append(expandOrder,goItems);
  info.append(orderShortcuts);
  showOrder(false);
  // Keep catalog pricing and image matching available without pushing the first row below the fold.
  const options = el('details', undefined, 'entry-options');
  options.append(el('summary', 'Bảng giá & nhận diện ảnh'), items.querySelector('.v20-pricing'), items.querySelector('.v21-strip'));
  const extrasBar = el('div', undefined, 'entry-options-bar');
  items.querySelector('.heading').after(extrasBar);
  extrasBar.append($('drop'), options);
  const matchStatus = $('v21MatchStatus');
  extrasBar.after(matchStatus);
  const priceBar = el('section', undefined, 'entry-price');
  priceBar.setAttribute('aria-label', 'Giá bán từ vốn');
  priceBar.innerHTML = `
    <strong>Giá bán từ vốn</strong>
    <div class="entry-rule">
      <select id="entryFactor" aria-label="Hệ số nhân vốn">
        <option value="1.5">×1,5</option><option value="2">×2</option>
        <option value="2.5">×2,5</option><option value="3" selected>×3</option>
        <option value="4">×4</option><option value="5">×5</option>
        <option value="6">×6</option><option value="custom">Hệ số khác</option>
        <option value="markup">Cộng % vốn</option>
      </select>
      <input id="entryCustom" inputmode="decimal" aria-label="Hệ số tùy chọn" placeholder="VD 1,8" hidden>
      <select id="entryRound" aria-label="Làm tròn giá bán mỗi sản phẩm">
        <option value="down1000">Xuống 1.000đ</option><option value="none">Giữ nguyên</option>
        <option value="100">Lên 100đ</option><option value="1000">Lên 1.000đ</option>
        <option value="5000">Đuôi 5.000đ</option><option value="9000">Đuôi 9.000đ</option>
      </select>
    </div>
    <label><input type="checkbox" id="entryAuto"> Tự điền khi nhập vốn</label>
    <button type="button" class="btn" id="entryFill">Điền giá trống</button>
    <small id="entryNote" role="status"></small>`;
  matchStatus.after(priceBar);
  const auto = $('entryAuto'), fill = $('entryFill'), factor = $('entryFactor'), custom = $('entryCustom'), round = $('entryRound');
  const history = items.querySelector('.v213-history');
  const tools = el('div', undefined, 'entry-actions');
  const bulk = items.querySelector('.bulkbar');
  bulk.before(tools);
  tools.append(bulk, history);
  bulk.querySelector('.v218-fields').append($('v216Bulk'));
  $('v220Advanced').querySelector('summary').textContent = 'Công cụ nâng cao · combo, giá sỉ, nhân bản';
  const afterRows = $('addBottom').parentElement;
  afterRows.className = 'entry-bottom';
  afterRows.append(el('span','Enter để chuyển ô hoặc thêm dòng · Gõ 120k để nhập 120.000đ','muted'));
  afterRows.after($('v220Advanced'), items.querySelector('.v218-total'));
  $('addRow').classList.add('primary');
  items.querySelector('thead th').textContent = '#';
  function getRule() {
    let raw = factor.value;
    if (raw === 'custom') raw = custom.value;
    if (raw === 'markup') {
      const percent = custom.value.trim().replace(',', '.');
      if (!/^\d{1,4}(?:\.\d{1,2})?$/.test(percent)) throw Error('Nhập % cộng thêm trên vốn, ví dụ 30 để cộng 30%.');
      raw = (1 + Number(percent) / 100).toFixed(4);
    }
    return {value:pricing.factor(raw).value,round:round.value};
  }
  const blankPrice = r => !r.comboId && !r.priceFactor && !r.price && !r.manualZero && r.cost > 0;
  function onCost(r) {
    if (!editable() || !auto.checked || priceMode.value !== 'manual' || !blankPrice(r)) return;
    try {
      const rule = getRule();
      Object.assign(r, pricing.attach(r, rule.value, rule.round));
    } catch { /* Partial input may not round safely. Display the reason next to the field. */ }
  }
  function reset() {
    auto.checked = false;
    showOrder(false);
    hideMatches();
  }
  window.BillEntry = {onCost, reset};

  function fillMissing() {
    if (!editable() || priceMode.value !== 'manual') return;
    try {
      const rule = getRule();
      let count = 0, failed = 0;
      const next = rows.map(r => {
        if ((selected.size && !selected.has(r.id)) || !blankPrice(r)) return r;
        try {
          const priced = pricing.attach(r, rule.value, rule.round);
          count++;
          return priced;
        } catch { failed++; return r }
      });
      if (count) window.billStudioV214Commit({rows:next}, [...selected]);
      toast('Đã điền ' + count + ' giá bán' + (failed ? ' · ' + failed + ' dòng cần đổi hệ số hoặc cách làm tròn' : ''));
    } catch (error) { toast(error.message) }
  }
  fill.onclick = fillMissing;
  function choosePrice(r, value) {
    if (!editable() || !rows.includes(r) || r.comboId || !(r.cost > 0)) return;
    try {
      const next = pricing.attach(r, value, round.value);
      Object.assign(r, next);
      delete r.manualZero;
      update();
    } catch (error) { toast(error.message) }
  }
  // Cache the three previews so quantity/name changes do not rebuild buttons, lose focus or redo money arithmetic.
  function suggestions(box, cost, active, rule, locked, apply) {
    const key = [cost,active,rule?.value,round.value,locked].join('|');
    if (box.dataset.key === key) return;
    box.dataset.key = key;
    box.replaceChildren();
    if (locked) return;
    if (!(cost > 0)) {
      box.append(el('small', 'Nhập vốn để xem giá gợi ý'));
      return;
    }
    const values = ['1.5','2','3'];
    if (rule && !values.includes(rule.value)) values.splice(0, 1, rule.value);
    for (const value of values) {
      const button = el('button');
      button.type = 'button';
      button.setAttribute('aria-pressed',String(value === active));
      button.append(el('span',multiplier(value)));
      try {
        const amount = pricing.calculate(cost, value, round.value);
        button.append(el('b',fmt(amount)));
        button.title = 'Giá bán ' + money(amount) + ' · Lãi ' + money(amount-cost) + '/SP';
        button.setAttribute('aria-label', multiplier(value) + ' · ' + button.title);
        button.onclick = () => apply(value);
      } catch(error) {
        button.append(el('b','—'));
        button.disabled = true;
        button.title = error.message;
      }
      box.append(button);
    }
  }
  function refresh() {
    const frozen = !!$('stockCommit').value, book = priceMode.value !== 'manual';
    if (frozen || book) auto.checked = false;
    const keepVisible = frozen || $('orderStatus').value !== 'waiting' || !!num($('paidAmount').value) || !!$('paymentLedger').value;
    info.classList.toggle('entry-payment-active',keepVisible);
    expandOrder.hidden = keepVisible;
    goItems.hidden = frozen;
    let rule, warning = '', count = 0, failed = 0;
    try { rule = getRule() } catch(error) { warning = error.message }
    custom.setAttribute('aria-invalid', String(!rule));
    for (const [i,r] of rows.entries()) {
      const tr = body.children[i];
      if (!tr) continue;
      const cell = tr.cells[3];
      let box = cell.querySelector('.entry-suggestions');
      if (!box) {
        box = el('div',undefined,'entry-suggestions');
        cell.querySelector('input').after(box);
      }
      const locked = frozen || !!r.comboId;
      suggestions(box,r.cost,r.priceRound === round.value ? r.priceFactor : '',rule,locked,value => choosePrice(r,value));
      if (blankPrice(r) && (!selected.size || selected.has(r.id)) && rule) {
        try { pricing.calculate(r.cost,rule.value,rule.round); count++ } catch { failed++ }
      }
      tr.classList.toggle('entry-unpriced', !locked && blankPrice(r));
    }
    for (const node of [factor,custom,round]) node.disabled = frozen || busy || !ready;
    auto.disabled = !editable() || book || !rule;
    fill.disabled = auto.disabled || !count;
    setText(fill,(selected.size ? 'Điền ô đã chọn' : 'Điền giá trống') + (count && !book && !frozen ? ' (' + count + ')' : ''));
    setText($('entryNote'), frozen ? 'Bill đã xác nhận · Không tự thay đổi giá bán.' :
      book ? 'Đang dùng bảng giá. Chọn “Giữ giá đã nhập” để tự điền theo vốn.' :
      warning || (failed ? failed + ' dòng không thể làm tròn an toàn. Hãy đổi hệ số hoặc chọn Giữ nguyên.' :
      (auto.checked ? 'Tự điền các dòng mới. ' : '') +
      (selected.size ? 'Chỉ điền ô trống trong các dòng đã chọn. ' : '') +
      'Chọn gợi ý để giá đổi theo vốn. Gõ giá bán để giữ cố định.'));
    priceBar.classList.toggle('entry-warning', !!(warning || failed) && !frozen && !book);
    priceBar.classList.toggle('entry-on',auto.checked);
    setText(total.querySelector('strong'), $('grand').textContent);
    setText(options.querySelector('summary'), (book ? priceMode.selectedOptions[0].textContent : 'Bảng giá') + ' & nhận diện ảnh');
    $('selectedCount').hidden = !selected.size;
    payment.querySelector('#v21RecordPay').hidden = !frozen;
    $('v217History').hidden = !frozen && !$('paymentLedger').value && !num($('paidAmount').value);
  }
  for (const node of [round,factor,auto,custom]) node.addEventListener('input', () => {
    custom.hidden = !['custom','markup'].includes(factor.value);
    if (node === factor && !custom.hidden) {
      const percent = factor.value === 'markup';
      custom.value = '';
      custom.placeholder = percent ? 'VD 30' : 'VD 1,8';
      custom.setAttribute('aria-label',percent ? 'Phần trăm cộng thêm trên vốn' : 'Hệ số tùy chọn');
      selectInput(custom);
    }
    refresh();
    if ($('productDialog').open) refreshProduct();
  });
  const previousUpdate = update;
  update = function() { previousUpdate(); refresh() };
  const previousLock = lock;
  lock = function(value) { previousLock(value); refresh() };
  const previousSelection = selectionUI;
  selectionUI = function() { previousSelection(); refresh() };

  // The catalog stores plain selling prices. Copy only the chosen amount, never a live bill formula.
  const productBox = el('div',undefined,'entry-suggestions');
  $('pPrice').closest('label').before($('pCost').closest('label'));
  $('pPrice').closest('label').after(productBox);
  function refreshProduct() {
    const getCost = () => num($('pCost').value);
    let rule;
    try { rule = getRule() } catch {}
    suggestions(productBox,getCost(),'',rule,false,value => {
      $('pPrice').value = fmt(pricing.calculate(getCost(),value,round.value));
      selectInput($('pPrice'));
    });
  }
  const previousEditProduct = editProduct;
  editProduct = function(p) { previousEditProduct(p); refreshProduct() };
  $('productDialog').addEventListener('input',refreshProduct);

  // VND only. Keep quantities, CNY decimals, phone numbers and percentages unchanged.
  document.addEventListener('input', event => {
    const field = event.target;
    if (event.isComposing || !field.matches('.bill-price-cell input,.cost-label input:not(.v211-cny),#pCost,#pPrice,#shipping,#paidAmount,#bulkPrice,#v218Cost,#actualShipping,#otherFees')) return;
    if (!/k$/i.test(field.value.trim())) return;
    const short = field.value.trim().replace(/\.(?=\d{3}(?:\.|k))/gi,'').match(/^(\d{1,9})(?:[,.](\d{1,3}))?\s*k$/i);
    if (short) field.value = String(Number(short[1])*1000 + Number((short[2]||'').padEnd(3,'0')));
  }, true);

  // Explicit selection only. Typing a name must never silently substitute a product or customer.
  const list = el('div',undefined,'entry-matches');
  list.id = 'entryMatches';
  list.setAttribute('role','listbox');
  list.hidden = true;
  document.body.append(list);
  let owner = null, active = -1;
  function hideMatches() {
    list.hidden = true;
    list.replaceChildren();
    owner?.setAttribute('aria-expanded','false');
    owner?.removeAttribute('aria-activedescendant');
    owner = null;
    active = -1;
  }
  function locate(field) { return rows[field.closest('tr')?.sectionRowIndex] }
  function searchable(text) {
    return norm(text).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d');
  }
  function showMatches(field) {
    hideMatches();
    const customer = field === $('customer'), r = customer ? null : locate(field);
    if (!editable() || (!customer && (!r || r.comboId || r.productId))) return;
    const query = searchable(field.value);
    if (!query) return;
    const matches = [];
    for (const item of (customer ? extras.customers : extras.products)) {
      const key = customer ? customerLabel(item) : [item.name,item.sku,codeOf(item)].join(' ');
      if (!searchable(key).includes(query)) continue;
      matches.push(item);
      if (matches.length === 6) break;
    }
    if (!matches.length) return;
    owner = field;
    field.setAttribute('aria-expanded','true');
    field.setAttribute('aria-controls', list.id);
    for (const item of matches) {
      const option = el('button');
      option.type = 'button';
      option.setAttribute('role','option');
      option.id = 'entryMatch-' + list.children.length;
      option.tabIndex = -1;
      option.append(el('strong',customer ? customerLabel(item) : item.name || item.sku || 'Sản phẩm'));
      if (!customer) option.append(el('small',[item.sku,money(item.price)].filter(Boolean).join(' · ')));
      option.onmousedown = event => event.preventDefault();
      option.onclick = () => {
        if (!editable() || owner !== field || !field.isConnected) return;
        hideMatches();
        if (customer) {
          field.value = customerLabel(item);
          $('customerRef').value = item.id;
          update();
          goItems.click();
        } else {
          if (!rows.includes(r) || r.comboId) return;
          r.name = item.name || item.sku || '';
          r.productId = item.id;
          r.skuSnapshot = item.sku || '';
          if (!r.image) r.image = item.image || '';
          if (r.cost == null) r.cost = validCost(item.cost);
          if (!r.price && !r.manualZero && !r.priceFactor) r.price = item.price || 0;
          onCost(r);
          render();
          const tr = body.children[rows.indexOf(r)];
          selectInput(!r.cost ? visibleCost(tr) : !r.price ? tr.cells[3].querySelector('input') : tr.cells[5].querySelector('input'));
        }
      };
      list.append(option);
    }
    const rect = field.getBoundingClientRect(), width = Math.min(Math.max(300,rect.width),innerWidth-24);
    const above = innerHeight - rect.bottom < 180 && rect.top > innerHeight - rect.bottom;
    Object.assign(list.style,{
      width:width+'px',left:Math.max(12,Math.min(rect.left,innerWidth-width-12))+'px',
      top:above ? 'auto' : rect.bottom+4+'px',bottom:above ? innerHeight-rect.top+4+'px' : 'auto',
      maxHeight:Math.min(260,(above ? rect.top : innerHeight-rect.bottom)-12)+'px'
    });
    list.hidden = false;
  }
  const lookup = '#customer,.bill-name-cell input';
  document.addEventListener('input',e => {
    if (e.target.matches(lookup) && !e.isComposing) showMatches(e.target);
  });
  document.addEventListener('focusin',e => {
    if (owner && owner !== e.target && !list.contains(e.target)) hideMatches();
    if (e.target.matches(lookup)) {
      e.target.autocomplete = 'off';
      e.target.setAttribute('aria-autocomplete','list');
      e.target.setAttribute('role','combobox');
      e.target.setAttribute('aria-expanded','false');
    }
    if (e.target.matches('#rows input:not([type=checkbox])')) e.target.enterKeyHint = 'next';
  });
  document.addEventListener('pointerdown',e => {
    if (owner && owner !== e.target && !list.contains(e.target)) hideMatches();
  },true);
  window.addEventListener('scroll',e => { if (owner && e.target !== list) hideMatches() }, true);
  window.addEventListener('resize',hideMatches);
  function visibleCost(tr) { return tr.cells[4].querySelector('input:not([hidden])') }
  document.addEventListener('keydown', event => {
    const field = event.target;
    if (event.isComposing || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
    if (field === owner) {
      const options = list.children;
      if (event.key === 'Escape') { event.preventDefault(); hideMatches(); return }
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault();
        active = event.key === 'ArrowDown' ? (active+1)%options.length : (active<=0 ? options.length-1 : active-1);
        [...options].forEach((option,i) => option.setAttribute('aria-selected',String(active === i)));
        field.setAttribute('aria-activedescendant',options[active].id);
        options[active].scrollIntoView({block:'nearest'});
        return;
      }
      if (event.key === 'Enter' && active >= 0) { event.preventDefault(); options[active].click(); return }
    }
    if (event.key !== 'Enter' || !editable() || !field.matches('#customer,#rows input:not([type=checkbox])')) return;
    event.preventDefault();
    hideMatches();
    if (field === $('customer')) { goItems.click(); return }
    const tr = field.closest('tr'), r = locate(field);
    const name = tr.cells[2].querySelector('input'), cost = visibleCost(tr);
    const price = tr.cells[3].querySelector('input'), qty = tr.cells[5].querySelector('input');
    if (field === cost && field.classList.contains('v211-cny') && field.value.trim() && window.BillV211.cnyToVnd(field.value) === null) {
      field.select(); return;
    }
    const fields = [name,cost,price,qty];
    if (event.shiftKey) {
      selectInput(fields[fields.indexOf(field)-1] || tr.previousElementSibling?.cells[5].querySelector('input') || $('customer'));
    } else if (field === qty) {
      if (tr.nextElementSibling) selectInput(tr.nextElementSibling.cells[2].querySelector('input'));
      else if (r.name.trim() || r.image || r.cost != null || r.price) addRow(true);
      else selectInput(name);
    } else {
      selectInput(field === cost && r.priceFactor && r.price && !pricing.unresolved([r]).length ? qty : fields[fields.indexOf(field)+1]);
    }
  });
  refresh();
})();
