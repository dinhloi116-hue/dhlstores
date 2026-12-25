/* Bill Studio 2.7 — fast entry. Reuse the draft, history and pricing engine. */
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
  const [shopFields,paymentFields] = info.querySelectorAll(':scope > .fields');
  $('v220OrderMeta').querySelector('summary').textContent = 'Mã đơn & tên bill';
  const payment = info.querySelector('.v217-payment');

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
  items.querySelector('thead th').textContent = '#';
  // Product entry and payment share the original controls and the same draft.
  const area = items.parentElement, summary = $('grand').closest('section');
  const desk = el('div',undefined,'sell-layout'), checkout = el('div',undefined,'checkout');
  const compact = el('div',undefined,'sell-lines');
  const icon = (name) => {
    const paths = {
      photo:'M5 4h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2ZM3 16l5-5 4 4 3-3 6 6M15 8h.01',
      paste:'M9 5H6a2 2 0 0 0-2 2v13h16V7a2 2 0 0 0-2-2h-3M9 3h6v4H9zM8 12h8M8 16h6',
      book:'M3 6h7l2 2h9v12H3zM4 3h7l2 2h6',
      undo:'M8 5 3 10l5 5M3 10h11a6 6 0 0 1 6 6v3',
      redo:'M16 5l5 5-5 5m5-5H10a6 6 0 0 0-6 6v3',
      trash:'M4 6h16m-11 0V3h6v3M6 6l1 15h10l1-15m-8 5v5m4-5v5',
      export:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
      print:'M3 12s3-7 9-7 9 7 9 7-3 7-9 7-9-7-9-7Zm12 0a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
      plus:'M12 4v16M4 12h16', list:'M9 6h12M9 12h12M9 18h12M3 6h1M3 12h1M3 18h1',
      search:'M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0ZM16 16l6 6',
      people:'M14 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM3 21v-2a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v2M17 5a3.5 3.5 0 0 1 0 7m2 3q3 1 3 5',
      back:'M20 12H4m7-7-7 7 7 7',next:'M9 5l7 7-7 7',close:'M6 6l12 12M18 6 6 18',
      pen:'M4 16 17 3l4 4L8 20l-5 1 1-5Zm10-10 4 4',
      sliders:'M3 7h5m4 0h9M3 17h9m4 0h5M8 5h4v4H8zM12 15h4v4h-4z'
    };
    const span = el('span',undefined,'glyph');
    span.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+paths[name]+'"/></svg>';
    return span;
  };
  function label(node,name,text) {
    node.replaceChildren(icon(name));
    if (text) node.append(document.createTextNode(text));
  }
  function fold(caption, ...nodes) {
    const details = el('details',undefined,'desk-fold');
    details.append(el('summary',caption),...nodes);
    return details;
  }
  area.classList.add('sales');
  area.append(desk);
  desk.append(compact,checkout);
  compact.append(items);
  checkout.append(info,summary);
  title.querySelector('h1').textContent = 'Lên đơn';
  const topActions = document.querySelector('header.top .actions');
  const draftBtn = title.querySelector('.actions .btn');
  draftBtn.id = 'draftList';
  topActions.prepend(draftBtn, $('v220ToolsToggle'));
  label(draftBtn,'list','Bill đã lưu');
  label($('reset'),'plus','Bill mới');
  label($('quickLibrary'),'book','Thư viện');
  label($('addBottom'),'plus','Thêm sản phẩm');
  label($('v213Undo'),'undo');
  label($('v213Redo'),'redo');
  $('v213Undo').setAttribute('aria-label','Hoàn tác');
  $('v213Redo').setAttribute('aria-label','Làm lại');
  title.querySelector('.actions').append(history);
  const chooseRows = el('button','Chọn nhiều','btn');
  chooseRows.type = 'button';
  chooseRows.id = 'chooseMany';
  chooseRows.onclick = () => {
    const active = items.classList.toggle('pick-mode');
    if (!active && selected.size) { selected.clear(); render() }
    refresh();
  };
  const head = items.querySelector('.heading'), headButtons = head.querySelector('.actions');
  head.querySelector('h2').textContent = 'Sản phẩm';
  const tally = el('span','','tally');
  head.querySelector('h2').append(tally);
  const paste = el('button',undefined,'btn');
  paste.id = 'pasteOrder';
  paste.type = 'button';
  label(paste,'paste','Dán bảng');
  headButtons.prepend(paste);
  headButtons.append(chooseRows);
  const drop = $('drop');
  drop.replaceChildren(icon('photo'),el('strong','Thêm ảnh'),el('small','Kéo thả nhiều ảnh hoặc nhấn Ctrl + V'));
  drop.setAttribute('aria-label','Thêm ảnh sản phẩm');
  const advanced = $('v220Advanced');
  advanced.querySelector('summary').textContent = 'Công cụ khác';
  advanced.prepend(advanced.querySelector('summary'),options,head.querySelector('.v220-sort'));
  advanced.append($('addRow'));
  $('addRow').textContent='Thêm dòng trống';
  const privateTotals = items.querySelector('.v218-total');
  privateTotals.querySelector(':scope > span').textContent = 'Số lượng';
  afterRows.after(privateTotals,advanced);
  const toolbar = el('div',undefined,'pricing-rail');
  const railTitle = el('strong','Giá bán');
  const choices = el('div',undefined,'price-options');
  choices.setAttribute('role','group');
  choices.setAttribute('aria-label','Chọn cách tính giá bán');
  const config = el('button','Tùy chỉnh','btn');
  config.id = 'priceSettings';
  config.type = 'button';
  config.setAttribute('aria-expanded','false');
  label(config,'sliders','Tùy chỉnh');
  config.onclick = () => {
    const open = priceBar.classList.toggle('show-rule');
    config.setAttribute('aria-expanded',String(open));
  };
  priceBar.before(toolbar);
  toolbar.append(railTitle,choices,config);
  const feedback = el('div','','rule-feedback');
  feedback.setAttribute('role','status');
  toolbar.after(feedback);
  // A quick rule owns only the prices it fills. Previously entered prices are never inferred as automatic.
  const preference = 'billStudio.priceRule.v24';
  let sessionRule;
  function rememberRule() {
    try {
      if (auto.checked) getRule();
      sessionRule = auto.checked ? [factor.value,custom.value,round.value] : null;
      if (!sessionRule) localStorage.removeItem(preference);
      else localStorage.setItem(preference, JSON.stringify(sessionRule));
    } catch {}
  }
  function loadRule() {
    try {
      const saved = sessionRule === undefined ? JSON.parse(localStorage.getItem(preference)) : sessionRule;
      if (!Array.isArray(saved) || saved.length!==3) return;
      const [preset,number,step]=saved;
      if (![...factor.options].some(o=>o.value===preset) || ![...round.options].some(o=>o.value===step)) return;
      factor.value=preset;
      custom.value=number;
      round.value=step;
      custom.hidden=!['custom','markup'].includes(preset);
      custom.placeholder=preset==='markup'?'VD 30':'VD 1,8';
      getRule();
      auto.checked=true;
    } catch {auto.checked=false;factor.value='3';custom.hidden=true;round.value='down1000'}
  }
  function applyQuickRule(value) {
    if (!editable() || priceMode.value !== 'manual') return;
    if (value==='manual') {
      switchBands(false);
      auto.checked=false;
      rememberRule();
      refresh();
      return;
    }
    if (value) {
      factor.value = value;
      custom.hidden = true;
    }
    let rule;
    try { rule=getRule() } catch(error) {toast(error.message);return}
    switchBands(false);
    auto.checked=true;
    rememberRule();
    let changed=0, invalid=0;
    const next=rows.map(r=>{
      if (r.comboId || r.manualZero || !r.cost || (selected.size&&!selected.has(r.id))) return r;
      if (!ownPrice(r)) return r;
      if (r.priceFactor===rule.value && r.priceRound===rule.round) return r;
      try {
        const n=pricing.attach(r,rule.value,rule.round);
        untieBand(n);
        n.entryRule=true;
        changed++;
        return n;
      } catch {invalid++;return r}
    });
    if(changed) window.billStudioV214Commit({rows:next},[...selected]);
    refresh();
    if (invalid) toast(invalid+' dòng chưa đổi giá. Kiểm tra mức làm tròn.');
    else if (changed) toast('Đã tính giá cho '+changed+' dòng');
  }
  for (const [value,name] of [['manual','Tự nhập'],['1.5','×1,5'],['2','×2'],['3','×3']]) {
    const b=el('button',name);
    b.type='button';
    b.dataset.rule=value;
    b.onclick=()=>applyQuickRule(value);
    choices.append(b);
  }
  const applyRule = el('button','Dùng công thức','btn primary');
  applyRule.type='button';
  applyRule.id='applyRule';
  applyRule.onclick=()=>{
    applyQuickRule();
    if (auto.checked) {priceBar.classList.remove('show-rule');config.setAttribute('aria-expanded','false')}
  };
  priceBar.querySelector('.entry-rule').after(applyRule);
  priceBar.querySelector('strong').textContent='Cách tính';

  // Group 0 is the fallback. Each lower bound belongs to exactly one interval.
  const tierKey='billStudio.priceBands.v1';
  const moneyLimit=999999999999;
  const storageRead=(key)=>{try{return JSON.parse(localStorage.getItem(key))}catch{return null}};
  function writeLocal(key,value) {
    try{localStorage.setItem(key,JSON.stringify(value));return true}catch{return false}
  }
  const cleanName=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/đ/g,'d').replace(/[^a-z0-9]+/g,' ').trim();
  const sampleBands=()=>[
    [0,'times','4'],[10000,'times','3'],[30000,'times','2'],[100000,'plus',80000],[200000,'plus',100000]
  ].map(([from,op,value])=>({from,op,value}));
  function checkedBook(source) {
    if(!source?.groups?.length || !['none','1000','9000','99000'].includes(source.rounding))throw Error('Chưa chọn cách làm tròn.');
    const seen=new Set();
    const groups=source.groups.map((g,i)=>{
      const name=i?String(g.name||'').trim():'Tất cả sản phẩm';
      if(!cleanName(name)||seen.has(cleanName(name)))throw Error('Mỗi nhóm cần một tên riêng.');
      seen.add(cleanName(name));
      if(!g.bands?.length)throw Error('Thiếu khoảng vốn cho '+name);
      let last=-1;
      const bands=g.bands.map((b,j)=>{
        try{
          const from=vndValue(String(b.from));
          if((!j&&from!==0)||from<=last)throw Error('Mốc đầu bằng 0, các mốc tiếp theo phải tăng dần.');
          last=from;
          if(!['times','plus'].includes(b.op))throw Error('Chọn công thức.');
          const value=b.op==='times'?pricing.factor(b.value).value:vndValue(String(b.value));
          if(b.op==='plus' && from+value>moneyLimit)throw Error('Giá vượt giới hạn.');
          return {from,op:b.op,value};
        }catch(error){throw Error(name+' · Khoảng '+(j+1)+' · '+error.message)}
      });
      const keys=(g.words||name).split(',').map(cleanName).filter(Boolean);
      return {name,words:String(g.words||''),keys,bands};
    });
    return {groups,rounding:source.rounding};
  }
  let bands=null, bandMode=false;
  const savedBands=storageRead(tierKey);
  if(savedBands)try{bands=checkedBook(savedBands.book);bandMode=!!savedBands.active}catch{}
  function switchBands(active){
    bandMode=!!active&&!!bands;
    if(bands)return writeLocal(tierKey,{book:bands,active:bandMode});
    return true;
  }
  function groupFor(row,book=bands) {
    if(!book)return null;
    if(row.bandGroup) return book.groups.find(g=>g.name===row.bandGroup)||book.groups[0];
    const words=' '+cleanName([row.name,row.skuSnapshot].filter(Boolean).join(' '))+' ';
    let best=book.groups[0],length=0;
    for(let i=1;i<book.groups.length;i++)for(const keyword of book.groups[i].keys)
      if(keyword.length>length && words.includes(' '+keyword+' ')){best=book.groups[i];length=keyword.length}
    return best;
  }
  function quote(row,book=bands) {
    const cost=row.cost;
    if(!book||validCost(cost)===null)throw Error('Nhập giá vốn trước.');
    const group=groupFor(row,book);
    const band=group.bands.findLast(b=>b.from<=cost);
    let price=band.op==='times'?pricing.calculate(cost,band.value,'none'):cost+band.value;
    const step=book.rounding==='99000'?100000:book.rounding==='9000'?10000:1000;
    const end=book.rounding==='99000'?99000:book.rounding==='9000'?9000:0;
    if(book.rounding!=='none')price=Math.ceil((price-end)/step)*step+end;
    if(validCost(price)===null)throw Error('Giá bán vượt giới hạn.');
    const label=band.op==='times'?multiplier(band.value):'+ '+money(band.value);
    return {cost,price,label,group:group.name};
  }
  function tieBand(r,book=bands) {
    const link=quote(r,book);
    link.source=cleanName((r.name||'')+' '+(r.skuSnapshot||''));
    pricing.clear(r);
    delete r.entryRule;
    delete r.bandError;
    r.bandLink=link;
    r.price=link.price;
    return r;
  }
  function untieBand(r){delete r.bandLink;delete r.bandError}
  function ownPrice(r){
    return !r.manualZero&&!r.comboId&&(
      (!r.price&&!r.priceFactor)||(r.bandLink?.price===r.price&&!r.bandLink?.add)||!!(r.entryRule&&pricing.metadata(r).priceFactor));
  }
  function refreshBand(r) {
    if(!r.bandLink&&r.bandError&&(r.cost==null||r.priceFactor||r.price||r.manualZero))delete r.bandError;
    if(!r.bandLink||$('stockCommit').value)return;
    if(r.price!==r.bandLink.price||r.manualZero||r.comboId||r.priceFactor){untieBand(r);return}
    const renamed=r.bandLink.source!==undefined&&r.bandLink.source!==cleanName((r.name||'')+' '+(r.skuSnapshot||''));
    if(r.cost===r.bandLink.cost&&(!renamed||r.bandLink.add||!bands||groupFor(r)?.name===r.bandLink.group)) {delete r.bandError;return}
    try{
      if(r.bandLink.add){r.bandLink=plusQuote(r,r.bandLink.add);r.price=r.bandLink.price;delete r.bandError}
      else if(!bands)throw Error('Cần cài lại khoảng vốn trên máy này.');
      else tieBand(r)
    }catch(error){r.bandError=error.message}
  }
  const oldUnresolved=pricing.unresolved;
  pricing.unresolved=rr=>[...oldUnresolved(rr),...rr.filter(r=>r.qty>0&&r.bandError)];
  function repriceByBand(book){
    let count=0;
    const next=rows.map(r=>{
      if((selected.size&&!selected.has(r.id))||r.cost==null||!ownPrice(r))return r;
      const n=tieBand({...r},book);
      if(r.price!==n.price||!r.bandLink||r.bandLink.group!==n.bandLink.group||r.bandLink.label!==n.bandLink.label)count++;
      return n;
    });
    return {rows:next,count};
  }
  function activateBands(book){
    if(!editable()||priceMode.value!=='manual')throw Error('Chọn Giữ giá đã nhập trên bill nháp để áp dụng.');
    const plan=repriceByBand(book);
    bands=book;
    auto.checked=false;
    rememberRule();
    const stored=switchBands(true);
    if(plan.count)window.billStudioV214Commit(plan,[...selected]);
    refresh();
    toast(stored?('Đã áp dụng khoảng vốn · '+plan.count+' dòng thay đổi'):'Trình duyệt chặn lưu. Công thức chỉ dùng trong tab này.');
  }
  const rangeToggle=el('button','Theo khoảng vốn');
  rangeToggle.type='button';rangeToggle.id='useBands';
  rangeToggle.onclick=()=>{
    if(!bands||bandMode)return editBands();
    try{activateBands(bands)}catch(e){toast(e.message)}
  };
  choices.append(rangeToggle);
  const bandEdit=el('button','Cài khoảng vốn','btn');
  bandEdit.id='editBands';bandEdit.type='button';bandEdit.onclick=()=>editBands();
  toolbar.insertBefore(bandEdit,config);
  const bandDlg=el('dialog',undefined,'bands-dialog');
  bandDlg.id='bandsDialog';bandDlg.setAttribute('aria-labelledby','bandsTitle');
  bandDlg.innerHTML=[
    '<div class="heading"><h2 id="bandsTitle">Giá bán theo khoảng vốn</h2><button type="button" class="btn" id="cancelBands" aria-label="Đóng">×</button></div>',
    '<div class="bands-scroll"><div class="band-tabs"></div><div id="bandGroupFields"><label>Tên nhóm<input id="bandGroupName" maxlength="48" placeholder="Ví dụ Patch"></label><label>Từ khóa trong tên hoặc SKU<input id="bandKeywords" placeholder="patch, huy hiệu"></label><button class="btn" id="removeGroup">Bỏ nhóm</button></div>',
    '<p class="band-guide"></p><div id="bandTable"></div><div class="band-tools"><button class="btn" id="addBand">＋ Thêm khoảng</button><button class="btn" id="sampleBands">Dùng 5 khoảng mẫu</button></div>',
    '<label class="band-round">Làm tròn giá mỗi sản phẩm<select id="bandRound"><option value="none">Giữ đúng công thức</option><option value="1000">Lên nghìn đồng</option><option value="9000">Lên đuôi 9.000đ</option><option value="99000">Lên đuôi 99.000đ</option></select></label>',
    '<div class="band-test"><label>Thử vốn (đ)<input id="tryCost" inputmode="numeric" value="120.000"></label><div><small>Giá bán</small><strong id="tryPrice"></strong></div><div><small>Lãi gộp / SP</small><strong id="tryProfit"></strong></div></div></div>',
    '<div class="band-foot"><div><div id="bandsError" role="alert"></div><div id="bandWarning" role="status"></div><small id="bandScope"></small></div><button class="btn primary" id="saveBands">Lưu & áp dụng</button></div>'
  ].join('');
  document.body.append(bandDlg);
  const bandTable=$('bandTable'), tabList=bandDlg.querySelector('.band-tabs');
  let work=null, groupAt=0;
  function updateTrials(){
    work.rounding=$('bandRound').value;
    const group=work.groups[groupAt];
    [...bandTable.children].forEach((row,i)=>{
      let label='Không giới hạn';
      if(i+1<group.bands.length)try{label='Dưới '+money(vndValue(String(group.bands[i+1].from)))}catch{label='Chờ mốc tiếp theo'}
      setText(row.querySelector('.band-upper'),label);
    });
    let book;
    try{
      book=checkedBook(work);
      $('bandsError').textContent='';
      $('saveBands').disabled=!editable()||priceMode.value!=='manual';
    }catch(e){
      const empty=group.bands.find(b=>b.from===''||b.value==='');
      const start=groupAt===0&&work.groups.length===1&&group.bands.length===1&&empty?.value==='';
      $('bandsError').textContent=start?'':empty?'Điền mốc vốn và '+(empty.op==='times'?'hệ số nhân.':'số tiền lãi.') : e.message;
      $('saveBands').disabled=true;
    }
    const warnings=[];
    for(const node of bandTable.querySelectorAll('.band-break'))node.remove();
    if(book)for(const [i,g] of book.groups.entries()){
      for(const [j,b] of g.bands.entries()){
        if(!j)continue;
        try{
          const last=quote({cost:b.from-1,bandGroup:g.name},book).price;
          const next=quote({cost:b.from,bandGroup:g.name},book).price;
          if(next>=last)continue;
          warnings.push(i);
          if(i===groupAt) {
            const note=el('div','Tại mốc '+money(b.from)+', giá bán giảm từ '+money(last)+' xuống '+money(next)+'.','band-break');
            bandTable.children[j].append(note);
          }
        }catch(e){$('bandsError').textContent=g.name+' · '+e.message;$('saveBands').disabled=true}
      }
    }
    for(let j=0;j<work.groups.length;j++)tabList.children[j].classList.toggle('warn-group',warnings.includes(j));
    $('bandWarning').textContent=warnings.length?'Có '+warnings.length+' mốc vốn tăng nhưng giá bán giảm. Kiểm tra các dòng màu vàng trước khi lưu.':'';
    try{
      if(!book)throw Error();
      const cost=vndValue($('tryCost').value);
      const p=quote({cost,bandGroup:book.groups[groupAt].name},book);
      $('tryPrice').textContent=money(p.price);
      $('tryProfit').textContent=money(p.price-cost);
    }catch{$('tryPrice').textContent='—';$('tryProfit').textContent='—'}
  }
  function drawBands(){
    const group=work.groups[groupAt];
    tabList.replaceChildren();
    work.groups.forEach((g,i)=>{
      const btn=el('button',i?g.name||'Nhóm mới':'Mặc định','btn');
      btn.setAttribute('aria-pressed',String(groupAt===i));
      btn.onclick=()=>{groupAt=i;drawBands()};
      tabList.append(btn);
    });
    const addGroup=el('button','＋ Nhóm hàng','btn');addGroup.id='addBandGroup';
    addGroup.onclick=()=>{
      groupAt=work.groups.length;
      work.groups.push({name:'',words:'',bands:[{from:0,op:'plus',value:''}]});
      drawBands();$('bandGroupName').focus();
    };
    tabList.append(addGroup);
    $('bandGroupFields').hidden=!groupAt;
    $('bandGroupName').value=group.name;$('bandKeywords').value=group.words||'';
    $('bandGroupName').oninput=e=>{group.name=e.target.value;tabList.children[groupAt].textContent=group.name||'Nhóm mới';updateTrials()};
    $('bandKeywords').oninput=e=>{group.words=e.target.value;updateTrials()};
    $('removeGroup').onclick=()=>{if(!groupAt)return;work.groups.splice(groupAt,1);groupAt=0;drawBands()};
    $('bandRound').value=work.rounding;
    bandDlg.querySelector('.band-guide').textContent=groupAt?
      'Tách từ khóa bằng dấu phẩy. Nếu để trống, dùng tên nhóm. Từ khớp dài nhất được ưu tiên.':
      'Nhập mốc bắt đầu của mỗi khoảng, ví dụ 100k. Khoảng sau bắt đầu ngay khi khoảng trước kết thúc. Dùng cho sản phẩm chưa có nhóm riêng.';
    bandTable.replaceChildren();
    group.bands.forEach((b,i)=>{
      const node=el('div',undefined,'band-row');
      node.innerHTML='<label>Vốn từ (đ)<input class="band-lower" inputmode="numeric" placeholder="100.000"><small class="band-upper"></small></label><label>Công thức<select class="band-op"><option value="times">Nhân hệ số</option><option value="plus">Cộng tiền lãi</option></select></label><label><span></span><input class="band-value"></label><button class="btn remove-band" aria-label="Xóa khoảng '+(i+1)+'">×</button>';
      const start=node.querySelector('.band-lower'),op=node.querySelector('select'),v=node.querySelector('.band-value');
      const amount=()=>b.op==='plus';
      const displayMoney=x=>{try{return fmt(vndValue(String(x)))}catch{return x}};
      function valueLabel(){
        v.previousElementSibling.textContent=amount()?'Lãi thêm (đ)':'Hệ số nhân';
        v.inputMode=amount()?'numeric':'decimal';
        v.placeholder=amount()?'50.000':'1,5';
        v.value=amount()?displayMoney(b.value):String(b.value).replace('.',',');
      }
      start.value=displayMoney(b.from);start.readOnly=i===0;
      op.value=b.op;valueLabel();
      start.oninput=()=>{b.from=start.value;updateTrials()};
      start.onblur=()=>{start.value=displayMoney(start.value)};
      op.onchange=()=>{b.op=op.value;b.value='';valueLabel();updateTrials();v.focus()};
      v.oninput=()=>{b.value=v.value;updateTrials()};
      v.onblur=()=>{if(amount())v.value=displayMoney(v.value)};
      const remove=node.querySelector('button');remove.disabled=group.bands.length===1;
      remove.onclick=()=>{group.bands.splice(i,1);group.bands[0].from=0;drawBands()};
      bandTable.append(node);
    });
    updateTrials();
  }
  $('addBand').onclick=()=>{
    work.groups[groupAt].bands.push({from:'',op:'times',value:''});
    drawBands();bandTable.lastElementChild.querySelector('input').focus();
  };
  $('sampleBands').onclick=()=>{work.groups[groupAt].bands=sampleBands();drawBands()};
  $('tryCost').oninput=$('bandRound').onchange=updateTrials;
  $('cancelBands').onclick=()=>bandDlg.close();
  $('saveBands').onclick=()=>{
    try{activateBands(checkedBook(work));bandDlg.close()}catch(e){$('bandsError').textContent=e.message}
  };
  function editBands(){
    work=bands?JSON.parse(JSON.stringify(bands)):{rounding:'none',groups:[{name:'Tất cả sản phẩm',words:'',bands:[{from:0,op:'times',value:''}]}]};
    groupAt=0;
    $('bandScope').textContent=(selected.size?'Áp dụng cho các dòng đã chọn':'Áp dụng cho đơn đang nhập')+' và các lần nhập mới trên máy này. Giữ giá nhập tay.';
    drawBands();
    bandDlg.showModal();
    if(!bands)bandTable.querySelector('.band-value').focus();
  }


  loadRule();
  if(bandMode)auto.checked=false;
  // Move existing controls, so the same totals feed the preview, PNG, payment ledger and inventory.
  const customerField=$('customer').closest('.field');
  const contact=el('div',undefined,'customer-line');
  const contactBar=el('div',undefined,'contact-bar');
  const buyer=$('customer'),buyerRef=$('customerRef'),pick=$('pickCustomer'),saveBuyer=$('saveCustomerFromBill');
  const clearBuyer=action('',()=>{setBuyer(null);buyer.focus()});
  clearBuyer.id='clearBuyer';
  clearBuyer.className='contact-btn';
  clearBuyer.setAttribute('aria-label','Bỏ khách khỏi bill');
  clearBuyer.title='Bỏ khách khỏi bill';
  label(clearBuyer,'close');
  const findBuyer=el('div',undefined,'book-search');
  findBuyer.append(icon('search'),buyer,clearBuyer);
  label(pick,'people','Danh bạ');
  pick.className=saveBuyer.className='contact-btn';
  contactBar.append(customerField.querySelector('label'),pick,saveBuyer);
  customerField.append(findBuyer);
  contact.append(contactBar,customerField);
  const chosenBuyer=el('div',undefined,'chosen-buyer');
  chosenBuyer.id='chosenBuyer';chosenBuyer.hidden=true;
  contact.append(chosenBuyer);
  const account = fold('Cửa hàng, ngày & mã đơn',shopFields,$('v220OrderMeta'));
  const settle = el('div',undefined,'settle');
  const heading=el('h2','Thanh toán');
  const jump = el('button','Thanh toán ↓','btn');
  jump.type='button';jump.id='toPayment';
  jump.onclick=()=>checkout.scrollIntoView({block:'start'});
  title.querySelector('.actions').append(jump);
  const receipt = summary.querySelector('.summary');
  const noteField = $('note').closest('.field');
  const advancedCost = fold('Vốn, chi phí & lợi nhuận');
  let profitLine = $('v223SummaryCost').closest('.sumline');
  while(profitLine) {
    const next = profitLine.nextElementSibling;
    advancedCost.append(profitLine);
    profitLine=next;
  }
  const notePanel=fold('Ghi chú trên bill', noteField);
  const checkActions=el('div',undefined,'checkout-actions');
  label($('preview'),'print','Xem trước');
  label($('export'),'export','Xuất ảnh PNG');
  checkActions.append($('preview'),$('export'));
  const stock=summary.querySelector('.stock-order-actions');
  const stockFold=fold('Xác nhận đơn & kho',stock);
  settle.append(paymentFields,payment);
  info.replaceChildren(heading,contact,account,$('customerRef'));
  summary.replaceChildren(receipt,settle,notePanel,checkActions,advancedCost,stockFold);
  checkout.id='checkout';
  buyer.placeholder='Nhập tên hoặc số điện thoại';
  $('customer').autocomplete='off';
  $('note').rows=2;
  const mobileHome=el('button','Sản phẩm ↑','btn');
  mobileHome.id='toLines';mobileHome.type='button';
  mobileHome.onclick=()=>items.scrollIntoView({block:'start'});
  heading.append(mobileHome);
  const mobileJump = el('button','Thanh toán','btn primary');
  mobileJump.id='mobilePayment';mobileJump.type='button';
  mobileJump.onclick=jump.onclick;
  $('mobileExport').before(mobileJump);
  const simpleRows=el('button','Chi tiết dòng','btn');
  simpleRows.type='button';
  simpleRows.id='lineDetail';
  simpleRows.setAttribute('aria-pressed','false');
  simpleRows.onclick=()=>{
    const open=items.classList.toggle('show-details');
    simpleRows.setAttribute('aria-pressed',String(open));
    simpleRows.textContent=open?'Thu gọn':'Chi tiết dòng';
  };
  afterRows.append(simpleRows);
  const notice=el('button','','missing-price');
  notice.type='button';
  notice.onclick=()=>{
    const index = rows.findIndex(needsPrice);
    const field = body.children[index]?.cells[3].querySelector('input');
    field?.scrollIntoView({block:'center'});
    selectInput(field);
  };
  checkActions.before(notice);
  const needsPrice = r => !r.price && !r.manualZero && r.qty>0 && !r.comboId && (r.image || r.name.trim() || r.cost>0);
  const mobileBar = document.querySelector('.mobilebar');
  if(typeof IntersectionObserver==='function'){
    new IntersectionObserver(entries=>{
      const paying=entries[0].isIntersecting;
      mobileBar.classList.toggle('paying',paying);
      mobileJump.textContent=paying?'Sản phẩm ↑':'Thanh toán ↓';
      mobileJump.onclick=paying?mobileHome.onclick:jump.onclick;
    }).observe(heading);
  }
  function syncDesk(frozen,book,rule,failed,warning) {
    const canEdit = editable() && !book;
    if (selected.size) items.classList.add('pick-mode');
    const selecting=items.classList.contains('pick-mode');
    chooseRows.setAttribute('aria-pressed',String(selecting));
    setText(chooseRows,selecting?'Xong':'Chọn nhiều');
    setText(tally,' · '+$('v218TotalQty').textContent);
    const current=auto.checked&&rule ? rule.value : 'manual';
    for(const b of choices.children) {
      b.disabled=!canEdit;
      b.setAttribute('aria-pressed',String(!book&&!frozen&&b.dataset.rule===current));
    }
    config.classList.toggle('custom-active',current!=='manual'&&!['1.5','2','3'].includes(current));
    const status = frozen ? 'Đơn đã xác nhận' : book ? priceMode.selectedOptions[0].textContent :
      warning || (failed ? 'Có giá chưa thể làm tròn. Mở Tùy chỉnh để đổi mức làm tròn.' :
      auto.checked ? 'Vốn '+multiplier(rule.value)+' · '+round.selectedOptions[0].textContent+' · Giữ giá nhập tay' : '');
    setText(feedback,status);
    feedback.hidden=!status;
    feedback.classList.toggle('error',!!warning||!!failed);
    config.disabled=frozen;
    applyRule.disabled=!canEdit||!rule;
    paste.disabled=!editable();
    const missing=rows.filter(needsPrice).length;
    notice.hidden=frozen||!missing;
    setText(notice,missing+' dòng chưa có giá bán · Kiểm tra');
    const note = $('note').value.trim();
    setText(notePanel.querySelector('summary'),note?'Ghi chú · '+note.slice(0,32)+(note.length>32?'…':''):'Ghi chú trên bill');
    summary.classList.toggle('has-discount',!!num($('discount').value));
    setText(stockFold.querySelector('summary'), frozen?'Đã xác nhận · Xem kho':'Xác nhận đơn & kho');
    if (book && !options.open) { advanced.open=true; options.open=true }
    refreshExtras(canEdit,rule,book,frozen);
    for (let i=0;i<rows.length;i++) {
      const tr=body.children[i],r=rows[i];
      if(!tr)continue;
      if (!tr.dataset.desk) {
        tr.dataset.desk='yes';
        const remove=tr.querySelector('.del');
        if(remove) label(remove,'trash');
        const count=tr.cells[5], qty=count.querySelector('input');
        for(const delta of [-1,1]){
          const btn=el('button',delta===1?'+':'−','qty-step');
          btn.type='button';
          btn.setAttribute('aria-label',delta===1?'Tăng số lượng':'Giảm số lượng');
          btn.onclick=()=>{
            if(!editable()||!rows.includes(r))return;
            qty.value=String(Math.max(1,Math.min(999999,r.qty+delta)));
            qty.dispatchEvent(new Event('input',{bubbles:true}));
          };
          if(delta<0)qty.before(btn);else qty.after(btn);
        }
        const copy=el('button','Nhân đôi','clone-one');
        copy.type='button';
        copy.onclick=()=>{
          if(!editable()||!rows.includes(r)||r.comboId)return;
          const next=rows.slice();
          next.splice(rows.indexOf(r)+1,0,{...r,id:nextId++});
          window.billStudioV214Commit({rows:next},[...selected]);
          selectInput(body.children[next.indexOf(r)+1].cells[2].querySelector('input'));
        };
        tr.querySelector('.rowtools').append(copy);
      }
      const amount=tr.cells[6];
      let profit=amount.querySelector('.short-profit');
      if(!profit){profit=el('span','','short-profit');amount.append(profit)}
      setText(profit,r.cost==null||!r.price?'':$('line-profit-'+r.id).textContent);
      profit.classList.toggle('loss',r.cost>r.price);
      tr.classList.toggle('priced-by-rule',!!(r.priceFactor||r.bandLink));
      priceDetails(r,tr,canEdit);
      tr.classList.toggle('waiting-price',!!needsPrice(r));
      const [less,more] = tr.querySelectorAll('.qty-step');
      less.disabled=!editable()||r.qty<=1;
      more.disabled=!editable()||r.qty>=999999;
      tr.querySelector('.clone-one').disabled=!editable()||!!r.comboId;
    }
  }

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
    if(editable()&&priceMode.value==='manual'&&bandMode&&r.cost!=null&&ownPrice(r)&&!r.bandLink){
      try{tieBand(r)}catch(error){r.bandError=error.message}
      return;
    }
    if (!editable() || !auto.checked || priceMode.value !== 'manual' || !blankPrice(r)) return;
    try {
      const rule = getRule();
      Object.assign(r, pricing.attach(r, rule.value, rule.round),{entryRule:true});
    } catch { /* Partial input may not round safely. Display the reason next to the field. */ }
  }
  function reset() {
    auto.checked = false;
    loadRule();
    if(bandMode)auto.checked=false;
    quickLine.value='';
    items.classList.remove('pick-mode');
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
      untieBand(r);
      delete r.entryRule;
      delete r.manualZero;
      update();
      const tr=body.children[rows.indexOf(r)];
      if(r.image && advancePhoto(tr))return;
      selectInput(tr?.cells[5].querySelector('input'));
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
        button.append(el('small','Lãi '+money(amount-cost)),el('b',fmt(amount)));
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
    syncBuyer();
    const frozen = !!$('stockCommit').value, book = priceMode.value !== 'manual';
    if (frozen || book) auto.checked = false;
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
    syncDesk(frozen,book,rule,failed,warning);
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
    if (node === auto) {switchBands(false);rememberRule()}
    if ($('productDialog').open) refreshProduct();
  });
  const previousUpdate = update;
  update = function() {
    for(const [i,r] of rows.entries()){
      if(!r.bandLink&&!r.bandError)continue;
      refreshBand(r);
      const tr=body.children[i];
      if(r.bandLink&&tr){
        const f=tr.cells[3].querySelector('input');
        if(!f.dataset.thousands)f.value=fmt(r.price);
        tr.cells[6].querySelector('.amount').textContent=money(r.price*r.qty);
      }
    }
    previousUpdate(); refresh();
  };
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
    productBox.querySelector('.product-band')?.remove();
    if(bands&&getCost())try{
      const q=quote({cost:getCost(),name:$('pName')?.value||''});
      const b=el('button','Theo khoảng · '+money(q.price),'product-band');
      b.type='button';b.onclick=()=>{$('pPrice').value=fmt(q.price);selectInput($('pPrice'))};
      productBox.prepend(b);
    }catch{}
  }
  const previousEditProduct = editProduct;
  editProduct = function(p) { previousEditProduct(p); refreshProduct() };
  $('productDialog').addEventListener('input',refreshProduct);


  // Only retrieve completed orders. Keep a compact in-memory index, never their images.
  let saleIndex=new Map(), historyEpoch=0, historyBill='';
  const historyKeys=r=>[
    r.productId?'id:'+r.productId:'',
    r.skuSnapshot?'sku:'+norm(r.skuSnapshot):'',
    r.name?'name:'+norm(r.name):''
  ].filter(Boolean);
  async function loadSales() {
    const epoch=++historyEpoch, current=activeId;
    historyBill=current;saleIndex=new Map();recentCustomers=new Map();
    const catalogCopy=catalog.filter(m=>m.id!==current).sort((a,b)=>b.updated.localeCompare(a.updated));
    const index=new Map(),recency=new Map();
    try {
      for(let i=0;i<catalogCopy.length;i+=6) {
        const batch=await Promise.all(catalogCopy.slice(i,i+6).map(m=>getRecord('bill:'+m.id)));
        if(current!==activeId||epoch!==historyEpoch)return;
        for(const d of batch) {
          const f=d?.fields;
          if(f?.customerRef&&!recency.has(f.customerRef)&&d.rows.some(r=>r.name||r.image||r.price||r.qty!==1))recency.set(f.customerRef,recency.size);
          if(!f||(!f.stockCommit&&!['paid','sent'].includes(f.orderStatus)))continue;
          for(const r of d.rows){
            if(!r.price||!r.qty||r.comboId)continue;
            const rec={date:String(f.date||d.updated||'').slice(0,10),cost:r.cost,price:r.price,ref:f.customerRef,customer:norm(f.customer||''),sku:norm(r.skuSnapshot||''),product:r.productId};
            for(const key of historyKeys(r)){
              if(!index.has(key))index.set(key,[]);
              index.get(key).push(rec);
            }
          }
        }
      }
      for(const list of index.values())list.sort((a,b)=>b.date.localeCompare(a.date));
      saleIndex=index;recentCustomers=recency;
      if(bookPage==='list')renderDirectory();
      if(catalogCopy.length)refresh();
    }catch{ /* A bill being removed must not interrupt checkout. */ }
  }
  function priceHistory(r,host) {
    const key=historyKeys(r).find(k=>saleIndex.has(k));
    const sales=key?saleIndex.get(key).filter(x=>
      (!r.skuSnapshot||!x.sku||x.sku===norm(r.skuSnapshot)) &&
      (!r.productId||!x.product||r.productId===x.product)):null;
    if(!sales?.length||r.comboId){host.hidden=true;return}
    const prev=sales[0], buyer=norm($('customer').value),ref=$('customerRef').value;
    const counts=new Map();
    for(const x of sales) {
      if(!(ref&&x.ref?x.ref===ref:buyer&&x.customer===buyer))continue;
      counts.set(x.price,1+(counts.get(x.price)||0));
    }
    const frequent=[...counts].sort((a,b)=>b[1]-a[1])[0]?.[0];
    const warn=prev.cost!=null&&r.cost>prev.cost&&r.price===prev.price;
    host.hidden=false;
    const signature=JSON.stringify([prev.price,prev.cost,frequent,warn,editable()]);
    if(host.dataset.key===signature)return;
    host.dataset.key=signature;
    host.replaceChildren();
    const use=(label,price)=>{
      const pick=el('button',label+' '+money(price));
      pick.type='button';pick.disabled=!editable();
      pick.onclick=()=>{
        if(!editable()||!rows.includes(r))return;
        const n={...r,price};
        pricing.clear(n);untieBand(n);delete n.manualZero;delete n.entryRule;
        window.billStudioV214Commit({rows:rows.map(x=>x===r?n:x)},[...selected]);
      };
      host.append(pick);
    };
    use('Lần trước',prev.price);
    if(frequent)use('Khách này',frequent);
    if(prev.cost!=null)host.append(el('small','Vốn cũ '+money(prev.cost)));
    if(warn)host.append(el('strong','Vốn tăng, giá bán chưa đổi'));
  }
  function plusQuote(r,add) {
    if(validCost(r.cost)===null)throw Error('Thiếu giá vốn.');
    if(validCost(r.cost+add)===null)throw Error('Giá vượt giới hạn.');
    return {cost:r.cost,price:r.cost+add,group:'',add,label:'+ '+money(add)};
  }
  function priceDetails(r,tr,canEdit) {
    const cell=tr.cells[3], name=tr.cells[2];
    if(!tr.querySelector('.band-tag')){
      const badge=el('button','','band-tag');
      badge.type='button';
      badge.title='Xem công thức. Nhập giá bán trực tiếp để bỏ liên kết.';
      badge.onclick=()=>{if(!r.bandLink?.add)editBands();else selectInput(cell.querySelector('input'))};
      const more=el('div',undefined,'more-prices');
      cell.append(badge,more);
      const past=el('div',undefined,'sale-history');
      const group=el('select',undefined,'row-group');
      group.setAttribute('aria-label','Nhóm giá sản phẩm');
      group.onchange=()=>{
        if(!editable()||r.comboId)return;
        const n={...r,bandGroup:group.value};
        if(ownPrice(n)&&n.cost!=null&&(bandMode||n.bandLink)){
          try{tieBand(n)}catch(e){toast(e.message);return}
        }
        window.billStudioV214Commit({rows:rows.map(x=>x===r?n:x)},[...selected]);
      };
      name.append(group,past);
    }
    const group=name.querySelector('.row-group');
    group.hidden=!(bands?.groups.length>1)||!!r.comboId;
    if(!group.hidden){
      const groupKey=JSON.stringify(bands.groups.map(x=>x.name));
      if(group.dataset.key!==groupKey){
        group.dataset.key=groupKey;
        group.replaceChildren(new Option('Tự nhận nhóm',''),...bands.groups.map(x=>new Option(x.name,x.name)));
      }
      group.value=r.bandGroup||'';group.disabled=!canEdit;
    }
    priceHistory(r,name.querySelector('.sale-history'));
    const badge=cell.querySelector('.band-tag');
    badge.hidden=!r.bandLink;
    badge.disabled=!canEdit;
    tr.classList.toggle('price-error',!!r.bandError);
    tr.classList.toggle('missing-cost',r.cost==null&&!r.comboId&&!!(r.image||r.name.trim()||r.price));
    if(r.bandLink)setText(badge,r.bandError||((r.bandLink.group&&r.bandLink.group!==bands?.groups[0].name?r.bandLink.group+' · ':'')+r.bandLink.label));
    const more=cell.querySelector('.more-prices');
    const k=[r.cost,r.price,canEdit,r.comboId,bands?.rounding,r.name,r.bandGroup,bandMode].join('|');
    if(more.dataset.key===k && more.book===bands)return;
    more.dataset.key=k;more.book=bands;
    more.replaceChildren();
    if(!canEdit||!r.cost||r.comboId)return;
    const pick=(q,caption)=>{
      const button=el('button');
      button.type='button';
      button.append(el('span',caption),el('b',money(q.price)),el('small','Lãi '+money(q.price-r.cost)));
      button.onclick=()=>{
        if(!editable()||!rows.includes(r))return;
        pricing.clear(r);delete r.entryRule;delete r.manualZero;delete r.bandError;
        r.bandLink=q;r.price=q.price;
        update();
        if(!(r.image&&advancePhoto(tr)))selectInput(tr.cells[5].querySelector('input'));
      };
      more.append(button);
    };
    if(bands)try{pick(quote(r),'Theo khoảng')}catch{}
    for(const n of [30000,80000])try{pick(plusQuote(r,n),'+'+(n/1000)+'k')}catch{}
  }

  const unit=el('input');unit.type='checkbox';unit.id='thousandMode';
  unit.checked=storageRead('billStudio.quickThousands')===true;
  const unitLabel=el('label',undefined,'unit-switch');
  unitLabel.append(unit,document.createTextNode('Nhập nghìn đ'));
  unitLabel.title='Trong ô vốn VNĐ và giá bán, nhập 120 để ghi 120.000đ. Dán bảng dùng VNĐ hoặc hậu tố k.';
  const quickLine=el('input');quickLine.id='oneLine';quickLine.setAttribute('aria-label','Nhập nhanh một sản phẩm');
  quickLine.placeholder='Áo Bayern 120k 2c';quickLine.autocomplete='off';
  const quickWrap=el('div',undefined,'one-line');
  const quickAdd=el('button','Thêm','btn');quickAdd.id='addOneLine';quickAdd.type='button';
  quickWrap.append(quickLine,quickAdd,unitLabel);
  extrasBar.after(quickWrap);
  unit.onchange=()=>{
    writeLocal('billStudio.quickThousands',unit.checked);refresh();
    toast(unit.checked?'Vốn và giá bán · 120 = 120.000đ':'Nhập vốn và giá bán theo đồng');
  };
  const isUnitField=f=>unit.checked&&f.matches?.('#rows .cost-label input:not(.v211-cny),#rows .bill-price-cell input');
  function unitFocus(f){
    if(!isUnitField(f)||f.dataset.thousands)return;
    f.dataset.thousands='true';
    f.inputMode='decimal';
    if(f.value) f.value=String(num(f.value)/1000).replace('.',',');
    f.select();
  }
  document.addEventListener('focusin',e=>unitFocus(e.target));
  document.addEventListener('focusout',e=>{
    const f=e.target;
    if(!f.dataset?.thousands)return;
    delete f.dataset.thousands;f.inputMode='numeric';
    const r=locate(f);
    if(!r)return;
    f.value=f.closest('.bill-price-cell')?(r.price||r.manualZero?fmt(r.price):''):(r.cost==null?'':fmt(r.cost));
  });
  const rawInputs=new WeakMap();
  document.addEventListener('input',e=>{
    const f=e.target;
    if(!isUnitField(f)||e.isComposing)return;
    const raw=f.value.trim().replace(/\s+/g,'');
    const m=raw.match(/^(\d{1,9})(?:[,.](\d{0,3}))?k?$/i);
    const r=locate(f);
    if(!m&&raw){
      e.stopImmediatePropagation();
      const prev=f.closest('.bill-price-cell')?r?.price:r?.cost;
      f.value=prev==null?'':f.dataset.thousands?String(prev/1000).replace('.',','):fmt(prev);
      toast('Nhập số nghìn, ví dụ 120 hoặc 120,5.');
      return;
    }
    if(f.dataset.thousands)rawInputs.set(f,[raw.replace(/k$/i,''),f.selectionStart]);
    f.value=m?String(Number(m[1])*1000+Number((m[2]||'').padEnd(3,'0'))):'';
  },true);
  document.addEventListener('input',e=>{
    const f=e.target,raw=rawInputs.get(f);
    if(raw){
      rawInputs.delete(f);f.value=raw[0];
      f.setSelectionRange(raw[1],raw[1]);
    }
  });
  function splitFast(raw){
    const match=raw.trim().match(/^(.+?)\s+((?:¥\s*)?\d+(?:[.,]\d+)*(?:k|đ|₫|vnd|vnđ|¥|cny)?)(?:\s+(\d+)\s*(?:c|cái|sp|chiếc|pcs?))?$/iu);
    if(!match||(!match[3]&&!/[kđ₫¥]|vnd|vnđ|cny/i.test(match[2])))return null;
    return [match[1].trim(),match[2],match[3]||'1'];
  }
  function addFast(value,field){
    const c=splitFast(value);
    if(!c||!editable())return false;
    try{
      const cost=pastedCost(c[1],'VND'),qty=Number(c[2]);
      if(!qty||qty>999999)throw Error('Kiểm tra số lượng.');
      const target=field?locate(field):rows.find(emptyLine);
      if(field&&(target.productId||target.comboId||target.cost!=null||target.price||target.manualZero))return false;
      const n={...(target||{id:nextId,image:'',price:0}),...cost,qty,name:c[0]};
      onCost(n);
      const next=target?rows.map(x=>x===target?n:x):[...rows,n];
      if(n.bandError)throw Error(n.bandError);
      window.billStudioV214Commit({rows:next,nextId:nextId+(target?0:1)},[...selected]);
      if(!field){quickLine.value='';quickLine.focus()}
      else selectInput(n.price?body.children[next.indexOf(n)].cells[5].querySelector('input'):body.children[next.indexOf(n)].cells[3].querySelector('input'));
      return true;
    }catch(error){toast(error.message);return true}
  }
  quickAdd.onclick=()=>{if(!addFast(quickLine.value)){quickLine.focus();toast('Ví dụ Áo Bayern 120k 2c')}};
  quickLine.onkeydown=e=>{if(!e.isComposing&&e.key==='Enter'){e.preventDefault();quickAdd.click()}};

  const zoom=el('img',undefined,'photo-zoom');
  zoom.hidden=true;zoom.alt='';document.body.append(zoom);
  function hideZoom(){if(!zoom.hidden){zoom.hidden=true;zoom.removeAttribute('src')}}
  body.addEventListener('pointerover',e=>{
    const img=e.target.closest('.photo')?.querySelector('img');
    if(!img||e.pointerType==='touch'||innerWidth<760)return;
    const rect=img.getBoundingClientRect();
    zoom.src=img.src;zoom.hidden=false;
    zoom.style.left=Math.min(rect.right+12,innerWidth-326)+'px';
    zoom.style.top=Math.max(8,Math.min(rect.top-100,innerHeight-326))+'px';
  });
  body.addEventListener('pointerout',hideZoom);
  window.addEventListener('scroll',hideZoom,true);
  window.addEventListener('blur',hideZoom);

  const copyOrder=el('button','Nhân bản bill','btn');
  copyOrder.id='copyOrder';copyOrder.type='button';
  $('openBill').after(copyOrder);
  copyOrder.onclick=()=>{
    const id=$('savedBills').value;
    if(!id)return;
    guarded(async()=>{
      await saveCurrent();
      const source=await getRecord('bill:'+id);
      if(!source)throw Error('Không tìm thấy bill.');
      const d=newDraft($('shop').value);
      for(const k of ['shopLogo','paymentQR','paymentInfo','qrMode','bankBin','bankAccount','bankHolder','bankShop'])d.fields[k]=$(k).value;
      for(const k of ['customer','customerRef'])d.fields[k]=source.fields[k]||'';
      d.rows=source.rows.map(r=>({...r}));
      await persist(d);applyDraft(d);dirty=false;
      status('Đã lưu nháp trên thiết bị');
      $('savedBills').value=d.id;$('savedBills').onchange();
      items.scrollIntoView({block:'start'});
      toast('Đã tạo đơn mới. Kiểm tra khách, phí giao và giảm giá.');
    });
  };

  // Only customer-facing values are copied, including discounts and final rounding.
  function billText(){
    const t=totals(),paid=paymentState(snapshot().fields,t.grand);
    if(!t.active.length)throw Error('Chưa có sản phẩm.');
    if(t.active.some(needsPrice)||pricing.unresolved(t.active).length)throw Error('Kiểm tra các dòng thiếu giá bán trước khi gửi.');
    const lines=[$('shop').value.trim(),[$('code').value,$('date').value].filter(Boolean).join(' · '),$('customer').value.trim(),''];
    t.active.forEach((r,i)=>lines.push((i+1)+'. '+(r.name.trim()||'Sản phẩm')+' × '+r.qty+' · '+money(r.price)+' = '+money(r.price*r.qty)));
    lines.push('','Tiền hàng '+money(t.sub));
    if(t.shipping)lines.push('Phí vận chuyển '+money(t.shipping));
    if(t.baseDiscount)lines.push('Giảm giá −'+money(t.baseDiscount));
    if(t.rounding)lines.push('Làm tròn −'+money(t.rounding));
    lines.push('Tổng thanh toán '+money(t.grand));
    if(paid.paid)lines.push('Đã thu '+money(paid.paid),'Còn phải thu '+money(paid.due));
    if($('note').value.trim())lines.push($('note').value.trim());
    return lines.join('\n').trim();
  }
  const shareText=el('button','Sao chép bill','btn'),customerView=el('button','Ẩn vốn & lãi','btn');
  shareText.type=customerView.type='button';shareText.id='copyText';customerView.id='hideCosts';
  const shareBox=el('div',undefined,'checkout-actions mini-actions');shareBox.append(shareText,customerView);checkActions.after(shareBox);
  const clipboardDialog=el('dialog',undefined,'copy-dialog');
  clipboardDialog.innerHTML='<h2>Nội dung gửi khách</h2><textarea readonly aria-label="Bill dạng văn bản"></textarea><div class="actions"><button type="button" class="btn">Đóng</button><button type="button" class="btn primary">Sao chép</button></div>';
  document.body.append(clipboardDialog);
  const textArea=clipboardDialog.querySelector('textarea');
  const copyButtons=clipboardDialog.querySelectorAll('button');
  copyButtons[0].onclick=()=>clipboardDialog.close();
  async function copyText(){
    let text;
    try{text=billText()}catch(e){toast(e.message);return}
    try{
      await navigator.clipboard.writeText(text);
      if(clipboardDialog.open)clipboardDialog.close();
      toast('Đã sao chép bill để gửi khách');
    }catch{
      textArea.value=text;
      if(!clipboardDialog.open)clipboardDialog.showModal();
      selectInput(textArea);
      copyButtons[1].textContent='Chọn và sao chép';
      try{if(document.execCommand('copy')){clipboardDialog.close();toast('Đã sao chép bill')}}catch{}
    }
  }
  shareText.onclick=copyButtons[1].onclick=copyText;
  const counter=el('dialog');counter.id='counterDisplay';
  counter.setAttribute('aria-label','Đơn hàng của khách');
  document.body.append(counter);
  customerView.onclick=()=>{
    const t=totals(), paid=paymentState(snapshot().fields,t.grand);
    if(!t.active.length){toast('Chưa có sản phẩm.');return}
    if(pricing.unresolved(t.active).length){toast('Kiểm tra giá bán trước khi mở cho khách.');return}
    hideMatches();hideZoom();
    const card=el('article'),head=el('div',undefined,'heading');
    const close=el('button','Quay lại','btn');close.id='showCosts';close.onclick=()=>counter.close();
    head.append(el('h2',$('shop').value.trim()||'Đơn hàng'),close);
    card.append(head,el('p',[$('customer').value,$('date').value,$('code').value].filter(Boolean).join(' · '),'muted'));
    for(const r of t.active){
      const row=el('div',undefined,'customer-row');
      if(r.image){const img=el('img');img.src=r.image;img.alt='';row.append(img)}
      const desc=el('div');
      const pending=needsPrice(r);
      desc.append(el('b',r.name||'Sản phẩm'),el('small',r.qty+' × '+(pending?'Chờ báo giá':money(r.price))));
      row.append(desc,el('strong',pending?'—':money(r.price*r.qty)));card.append(row);
    }
    const sum=(label,amount,strong=false)=>{
      const row=el('div',undefined,'sumline'+(strong?' grand':''));
      row.append(el('span',label),el('b',money(amount)));card.append(row);
    };
    if(t.active.some(needsPrice))card.append(el('p','Đang cập nhật giá bán'));
    else {
      sum('Tiền hàng',t.sub);
      if(t.shipping)sum('Phí vận chuyển',t.shipping);
      if(t.baseDiscount)sum('Giảm giá',-t.baseDiscount);
      if(t.rounding)sum('Làm tròn',-t.rounding);
      sum('Tổng thanh toán',t.grand,true);
      if(paid.paid){sum('Đã thu',paid.paid);sum('Còn phải thu',paid.due,true)}
    }
    if($('note').value.trim())card.append(el('p',$('note').value));
    counter.replaceChildren(card);
    document.body.classList.add('customer-facing');
    counter.showModal();counter.scrollTop=0;
  };
  counter.addEventListener('close',()=>{document.body.classList.remove('customer-facing');counter.replaceChildren()});
  const costs=el('div',undefined,'private-totals');
  costs.innerHTML='<span>Tổng vốn <b></b></span><span>Lãi gộp <b></b></span>';
  advancedCost.before(costs);

  const missingCost=el('button',undefined,'missing-price');
  missingCost.type='button';missingCost.id='missingCost';
  missingCost.onclick=()=>{
    const tr=body.querySelector('.price-error')||body.querySelector('.missing-cost');
    if(tr){tr.scrollIntoView({block:'center'});selectInput(visibleCost(tr))}
  };
  notice.after(missingCost);
  let positionTimer;
  const posKey='billStudio.position.v25';
  function savePosition(){
    const f=document.activeElement;
    const tr=f?.closest?.('#rows tr');
    const r=tr&&rows[tr.sectionRowIndex];
    if(!r)return;
    writeLocal(posKey,[activeId,r.id,f.closest('td')?.cellIndex]);
  }
  document.addEventListener('focusin',e=>{
    if(e.target.matches('#rows td input:not([type=checkbox])')){
      clearTimeout(positionTimer);positionTimer=setTimeout(savePosition,160);
    }
  });
  window.addEventListener('pagehide',savePosition);
  let resumed=false;
  function refreshExtras(canEdit,rule,book,frozen){
    if(ready&&!busy&&activeId!==historyBill)loadSales();
    if(ready&&!busy&&!resumed){
      resumed=true;
      const pos=storageRead(posKey);
      if(pos?.[0]===activeId&&!frozen&&[2,3,4,5].includes(pos[2])){
        const tr=body.children[rows.findIndex(r=>r.id===pos[1])];
        if(tr)setTimeout(()=>{
          if(!tr.isConnected||document.activeElement!==document.body||document.querySelector('dialog[open]'))return;
          tr.scrollIntoView({block:'center'});
          const field=pos[2]===4?visibleCost(tr):tr.cells[pos[2]].querySelector('input');
          if(innerWidth>760)selectInput(field);
          else tr.classList.add('resume-line');
        },0);
      }
    }
    quickAdd.disabled=quickLine.disabled=!canEdit;
    rangeToggle.disabled=bandEdit.disabled=!canEdit;
    rangeToggle.setAttribute('aria-pressed',String(bandMode&&canEdit));
    setText(rangeToggle,bands?'Theo khoảng':'Theo khoảng vốn');
    rangeToggle.title=bands?'Tính giá theo các khoảng vốn đã lưu':'Cài khoảng vốn, hệ số nhân hoặc số tiền lãi';
    bandEdit.hidden=!bands;
    if(bandMode&&canEdit){
      choices.children[0].setAttribute('aria-pressed','false');
      setText(feedback,'Tự tính theo khoảng vốn · '+bands.groups.length+' bảng giá · Giữ giá nhập tay');
      feedback.hidden=false;feedback.classList.remove('error');
    }
    const errs=rows.filter(r=>r.bandError).length;
    const missing=rows.filter(r=>r.cost==null&&!r.comboId&&(r.image||r.name.trim()||r.price)).length;
    missingCost.hidden=frozen||(!errs&&!missing);
    setText(missingCost,errs?errs+' dòng cần kiểm tra công thức':missing+' dòng chưa nhập vốn · Kiểm tra');
    const sums=costs.querySelectorAll('b');
    setText(sums[0],$('v223TotalCost').textContent);
    setText(sums[1],$('v223Profit').textContent);
    items.classList.toggle('in-thousands',unit.checked);
    setText(unitLabel.lastChild,unit.checked?'120 = 120.000đ':'Nhập nghìn đ');
  }
  const keys=el('small','Alt + N thêm dòng · Alt + X xóa dòng đang nhập · Alt + S xuất ảnh','desk-keys');
  advanced.append(keys);
  $('addBottom').title='Thêm dòng · Alt + N';
  $('export').title='Xuất ảnh · Alt + S';
  document.addEventListener('keydown',event=>{
    if(!event.altKey||event.metaKey||event.ctrlKey||event.shiftKey||event.isComposing||busy||document.querySelector('dialog[open]')||document.body.classList.contains('customer-facing'))return;
    const code=event.code;
    if(code==='KeyS'){event.preventDefault();$('export').click();return}
    if(!editable())return;
    if(code==='KeyN'){event.preventDefault();addRow(true)}
    if(code==='KeyX'&&event.target.closest('#rows tr')){
      event.preventDefault();
      const r=locate(event.target);
      if(r.comboId){toast('Hãy bỏ nhóm trước khi xóa một thành phần.');return}
      const i=rows.indexOf(r);
      window.billStudioV214Commit({rows:rows.filter(x=>x!==r)},[]);
      selectInput(body.children[Math.min(i,rows.length-1)].cells[2].querySelector('input'));
    }
  });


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
  // The draft stores only its printed label and the contact ID. Notes stay in the address book.
  const book=$('customerBook'),bookDialog=$('customerDialog'),bookHome=$('customerPanel');
  const searchBook=$('customerSearch'),bookList=$('customerList');
  document.body.append(bookDialog);
  const debtPanel=bookHome.querySelector('.v21-panel');
  if(debtPanel)bookHome.append(debtPanel);
  for(const [id,key] of [['bookBack','back'],['bookClose','close'],['bookAdd','plus'],['bookEdit','pen']]){
    const btn=$(id);label(btn,key,btn.textContent);
  }
  searchBook.before(icon('search'));
  buyer.setAttribute('aria-controls','entryMatches');
  buyer.enterKeyHint='next';
  let currentBuyer='',returnBuyer='',bookPage='list',bookLimit=40,bookEpoch=0,bookSaving=false;
  let buyerSignature='',recentCustomers=new Map();
  const byId=id=>id&&extras.customers.find(c=>c.id===id);
  const digits=s=>String(s||'').replace(/\D/g,'');
  function splitBuyer(raw){
    const value=raw.trim();
    const found=value.match(/(?:^|[\s·|,;:/–—-])((?:\+?84|0)(?:[\s().-]*\d){8,10})(?=$|[\s·|,;:/–—-])/);
    if(!found)return {name:value,phone:''};
    const phone=found[1].trim();
    return {name:value.replace(phone,'').replace(/^[\s·|,;:/–—-]+|[\s·|,;:/–—-]+$/g,'').trim(),phone};
  }
  function findBuyers(value,sort='recent'){
    const q=searchable(value).replace(/\s+/g,' '),number=/^[+()\d\s.-]+$/.test(q)&&digits(q);
    const terms=q.split(/[\s·,|]+/).filter(Boolean);
    const ranked=[];
    for(const c of extras.customers){
      const name=searchable(c.name),tel=phoneKey(c.phone),label=searchable(customerLabel(c));
      let rank=0;
      if(number){
        const needle=phoneKey(q);
        const raw=digits(c.phone);
        if(tel===needle)rank=0;
        else if(tel.endsWith(needle))rank=1;
        else if(tel.includes(needle)||raw.includes(number)||('84'+tel.slice(1)).includes(number)&&tel.startsWith('0'))rank=2;
        else if(name.includes(q))rank=3;
        else continue;
      }else if(q){
        if(label===q||name===q)rank=0;
        else if(name.startsWith(q))rank=1;
        else if(terms.every(t=>label.includes(t)||(/^\d+$/.test(t)&&tel.includes(phoneKey(t)))))rank=2;
        else continue;
      }
      ranked.push({c,rank,recent:sort==='recent'?(recentCustomers.get(c.id)??Infinity):Infinity});
    }
    ranked.sort((a,b)=>a.rank-b.rank||a.recent-b.recent||nameCollator.compare(a.c.name,b.c.name));
    return ranked.map(x=>x.c);
  }
  function identity(c){
    const box=el('span',undefined,'buyer-person');
    const words=c.name.trim().split(/\s+/);
    const initials=(words.length>1?[words[0],words.at(-1)]:[words[0]]).map(s=>[...s][0]).join('').toLocaleUpperCase('vi');
    const face=el('span',initials,'buyer-avatar');
    face.dataset.tone=String([...c.name].reduce((a,b)=>a+b.codePointAt(0),0)%5);
    face.setAttribute('aria-hidden','true');
    const body=el('span',undefined,'buyer-text');
    body.append(el('strong',c.name),el('small',c.phone||'Chưa có số điện thoại'));
    box.append(face,body);return box;
  }
  function syncBuyer(){
    const c=byId(buyerRef.value),raw=buyer.value.trim();
    const sig=JSON.stringify([activeId,raw,c?.id,c?.name,c?.phone]);
    if(sig===buyerSignature)return;
    if(bookPage==='list'&&bookHome.closest('#tools-customers:not([hidden])')&&!$('advancedWorkspace').hidden)renderDirectory();
    buyerSignature=sig;
    const linked=!!c&&raw===customerLabel(c).trim();
    customerField.hidden=linked;chosenBuyer.hidden=!linked;
    clearBuyer.hidden=!raw;
    label(saveBuyer,c?'pen':'plus',c?'Sửa':raw?'Lưu khách':'Thêm');
    chosenBuyer.replaceChildren();
    if(!linked)return;
    const detail=action('',()=>openBook('detail',c));
    detail.className='buyer-details';
    detail.title='Xem hồ sơ và lịch sử mua hàng';
    detail.append(identity(c),icon('next'));
    const change=action('Đổi',()=>openBook('list'));
    change.className='contact-btn';
    const remove=action('',()=>{setBuyer(null);buyer.focus()});
    remove.className='contact-btn';remove.id='unselectBuyer';
    remove.setAttribute('aria-label','Bỏ khách khỏi bill');remove.title='Bỏ khách khỏi bill';
    label(remove,'close');
    chosenBuyer.append(detail,change,remove);
  }
  function setBuyer(c){
    if(!ready||busy)return;
    hideMatches();
    buyer.value=c?customerLabel(c):'';
    buyerRef.value=c?.id||'';
    update();
    if(bookDialog.open)bookDialog.close();
    if(c)toast('Đã chọn '+c.name);
  }
  function renderDirectory(){
    const q=searchBook.value.trim(),sorted=findBuyers(q,$('bookSort').value);
    setText($('bookCount'),sorted.length+(q?' kết quả':' khách hàng'));
    bookList.replaceChildren();
    for(const c of sorted.slice(0,bookLimit)){
      const row=el('div',undefined,'book-row'),select=action('',()=>setBuyer(c));
      select.className='buyer-select';
      select.setAttribute('aria-label','Chọn '+customerLabel(c));
      select.append(identity(c));
      const selected=buyerRef.value===c.id&&buyer.value===customerLabel(c);
      select.append(el('span',selected?'Đã chọn':'Chọn','buyer-use'));
      row.classList.toggle('is-chosen',selected);
      const detail=action('Hồ sơ',()=>openDetail(c));
      detail.className='contact-btn buyer-profile';
      detail.setAttribute('aria-label','Hồ sơ và lịch sử của '+c.name);
      detail.append(icon('next'));
      row.append(select,detail);bookList.append(row);
    }
    if(sorted.length>bookLimit){
      const more=action('Xem thêm khách',()=>{bookLimit+=40;renderDirectory()});
      more.className='contact-btn book-more';bookList.append(more);
    }
    if(!sorted.length){
      const empty=el('div',undefined,'book-empty');
      empty.append(icon('people'),el('strong',q?'Chưa tìm thấy khách':'Danh bạ còn trống'),
        el('span',q?'Thử vài số cuối điện thoại hoặc thêm khách mới.':'Lưu khách để lần sau chỉ cần chọn tên khi lên đơn.'));
      bookList.append(empty);
    }
  }
  function bookView(view,title){
    ++bookEpoch;
    bookPage=view;
    $('bookTitle').textContent=title;
    $('bookDirectory').hidden=view!=='list';
    $('bookForm').hidden=view!=='form';
    $('bookDetail').hidden=view!=='detail';
    $('bookBack').hidden=view==='list';
    bookDialog.scrollTop=0;
  }
  function goDirectory(){
    bookView('list','Danh bạ');
    currentBuyer=returnBuyer='';
    renderDirectory();searchBook.focus();
  }
  function openBook(view,c){
    if(!ready||busy)return;
    hideMatches();
    if(!bookDialog.open){
      searchBook.value='';bookLimit=40;currentBuyer=returnBuyer='';
      bookDialog.append(book);bookDialog.showModal();
    }
    if(view==='form')editBuyer(c,c?'':buyer.value);
    else if(view==='detail')openDetail(c);
    else goDirectory();
  }
  function editBuyer(c,raw=''){
    returnBuyer=bookPage==='detail'?currentBuyer:'';
    currentBuyer=c?.id||'';
    bookView('form',c?'Sửa khách hàng':'Thêm khách hàng');
    const seed=c||splitBuyer(raw);
    $('cName').value=seed.name;$('cPhone').value=seed.phone;$('cNote').value=seed.note||'';
    $('bookError').textContent='';
    duplicateBuyer();
    const field=!seed.name||c||seed.phone?$('cName'):$('cPhone');
    field.focus();if(c)field.select();
  }
  function duplicateBuyer(){
    const name=norm($('cName').value),phone=phoneKey($('cPhone').value);
    const dup=$('bookDuplicate');
    dup.replaceChildren();dup.hidden=true;
    const same=extras.customers.filter(c=>c.id!==currentBuyer&&(phone?phone===phoneKey(c.phone):name&&norm(c.name)===name));
    const old=byId(currentBuyer);
    const blocked=!!(same.length&&phone&&(!old||phoneKey(old.phone)!==phone));
    $('customerSave').disabled=$('customerOnly').disabled=blocked;
    if(!same.length)return false;
    dup.hidden=false;
    dup.append(el('strong',phone?'Số điện thoại đã có trong danh bạ':'Đã có khách trùng tên'));
    for(const c of same.slice(0,4)){
      const choose=action('Chọn '+customerLabel(c),()=>setBuyer(c));
      choose.className='contact-btn';dup.append(choose);
    }
    if(!phone)dup.append(el('small','Nếu là người khác, hãy thêm số điện thoại để dễ phân biệt.'));
    return blocked;
  }
  async function storeBuyer(choose){
    if(!ready||busy||bookSaving)return;
    const name=$('cName').value.trim(),phone=$('cPhone').value.trim(),note=$('cNote').value.trim();
    const fail=msg=>{$('bookError').textContent=msg};
    if(!name){fail('Nhập tên khách trước khi lưu.');$('cName').focus();return}
    if(phone&&(!digits(phone)||!/^\+?[\d ().-]+$/.test(phone))){
      fail('Kiểm tra lại số điện thoại.');$('cPhone').focus();return;
    }
    if(duplicateBuyer())return;
    if(currentBuyer&&!byId(currentBuyer)){fail('Hồ sơ đã thay đổi. Hãy mở lại danh bạ.');return}
    const c={id:currentBuyer||uid(),name,phone,note};
    const draftId=activeId;
    bookSaving=true;book.inert=true;
    let saved=false;
    try{
      await guarded(async()=>{
        const customers=extras.customers.filter(x=>x.id!==c.id);
        await saveExtras({...extras,customers:[...customers,c]});
        saved=true;
      });
      if(!saved){fail('Chưa lưu được. Hãy thử lại.');return}
      book.inert=false;
      const use=choose&&draftId===activeId,inline=!bookDialog.open;
      if(use)setBuyer(c);
      if(!use||inline){
        searchBook.value='';goDirectory();
        if(!use)toast('Đã lưu khách vào danh bạ');
      }
      if(use)await saveCurrent().catch(()=>toast('Đã lưu khách, chưa lưu được bill.'));
    }finally{book.inert=false;bookSaving=false}
  }

  function sameBuyer(d,c){
    const f=d.fields||{};
    if(f.customerRef)return f.customerRef===c.id;
    const label=norm(f.customer);
    if(!label)return false;
    const split=splitBuyer(label);
    const number=phoneKey(split.phone);
    if(number)return phoneKey(c.phone)===number&&extras.customers.filter(x=>phoneKey(x.phone)===number).length===1;
    if(label!==norm(c.name)&&label!==norm(customerLabel(c)))return false;
    return extras.customers.filter(x=>norm(x.name)===label||norm(customerLabel(x))===label).length===1;
  }
  async function openDetail(c){
    currentBuyer=c.id;returnBuyer='';
    bookView('detail','Hồ sơ khách hàng');
    const run=bookEpoch,info=$('historyInfo'),root=$('customerHistory');
    $('bookIdentity').replaceChildren(identity(c));
    $('bookNote').hidden=!c.note;$('bookNote').textContent=c.note?'Ghi chú nội bộ · '+c.note:'';
    $('bookUse').onclick=()=>setBuyer(c);
    $('bookEdit').onclick=()=>editBuyer(c);
    $('bookRemove').onclick=async()=>{
      if(busy||bookSaving||!confirm('Xóa '+c.name+' khỏi danh bạ? Các bill cũ vẫn được giữ.'))return;
      bookSaving=true;book.inert=true;
      try{
        await guarded(()=>saveExtras({...extras,customers:extras.customers.filter(x=>x.id!==c.id)}));
        if(!byId(c.id))goDirectory();
        else info.textContent='Không xóa được hồ sơ. Hãy thử lại.';
      }finally{bookSaving=false;book.inert=false}
    };
    root.replaceChildren();info.textContent='Đang tìm bill…';
    $('bookUse').focus({preventScroll:true});
    const records=[];
    function collect(d){
      if(!d||!sameBuyer(d,c)||!d.rows.some(r=>r.name||r.image||r.price||r.qty!==1))return;
      const f=d.fields,total=recordTotal(d);
      records.push({id:d.id,code:f.code||d.title||'Bill chưa đặt tên',date:f.date||'',
        updated:d.updated,total,status:statusLabel(f.orderStatus)});
    }
    try{
      collect(snapshot());
      const other=catalog.filter(m=>m.id!==activeId);
      for(let i=0;i<other.length;i+=6){
        const batch=await Promise.all(other.slice(i,i+6).map(m=>getRecord('bill:'+m.id)));
        if(run!==bookEpoch)return;
        batch.forEach(collect);
      }
    }catch{if(run===bookEpoch)info.textContent='Chưa đọc được lịch sử mua hàng.';return}
    if(run!==bookEpoch)return;
    records.sort((a,b)=>b.updated.localeCompare(a.updated));
    info.textContent=records.length?records.length+' bill · Tổng giá trị '+money(records.reduce((s,d)=>s+d.total,0)):'Chưa có bill cho khách này.';
    for(const record of records){
      const row=action('',()=>{
        if(busy||bookSaving)return;
        if(bookDialog.open)bookDialog.close();
        $('savedBills').value=record.id;$('savedBills').onchange();
        if(record.id!==activeId)$('openBill').click();
      });
      row.className='buyer-history';
      const desc=el('span',undefined,'buyer-text');
      desc.append(el('strong',record.code),el('small',[record.date.split('-').reverse().join('/'),record.status,record.id===activeId?'Đang mở':''].filter(Boolean).join(' · ')));
      row.append(desc,el('strong',money(record.total)),icon('next'));root.append(row);
    }
  }
  function renderCustomerUI(){
    syncBuyer();
    if(bookPage==='list')renderDirectory();
    else if(!bookSaving&&currentBuyer&&!byId(currentBuyer))goDirectory();
  }
  window.BillEntry.renderCustomers=renderCustomerUI;
  $('tools-tab-customers').addEventListener('click',()=>{if(bookPage==='list')renderDirectory()});
  pick.onclick=()=>openBook('list');
  saveBuyer.onclick=()=>openBook('form',byId(buyerRef.value)||null);
  $('bookAdd').onclick=()=>editBuyer(null,searchBook.value);
  $('bookClose').onclick=()=>bookDialog.close();
  bookDialog.addEventListener('cancel',e=>{if(bookSaving)e.preventDefault()});
  bookDialog.addEventListener('close',()=>{
    if(bookDialog.open)return;
    bookHome.insertBefore(book,debtPanel);
    searchBook.value='';bookLimit=40;currentBuyer=returnBuyer='';
    bookView('list','Danh bạ');renderDirectory();
  });
  $('bookBack').onclick=$('customerClear').onclick=()=>{
    const last=byId(returnBuyer);
    if(last)openDetail(last);else goDirectory();
  };
  $('customerSave').onclick=()=>storeBuyer(true);
  $('customerOnly').onclick=()=>storeBuyer(false);
  for(const f of [$('cName'),$('cPhone')]){
    f.oninput=()=>{$('bookError').textContent='';duplicateBuyer()};
    f.onkeydown=e=>{
      if(e.key!=='Enter'||e.isComposing)return;
      e.preventDefault();
      if(f===$('cName'))$('cPhone').focus();else storeBuyer(true);
    };
  }
  // Preserve a newline between a pasted name and phone before a single-line input drops it.
  for(const input of [buyer,$('cName')])input.addEventListener('paste',e=>{
    if(e.defaultPrevented||input.selectionStart!==0||input.selectionEnd!==input.value.length)return;
    const raw=e.clipboardData?.getData('text/plain')?.trim();
    if(!raw||raw.split(/\r?\n/).length>2)return;
    const c=splitBuyer(raw.replace(/[\t\r\n]+/g,' '));
    if(!c.phone||!c.name||input!==buyer&&$('cPhone').value)return;
    e.preventDefault();
    if(input===buyer)input.value=customerLabel(c);
    else{input.value=c.name;$('cPhone').value=c.phone}
    input.dispatchEvent(new Event('input',{bubbles:true}));
  });
  $('bookSort').onchange=searchBook.oninput=()=>{
    bookLimit=40;bookList.scrollTop=0;renderDirectory();
  };
  book.addEventListener('keydown',e=>{
    if(e.isComposing||e.altKey||e.ctrlKey||e.metaKey||bookPage!=='list')return;
    const choices=[...bookList.querySelectorAll('.buyer-select')];
    if(!choices.length)return;
    const i=choices.indexOf(e.target);
    if(e.target!==searchBook&&i<0)return;
    if(e.key==='Enter'&&e.target===searchBook&&searchBook.value.trim()&&choices.length===1){
      e.preventDefault();choices[0].click();return;
    }
    if(!['ArrowDown','ArrowUp'].includes(e.key))return;
    e.preventDefault();
    const target=e.key==='ArrowDown'?choices[(i+1)%choices.length]:i<0?choices.at(-1):choices[i-1];
    (target||searchBook).focus();
  });
  renderCustomerUI();

  function showMatches(field) {
    hideMatches();
    const customer = field === $('customer'), r = customer ? null : locate(field);
    if (customer ? !ready||busy||customerField.hidden : !editable()||!r||r.comboId||r.productId) return;
    const query=searchable(field.value);
    if(!query&&!customer)return;
    const matches=customer?findBuyers(field.value).slice(0,6):[];
    if(!customer)for(const item of extras.products){
      if(!searchable([item.name,item.sku,codeOf(item)].join(' ')).includes(query))continue;
      matches.push(item);
      if(matches.length===6)break;
    }
    list.classList.toggle('buyer-matches',customer);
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
      option.append(customer?identity(item):el('strong',item.name || item.sku || 'Sản phẩm'));
      if(customer)option.append(icon('next'));
      if (!customer) option.append(el('small',[item.sku,money(item.price)].filter(Boolean).join(' · ')));
      option.onmousedown = event => event.preventDefault();
      option.onclick = () => {
        if ((customer?!ready||busy:!editable()) || owner !== field || !field.isConnected) return;
        hideMatches();
        if (customer) {
          setBuyer(item);
          if(!rows.some(r=>r.image||r.name||r.price||r.cost!=null))focusNextLine();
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
  function focusNextLine() {
    if(!editable())return;
    const index=rows.findIndex(r=>!r.name.trim()&&!r.price&&!r.image&&!r.comboId);
    const tr=body.children[Math.max(index,0)];
    tr?.scrollIntoView({block:'center'});
    selectInput(tr?.querySelector('.bill-name-cell input'));
  }
  const lookup = '#customer,.bill-name-cell input';
  buyer.addEventListener('compositionend',()=>showMatches(buyer));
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
      if(e.target===buyer)showMatches(buyer);
    }
    if (e.target.matches('#rows input:not([type=checkbox])')) e.target.enterKeyHint = 'next';
  });
  buyer.addEventListener('click',()=>{if(owner!==buyer)showMatches(buyer)});
  document.addEventListener('pointerdown',e => {
    if (owner && owner !== e.target && !list.contains(e.target)) hideMatches();
  },true);
  window.addEventListener('scroll',e => { if (owner && e.target !== list) hideMatches() }, true);
  window.addEventListener('resize',hideMatches);
  function visibleCost(tr) { return tr.cells[4].querySelector('input:not([hidden])') }
  function advancePhoto(tr) {
    const next = [...body.children].slice(tr.sectionRowIndex+1).find(n=>{
      const line=rows[n.sectionRowIndex];
      return line.image && !line.comboId && line.cost==null;
    });
    if(!next)return false;
    selectInput(visibleCost(next));
    return true;
  }
  document.addEventListener('keydown', event => {
    const field = event.target;
    if (event.isComposing || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
    if(field===buyer&&owner!==buyer&&event.key==='ArrowDown')showMatches(field);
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
    if (field === $('customer')) { focusNextLine(); return }
    const tr = field.closest('tr'), r = locate(field);
    const name = tr.cells[2].querySelector('input'), cost = visibleCost(tr);
    const price = tr.cells[3].querySelector('input'), qty = tr.cells[5].querySelector('input');
    if (field === cost && field.classList.contains('v211-cny') && field.value.trim() && window.BillV211.cnyToVnd(field.value) === null) {
      field.select(); return;
    }
    if (!event.shiftKey && field===cost && r.image && r.price && !pricing.unresolved([r]).length && advancePhoto(tr)) return;
    const fields = [name,cost,price,qty];
    if(!event.shiftKey&&field===name&&addFast(field.value,field))return;
    if (event.shiftKey) {
      selectInput(fields[fields.indexOf(field)-1] || tr.previousElementSibling?.cells[5].querySelector('input') || $('customer'));
    } else if (field === qty) {
      if (tr.nextElementSibling) selectInput(tr.nextElementSibling.cells[2].querySelector('input'));
      else if (r.name.trim() || r.image || r.cost != null || r.price) addRow(true);
      else selectInput(name);
    } else {
      selectInput(field === cost && (r.priceFactor||r.bandLink) && r.price && !pricing.unresolved([r]).length ? qty : fields[fields.indexOf(field)+1]);
    }
  });
  // A spreadsheet paste is staged in memory. Nothing is saved until the preview is accepted.
  const sheet = el('dialog',undefined,'sheet-paste');
  sheet.id='pasteDialog';
  sheet.setAttribute('aria-labelledby','pasteTitle');
  sheet.innerHTML=`
    <div class="heading"><h2 id="pasteTitle">Dán từ Excel hoặc Google Sheets</h2><button type="button" id="pasteClose" aria-label="Đóng">×</button></div>
    <div class="paste-settings">
      <label>Nội dung<select id="pasteType"><option value="items">Thêm sản phẩm</option><option value="costs">Điền cột vốn</option></select></label>
      <label>Đơn vị vốn<select id="pasteCurrency"><option value="VND">VNĐ</option><option value="CNY">Tệ (¥)</option></select></label>
      <label>Giá bán trống<select id="pastePrice"><option value="">Để trống</option><option value="1.5">Vốn ×1,5</option><option value="2">Vốn ×2</option><option value="3">Vốn ×3</option></select></label>
    </div>
    <p class="muted" id="pasteHint"></p>
    <textarea id="pasteData" aria-label="Dữ liệu từ bảng tính" rows="5" spellcheck="false"></textarea>
    <p id="pasteInfo" role="status"></p>
    <div id="pastePreview"></div>
    <div class="paste-buttons"><button type="button" class="btn" id="pasteCancel">Hủy</button><button type="button" class="btn primary" id="pasteApply" disabled>Thêm vào bill</button></div>`;
  document.body.append(sheet);
  const data=$('pasteData'),pasteType=$('pasteType'),currency=$('pasteCurrency'),accept=$('pasteApply');
  const pastePrice=$('pastePrice');
  let pasteStart=0, pasteBill='';
  function vndValue(raw) {
    let value=raw.trim().toLowerCase().replace(/\s+/g,'').replace(/(vnd|vnđ|đ|₫)$/u,'');
    const short=value.match(/^(\d+)(?:[,.](\d{1,3}))?k$/);
    if(short) value=short[1]+(short[2]||'').padEnd(3,'0');
    else if(/^\d{1,3}(?:\.\d{3})+$/.test(value) || /^\d{1,3}(?:,\d{3})+$/.test(value)) value=value.replace(/[.,]/g,'');
    if(!/^\d+$/.test(value)||Number(value)>999999999999)throw Error('Số tiền VNĐ không hợp lệ');
    return Number(value);
  }
  function pastedCost(raw,unitCode=currency.value) {
    if(!raw)return {cost:null};
    if(unitCode==='CNY'||/¥|cny/i.test(raw)){
      const costCny=raw.replace(/^¥|(?:¥|cny)$/gi,'').trim().replace(',','.');
      const cost=window.BillV211.cnyToVnd(costCny);
      if(cost===null)throw Error('Giá tệ không hợp lệ');
      return {cost,costCny};
    }
    return {cost:vndValue(raw)};
  }
  const emptyLine = r => !r.name.trim() && !r.image && !r.productId && !r.comboId && !r.priceFactor && !r.price && !r.manualZero && r.qty===1 && r.cost==null;
  function pastePlan() {
    if(!editable() || activeId!==pasteBill)throw Error('Hãy mở lại cửa sổ dán trên bill nháp cần nhập.');
    const column=pasteType.value==='costs';
    let lines=data.value.replace(/\r\n?/g,'\n').split('\n');
    while (lines.length && !lines.at(-1).trim()) lines.pop();
    if(!lines.length)return;
    const cells=lines.map(s=>{
      if(!column&&!/[\t|]/.test(s)){
        const parts=splitFast(s);
        if(parts)return parts;
      }
      return s.split(s.includes('\t')?'\t':'|').map(x=>x.trim());
    });
    const header=cells[0].map(s=>searchable(s).replace(/\s*\((?:d|vnd)\)\s*$/,''));
    const hasHeader=column ? header.length===1 && /^(gia )?von$/.test(header[0]) :
      /^(ten|ten san pham|ten \/ sku|san pham|sku)$/.test(header[0]) && /^(gia )?von$/.test(header[1]);
    if(hasHeader) {
      if(!column && ((header[2]&&!/^(sl|so luong)$/.test(header[2]))||(header[3]&&!/^(gia ban|don gia)$/.test(header[3]))))
        throw Error('Sắp xếp cột theo thứ tự Tên, Vốn, SL, Giá bán.');
      cells.shift();
    }
    if(!cells.length) return;
    if(cells.length>300)throw Error('Vui lòng dán tối đa 300 dòng mỗi lần.');
    const next=rows.slice(),changes=[];
    let newId=nextId;
    const targets=next.map((r,index)=>({r,index})).filter(({r,index})=>
      column ? index>=pasteStart && (!selected.size || selected.has(r.id)) && !r.comboId && r.cost==null && (r.name.trim()||r.image||r.price||r.productId)
             : emptyLine(r));
    if(column && cells.length>targets.length)throw Error('Có '+cells.length+' dòng vốn nhưng chỉ có '+targets.length+' sản phẩm chưa có vốn. Hãy kiểm tra số dòng.');
    cells.forEach((c,i)=>{
      try {
        if(column && c.length!==1)throw Error('Chỉ dán một cột giá vốn.');
        if(!column && (!c[0]||c.length>4))throw Error('Cần tên sản phẩm và tối đa 4 cột.');
        const target=targets[i];
        const index=target?.index??next.length;
        const r=target?{...target.r}:{id:newId++,image:'',price:0,qty:1};
        if(column&&!c[0])throw Error('Ô vốn trống, kiểm tra thứ tự trước khi dán.');
        Object.assign(r,pastedCost(c[column?0:1]||''));
        if(!column) {
          r.name=c[0];
          if(c[2]){
            if(!/^\d{1,6}$/.test(c[2])||Number(c[2])<1)throw Error('Số lượng phải là số nguyên dương.');
            r.qty=Number(c[2]);
          }
          if(c[3]) {r.price=vndValue(c[3]);if(!r.price)r.manualZero=true}
        }
        if(pastePrice.value==='bands'&&priceMode.value==='manual'&&r.cost!=null&&ownPrice(r))tieBand(r);
        else if (blankPrice(r) && pastePrice.value && priceMode.value==='manual') {
          Object.assign(r,pricing.attach(r,pastePrice.value,round.value),{entryRule:true});
        }
        if(r.bandLink){refreshBand(r);if(r.bandError)throw Error(r.bandError)}
        if (r.priceFactor) {
          const result=pricing.recalc(r);
          if(result.warning)throw Error(result.warning);
        }
        next[index]=r;
        changes.push({r,index});
      }catch(error){throw Error('Dòng '+(i+(hasHeader?2:1))+' · '+error.message)}
    });
    return {rows:next,changes,nextId:newId};
  }
  function previewPaste() {
    const column=pasteType.value==='costs';
    const preview=$('pastePreview'),status=$('pasteInfo');
    $('pasteHint').textContent=column?
      'Theo thứ tự từ dòng '+(pasteStart+1)+'. Chỉ điền sản phẩm chưa có vốn'+(selected.size?' trong các dòng đã chọn':'')+'.':
      'Dán từng dòng như “Áo Bayern 120k 2c” hoặc dán cột Tên / SKU, Vốn, SL, Giá bán. Cột tiền dùng đồng hoặc k.';
    data.placeholder=column?'120k\n90k':'Áo đỏ\t120k\t2\nÁo trắng\t90k\t1';
    accept.disabled=true;
    accept.textContent=column?'Điền vốn':'Thêm vào bill';
    preview.replaceChildren();
    status.classList.remove('error');
    status.textContent='';
    try{
      const plan=pastePlan();
      if(!plan)return;
      const n=plan.changes.length;
      const subtotal=plan.changes.reduce((sum,{r})=>sum+r.price*r.qty,0);
      const missing=plan.changes.filter(({r})=>needsPrice(r)).length;
      status.textContent=n+' dòng · '+(priceMode.value!=='manual'?'Bảng giá sẽ tính lại khi thêm':
        'Tiền hàng '+money(subtotal)+(missing?' · '+missing+' dòng chưa có giá':'')+
        (pastePrice.value==='bands'?' · Theo khoảng vốn':pastePrice.value?' · '+round.selectedOptions[0].textContent:''));
      for(const {r,index} of plan.changes) {
        const row=el('div',undefined,'paste-line');
        if(r.image){const img=el('img');img.alt='';img.src=r.image;row.append(img)}
        const name=el('div');
        name.append(el('b',(index+1)+'. '+(r.name||'Ảnh sản phẩm')),el('small','SL '+r.qty+' · Vốn '+(r.cost==null?'—':money(r.cost))));
        row.append(name,el('strong',r.price||r.manualZero?money(r.price):'Chưa có giá'));
        preview.append(row);
      }
      accept.textContent=column?'Điền vốn '+n+' dòng':'Thêm '+n+' dòng';
      accept.disabled=false;
      return plan;
    }catch(error){status.classList.add('error');status.textContent=error.message}
  }
  function openPaste(value='',type='items',start=0,unit='VND'){
    if(!editable()||sheet.open)return;
    pasteBill=activeId;
    pasteStart=start;
    pasteType.value=type;
    currency.value=unit;
    pastePrice.closest('label').hidden=priceMode.value!=='manual';
    pastePrice.querySelector('[data-extra]')?.remove();
    pastePrice.querySelector('[value="bands"]')?.remove();
    if(bands)pastePrice.append(new Option('Theo khoảng','bands'));
    let initial='';
    if(auto.checked && priceMode.value==='manual') {
      try {initial=getRule().value}catch{}
    }
    if(initial && ![...pastePrice.options].some(o=>o.value===initial)){
      const option=new Option('Vốn '+multiplier(initial),initial);
      option.dataset.extra='true';
      pastePrice.append(option);
    }
    pastePrice.value=bandMode?'bands':initial;
    data.value=value;
    previewPaste();
    sheet.showModal();
    data.focus();
  }
  paste.onclick=()=>openPaste('',rows.some(r=>r.image && r.cost==null)?'costs':'items');
  data.oninput=previewPaste;
  pasteType.onchange=previewPaste;
  currency.onchange=previewPaste;
  pastePrice.onchange=previewPaste;
  $('pasteClose').onclick=$('pasteCancel').onclick=()=>sheet.close();
  sheet.addEventListener('close',()=>{data.value='';$('pastePreview').replaceChildren()});
  accept.onclick=()=>{
    const plan=previewPaste();
    if(!plan)return;
    const index=plan.changes[0].index;
    if(priceMode.value==='manual') window.billStudioV214Commit(plan,[...selected]);
    else {rows=plan.rows;nextId=plan.nextId;render()}
    sheet.close();
    body.children[index]?.scrollIntoView({block:'nearest'});
    toast('Đã nhập '+plan.changes.length+' dòng · Có thể hoàn tác');
  };
  document.addEventListener('paste',event=>{
    if(!editable() || document.querySelector('dialog[open]'))return;
    const field=event.target;
    const isCost=field.matches?.('#rows .cost-label input');
    if(!isCost && field!==quickLine && !field.matches?.('#rows .bill-name-cell input') && field.closest?.('input,textarea,[contenteditable=true]'))return;
    const raw=event.clipboardData?.getData('text/plain');
    if(!raw||(!/[\t\n]/.test(raw.trim())&&(field===quickLine||!(!isCost&&splitFast(raw)))))return;
    if(Array.from(event.clipboardData?.items||[]).some(x=>x.type?.startsWith('image/')))return;
    event.preventDefault();
    event.stopImmediatePropagation();
    const start=isCost?field.closest('tr').sectionRowIndex:0;
    openPaste(raw,isCost?'costs':'items',start,field.classList?.contains('v211-cny')?'CNY':'VND');
  },true);

  // Point the keyboard at the first unpriced new picture once the batch is decoded.
  const importBatch=importImages;
  importImages=function(files,target=null){
    const bill=activeId,before=new Map(rows.map(r=>[r.id,r.image]));
    const result=importBatch(files,target);
    if(target==null && result) result.then(()=>{
      if(!editable()||activeId!==bill||document.querySelector('dialog[open]'))return;
      const i=rows.findIndex(r=>r.image&&before.get(r.id)!==r.image&&r.cost==null&&!r.comboId);
      if(i>=0)selectInput(visibleCost(body.children[i]));
    }).catch(()=>{});
    return result;
  };

  refresh();
})();
