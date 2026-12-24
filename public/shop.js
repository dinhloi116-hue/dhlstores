// All dates use Vietnam time, including when the buyer lives abroad.
const tetOpening = Date.parse("2027-02-06T00:00:00+07:00");
const springEnd = Date.parse("2027-02-13T00:00:00+07:00");
function springState(now) {
  const remaining = Math.max(0, Math.ceil((tetOpening - now) / 1000));
  return {
    phase: now >= springEnd ? "regular" : remaining ? "countdown" : "greeting",
    digits: [Math.floor(remaining / 86400), Math.floor(remaining / 3600) % 24,
      Math.floor(remaining / 60) % 60, remaining % 60].map(n => String(n).padStart(2, "0"))
  };
}

function installClock(hero) {
  const labels = t(["Ngày","Giờ","Phút","Giây"],["Days","Hours","Min","Sec"]);
  const heading = hero.querySelector("h1");
  const flag = hero.querySelector(".flag");
  const timer = hero.querySelector(".timeboard");
  timer.innerHTML = labels.map(label => `<span><b></b>${label}</span>`).join("");
  const fields = timer.querySelectorAll("b");
  let task;
  function tick() {
    clearTimeout(task);
    if (document.hidden || !hero.isConnected) return;
    const now = Date.now();
    const {phase, digits} = springState(now);
    if (phase !== hero.dataset.season) {
      hero.dataset.season = phase;
      timer.hidden = phase !== "countdown";
      flag.textContent = phase === "countdown" ? t("Đếm ngược tới giao thừa", "Countdown to midnight") :
        phase === "greeting" ? t("Xuân Đinh Mùi 2027", "Tết 2027") : t("Kho sỉ ĐHL Sports","ĐHL Sports Wholesale");
      heading.innerHTML = phase === "countdown" ? t("Tết Đinh Mùi <em>2027</em>", "Tết <em>2027</em>") :
        phase === "greeting" ? t("Chúc mừng năm mới!", "Happy New Year!") : t("Áo bóng đá retro", "Retro shirts");
    }
    if (phase === "countdown") {
      fields.forEach((field,i) => { if (field.textContent !== digits[i]) field.textContent = digits[i]; });
      task = setTimeout(tick, 1000 - now % 1000 + 5);
    } else if (phase === "greeting") task = setTimeout(tick, springEnd - now + 10);
  }
  document.addEventListener("visibilitychange", tick);
  window.addEventListener("pageshow", tick);
  tick();
}

// Interleave collections so one long list never hides the other clubs or competitions.
function shopSlides(items) {
  const slides = [], seen = new Set();
  const longest = Math.max(0, ...items.map(p => p.models.length));
  for (let i=0; i<longest; i++) {
    for (const p of items) {
      const model = p.models[i];
      const src = model?.images[0];
      if (!src || seen.has(src)) continue;
      slides.push({p, i, model, src});
      seen.add(src);
    }
  }
  return slides;
}

function coverShots(group, slides) {
  const take = (part, index) => slides.find(s => s.p.slug.toLowerCase().includes(part) && s.i === index);
  const curated = [
    [take("dai-tay",0),take("dai-tay",15),take("dai-tay",4)],
    [take("dai-tay",48),take("dai-tay",34),take("neymar",0)],
    [take("ac-milan",0),take("bvb",1),take("psg",2)],
    [take("golden-awards",0),take("patch-fifa-cwc",2),take("nhung-c1-tron",2)]
  ][group];
  return [...new Set([...curated, ...slides].filter(Boolean))].slice(0,3);
}

function tierCaption({p, i, model}) {
  const rows = tiers(p, i);
  const name = model.title || p.title;
  return `<b>${esc(name)}</b><span class="tier-list">${rows.map(([qty]) =>
    `<span><small>${qty}+</small><strong>${money(unitAt(p, i, qty))}</strong></span>`
  ).join("")}</span>`;
}

