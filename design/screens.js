/* Pure: screens of the 2026 redesign.
   Injected inside the app closure by build.mjs. Single-letter helpers belong to the
   app bundle: i = translate, c = escape, M = icons, te = categories, Q = "HH:MM" to minutes. */
const snOn = () => document.documentElement.dataset.skin === "pure";

const SN_TXT = {
  "Épuré": { en: "Clean", de: "Klar", it: "Essenziale", es: "Limpio", pt: "Limpo", nl: "Helder", pl: "Czysty", hr: "Čisto", ru: "Чистый", zh: "简洁", ja: "クリーン", ko: "깔끔하게" },
  "Simple et clair": { en: "Simple and clear", de: "Einfach und übersichtlich", it: "Semplice e chiaro", es: "Simple y claro", pt: "Simples e claro", nl: "Eenvoudig en duidelijk", pl: "Prosty i przejrzysty", hr: "Jednostavno i jasno", ru: "Просто и понятно", zh: "简单清晰", ja: "シンプルで見やすい", ko: "단순하고 명확하게" },
  "Design Épuré activé": { en: "Clean design on", de: "Design Klar aktiviert", it: "Design Essenziale attivato", es: "Diseño Limpio activado", pt: "Design Limpo ativado", nl: "Ontwerp Helder ingeschakeld", pl: "Włączono styl Czysty", hr: "Dizajn Čisto uključen", ru: "Чистый дизайн включён", zh: "已启用简洁设计", ja: "クリーンデザインをオンにしました", ko: "깔끔한 디자인을 켰습니다" },
};
const snT = (s) => (Ce === "fr" ? s : (SN_TXT[s] && (SN_TXT[s][Ce] || SN_TXT[s].en)) || i(s));

const snIn = (min) => {
  const h = Math.floor(Math.abs(min) / 60), m = Math.abs(min) % 60;
  return h ? h + " h" + (m ? " " + String(m).padStart(2, "0") : "") : m + " min";
};

/* The task to put forward. When nothing is coming up but something was missed,
   the oldest missed task is shown instead of leaving the panel empty. */
function snNext(day, now) {
  const open = day.tasks.filter((t) => !day.done[t.key]);
  return open.find((t) => Q(t.time) + 30 >= now) || open[0] || null;
}

function snWeek(v) {
  const names = en();
  let h = "";
  for (let k = 0; k < 7; k++) {
    const dt = Oe(v.monday, k), ds = I(dt), day = ga(ds), past = ds <= v.today && day.total;
    h += `<button class="dayb ${ds === v.today ? "today" : ""} ${ds === v.sel ? "sel" : ""}" data-act="selday" data-d="${ds}" ${ds === v.sel ? 'aria-current="date"' : ""} aria-label="${c(Ne(dt, { weekday: "long", day: "numeric", month: "long" }))}"><span class="l">${c(names[dt.getDay()].slice(0, Ce === "fr" || Ce === "en" ? 1 : 2))}</span><span class="n num">${ds !== v.sel && past ? An(day.pct, 38, 3, "var(--accent)") : ""}<span>${dt.getDate()}</span></span></button>`;
  }
  return `<div class="week sn-week"><button class="nav" data-act="week" data-n="-7" aria-label="${i("Semaine précédente")}">${M.chevL}</button><div class="days">${h}</div><button class="nav" data-act="week" data-n="7" aria-label="${i("Semaine suivante")}">${M.chevR2}</button></div>`;
}

