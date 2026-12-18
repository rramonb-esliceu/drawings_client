const CERCLE = "1";
const QUADRAT = "2";
const TRIANGLE = "3";
const ESTRELLA = "4";
const LLAPIS = "5";
const LINIA_PUNTS = "6";
const SELECCIONAR = "7";

const CLAU_PORTAPAPERS = "dibuixEditor:porta";
const CLAU_COLORS = "dibuixEditor:colors";

function obtenir(id) {
  return document.getElementById(id);
}

const canvas = obtenir("canvas");
const context = canvas.getContext("2d");
const selectorEina = obtenir("eines");
const inputColor = obtenir("color");
const inputTamany = obtenir("tamany");
const inputNomDibuix = obtenir("nomDibuix");
const inputAmplada = obtenir("amplada");
const inputAlcada = obtenir("alcada");
const llistaFigures = obtenir("objectes");
const dialegAjuda = obtenir("dialegAjuda");
const propNom = obtenir("propNom");
const propX = obtenir("propX");
const propY = obtenir("propY");
const propTamany = obtenir("propTamany");
const propColor = obtenir("propColor");
const colorMultiple = obtenir("multiColor");

let idDibuix = Number(dibuixId) || 0;
let figures = [];
let figuresSeleccionades = [];
let pilaDesfer = [];
let pilaRefer = [];
let comptadorNoms = 0;
let versioPrevisualitzada = null;
let liniaEnCurs = null;
let accioActual = null;
let figuraArrossegada = null;
let zoom = 1;
let panX = 0;
let panY = 0;
let espaiPremut = false;
let margeClic = 4;
let comptagotesActiu = false;
let temporitzadorDesat;
let desantAra = false;
let hiHaCanvisPendents = false;
let vegadesEnganxat = 0;
let horaUltimToc = 0;
let ultimaClauCanvi = "";
let horaUltimCanvi = 0;
let colorsRecents = JSON.parse(localStorage.getItem(CLAU_COLORS) || "[]");

function conte(llista, element) {
  return llista.indexOf(element) != -1;
}

function llistaSense(llista, elementsAEliminar) {
  const resultat = [];
  for (let i = 0; i < llista.length; i++) {
    if (!conte(elementsAEliminar, llista[i])) resultat.push(llista[i]);
  }
  return resultat;
}

function figuresATextos() {
  const textos = [];
  for (let i = 0; i < figures.length; i++) textos.push(JSON.stringify(figures[i]));
  return textos;
}

function figuresSeleccionadesEnOrdre() {
  const resultat = [];
  for (let i = 0; i < figures.length; i++) {
    if (conte(figuresSeleccionades, figures[i])) resultat.push(figures[i]);
  }
  return resultat;
}

function copiaProfunda(objecte) {
  return JSON.parse(JSON.stringify(objecte));
}

function numeroDelInput(input) {
  if (input.value.trim() == "") return NaN;
  return Number(input.value);
}

function mostraMissatge(idElement, text, esError) {
  const element = obtenir(idElement);
  element.textContent = text;
  if (esError) {
    element.classList.add("error");
  } else {
    element.classList.remove("error");
  }
}

function convertFormesAFigures(textos) {
  const resultat = [];
  for (let i = 0; i < textos.length; i++) {
    const figura = JSON.parse(textos[i]);
    figura.tamany = Number(figura.tamany);
    resultat.push(figura);
  }
  return resultat;
}

function posicioFigura(f) {
  if (f.punts) return f.punts[0];
  return { x: f.posicionX, y: f.posicionY };
}

function llegeixPortapapers() {
  return JSON.parse(localStorage.getItem(CLAU_PORTAPAPERS) || "[]");
}

if (formesGuardades) figures = convertFormesAFigures(formesGuardades);

function moureSeleccio(dx, dy) {
  for (let i = 0; i < figuresSeleccionades.length; i++) moureFigura(figuresSeleccionades[i], dx, dy);
}

function moureFigura(f, dx, dy) {
  if (f.punts) {
    for (let i = 0; i < f.punts.length; i++) {
      f.punts[i].x += dx;
      f.punts[i].y += dy;
    }
  } else {
    f.posicionX += dx;
    f.posicionY += dy;
  }
}

function recalculaComptadorNoms() {
  comptadorNoms = 0;
  for (let i = 0; i < figures.length; i++) {
    const paraules = (figures[i].nom || "").split(" ");
    const numero = parseInt(paraules[paraules.length - 1]) || 0;
    if (numero > comptadorNoms) comptadorNoms = numero;
  }
}

function vertexsFigura(f) {
  const t = f.tamany;
  const x = f.posicionX;
  const y = f.posicionY;
  if (f.forma == TRIANGLE) {
    const altura = t * Math.sqrt(3) / 2;
    return [
      { x: x, y: y - 2 * altura / 3 },
      { x: x + t / 2, y: y + altura / 3 },
      { x: x - t / 2, y: y + altura / 3 }
    ];
  }
  const vertexs = [];
  for (let i = 0; i < 14; i++) {
    let radi = t;
    if (i % 2 == 1) radi = t / 2;
    const angle = (90 + i * 360 / 14) * Math.PI / 180;
    vertexs.push({ x: x + radi * Math.cos(angle), y: y - radi * Math.sin(angle) });
  }
  return vertexs;
}

function tracaPunts(ctx, punts) {
  for (let i = 0; i < punts.length; i++) {
    if (i == 0) {
      ctx.moveTo(punts[i].x, punts[i].y);
    } else {
      ctx.lineTo(punts[i].x, punts[i].y);
    }
  }
}

function dibuixaFigura(ctx, f, gruixMinim) {
  if (gruixMinim === undefined) gruixMinim = 0;
  ctx.fillStyle = f.color;
  ctx.strokeStyle = f.color;
  ctx.beginPath();

  if (f.forma == CERCLE) {
    ctx.arc(f.posicionX, f.posicionY, f.tamany, 0, Math.PI * 2);
    ctx.fill();
  } else if (f.forma == QUADRAT) {
    ctx.rect(f.posicionX - f.tamany / 2, f.posicionY - f.tamany / 2, f.tamany, f.tamany);
    ctx.fill();
  } else if (f.punts) {
    tracaPunts(ctx, f.punts);
    ctx.lineWidth = Math.max(f.tamany, gruixMinim);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.stroke();
  } else {
    tracaPunts(ctx, vertexsFigura(f));
    ctx.closePath();
    ctx.fill();
  }
}

