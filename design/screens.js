/* Sentier: screens of the 2026 redesign.
   Injected inside the app closure by build.mjs. Single-letter helpers belong to the
   app bundle: i = translate, c = escape, M = icons, te = categories, Q = "HH:MM" to minutes. */
const snOn = () => document.documentElement.dataset.skin === "sentier";

const SN_TXT = {
  "Sentier": { en: "Trail", de: "Wanderweg", it: "Sentiero", es: "Sendero", pt: "Trilho", nl: "Wandelpad", pl: "Szlak", hr: "Staza", ru: "Тропа", zh: "步道", ja: "トレイル", ko: "산책길" },
  "Bleu et jaune, les couleurs que voit votre chien": { en: "Blue and yellow, the colours your dog sees", de: "Blau und Gelb, die Farben, die Ihr Hund sieht", it: "Blu e giallo, i colori che vede il tuo cane", es: "Azul y amarillo, los colores que ve tu perro", pt: "Azul e amarelo, as cores que o seu cão vê", nl: "Blauw en geel, de kleuren die je hond ziet", pl: "Niebieski i żółty, kolory, które widzi twój pies", hr: "Plava i žuta, boje koje vaš pas vidi", ru: "Синий и жёлтый: цвета, которые видит ваша собака", zh: "蓝与黄，狗狗能看见的颜色", ja: "青と黄色、愛犬に見える色", ko: "파랑과 노랑, 강아지가 보는 색" },
  "Design Sentier activé": { en: "Trail design on", de: "Design Wanderweg aktiviert", it: "Design Sentiero attivato", es: "Diseño Sendero activado", pt: "Design Trilho ativado", nl: "Ontwerp Wandelpad ingeschakeld", pl: "Włączono styl Szlak", hr: "Dizajn Staza uključen", ru: "Дизайн «Тропа» включён", zh: "已启用步道设计", ja: "トレイルデザインをオンにしました", ko: "산책길 디자인을 켰습니다" },
};
const snT = (s) => (Ce === "fr" ? s : (SN_TXT[s] && (SN_TXT[s][Ce] || SN_TXT[s].en)) || i(s));

const snIn = (min) => {
  const h = Math.floor(Math.abs(min) / 60), m = Math.abs(min) % 60;
  return h ? h + " h" + (m ? " " + String(m).padStart(2, "0") : "") : m + " min";
};

/* The task to put on the signpost. When nothing is coming up but something was missed,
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
    h += `<button class="dayb ${ds === v.today ? "today" : ""} ${ds === v.sel ? "sel" : ""}" data-act="selday" data-d="${ds}" ${ds === v.sel ? 'aria-current="date"' : ""} aria-label="${c(Ne(dt, { weekday: "long", day: "numeric", month: "long" }))}"><span class="l">${c(names[dt.getDay()])}</span><span class="n num">${dt.getDate()}</span><span class="sn-daybar">${past ? `<i style="width:${Math.round(day.pct * 100)}%"></i>` : ""}</span></button>`;
  }
  return `<div class="week sn-week"><button class="nav" data-act="week" data-n="-7" aria-label="${i("Semaine précédente")}">${M.chevL}</button><div class="days">${h}</div><button class="nav" data-act="week" data-n="7" aria-label="${i("Semaine suivante")}">${M.chevR2}</button></div>`;
}

function snRing(v) {
  const from = v.anim && v.anim.day === v.sel ? v.anim.from : null, r = v.day;
  return `<div class="sum sn-ring">${An(r.pct, 92, 9, "var(--sn-go)", from)}${un("celebrate") && d.celebrate.day === v.sel ? Ud() : ""}<div class="sn-ring-n num"><b class="${v.anim && v.anim.day === v.sel ? "bump" : ""}">${r.n}</b><small>/${r.total}</small></div></div>`;
}

function snSign(v) {
  const r = v.day;
  if (!v.isToday)
    return `<div class="sn-sign quiet"><div class="sn-sign-m"><b class="sn-sign-t">${r.total ? c(i(r.n === r.total ? "Tout est fait" : "{n} restante(s)", { n: r.total - r.n })) : i("Rien de prévu ce jour-là.")}</b></div></div>`;
  const t = snNext(r, v.now);
  if (!t)
    return `<div class="sn-sign ${r.total ? "alldone" : "quiet"}"><div class="sn-sign-m"><b class="sn-sign-t">${i(r.total ? "Tout est fait pour aujourd'hui." : "Rien de prévu ce jour-là.")}</b></div></div>`;
  const diff = Q(t.time) - v.now, late = diff <= -30, cat = te[t.cat] || te.autre;
  const when = late ? i("En retard") : diff <= 0 ? i("maintenant") : i("dans {t}", { t: snIn(diff) });
  return `<div class="sn-sign ${late ? "late" : ""}"><div class="sn-sign-m" data-act="jump" data-to="task-${c(t.key)}" role="button" tabindex="0"><span class="sn-sign-h num">${c(t.time)}</span><b class="sn-sign-t"><i class="sn-ic">${cat.icon}</i><span>${c(t.title)}</span></b><span class="sn-sign-w">${c(when)}</span></div>${Ta() ? `<button class="hx-tick sn-tick" data-act="toggle" data-k="${c(t.key)}" aria-label="${i("Marquer comme fait")} : ${c(t.title)}">${M.tick}</button>` : ""}</div>`;
}

/* The lead: one continuous line from the handle to the dog. The gap between two tasks
   grows with the time between them, so the rhythm of the day is visible. */