/* Three activity rings: walks, meals, everything else. Categories absent from the day are left out. */
function snGroups(day) {
  const g = [["balade", te.balade.label, "var(--green)", (t) => t.cat === "balade"], ["repas", "Repas", "var(--orange)", (t) => t.cat === "repas"], ["autre", "Soins", "var(--blue)", (t) => t.cat !== "balade" && t.cat !== "repas"]];
  return g.map(([k, l, color, f]) => { const ts = day.tasks.filter(f); return { k, l, color, t: ts.length, n: ts.filter((t) => day.done[t.key]).length }; }).filter((x) => x.t);
}
function snRings(v, groups) {
  const S = 116, W = 13;
  return `<div class="sn-rings"><svg viewBox="0 0 ${S} ${S}" aria-hidden="true">${(groups.length ? groups : [{ color: "var(--fg3)", n: 0, t: 1 }]).map((g, k) => {
    const r = (S - W) / 2 - k * (W + 2.5), L = 2 * Math.PI * r, p = g.n / g.t;
    return `<g transform="rotate(-90 ${S / 2} ${S / 2})" fill="none" stroke="${g.color}" stroke-width="${W}"><circle cx="${S / 2}" cy="${S / 2}" r="${r}" opacity=".18"/>${p ? `<circle class="sn-arc" cx="${S / 2}" cy="${S / 2}" r="${r}" stroke-linecap="round" stroke-dasharray="${L.toFixed(1)}" stroke-dashoffset="${(L * (1 - p)).toFixed(1)}"/>` : ""}</g>`;
  }).join("")}</svg>${un("celebrate") && d.celebrate.day === v.sel ? Ud() : ""}</div>`;
}
function snUpNext(v) {
  const r = v.day;
  if (!v.isToday) return "";
  const t = snNext(r, v.now);
  if (!t) return r.total ? `<div class="sn-next"><i class="sn-app" style="--c:var(--green)">${M.tick}</i><div class="main"><div class="t">${i("Tout est fait pour aujourd'hui.")}</div></div></div>` : "";
  const diff = Q(t.time) - v.now, late = diff <= -30, cat = te[t.cat] || te.autre;
  const when = late ? i("En retard") : diff <= 0 ? i("maintenant") : i("dans {t}", { t: snIn(diff) });
  return `<div class="sn-next"><i class="sn-app" style="--c:${cat.color}">${cat.icon}</i><div class="main" data-act="jump" data-to="task-${c(t.key)}" role="button" tabindex="0"><div class="t">${c(t.title)}</div><div class="s ${late ? "late" : ""}"><span class="num">${c(t.time)}</span>, ${c(when)}</div></div>${Ta() ? `<button class="sn-done" data-act="toggle" data-k="${c(t.key)}" aria-label="${i("Marquer comme fait")} : ${c(t.title)}">${i("Fait")}</button>` : ""}</div>`;
}
function snSummary(v) {
  const r = v.day, groups = snGroups(r);
  return `<div class="card hx sn-sum"><div class="sum">${snRings(v, groups)}<div class="sn-leg">${groups.length ? groups.map((g) => `<div style="--c:${g.color}"><span>${i(g.l)}</span><b class="num">${g.n}<small>/${g.t}</small></b></div>`).join("") : `<p>${i("Rien de prévu ce jour-là.")}</p>`}</div></div>${snUpNext(v)}</div>`;
}