function calculaCaixa(f) {
  const t = f.tamany;
  const x = f.posicionX;
  const y = f.posicionY;
  if (f.punts) {
    let minX = f.punts[0].x;
    let maxX = f.punts[0].x;
    let minY = f.punts[0].y;
    let maxY = f.punts[0].y;
    for (let i = 1; i < f.punts.length; i++) {
      minX = Math.min(minX, f.punts[i].x);
      maxX = Math.max(maxX, f.punts[i].x);
      minY = Math.min(minY, f.punts[i].y);
      maxY = Math.max(maxY, f.punts[i].y);
    }
    return { x: minX - t / 2, y: minY - t / 2, w: maxX - minX + t, h: maxY - minY + t };
  }
  if (f.forma == QUADRAT) {
    return { x: x - t / 2, y: y - t / 2, w: t, h: t };
  }
  if (f.forma == TRIANGLE) {
    const altura = t * Math.sqrt(3) / 2;
    return { x: x - t / 2, y: y - 2 * altura / 3, w: t, h: altura };
  }
  return { x: x - t, y: y - t, w: 2 * t, h: 2 * t };
}

function distanciaAlSegment(px, py, a, b) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const longitud2 = dx * dx + dy * dy;
  let t = 0;
  if (longitud2 != 0) {
    t = ((px - a.x) * dx + (py - a.y) * dy) / longitud2;
    t = Math.max(0, Math.min(1, t));
  }
  return Math.hypot(px - a.x - t * dx, py - a.y - t * dy);
}

function cercaFiguraAlPunt(x, y) {
  for (let i = figures.length - 1; i >= 0; i--) {
    const f = figures[i];
    let esDins = false;
    if (f.punts) {
      const distanciaMaxima = Math.max(f.tamany / 2, 3) + margeClic;
      for (let j = 0; j < f.punts.length; j++) {
        let anterior = f.punts[j];
        if (j > 0) anterior = f.punts[j - 1];
        if (distanciaAlSegment(x, y, anterior, f.punts[j]) <= distanciaMaxima) esDins = true;
      }
    } else {
      const caixa = calculaCaixa(f);
      esDins = x >= caixa.x - margeClic && x <= caixa.x + caixa.w + margeClic &&
        y >= caixa.y - margeClic && y <= caixa.y + caixa.h + margeClic;
    }
    if (esDins) return f;
  }
  return null;
}

function creaFigura(x, y, ambPunts) {
  comptadorNoms++;
  const figura = {
    forma: selectorEina.value,
    color: inputColor.value,
    tamany: Math.max(1, Number(inputTamany.value) || 1),
    nom: selectorEina.selectedOptions[0].text + " " + comptadorNoms
  };
  if (ambPunts) {
    figura.punts = [{ x: x, y: y }];
  } else {
    figura.posicionX = x;
    figura.posicionY = y;
  }
  figures.push(figura);
  recordaColor(figura.color);
  return figura;
}

function pinta() {
  context.setTransform(1, 0, 0, 1, 0, 0);
  context.clearRect(0, 0, canvas.width, canvas.height);
  // El zoom i el desplaçament només afecten com es pinta: les coordenades lògiques no canvien (R16)
  context.setTransform(zoom, 0, 0, zoom, panX, panY);

  for (let i = 0; i < figures.length; i++) dibuixaFigura(context, figures[i]);

  context.save();
  context.lineWidth = 1 / zoom;
  context.setLineDash([5 / zoom, 3 / zoom]);
  if (zoom != 1 || panX != 0 || panY != 0) {
    context.strokeStyle = "#bbb";
    context.strokeRect(0, 0, canvas.width, canvas.height);
  }
  context.strokeStyle = "#1a73e8";
  for (let i = 0; i < figuresSeleccionades.length; i++) {
    const caixa = calculaCaixa(figuresSeleccionades[i]);
    const marge = 2 / zoom;
    context.strokeRect(caixa.x - marge, caixa.y - marge, caixa.w + 2 * marge, caixa.h + 2 * marge);
  }
  if (accioActual && accioActual.tipus == "rect") {
    const r = rectangleSeleccio(accioActual);
    context.fillStyle = "rgba(26,115,232,.12)";
    context.fillRect(r.x, r.y, r.w, r.h);
    context.strokeRect(r.x, r.y, r.w, r.h);
  }
  context.restore();

  pintaLlistaFigures();

  if (potEscriure) {
    const mirantVersio = versioPrevisualitzada != null;
    obtenir("btnDesfer").disabled = pilaDesfer.length == 0 || mirantVersio;
    obtenir("btnRefer").disabled = pilaRefer.length == 0 || mirantVersio;
    const botonsSeleccio = ["btnCopia", "btnRetalla", "btnDuplica"];
    for (let i = 0; i < botonsSeleccio.length; i++) {
      obtenir(botonsSeleccio[i]).disabled = figuresSeleccionades.length == 0 || mirantVersio;
    }
    obtenir("btnEnganxa").disabled = llegeixPortapapers().length == 0 || mirantVersio;
  }
}

function dibuixaMiniatura(canvasMiniatura, f) {
  const ctx = canvasMiniatura.getContext("2d");
  const caixa = calculaCaixa(f);
  const escala = 28 / Math.max(caixa.w, caixa.h, 1);
  ctx.translate(16, 16);
  ctx.scale(escala, escala);
  ctx.translate(-caixa.x - caixa.w / 2, -caixa.y - caixa.h / 2);
  dibuixaFigura(ctx, f, 1.5 / escala);
}

function pintaLlistaFigures() {
  llistaFigures.innerHTML = "";
  const potEditar = potEscriure && versioPrevisualitzada == null;
  // De dalt a baix: la figura de dalt és la que està al davant
  for (let i = figures.length - 1; i >= 0; i--) {
    llistaFigures.appendChild(creaElementDeLlista(figures[i], potEditar));
  }
}