const SN_X = [26, 38, 30, 16, 22, 36];
const snGap = (a, b) => Math.max(6, Math.min(54, Math.round((b - a) / 5.5)));
const snSeg = (x1, x2, cls, inner) =>
  `<span class="sn-seg ${cls}" aria-hidden="true"><svg viewBox="0 0 52 100" preserveAspectRatio="none"><path d="M${x1} 0C${x1} 52 ${x2} 48 ${x2} 100" vector-effect="non-scaling-stroke"/></svg>${inner || ""}</span>`;

function snLead(v) {
  const r = v.day;
  const list = r.tasks.filter((t) => (!d.catF || t.cat === d.catF) && (!d.mine || !Be || t.who === Be || !t.who));
  if (!list.length)
    return `<div class="card empty">${i("Rien de prévu ce jour-là.")}${ce() ? `<br><button class="btn ghost" style="margin-top:12px" data-act="go" data-tab="planning">${i("Organiser la routine")}</button>` : ""}</div>`;
  const clock = Ue(v.date), X = (k) => SN_X[k % SN_X.length];
  const nowTag = (pct, x) => `<em class="sn-now num" style="top:${pct}%;left:${x}px">${c(clock)}</em>`;
  const next = v.isToday ? snNext(r, v.now) : null;
  const first = Q(list[0].time), last = Q(list[list.length - 1].time);
  let h = `<div class="sn-row sn-start" aria-hidden="true" style="--x:${X(0)}px;--gap:18px"><svg class="sn-handle" viewBox="0 0 40 40"><path d="M20 38C6 30 5 6 20 4c15 2 14 26 0 34Z"/></svg>${v.isToday && v.now < first ? snSeg(20, X(0), "", nowTag(60, (20 + X(0)) / 2)) : snSeg(20, X(0), "done")}</div>`;
  list.forEach((t, k) => {
    const done = r.done[t.key], cat = te[t.cat] || te.autre, at = Q(t.time), end = k === list.length - 1;
    const nAt = end ? at + 100 : Q(list[k + 1].time), x = X(k), nx = end ? 26 : X(k + 1);
    const late = (!done && v.isToday && at + 30 < v.now) || (!done && v.sel < v.today);
    const here = v.isToday && v.now >= at && (end ? true : v.now < nAt);
    const past = v.sel < v.today || (v.isToday && (end ? false : v.now >= nAt));
    const edge = Math.min(50, 3100 / (58 + snGap(at, nAt)));
    const pct = end ? 50 : Math.max(edge, Math.min(100 - edge, ((v.now - at) / Math.max(1, nAt - at)) * 100));
    const who = done ? done.byName || (done.by ? ll(done.by) : "") : "";
    const planned = (t.extra && K.extras[t.xid] && K.extras[t.xid].planned) || t.time;
    const moved = done && done.at && done.at !== planned;
    const pop = un("pop"), isPop = pop && pop.key === t.key && pop.day === v.sel;
    const sub = done
      ? `<span class="ok" ${Ta() ? `data-act="tickTime" data-k="${c(t.key)}" role="button" tabindex="0"` : ""}>${done.at ? i("Fait à {t}", { t: c(done.at) }) : i("Fait")}</span>${who ? " " + i("par {w}", { w: c(who) }) : ""}${moved ? ", " + i("prévu {t}", { t: c(planned) }) : ""}`
      : (late ? `<span class="sn-late">${i("En retard")}</span>` : "") + (t.detail ? (late ? ", " : "") + c(t.detail) : "");
    const time = done && done.at ? done.at : t.time;
    h += `<div class="task sn-row ${done ? "done" : ""} ${late ? "is-late" : ""} ${next && next.key === t.key ? "is-next" : ""} ${isPop && done ? "flash" : ""}" id="task-${c(t.key)}" style="--x:${x}px;--gap:${end ? (here ? 36 : 16) : snGap(at, nAt)}px;--c:${cat.color}">
      ${done && Ta() ? `<button class="time num tt-edit" data-act="tickTime" data-k="${c(t.key)}" aria-label="${i("Changer l'heure")} : ${c(t.title)}">${c(time)}</button>` : `<span class="time num">${c(time)}</span>`}
      <span class="sn-rail">${snSeg(x, nx, past || (done && (end || r.done[list[k + 1].key])) ? "done" : here ? "half" : "", here ? nowTag(pct, x + (nx - x) * pct / 100) : "")}<i class="sn-node">${cat.icon}</i></span>
      <div class="main" ${t.extra && ce() ? `data-act="extraEdit" data-id="${c(t.xid)}" role="button" tabindex="0"` : ""}><div class="t">${c(t.title)}${t.extra ? ` <span class="xtra">${i("Extra")}</span>` : ""}</div>${sub ? `<div class="s">${sub}</div>` : ""}</div>${da(sa(t.who), 26)}
      <button class="check ${done ? "on" : ""} ${isPop ? (done ? "pop" : "unpop") : ""}" data-act="toggle" data-k="${c(t.key)}" aria-pressed="${done ? "true" : "false"}" aria-label="${i(done ? "Annuler" : "Marquer comme fait")} : ${c(t.title)}" ${Ta() ? "" : "disabled"}><span>${done ? Od : ""}</span></button></div>`;
  });
  const dog = le() || {};
  return `<div class="sn-lead">${h}<div class="sn-row sn-end" style="--x:26px"><span class="time"></span><span class="sn-rail">${Oi(dog)}</span><div class="main"><div class="t">${c(dog.name || i("Votre chien"))}</div></div></div></div>`;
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
  <div class="top sn-top"><div><h1>${c(v.title)}</h1><div class="sn-date">${c(v.sub)}</div></div>${v.isToday ? "" : `<button class="btn ghost" data-act="selday" data-d="${v.today}">${i("Aujourd'hui")}</button>`}<button class="dogbtn" data-act="dogMenu" aria-label="${i("Mes chiens")}">${Oi(v.dog)}${qn().length > 1 ? `<span class="dogbtn-n">${qn().length}</span>` : ""}</button></div>
  <div class="sn-today">
    <div class="sn-a">
      ${snWeek(v)}
      ${v.isToday ? Fc(v.dog) : ""}
      <div class="hx sn-hero">${snRing(v)}${snSign(v)}</div>
      ${v.isToday ? ru() : ""}
      ${v.isToday ? Ch() : ""}
      ${clean(v.alerts)}
      ${Kp()}
    </div>
    <div class="sn-c">
      <div class="sec-h hx-h" id="prog-h"><h2>${i(v.isToday ? "Programme du jour" : "Programme")}</h2>${ce() ? `<button class="hx-add" data-act="extraAdd" data-d="${v.sel}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>${i("Extra")}</button>` : ""}</div>
      ${filters}${v.cats ? `<div class="catstats sn-cats">${v.cats}</div>` : ""}
      <div id="timeline">${snLead(v)}</div>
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
    `<button class="sn-tile ${warn ? "warn" : ""} ${extra ? "wide" : ""}" data-act="goSub" data-tab="sante" data-sub="${sub}" style="--c:${color}"><span class="sn-tile-h"><i class="sn-ic">${icon}</i>${c(name)}</span><span class="sn-tile-v">${big}</span>${note ? `<span class="sn-tile-s">${note}</span>` : ""}${extra || ""}</button>`;
  const num = (n, u) => `<b class="num">${n}</b> <small>${u}</small>`, txt = (s) => `<b class="txt">${s}</b>`;
  const due = v.vax, soon = due && (due.status === "late" || due.status === "soon"), care = ih();
  const careLate = care > 0 && nt.some((y) => { const k = Zs(y); return k.due && !k.never && k.left < 0; });
  return `${jt()}${Pi(i("Santé"), v.dog.name)}
  ${soon ? `<button class="sn-sign sn-care ${due.status === "late" ? "late" : ""}" data-act="vaxSheet" data-c="${due.code}"><span class="sn-sign-m"><b class="sn-sign-t"><i class="sn-ic">${(si[due.ty] || si.autre).icon}</i><span>${c(i(due.t))}</span></b><span class="sn-sign-w">${c(Un(due.due))}</span></span></button>` : ""}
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