function snList(v) {
  const r = v.day;
  const list = r.tasks.filter((t) => (!d.catF || t.cat === d.catF) && (!d.mine || !Be || t.who === Be || !t.who));
  if (!list.length)
    return `<div class="card empty">${i("Rien de prévu ce jour-là.")}${ce() ? `<br><button class="btn ghost" style="margin-top:12px" data-act="go" data-tab="planning">${i("Organiser la routine")}</button>` : ""}</div>`;
  const row = (t) => {
    const done = r.done[t.key], cat = te[t.cat] || te.autre;
    const late = (!done && v.isToday && Q(t.time) + 30 < v.now) || (!done && v.sel < v.today);
    const who = done ? done.byName || (done.by ? ll(done.by) : "") : "";
    const planned = (t.extra && K.extras[t.xid] && K.extras[t.xid].planned) || t.time;
    const moved = done && done.at && done.at !== planned;
    const pop = un("pop"), isPop = pop && pop.key === t.key && pop.day === v.sel;
    const sub = done
      ? `<span class="ok" ${Ta() ? `data-act="tickTime" data-k="${c(t.key)}" role="button" tabindex="0"` : ""}>${done.at ? i("Fait à {t}", { t: c(done.at) }) : i("Fait")}</span>${who ? " " + i("par {w}", { w: c(who) }) : ""}${moved ? ", " + i("prévu {t}", { t: c(planned) }) : ""}`
      : [late ? `<span class="sn-late">${i("En retard")}</span>` : "", t.detail ? c(t.detail) : ""].filter(Boolean).join(", ");
    const time = done && done.at ? done.at : t.time;
    return `<div class="task sn-row ${done ? "done" : ""} ${late ? "is-late" : ""} ${isPop && done ? "flash" : ""}" id="task-${c(t.key)}"><i class="sn-app" style="--c:${cat.color}">${cat.icon}</i>
      <div class="main" ${t.extra && ce() ? `data-act="extraEdit" data-id="${c(t.xid)}" role="button" tabindex="0"` : ""}><div class="t">${c(t.title)}${t.extra ? ` <span class="xtra">${i("Extra")}</span>` : ""}</div>${sub ? `<div class="s">${sub}</div>` : ""}</div>
      ${da(sa(t.who), 22)}${done && Ta() ? `<button class="time num tt-edit" data-act="tickTime" data-k="${c(t.key)}" aria-label="${i("Changer l'heure")} : ${c(t.title)}">${c(time)}</button>` : `<span class="time num">${c(time)}</span>`}
      <button class="check ${done ? "on" : ""} ${isPop ? (done ? "pop" : "unpop") : ""}" data-act="toggle" data-k="${c(t.key)}" aria-pressed="${done ? "true" : "false"}" aria-label="${i(done ? "Annuler" : "Marquer comme fait")} : ${c(t.title)}" ${Ta() ? "" : "disabled"}><span>${done ? Od : ""}</span></button></div>`;
  };
  return [["Matin", 0, 660], ["Midi", 660, 840], ["Après-midi", 840, 1080], ["Soir", 1080, 1440]].map(([name, a, b]) => {
    const part = list.filter((t) => Q(t.time) >= a && Q(t.time) < b);
    return part.length ? `<h3 class="period">${i(name)}</h3><div class="card sn-tasks">${part.map(row).join("")}</div>` : "";
  }).join("");
}

function snToday(v) {
  const clean = (x) => x || "";
  const filters =
    Be && fa()
      ? `<div class="seg" role="group">${[[0, "Toutes les tâches"], [1, "Les miennes"]].map(([k, l]) => `<button class="${!!d.mine == !!k ? "on" : ""}" data-act="mineFilter" data-v="${k}" aria-pressed="${!!d.mine == !!k}">${i(l)}</button>`).join("")}</div>`
      : "";
  const wk = [0, 1].includes(new Date().getDay());
  const review = v.isToday && wk
    ? `<button class="card wk-cta wk-today" data-act="go" data-tab="sante/semaine"><span class="ico" style="--c:var(--accent)">${M.cal || ""}</span><div class="main"><div class="t">${i(new Date().getDay() === 0 ? "Le bilan de la semaine est prêt" : "Le bilan de la semaine dernière")}</div><div class="s">${i("Moyennes, tendances et un programme adapté pour la semaine prochaine")}</div></div><span class="chev">${M.chevR}</span></button>`
    : "";
  return `${pl()}${jt()}
  <div class="top sn-top"><div><div class="sn-date">${c(v.sub)}</div><h1>${c(v.title)}</h1></div>${v.isToday ? "" : `<button class="btn ghost" data-act="selday" data-d="${v.today}">${i("Aujourd'hui")}</button>`}<button class="dogbtn" data-act="dogMenu" aria-label="${i("Mes chiens")}">${Oi(v.dog)}${qn().length > 1 ? `<span class="dogbtn-n">${qn().length}</span>` : ""}</button></div>
  <div class="sn-today">
    <div class="sn-a">
      ${snWeek(v)}
      ${v.isToday ? Fc(v.dog) : ""}
      ${snSummary(v)}
      ${v.isToday ? ru() : ""}
      ${v.isToday ? Ch() : ""}
      ${clean(v.alerts)}
      ${Kp()}
    </div>
    <div class="sn-c">
      <div class="sec-h hx-h" id="prog-h"><h2>${i(v.isToday ? "Programme du jour" : "Programme")}</h2>${ce() ? `<button class="hx-add" data-act="extraAdd" data-d="${v.sel}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>${i("Extra")}</button>` : ""}</div>
      ${filters}${v.cats ? `<div class="catstats sn-cats">${v.cats}</div>` : ""}
      <div id="timeline">${snList(v)}</div>
    </div>
    <div class="sn-b">${review}${Jp()}${v.eod}</div>
  </div>`;
}

function snSpark(pts) {
  const s = pts.slice(-8);
  if (s.length < 2) return "";
  const t0 = de(s[0].date).getTime(), t1 = de(s[s.length - 1].date).getTime() || t0 + 1;
  const ks = s.map((p) => +p.kg), lo = Math.min(...ks), hi = Math.max(...ks), span = hi - lo || 1;
  const P = s.map((p) => [6 + ((de(p.date).getTime() - t0) / Math.max(1, t1 - t0)) * 148, 50 - ((+p.kg - lo) / span) * 38]);
  const e = P[P.length - 1];
  return `<svg class="sn-spark" viewBox="0 0 162 58" aria-hidden="true"><path d="M${P.map((p) => p.map((n) => n.toFixed(1)).join(" ")).join("L")}"/><circle cx="${e[0].toFixed(1)}" cy="${e[1].toFixed(1)}" r="5"/></svg>`;
}

function snHealth(v) {
  const tile = (sub, color, icon, name, big, note, warn, extra) =>
    `<button class="sn-tile ${warn ? "warn" : ""} ${extra ? "wide" : ""}" data-act="goSub" data-tab="sante" data-sub="${sub}" style="--c:${color}"><span class="sn-tile-h"><i class="sn-ic">${icon}</i><span>${c(name)}</span></span><span class="sn-tile-v">${big}</span>${note ? `<span class="sn-tile-s">${note}</span>` : ""}${extra || ""}</button>`;
  const num = (n, u) => `<b class="num">${n}</b> <small>${u}</small>`, txt = (s) => `<b class="txt">${s}</b>`;
  const due = v.vax, soon = due && (due.status === "late" || due.status === "soon"), care = ih();
  const careLate = care > 0 && nt.some((y) => { const k = Zs(y); return k.due && !k.never && k.left < 0; });
  return `${jt()}${Pi(i("Santé"), v.dog.name)}
  ${soon ? `<div class="card list sn-care"><button class="row" data-act="vaxSheet" data-c="${due.code}"><i class="sn-app" style="--c:${due.status === "late" ? "var(--red)" : (si[due.ty] || si.autre).color}">${(si[due.ty] || si.autre).icon}</i><div class="main"><div class="t">${c(i(due.t))}</div><div class="s ${due.status === "late" ? "late" : ""}">${c(Un(due.due))}</div></div><span class="chev">${M.chevR}</span></button></div>` : ""}
  <div class="sn-tiles">
    ${tile("croissance", "var(--accent)", M.dna, i("Croissance"), v.w ? num(qa(v.w.kg), "kg") : txt(i("Aucune pesée")), v.growth ? i(v.growth.st === "ok" ? "Dans le repère" : v.growth.st === "low" ? "Un peu en dessous du repère" : "Un peu au-dessus du repère") : v.w ? c(Ne(de(v.w.date), { day: "numeric", month: "short" })) : "", false, snSpark(v.weights) || " ")}
    ${tile("traitements", "var(--pink)", M.pill, i("Traitements"), v.meds.length ? num(v.meds.length, i("en cours")) : txt(i("Aucun en cours")), v.doses.length ? i("{a}/{b} prises aujourd'hui", { a: v.dosesDone, b: v.doses.length }) : "")}
    ${tile("vaccins", "var(--blue)", M.syringe, i("Vaccins"), due ? txt(c(Un(due.due))) : txt(i("À jour")), due ? c(i(due.t)) : "", due && due.status === "late")}
    ${tile("proprete", Ge.pipi.c, Ge.pipi.i, i("Propreté"), num(v.pee, i("pipi aujourd'hui")), v.clean.pct != null ? i("{p} % dehors sur 7 jours", { p: v.clean.pct }) : "")}
    ${tile("nourriture", "var(--orange)", M.bowl, i("Nourriture"), v.food && v.food.daily ? num("~" + Math.floor(v.food.daysLeft), i("jours de croquettes")) : txt(i("À configurer")), v.dog.ration ? c(i("{r} par jour", { r: v.dog.ration })) : "", v.food && v.food.daily && v.food.daysLeft <= 5)}
    ${tile("soins", "var(--teal)", Hu, i("Soins"), care ? num(care, i("à faire")) : txt(i(nt.some((y) => Ou(y[0]).last) ? "À jour" : "À commencer")), i("Brossage, dents, oreilles, griffes, bain"), careLate)}
  </div>
  <div class="card list sn-links">
    <button class="row" data-act="go" data-tab="sante/semaine"><span class="ico" style="--c:var(--accent)">${M.cal || ""}</span><div class="main"><div class="t">${i("Bilan de la semaine")}</div><div class="s">${i("Balades, repas, besoins, famille et programme proposé")}</div></div><span class="chev">${M.chevR}</span></button>
    <button class="row" data-act="vet"><span class="ico" style="--c:var(--blue)">${M.steth.replace("<svg", '<svg width="18" height="18"')}</span><div class="main"><div class="t">${i("Résumé pour le vétérinaire")}</div><div class="s">${i("30 derniers jours : journal, traitements, poids, notes")}</div></div><span class="chev">${M.chevR}</span></button>
  </div>`;
}