function creaElementDeLlista(f, potEditar) {
  const li = document.createElement("li");
  const miniatura = document.createElement("canvas");
  const nom = document.createElement("span");

  li.className = "objecte";
  if (conte(figuresSeleccionades, f)) li.className += " seleccionat";
  if (potEditar) li.className += " reordenable";
  miniatura.className = "miniatura";
  miniatura.width = 32;
  miniatura.height = 32;
  dibuixaMiniatura(miniatura, f);
  nom.textContent = f.nom;
  li.appendChild(miniatura);
  li.appendChild(nom);

  li.onclick = function (e) {
    if (comptagotesActiu) {
      agafaColorDeFigura(f);
      return;
    }
    if (potEditar) selectorEina.value = SELECCIONAR;
    if (e.shiftKey || e.ctrlKey || e.metaKey) {
      selecciona(alternaEnSeleccio(f));
    } else {
      selecciona([f]);
    }
  };

  if (potEditar) {
    li.draggable = true;
    li.ondragstart = function (e) {
      figuraArrossegada = f;
      e.dataTransfer.setData("text/plain", f.nom);
      li.classList.add("arrossegant");
    };
    li.ondragover = function (e) {
      e.preventDefault();
      const mitadSuperior = esMitatSuperior(e, li);
      li.classList.toggle("drop-damunt", mitadSuperior);
      li.classList.toggle("drop-sota", !mitadSuperior);
    };
    li.ondragleave = function () {
      li.classList.remove("drop-damunt", "drop-sota");
    };
    li.ondrop = function (e) {
      e.preventDefault();
      e.stopPropagation();
      reordenaFigura(figuraArrossegada, f, esMitatSuperior(e, li));
    };
    li.ondragend = pintaLlistaFigures;

    const botoBorrar = document.createElement("button");
    botoBorrar.type = "button";
    botoBorrar.textContent = "Borrar";
    botoBorrar.onclick = function (e) {
      e.stopPropagation();
      esborraFigures([f]);
    };
    li.appendChild(botoBorrar);
  }
  return li;
}

function esMitatSuperior(e, li) {
  return e.clientY < li.getBoundingClientRect().top + li.offsetHeight / 2;
}

function alternaEnSeleccio(f) {
  if (conte(figuresSeleccionades, f)) return llistaSense(figuresSeleccionades, [f]);
  return figuresSeleccionades.concat([f]);
}

llistaFigures.ondragover = function (e) {
  e.preventDefault();
};
llistaFigures.ondrop = function (e) { // zona buida de la llista: la figura va al fons de tot
  e.preventDefault();
  reordenaFigura(figuraArrossegada, null, false);
};

function reordenaFigura(figura, figuraObjectiu, damunt) {
  if (!figura || figura == figuraObjectiu) return;
  if (!iniciCanvi(null)) return;
  figures = llistaSense(figures, [figura]);
  let posicio = 0; // si no hi ha objectiu, al fons
  if (figuraObjectiu) {
    posicio = figures.indexOf(figuraObjectiu);
    if (damunt) posicio++;
  }
  figures.splice(posicio, 0, figura);
  finalCanvi(true);
}

function selecciona(llista) {
  figuresSeleccionades = llista;
  pinta();
  actualitzaPanell();
  desaConfiguracio();
}

function actualitzaPanell() {
  const quantes = figuresSeleccionades.length;
  const primera = figuresSeleccionades[0];
  const bloquejat = !potEscriure || versioPrevisualitzada != null;

  obtenir("panellMultiple").style.display = quantes > 1 ? "block" : "none";
  obtenir("panellPropietats").style.display = quantes == 1 ? "block" : "none";

  if (quantes > 1) {
    obtenir("textMultiple").textContent = quantes + " objectes seleccionats";
    colorMultiple.value = primera.color;
  }
  if (quantes == 1) {
    propNom.value = primera.nom;
    propX.value = Math.round(posicioFigura(primera).x);
    propY.value = Math.round(posicioFigura(primera).y);
    propTamany.value = Math.round(primera.tamany);
    propColor.value = primera.color;
    let etiqueta = "Mida";
    if (primera.forma == CERCLE) {
      etiqueta = "Radi";
    } else if (primera.punts) {
      etiqueta = "Gruix";
    }
    obtenir("etiquetaTamany").textContent = etiqueta;
  }

  const controls = document.querySelectorAll(".props-panel input, .props-panel button");
  for (let i = 0; i < controls.length; i++) controls[i].disabled = bloquejat;
}

function canviaPosicio(input, coordenada) {
  const nouValor = numeroDelInput(input);
  if (!isFinite(nouValor) || !iniciCanvi(coordenada)) return;
  for (let i = 0; i < figuresSeleccionades.length; i++) {
    const f = figuresSeleccionades[i];
    if (coordenada == "x") {
      moureFigura(f, nouValor - posicioFigura(f).x, 0);
    } else {
      moureFigura(f, 0, nouValor - posicioFigura(f).y);
    }
  }
  finalCanvi(false);
}
propX.oninput = function () {
  canviaPosicio(propX, "x");
};
propY.oninput = function () {
  canviaPosicio(propY, "y");
};

function canviaCampSeleccio(camp, valor) {
  if (!iniciCanvi(camp)) return;
  for (let i = 0; i < figuresSeleccionades.length; i++) figuresSeleccionades[i][camp] = valor;
  finalCanvi(false);
}
propTamany.oninput = function () {
  if (numeroDelInput(propTamany) >= 1) canviaCampSeleccio("tamany", numeroDelInput(propTamany));
};
propNom.oninput = function () {
  canviaCampSeleccio("nom", propNom.value);
};
propColor.oninput = function () {
  canviaCampSeleccio("color", propColor.value);
};
colorMultiple.oninput = function () {
  canviaCampSeleccio("color", colorMultiple.value);
};

obtenir("btnBorraSeleccio").onclick = function () {
  esborraFigures(figuresSeleccionades);
};

function guardaEstatPerDesfer(clau) {
  const ara = Date.now();
  if (!clau || clau != ultimaClauCanvi || ara - horaUltimCanvi > 1000) pilaDesfer.push(JSON.stringify(figures));
  ultimaClauCanvi = clau;
  horaUltimCanvi = ara;
  pilaRefer = [];
  liniaEnCurs = null;
}

function iniciCanvi(clau) {
  if (!potEscriure || versioPrevisualitzada != null) return false;
  guardaEstatPerDesfer(clau);
  return true;
}

function finalCanvi(ambPanell) {
  pinta();
  if (ambPanell) actualitzaPanell();
  programaDesat();
}

function saltaEstat(origen, destinacio) {
  if (!potEscriure || versioPrevisualitzada != null || origen.length == 0) return;
  destinacio.push(JSON.stringify(figures));
  figures = JSON.parse(origen.pop());
  figuresSeleccionades = [];
  liniaEnCurs = null;
  ultimaClauCanvi = "";
  pinta();
  actualitzaPanell();
  programaDesat();
}
function desfer() {
  saltaEstat(pilaDesfer, pilaRefer);
}
function refer() {
  saltaEstat(pilaRefer, pilaDesfer);
}