const arrowIcon = '<svg class="arrow" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 12h17m-7-7 7 7-7 7"/></svg>';
const floorKeys = ["catalogue","retro","nameset","patch"];
function shopBanner(group, label, slides) {
  const hero = group === 0;
  const shots = coverShots(group, slides);
  const count = slides.length + t(" mẫu"," designs");
  const cta = t("Xem " + slides.length + " mẫu áo", "Browse " + slides.length + " shirts");
  const play = t("Xem nhanh", "Preview") + " · " + label;
  return `<div class="showcase ${hero ? "spring" : "aisle"}" data-group="${group}">
    <a href="#${floorKeys[group || 1]}" aria-label="${esc(hero ? cta : label+" · "+count)}">
      ${hero ? `<div class="festive-copy">
        <span class="flag"></span><h1></h1>
        <time class="timeboard" datetime="2027-02-06T00:00:00+07:00" role="timer" aria-live="off"
          aria-label="${t("Đến giao thừa theo giờ Việt Nam","Until midnight in Vietnam")}"></time>
        <span class="browse">${cta} ${arrowIcon}</span>
      </div>` : ""}
      <div class="media">
        <div class="montage">${shots.map(s =>
          `<span><img src="/${esc(s.src)}" alt="${esc(s.model.title)}" decoding="async" loading="${hero?"eager":"lazy"}"></span>`
        ).join("")}</div>
        <div class="peek" hidden><img alt=""><div class="peek-copy"></div></div>
      </div>
      ${hero ? "" : `<div class="aisle-label"><b>${esc(label)}</b><small>${count}</small>${arrowIcon}</div>`}
    </a>
    <button type="button" class="reel-control" aria-label="${esc(play)}" title="${esc(play)}">
      <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
        <path class="play" d="M3 1l11 7-11 7z"/><path class="pause" d="M3 2h4v12H3zm6 0h4v12H9z"/>
      </svg>
    </button>
  </div>`;
}

// One active preview across banners and product cards. Never replace the current frame
// until the next image has loaded, and never show a previous category's price.
function shopReels() {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let current;
  function stop() {
    if (current) current.reset();
    current = null;
  }
  document.addEventListener("visibilitychange", () => { if (document.hidden) stop(); });
  window.addEventListener("pagehide",stop);
  document.addEventListener("keydown", e => { if (e.key === "Escape") stop(); });
  document.addEventListener("pointerdown", e => { if (current && !current.box.contains(e.target)) stop(); });
  reduced.addEventListener?.("change",stop);

  function attach(box, slides, label) {
    const peek = box.querySelector(".peek");
    const img = box.querySelector(".peek img, .hover-shot") || box.querySelector("img");
    const caption = box.querySelector(".peek-copy");
    const control = box.querySelector(".reel-control");
    const original = img?.getAttribute("src");
    if (!slides.length || !img) { if (control) control.hidden = true; return; }
    let pos = -1, generation = 0, timer, running = false;
    const failed = new Set();
    function state(play) {
      running = play;
      box.classList.toggle("playing", play);
      if (control) {
        const action = (play ? t("Tạm dừng","Pause") : t("Xem nhanh","Preview")) + " · " + label;
        control.title = action;
        control.setAttribute("aria-label", action);
      }
    }
    function freeze() {
      generation++;
      clearTimeout(timer);
      state(false);
    }
    function reset() {
      freeze();
      pos = -1;
      if (peek) peek.hidden = true;
      else if (img.classList.contains("hover-shot")) img.hidden = true;
      else if (original) img.setAttribute("src",original);
      box.classList.remove("showing");
    }
    function load(index, earliest, token) {
      if (token !== generation || !box.isConnected) return;
      if (failed.size === slides.length) { reset(); return; }
      while (failed.has(index)) index = (index+1) % slides.length;
      const slide = slides[index];
      const source = new Image();
      source.onerror = () => {
        if (token !== generation) return;
        failed.add(index);
        load((index+1)%slides.length, earliest, token);
      };
      source.onload = () => {
        if (token !== generation) return;
        timer = setTimeout(() => {
          if (token !== generation || !box.isConnected) return;
          pos = index;
          img.src = source.src;
          img.hidden = false;
          if (peek) {
            caption.innerHTML = tierCaption(slide);
            peek.hidden = false;
          }
          box.classList.add("showing");
          if (slides.length - failed.size > 1)
            load((pos+1)%slides.length, performance.now()+950, token);
          else freeze();
        }, Math.max(0, earliest - performance.now()));
      };
      source.src = "/" + slide.src;
    }
    function start(explicit=false) {
      if (running || (!explicit && reduced.matches)) return;
      if (current?.box !== box) { stop(); current = {box,reset}; }
      state(true);
      load((pos+1)%slides.length, performance.now() + (explicit ? 0 : 190), ++generation);
    }
    box.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") start(); });
    box.addEventListener("pointerleave", e => { if (e.pointerType === "mouse" && current?.box === box) stop(); });
    box.addEventListener("focusin", e => { if (e.target !== control && e.target.matches(":focus-visible")) start(); });
    box.addEventListener("focusout", e => { if (current?.box === box && !box.contains(e.relatedTarget)) stop(); });
    control?.addEventListener("click", () => {
      control.focus({preventScroll:true});
      if (running) freeze(); else start(true);
    });
  }
  return {attach,stop};
}