function esborraFigures(figuresAEsborrar) {
  if (figuresAEsborrar.length == 0 || !iniciCanvi(null)) return;
  const seleccionadesRestants = llistaSense(figuresSeleccionades, figuresAEsborrar);
  figures = llistaSense(figures, figuresAEsborrar);
  figuresSeleccionades = seleccionadesRestants;
  finalCanvi(true);
  desaConfiguracio();
}

function copiaFigures() {
  if (figuresSeleccionades.length == 0) return;
  localStorage.setItem(CLAU_PORTAPAPERS, JSON.stringify(figuresSeleccionadesEnOrdre()));
  vegadesEnganxat = 0;
  pinta();
}

function retallaFigures() {
  if (figuresSeleccionades.length == 0) return;
  copiaFigures();
  esborraFigures(figuresSeleccionades);
  vegadesEnganxat = -1; // el primer "enganxa" les deixa on eren
}

function enganxaFigures() {
  if (llegeixPortapapers().length == 0) return;
  vegadesEnganxat++;
  afegeixCopies(llegeixPortapapers(), 20 * vegadesEnganxat);
}

function duplicaFigures() {
  if (figuresSeleccionades.length == 0) return;
  afegeixCopies(copiaProfunda(figuresSeleccionadesEnOrdre()), 20);
}

function afegeixCopies(novesFigures, desplacament) {
  if (!iniciCanvi(null)) return;
  selectorEina.value = SELECCIONAR;
  for (let i = 0; i < novesFigures.length; i++) {
    const f = novesFigures[i];
    moureFigura(f, desplacament, desplacament);
    comptadorNoms++;
    f.nom = (f.nom || "Objecte").replace(/\s+\d+$/, "") + " " + comptadorNoms;
    figures.push(f);
  }
  figuresSeleccionades = novesFigures;
  finalCanvi(true);
  desaConfiguracio();
}

function desaConfiguracio() {
  if (!potEscriure) return;
  const indexsSeleccionades = [];
  for (let i = 0; i < figuresSeleccionades.length; i++) {
    indexsSeleccionades.push(figures.indexOf(figuresSeleccionades[i]));
  }
  const text = JSON.stringify({
    eina: selectorEina.value,
    color: inputColor.value,
    tamany: inputTamany.value,
    sel: indexsSeleccionades
  });
  localStorage.setItem("dibuixEditor:" + (idDibuix || "nou"), text);
  localStorage.setItem("dibuixEditor:ultima", text);
}

function recordaColor(color) {
  color = color.toLowerCase();
  const nous = [color];
  for (let i = 0; i < colorsRecents.length; i++) {
    if (colorsRecents[i] != color) nous.push(colorsRecents[i]);
  }
  colorsRecents = nous.slice(0, 10);
  localStorage.setItem(CLAU_COLORS, JSON.stringify(colorsRecents));
  pintaPaleta();
}

function pintaPaleta() {
  const paleta = obtenir("paletaRecents");
  if (!paleta) return;
  paleta.innerHTML = "";
  for (let i = 0; i < 10; i++) {
    const boto = document.createElement("button");
    const color = colorsRecents[i];
    boto.type = "button";
    boto.className = "mostra";
    if (!color) boto.className += " buida";
    boto.disabled = !color || versioPrevisualitzada != null;
    if (color) {
      boto.style.background = color;
      boto.title = color;
      boto.onclick = creaFuncioTriaColor(color);
    }
    paleta.appendChild(boto);
  }
}

function creaFuncioTriaColor(color) {
  return function () {
    triaColor(color);
  };
}

function triaColor(color) {
  activaComptagotes(false);
  inputColor.value = color;
  let algunaDiferent = false;
  for (let i = 0; i < figuresSeleccionades.length; i++) {
    if (figuresSeleccionades[i].color != color) algunaDiferent = true;
  }
  if (algunaDiferent && iniciCanvi(null)) {
    for (let i = 0; i < figuresSeleccionades.length; i++) figuresSeleccionades[i].color = color;
    finalCanvi(true);
  }
  recordaColor(color);
  desaConfiguracio();
}

function activaComptagotes(activat) {
  comptagotesActiu = activat;
  if (activat) liniaEnCurs = null;
  const boto = obtenir("btnComptagotes");
  if (boto) boto.classList.toggle("actiu", activat);
  canvas.classList.toggle("comptagotes", activat);
}

function agafaColorDeFigura(f) {
  activaComptagotes(false);
  inputColor.value = f.color;
  recordaColor(f.color);
  desaConfiguracio();
}

function coordenades(e) {
  const rect = canvas.getBoundingClientRect();
  const escalaX = canvas.width / canvas.clientWidth;
  const escalaY = canvas.height / canvas.clientHeight;
  const pixelX = (e.clientX - rect.left - canvas.clientLeft) * escalaX;
  const pixelY = (e.clientY - rect.top - canvas.clientTop) * escalaY;
  return {
    x: (pixelX - panX) / zoom,
    y: (pixelY - panY) / zoom,
    pixelX: pixelX,
    pixelY: pixelY,
    escalaX: escalaX,
    escalaY: escalaY
  };
}

function rectangleSeleccio(accio) {
  return {
    x: Math.min(accio.x0, accio.x1),
    y: Math.min(accio.y0, accio.y1),
    w: Math.abs(accio.x1 - accio.x0),
    h: Math.abs(accio.y1 - accio.y0)
  };
}