function renderWholesaleStore(items) {
  const labels = [t("Tất cả","All"), t("Áo retro","Retro shirts"), nameA, "Patch & Badge"];
  const entries = [1,2,3].map(cat => shopSlides(items.filter(p => p.cat === cat)));
  const groups = [entries[0], ...entries];
  const search = t("Tìm cầu thủ, CLB, giải đấu, mã mẫu…","Search player, club or SKU…");
  $("app").innerHTML = `
    ${shopBanner(0,labels[1],groups[0])}
    <div class="department-title">
      <h2>${t("Gian hàng sỉ", "Wholesale departments")}</h2>
      <a href="#catalogue" id="all-products">${t("Tất cả sản phẩm","All products")} ${arrowIcon}</a>
    </div>
    <div class="departments">${entries.map((slides,i)=>shopBanner(i+1,labels[i+1],slides)).join("")}</div>
    <div id="catalogue" tabindex="-1">
      <div class="catalogue-head">
        <h2>${t("Kho sỉ ĐHL Sports","ĐHL Sports wholesale")}</h2>
        <label class="search"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg><input type="search" id="q" aria-label="${search}" placeholder="${search}"></label>
      </div>
      <p class="wholesale-note">${t("Áo, name và patch được cộng chung số lượng để tính giá sỉ.","Shirts, namesets and patches all count towards wholesale pricing.")}</p>
      <nav id="tabs" aria-label="${t("Lọc theo danh mục","Filter by department")}">${labels.map(label=>`<button type="button">${esc(label)}</button>`).join("")}</nav>
      <div id="grid" class="grid"></div>
    </div>`;
  installClock(document.querySelector(".spring"));
  const reels = shopReels();
  const tabs = Array.from($("tabs").children);
  const searchBox = $("q");
  let cat = Math.max(0,floorKeys.indexOf(location.hash.slice(1)));
  function draw() {
    reels.stop();
    const query = norm(searchBox.value.trim());
    const results = items.filter(p=>(!cat||p.cat===cat) &&
      norm([p.title,p.name,p.slug,p.family,p.competition,...p.models.map(m=>m.id+" "+m.title)].join(" ")).includes(query));
    tabs.forEach((tab,i) => {
      tab.classList.toggle("active", i === cat);
      tab.setAttribute("aria-pressed", String(i===cat));
    });
    $("grid").innerHTML = results.map(card).join("") || t("Không có mẫu phù hợp","No matching designs");
    [...$("grid").querySelectorAll(".card")].forEach((el,i) => reels.attach(el, shopSlides([results[i]]), results[i].title));
  }
  function openGroup(group, jump) {
    cat = group;
    if (jump) searchBox.value = "";
    history.replaceState(null,"","#"+floorKeys[cat]);
    draw();
    if (jump) {
      $("catalogue").focus({preventScroll:true});
      $("catalogue").scrollIntoView({block:"start"});
    }
  }
  document.querySelectorAll(".showcase").forEach(box => {
    const group = Number(box.dataset.group);
    reels.attach(box,groups[group],labels[group || 1]);
    box.querySelector("a").addEventListener("click",e=>{
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      openGroup(group || 1,true);
    });
  });
  $("all-products").onclick = e=>{ e.preventDefault();openGroup(0,true); };
  tabs.forEach((b,i)=>{ b.onclick=()=>openGroup(i,false); });
  searchBox.oninput=draw;
  draw();
  if (floorKeys.includes(location.hash.slice(1))) $("catalogue").scrollIntoView({block:"start"});
}