function rectanglesSeSolapen(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

canvas.onpointerdown = function (e) {
  if (e.pointerType == "touch") {
    margeClic = 16; // el dit és menys precís que el ratolí
  } else {
    margeClic = 4;
  }

  if (e.button == 1 || e.altKey || espaiPremut || (!potEscriure && e.pointerType == "touch")) {
    accioActual = { tipus: "pan", x: e.clientX, y: e.clientY };
    canvas.classList.add("panejant");
    return;
  }
  if (!potEscriure || versioPrevisualitzada != null) return;

  const c = coordenades(e);
  const eina = selectorEina.value;

  if (comptagotesActiu) {
    const figuraTrobada = cercaFiguraAlPunt(c.x, c.y);
    if (figuraTrobada) agafaColorDeFigura(figuraTrobada);
    return;
  }

  if (eina == SELECCIONAR) {
    const figuraTrobada = cercaFiguraAlPunt(c.x, c.y);
    if (figuraTrobada && e.shiftKey) {
      selecciona(alternaEnSeleccio(figuraTrobada));
      return;
    }
    if (figuraTrobada) {
      if (!conte(figuresSeleccionades, figuraTrobada)) selecciona([figuraTrobada]);
      accioActual = { tipus: "moure", x: c.x, y: c.y, mogut: false };
    } else {
      let seleccioBase = [];
      if (e.shiftKey) seleccioBase = figuresSeleccionades;
      accioActual = { tipus: "rect", x0: c.x, y0: c.y, x1: c.x, y1: c.y, base: seleccioBase };
      if (!e.shiftKey) selecciona([]);
    }
    return;
  }

  if (eina == LINIA_PUNTS) {
    const ara = Date.now();
    const esDobleClic = liniaEnCurs != null && ara - horaUltimToc < 300;
    horaUltimToc = ara;
    if (esDobleClic) {
      liniaEnCurs = null;
      return;
    }
    if (liniaEnCurs && conte(figures, liniaEnCurs)) {
      liniaEnCurs.punts.push({ x: c.x, y: c.y });
    } else {
      guardaEstatPerDesfer(null);
      liniaEnCurs = creaFigura(c.x, c.y, true);
    }
  } else if (eina == LLAPIS) {
    guardaEstatPerDesfer(null);
    accioActual = { tipus: "llapis", figura: creaFigura(c.x, c.y, true) };
  } else {
    guardaEstatPerDesfer(null);
    creaFigura(c.x, c.y, false);
  }
  pinta();
  programaDesat();
};

window.onpointermove = function (e) {
  if (!accioActual) return;
  const c = coordenades(e);

  if (accioActual.tipus == "pan") {
    panX += (e.clientX - accioActual.x) * c.escalaX;
    panY += (e.clientY - accioActual.y) * c.escalaY;
    accioActual.x = e.clientX;
    accioActual.y = e.clientY;
    pinta();
    return;
  }

  if (accioActual.tipus == "rect") {
    accioActual.x1 = c.x;
    accioActual.y1 = c.y;
    const rectangle = rectangleSeleccio(accioActual);
    figuresSeleccionades = accioActual.base.slice();
    for (let i = 0; i < figures.length; i++) {
      const f = figures[i];
      if (!conte(accioActual.base, f) && rectanglesSeSolapen(calculaCaixa(f), rectangle)) {
        figuresSeleccionades.push(f);
      }
    }
    actualitzaPanell();
    pinta();
    return;
  }

  if (accioActual.tipus == "llapis") {
    accioActual.figura.punts.push({ x: c.x, y: c.y });
  } else {
    const dx = c.x - accioActual.x;
    const dy = c.y - accioActual.y;
    if (dx == 0 && dy == 0) return;
    if (!accioActual.mogut) {
      guardaEstatPerDesfer(null);
      accioActual.mogut = true;
    }
    moureSeleccio(dx, dy);
    accioActual.x = c.x;
    accioActual.y = c.y;
    actualitzaPanell();
  }
  pinta();
  programaDesat();
};

function acabaAccio() {
  if (!accioActual) return;
  canvas.classList.remove("panejant");
  if (accioActual.tipus == "rect") desaConfiguracio();
  accioActual = null;
  pinta();
}
window.onpointerup = acabaAccio;
window.onpointercancel = acabaAccio;

canvas.onmousedown = function (e) {
  e.preventDefault();
};
canvas.oncontextmenu = function (e) {
  e.preventDefault();
};
canvas.onmouseenter = function () {
  document.activeElement.blur();
};

function actualitzaVista() {
  obtenir("nivellZoom").textContent = Math.round(zoom * 100) + "%";
  pinta();
}

function canviaZoom(factor, centreX, centreY) {
  const nouZoom = Math.min(8, Math.max(0.25, zoom * factor));
  panX = centreX - (centreX - panX) / zoom * nouZoom;
  panY = centreY - (centreY - panY) / zoom * nouZoom;
  zoom = nouZoom;
  actualitzaVista();
}

function reiniciaVista() {
  zoom = 1;
  panX = 0;
  panY = 0;
  actualitzaVista();
}

obtenir("btnZoomMes").onclick = function () {
  canviaZoom(1.25, canvas.width / 2, canvas.height / 2);
};
obtenir("btnZoomMenys").onclick = function () {
  canviaZoom(0.8, canvas.width / 2, canvas.height / 2);
};
obtenir("btnZoomReinicia").onclick = reiniciaVista;

canvas.addEventListener("wheel", function (e) {
  if (e.ctrlKey || e.metaKey) {
    e.preventDefault();
    const c = coordenades(e);
    const moviment = Math.max(-100, Math.min(100, e.deltaY));
    canviaZoom(Math.pow(1.0015, -moviment), c.pixelX, c.pixelY);
  } else if (potEscriure && versioPrevisualitzada == null && figuresSeleccionades.length > 0) {
    e.preventDefault();
    if (!iniciCanvi("roda")) return;
    let canviMida = -5;
    if (e.deltaY < 0) canviMida = 5;
    for (let i = 0; i < figuresSeleccionades.length; i++) {
      const f = figuresSeleccionades[i];
      f.tamany = Math.max(5, f.tamany + canviMida);
    }
    finalCanvi(true);
  }
}, { passive: false });

document.onkeydown = function (e) {
  const tag = e.target.tagName;
  const escrivint = tag == "INPUT" || tag == "TEXTAREA" || tag == "SELECT";
  const ctrl = e.ctrlKey || e.metaKey;
  const tecla = e.key.toLowerCase();

  if (tecla == "?" && !escrivint && !ctrl) {
    e.preventDefault();
    if (dialegAjuda.open) {
      dialegAjuda.close();
    } else {
      dialegAjuda.showModal();
    }
    return;
  }

  if (e.code == "Space" && !escrivint && tag != "BUTTON") {
    espaiPremut = true;
    canvas.classList.add("pan");
    if (canvas.matches(":hover")) {
      e.preventDefault();
    }
  }

  if (!potEscriure || versioPrevisualitzada != null || escrivint || dialegAjuda.open) return;

  if (ctrl) {
    if (tecla == "z") {
      e.preventDefault();
      if (e.shiftKey) {
        refer();
      } else {
        desfer();
      }
    } else if (tecla == "y") {
      e.preventDefault();
      refer();
    } else if (tecla == "a") {
      e.preventDefault();
      selectorEina.value = SELECCIONAR;
      selecciona(figures.slice());
    } else if (tecla == "c") {
      e.preventDefault();
      copiaFigures();
    } else if (tecla == "x") {
      e.preventDefault();
      retallaFigures();
    } else if (tecla == "v") {
      e.preventDefault();
      enganxaFigures();
    } else if (tecla == "d") {
      e.preventDefault();
      duplicaFigures();
    }
  } else if ((tecla == "delete" || tecla == "backspace") && figuresSeleccionades.length > 0) {
    e.preventDefault();
    esborraFigures(figuresSeleccionades);
  } else if (tecla.startsWith("arrow") && !e.altKey && figuresSeleccionades.length > 0) {
    e.preventDefault();
    let passos = 1;
    if (e.shiftKey) passos = 10;
    let dx = 0;
    let dy = 0;
    if (tecla == "arrowright") dx = passos;
    if (tecla == "arrowleft") dx = -passos;
    if (tecla == "arrowdown") dy = passos;
    if (tecla == "arrowup") dy = -passos;
    if (iniciCanvi("fletxes")) {
      moureSeleccio(dx, dy);
      finalCanvi(true);
    }
  } else if (tecla == "escape") {
    liniaEnCurs = null;
    if (comptagotesActiu) {
      activaComptagotes(false);
    } else {
      selecciona([]);
    }
  }
};

function deixaDePremerEspai() {
  espaiPremut = false;
  canvas.classList.remove("pan");
}
document.onkeyup = function (e) {
  if (e.code == "Space") deixaDePremerEspai();
};
window.onblur = deixaDePremerEspai;

obtenir("btnAjuda").onclick = function () {
  dialegAjuda.showModal();
};
obtenir("btnTancaAjuda").onclick = function () {
  dialegAjuda.close();
};
dialegAjuda.onclick = function (e) { // clic al fons del diàleg
  if (e.target == dialegAjuda) dialegAjuda.close();
};

function configuraMidaCanvas(input, maxim, propietat) {
  input.oninput = function () {
    if (input.value > maxim) input.value = maxim;
    if (input.value > 0) {
      canvas[propietat] = Number(input.value);
      pinta();
      programaDesat();
    }
  };
}
configuraMidaCanvas(inputAmplada, 800, "width");
configuraMidaCanvas(inputAlcada, 600, "height");
inputNomDibuix.oninput = programaDesat;

const panellObjectes = document.querySelector(".objects-panel");
new ResizeObserver(function () {
  panellObjectes.style.height = Math.max(canvas.offsetHeight, 320) + "px";
}).observe(canvas);

function programaDesat() {
  if (!potEscriure || versioPrevisualitzada != null) return;
  hiHaCanvisPendents = true;
  clearTimeout(temporitzadorDesat);
  temporitzadorDesat = setTimeout(function () {
    desaDibuix(false, null);
  }, 1500);
}

function dadesPerDesar() {
  if (inputNomDibuix.value.trim() == "") {
    inputNomDibuix.value = "Dibuix_" + new Date().toISOString().replace(/[:.]/g, "-");
  }
  return new URLSearchParams({
    id: idDibuix,
    nom: inputNomDibuix.value.trim(),
    amplada: canvas.width,
    alcada: canvas.height,
    formes: figuresATextos().join("###")
  });
}

function desaDibuix(forcar, alAcabar) {
  if (!potEscriure || versioPrevisualitzada != null || (!hiHaCanvisPendents && !forcar)) {
    if (alAcabar) alAcabar();
    return;
  }
  if (desantAra) {
    programaDesat();
    return;
  }
  if (idDibuix == 0 && figures.length == 0 && !forcar) {
    hiHaCanvisPendents = false;
    return;
  }

  desantAra = true;
  hiHaCanvisPendents = false;

  fetch("/editor/autodesa", { method: "POST", body: dadesPerDesar() })
    .then(function (resposta) {
      if (resposta.status == 401) {
        location.href = "/login";
        return null;
      }
      return resposta.text();
    })
    .then(function (text) {
      if (text === null) return;
      const id = parseInt(text);
      if (!(id > 0)) {
        mostraMissatge("estatDesat", "No tens permís per desar aquest dibuix.", true);
        return;
      }
      if (idDibuix == 0) {
        idDibuix = id;
        history.replaceState(null, "", "/editor/" + id);
        desaConfiguracio();
      }
      mostraMissatge("estatDesat", "Desat automàticament a les " + new Date().toLocaleTimeString(), false);
      carregaHistorialVersions();
    })
    .catch(function () {
      hiHaCanvisPendents = true;
      setTimeout(function () {
        desaDibuix(false, null);
      }, 10000);
      mostraMissatge("estatDesat", "No s'ha pogut desar automàticament. Es tornarà a provar.", true);
    })
    .then(function () {
      desantAra = false;
      if (alAcabar) alAcabar();
    });
}

window.onpagehide = function () {
  if (potEscriure && versioPrevisualitzada == null && hiHaCanvisPendents && !desantAra && (idDibuix != 0 || figures.length > 0)) {
    navigator.sendBeacon("/editor/autodesa", dadesPerDesar());
  }
};

function peticioJson(url, metode) {
  return fetch(url, { method: metode }).then(function (resposta) {
    return resposta.json();
  });
}

function afegeixBoto(pare, text, funcio) {
  const boto = document.createElement("button");
  boto.type = "button";
  boto.textContent = text;
  boto.onclick = funcio;
  pare.appendChild(boto);
}

function carregaHistorialVersions() {
  if (!idDibuix) return;
  peticioJson("/editor/" + idDibuix + "/versions", "GET")
    .then(function (dades) {
      const llistaVersions = obtenir("versions");
      obtenir("versionActual").textContent = dades.actual;
      obtenir("panellVersions").style.display = "block";
      obtenir("versionsBuit").style.display = dades.versions.length > 0 ? "none" : "block";
      llistaVersions.innerHTML = "";
      for (let i = 0; i < dades.versions.length; i++) {
        llistaVersions.appendChild(creaElementDeVersio(dades.versions[i]));
      }
    })
    .catch(function () {
    });
}

function creaElementDeVersio(versio) {
  const li = document.createElement("li");
  const accions = document.createElement("span");
  li.innerHTML = '<span class="version-info">' + versio.data +
    " <small>(" + versio.formes.length + " objectes)</small></span>";
  accions.className = "version-actions";
  afegeixBoto(accions, "Veure", function () {
    previsualitzaVersio(versio);
  });
  if (potEscriure) {
    afegeixBoto(accions, "Restaura", function () {
      restauraVersio(versio);
    });
  }
  afegeixBoto(accions, "Copia", function () {
    copiaVersio(versio);
  });
  li.appendChild(accions);
  return li;
}

function carregaDibuix(formes, amplada, alcada, nom) {
  figures = convertFormesAFigures(formes);
  canvas.width = amplada;
  inputAmplada.value = amplada;
  canvas.height = alcada;
  inputAlcada.value = alcada;
  inputNomDibuix.value = nom;
  figuresSeleccionades = [];
}

function bloquejaEdicio(bloquejat) {
  canvas.style.pointerEvents = bloquejat ? "none" : "";
  obtenir("bannerVersio").style.display = bloquejat ? "block" : "none";
  if (potEscriure) {
    const controls = document.querySelectorAll(
      ".toolbar button, .toolbar select, .toolbar input, .meta input, #btnBorraTot, #btnImporta");
    for (let i = 0; i < controls.length; i++) controls[i].disabled = bloquejat;
  }
}

function previsualitzaVersio(versio) {
  if (versioPrevisualitzada == null) {
    versioPrevisualitzada = {
      formes: figuresATextos(),
      amplada: canvas.width,
      alcada: canvas.height,
      nom: inputNomDibuix.value
    };
  }
  clearTimeout(temporitzadorDesat);
  accioActual = null;
  liniaEnCurs = null;
  activaComptagotes(false);
  carregaDibuix(versio.formes, versio.amplada, versio.alcada, versio.nom);
  bloquejaEdicio(true);
  pintaPaleta();
  pinta();
  actualitzaPanell();
}

function tornaAVersioActual() {
  if (versioPrevisualitzada == null) return;
  const guardada = versioPrevisualitzada;
  versioPrevisualitzada = null;
  carregaDibuix(guardada.formes, guardada.amplada, guardada.alcada, guardada.nom);
  bloquejaEdicio(false);
  pintaPaleta();
  pinta();
  actualitzaPanell();
  if (hiHaCanvisPendents) programaDesat();
}
obtenir("btnTornaActual").onclick = tornaAVersioActual;

function restauraVersio(versio) {
  if (!confirm("Vols recuperar aquesta versió? La versió actual es guardarà a l'historial.")) return;
  tornaAVersioActual();
  clearTimeout(temporitzadorDesat);
  esperaDesatIRestaura(versio);
}

function esperaDesatIRestaura(versio) {
  if (desantAra) {
    setTimeout(function () {
      esperaDesatIRestaura(versio);
    }, 50);
    return;
  }
  if (hiHaCanvisPendents) {
    desaDibuix(true, function () {
      demanaRestauracio(versio);
    });
  } else {
    demanaRestauracio(versio);
  }
}

function demanaRestauracio(versio) {
  peticioJson("/editor/" + idDibuix + "/versio/" + versio.id + "/restaura", "POST")
    .then(function (dades) {
      guardaEstatPerDesfer(null);
      carregaDibuix(dades.formes, dades.amplada, dades.alcada, dades.nom);
      recalculaComptadorNoms();
      hiHaCanvisPendents = false;
      pinta();
      actualitzaPanell();
      mostraMissatge("estatDesat", "Versió restaurada a les " + new Date().toLocaleTimeString(), false);
      mostraMissatge("missatgeVersions", "", false);
      carregaHistorialVersions();
    })
    .catch(function () {
      mostraMissatge("missatgeVersions", "No s'ha pogut restaurar la versió.", true);
    });
}

function copiaVersio(versio) {
  peticioJson("/editor/" + idDibuix + "/versio/" + versio.id + "/copia", "POST")
    .then(function (dades) {
      mostraMissatge("missatgeVersions", "", false);
      obtenir("missatgeVersions").innerHTML =
        'Còpia creada. <a href="/editor/' + dades.id + '">Obre la còpia</a>';
    })
    .catch(function () {
      mostraMissatge("missatgeVersions", "No s'ha pogut crear la còpia.", true);
    });
}

function descarregaFitxer(text, tipus, extensio) {
  const nomBase = inputNomDibuix.value.trim().replace(/[\\/:*?"<>|\s]+/g, "_") || "dibuix";
  const nomFitxer = nomBase + "." + extensio;
  const enllac = document.createElement("a");
  enllac.href = URL.createObjectURL(new Blob([text], { type: tipus }));
  enllac.download = nomFitxer;
  enllac.click();
  setTimeout(function () {
    URL.revokeObjectURL(enllac.href);
  }, 1000);
  mostraMissatge("missatgeIO", "Exportat com a «" + nomFitxer + "».", false);
}

function escapaXml(text) {
  return String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function arrodoneix(numero) {
  return Math.round(numero * 100) / 100;
}

function puntsPerSvg(punts) {
  const textos = [];
  for (let i = 0; i < punts.length; i++) textos.push(arrodoneix(punts[i].x) + "," + arrodoneix(punts[i].y));
  return textos.join(" ");
}

function figuraASvg(f) {
  const color = escapaXml(f.color);
  const titol = "<title>" + escapaXml(f.nom) + "</title>";
  if (f.forma == CERCLE) {
    return '<circle cx="' + arrodoneix(f.posicionX) + '" cy="' + arrodoneix(f.posicionY) +
      '" r="' + arrodoneix(f.tamany) + '" fill="' + color + '">' + titol + "</circle>";
  }
  if (f.forma == QUADRAT) {
    return '<rect x="' + arrodoneix(f.posicionX - f.tamany / 2) + '" y="' + arrodoneix(f.posicionY - f.tamany / 2) +
      '" width="' + arrodoneix(f.tamany) + '" height="' + arrodoneix(f.tamany) +
      '" fill="' + color + '">' + titol + "</rect>";
  }
  if (f.punts) {
    return '<polyline points="' + puntsPerSvg(f.punts) + '" fill="none" stroke="' + color +
      '" stroke-width="' + arrodoneix(f.tamany) + '" stroke-linecap="round" stroke-linejoin="round">' +
      titol + "</polyline>";
  }
  return '<polygon points="' + puntsPerSvg(vertexsFigura(f)) + '" fill="' + color + '">' + titol + "</polygon>";
}

function creaSvg() {
  const elements = [];
  for (let i = 0; i < figures.length; i++) elements.push(figuraASvg(figures[i]));
  const w = canvas.width;
  const h = canvas.height;
  return '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + " " + h + '">\n' +
    '  <rect width="100%" height="100%" fill="#ffffff"/>\n  ' +
    elements.join("\n  ") + "\n</svg>\n";
}

function creaJson() {
  return JSON.stringify({
    format: "dibuixos-json",
    versio: 1,
    nom: inputNomDibuix.value.trim(),
    amplada: canvas.width,
    alcada: canvas.height,
    formes: figures
  }, null, 2) + "\n";
}

obtenir("btnExportaSvg").onclick = function () {
  descarregaFitxer(creaSvg(), "image/svg+xml", "svg");
};
obtenir("btnExportaJson").onclick = function () {
  descarregaFitxer(creaJson(), "application/json", "json");
};

function validaFiguraImportada(f, posicio) {
  if (typeof f == "string") f = JSON.parse(f);
  if (!f) {
    f = {};
  }
  const forma = String(f.forma);
  const tamany = Number(f.tamany);
  const numeroObjecte = posicio + 1;

  if (!/^[1-6]$/.test(forma)) {
    throw new Error("L'objecte " + numeroObjecte + " no és vàlid: tipus de figura desconegut.");
  }
  if (!(tamany >= 1)) {
    throw new Error("L'objecte " + numeroObjecte + " no és vàlid: la mida ha de ser un número d'1 o més.");
  }

  let color = "#000000";
  if (/^#[0-9a-f]{6}$/i.test(f.color)) color = f.color.toLowerCase();
  // "###" separa les figures al servidor, per això es treu del nom
  const nom = String(f.nom || "Objecte " + numeroObjecte).replace(/###/g, "").trim().slice(0, 100);
  const neta = { forma: forma, tamany: tamany, color: color, nom: nom };

  const numeros = [];
  if (forma == LLAPIS || forma == LINIA_PUNTS) {
    neta.punts = [];
    const puntsOriginals = f.punts || [];
    for (let i = 0; i < puntsOriginals.length; i++) {
      const x = Number(puntsOriginals[i].x);
      const y = Number(puntsOriginals[i].y);
      neta.punts.push({ x: x, y: y });
      numeros.push(x, y);
    }
  } else {
    neta.posicionX = Number(f.posicionX);
    neta.posicionY = Number(f.posicionY);
    numeros.push(neta.posicionX, neta.posicionY);
  }
  for (let i = 0; i < numeros.length; i++) {
    if (!isFinite(numeros[i])) {
      throw new Error("L'objecte " + numeroObjecte + " no és vàlid: les coordenades són incorrectes.");
    }
  }
  return neta;
}

function importaDibuix(text, nomFitxer) {
  try {
    const dades = JSON.parse(text);
    let llistaFormes = dades.formes;
    if (Array.isArray(dades)) llistaFormes = dades;
    if (!Array.isArray(llistaFormes)) {
      throw new Error("El fitxer no té el format d'un dibuix: hi falta la llista «formes».");
    }
    const formesNetes = [];
    for (let i = 0; i < llistaFormes.length; i++) formesNetes.push(validaFiguraImportada(llistaFormes[i], i));
    if (figures.length > 0 &&
      !confirm("Vols importar «" + nomFitxer + "»? Se substituirà el contingut actual del dibuix.")) {
      return;
    }
    if (!iniciCanvi(null)) return;
    figures = formesNetes;
    figuresSeleccionades = [];
    recalculaComptadorNoms();
    const amplada = Math.min(Math.round(dades.amplada), 800);
    const alcada = Math.min(Math.round(dades.alcada), 600);
    if (amplada >= 1) {
      canvas.width = amplada;
      inputAmplada.value = amplada;
    }
    if (alcada >= 1) {
      canvas.height = alcada;
      inputAlcada.value = alcada;
    }
    if (inputNomDibuix.value.trim() == "" && dades.nom) {
      inputNomDibuix.value = String(dades.nom).replace(/###/g, "").trim().slice(0, 100);
    }
    finalCanvi(true);
    reiniciaVista();
    mostraMissatge("missatgeIO", "Importat «" + nomFitxer + "»: " + formesNetes.length + " objectes.", false);
  } catch (error) {
    if (error instanceof SyntaxError) {
      mostraMissatge("missatgeIO", "El fitxer no és un JSON vàlid.", true);
    } else {
      mostraMissatge("missatgeIO", error.message, true);
    }
  }
}

if (potEscriure) {
  obtenir("btnImporta").onclick = function () {
    obtenir("fitxerImporta").click();
  };
  obtenir("fitxerImporta").onchange = function (e) {
    const fitxer = e.target.files[0];
    e.target.value = ""; // permet tornar a triar el mateix fitxer
    if (!fitxer || versioPrevisualitzada != null) return;
    const lector = new FileReader();
    lector.onload = function () {
      importaDibuix(lector.result, fitxer.name);
    };
    lector.readAsText(fitxer);
  };

  obtenir("btnDesfer").onclick = desfer;
  obtenir("btnRefer").onclick = refer;
  obtenir("btnCopia").onclick = copiaFigures;
  obtenir("btnRetalla").onclick = retallaFigures;
  obtenir("btnEnganxa").onclick = enganxaFigures;
  obtenir("btnDuplica").onclick = duplicaFigures;
  obtenir("btnComptagotes").onclick = function () {
    activaComptagotes(!comptagotesActiu);
  };
  obtenir("btnDesa").onclick = function () {
    clearTimeout(temporitzadorDesat);
    desaDibuix(true, null);
  };
  obtenir("btnBorraTot").onclick = function () {
    esborraFigures(figures.slice());
    comptadorNoms = 0;
  };

  selectorEina.onchange = function () {
    activaComptagotes(false);
    liniaEnCurs = null;
    if (selectorEina.value != SELECCIONAR) {
      selecciona([]);
    } else {
      desaConfiguracio();
    }
  };
  inputColor.oninput = desaConfiguracio;
  inputTamany.oninput = desaConfiguracio;

  const inputsColor = [inputColor, propColor, colorMultiple];
  for (let i = 0; i < inputsColor.length; i++) {
    inputsColor[i].onchange = function () {
      recordaColor(this.value);
    };
  }

  const configPropia = localStorage.getItem("dibuixEditor:" + (idDibuix || "nou"));
  const configGuardada = JSON.parse(configPropia || localStorage.getItem("dibuixEditor:ultima") || "{}");
  if (configGuardada.eina) selectorEina.value = configGuardada.eina;
  if (configGuardada.color) inputColor.value = configGuardada.color;
  if (configGuardada.tamany) inputTamany.value = configGuardada.tamany;
  if (configPropia) {
    const indexs = configGuardada.sel || [];
    for (let i = 0; i < indexs.length; i++) {
      if (figures[indexs[i]]) figuresSeleccionades.push(figures[indexs[i]]);
    }
  }
}

recalculaComptadorNoms();
actualitzaVista();
pintaPaleta();
actualitzaPanell();
carregaHistorialVersions();