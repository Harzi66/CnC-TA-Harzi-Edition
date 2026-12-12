// ==UserScript==
// @name         CnC-TA-RuineCleaner
// @namespace    https://github.com/Harzi66
// @version      0.3.25
// @author       Harzi66
// @description  Find, remove and restore ruins using an independent session history.
// @downloadURL  https://raw.githubusercontent.com/Harzi66/CnC-TA-RuineCleaner/main/CnC-TA-RuineCleaner.user.js
// @updateURL    https://raw.githubusercontent.com/Harzi66/CnC-TA-RuineCleaner/main/CnC-TA-RuineCleaner.user.js
// @match        https://*.alliances.commandandconquer.com/*/index.aspx*
// @grant        none
// ==/UserScript==



// Changelog:

// Version 0.3.25:
// - Anzeige der verbleibenden Lebensdauer gefundener Ruinen hinzugefügt.
// - Wahlweise Anzeige der Restlaufzeit oder des konkreten Ablaufdatums.
// - Ablaufzeitanzeigen direkt an den Ruinen auf der Karte.
// - Filter zum Ausblenden von Ruinen anhand ihrer verbleibenden Lebensdauer.
// - Einstellbarer Zeitraum für den Ablaufzeitfilter (1–24 Stunden).
// - Option zum Entfernen aller gefundenen Ruinen innerhalb der Reichweite.
// - Option zur Sortierung der Ruinen nach frühestem Ablaufzeitpunkt.
// - Automatisches Schließen der Ruinen-Informationsanzeige beim Öffnen des Cleaners.
// - Wiederherstellen zuvor entfernter Ruinen.
// - Automatisches Entfernen der zugehörigen Kartenanzeigen beim Wiederherstellen.
// - Neuen Karten-Button zum Ausblenden aller Ablaufzeitanzeigen hinzugefügt.
// - Gespeicherte Einstellungen bleiben beim erneuten Öffnen des Scripts erhalten.



(() => {
  'use strict';
  const KEY = '__cnctaRuineCleaner036';
  if (window[KEY]) return;

  const LANG_KEY = 'cncta-ruinecleaner-language';
  const LANGS = {
    de: {close:'Schließen',center:'Mittelpunkt:',none:'nicht gewählt',pick:'Ruine auf Karte wählen',pickNow:'Jetzt Ruine auf Karte anklicken …',radius:'Suchradius:',fields:'Felder',ready:'Bereit. Suche startet automatisch bei Mittelpunkt- oder Radiusänderung.',noSearch:'Noch keine Suche durchgeführt.',searching:'Suche läuft …',noRuins:'Keine Ruinen im Suchradius gefunden.',found:(n,r)=>`${n} Ruine(n) im Radius ${r} gefunden.`,remove:'Ruinen entfernen',restore:n=>`Ruinen wiederherstellen (${n})`,restoreTop:'Ruinen wiederherstellen',hideLabelsTop:'Anzeige ausblenden',invalidRuin:'Bitte eine echte Ruine auf der Karte auswählen.',regionMissing:'Kartenregion ist nicht verfügbar.',gridMissing:'Kartengitter oder Ruinen-Objekttyp nicht verfügbar.',noCenter:'Bitte zuerst eine Ruine als Mittelpunkt auswählen.',scanError:'Kartendaten konnten nicht gelesen werden.',removed:n=>`${n} Ruine(n) entfernt.`,partial:n=>`${n} Ruine(n) entfernt. Einige Ruinen konnten nicht entfernt werden.`,restoring:n=>`${n} Ruine(n) wiederhergestellt.`,restorePartial:n=>`${n} Ruine(n) wiederhergestellt. Die Wiederherstellung ist nicht vollständig.`,removeProgress:(i,n,d,f)=>`Entfernung läuft: ${i}/${n}\nErfolgreich: ${d} · Fehler: ${f}`,ended:'Entfernung beendet.',safe:e=>`Sicherer Zugriff nicht möglich: ${e}`,restoreError:e=>`Wiederherstellung nicht möglich: ${e}`,mapCoords:'Kartenkoordinaten konnten nicht ermittelt werden.',selected:'Die ausgewählte Ruine konnte nicht gelesen werden.',allInRange:'Alle gefundenen Ruinen innerhalb der Reichweite entfernen',expiryFilter:'Nur Ruinen mit weniger als:',sortExpiry:'Gefundene Ruinen nach Ablaufzeit sortieren',mapLabel:'Ablaufzeit auf der Karte anzeigen',displayMode:'Anzeige:',absolute:'Ablaufzeit',remainingMode:'Restlaufzeit',hours:'Stunden',remaining:'Rest',unknown:'Zeit unbekannt',hidden:(n)=>`${n} Ruine(n) wegen kurzer Restzeit ausgeblendet.`},
    en: {close:'Close',center:'Center:',none:'not selected',pick:'Select ruin on map',pickNow:'Click a ruin on the map …',radius:'Search radius:',fields:'Fields',ready:'Ready. Search starts automatically when center or radius changes.',noSearch:'No search performed yet.',searching:'Searching …',noRuins:'No ruins found within the search radius.',found:(n,r)=>`${n} ruin(s) found within radius ${r}.`,remove:'Remove ruins',restore:n=>`Restore ruins (${n})`,restoreTop:'Restore ruins',hideLabelsTop:'Hide display',invalidRuin:'Please select an actual ruin on the map.',regionMissing:'Map region is unavailable.',gridMissing:'Map grid or ruin object type is unavailable.',noCenter:'Please select a ruin as the center first.',scanError:'Could not read map data.',removed:n=>`${n} ruin(s) removed.`,partial:n=>`${n} ruin(s) removed. Some ruins could not be removed.`,restoring:n=>`${n} ruin(s) restored.`,restorePartial:n=>`${n} ruin(s) restored. Restoration is incomplete.`,removeProgress:(i,n,d,f)=>`Removing: ${i}/${n}\nSuccessful: ${d} · Failed: ${f}`,ended:'Removal finished.',safe:e=>`Safe access unavailable: ${e}`,restoreError:e=>`Restoration unavailable: ${e}`,mapCoords:'Could not determine map coordinates.',selected:'Could not read the selected ruin.',allInRange:'Remove all found ruins within range',expiryFilter:'Only remove ruins with less than:',sortExpiry:'Sort found ruins by expiry time',mapLabel:'Show expiry on map',displayMode:'Display:',absolute:'Expiry time',remainingMode:'Time remaining',hours:'hours',remaining:'left',unknown:'time unknown',hidden:(n)=>`${n} ruin(s) hidden due to short remaining time.`},
    es: {close:'Cerrar',center:'Centro:',none:'no seleccionado',pick:'Elegir ruina en el mapa',pickNow:'Haz clic en una ruina del mapa …',radius:'Radio de búsqueda:',fields:'Campos',ready:'Listo. La búsqueda comienza automáticamente al cambiar el centro o el radio.',noSearch:'Todavía no se ha realizado ninguna búsqueda.',searching:'Buscando …',noRuins:'No se encontraron ruinas dentro del radio.',found:(n,r)=>`${n} ruina(s) encontradas en un radio de ${r}.`,remove:'Eliminar ruinas',restore:n=>`Restaurar ruinas (${n})`,restoreTop:'Restaurar ruinas',hideLabelsTop:'Ocultar visualización',invalidRuin:'Selecciona una ruina real en el mapa.',regionMissing:'La región del mapa no está disponible.',gridMissing:'No está disponible la cuadrícula o el tipo de ruina.',noCenter:'Primero selecciona una ruina como centro.',scanError:'No se pudieron leer los datos del mapa.',removed:n=>`${n} ruina(s) eliminadas.`,partial:n=>`${n} ruina(s) eliminadas. Algunas no se pudieron eliminar.`,restoring:n=>`${n} ruina(s) restauradas.`,restorePartial:n=>`${n} ruina(s) restauradas. La restauración está incompleta.`,removeProgress:(i,n,d,f)=>`Eliminando: ${i}/${n}\nCorrectas: ${d} · Fallidas: ${f}`,ended:'Eliminación finalizada.',safe:e=>`Acceso seguro no disponible: ${e}`,restoreError:e=>`No se puede restaurar: ${e}`,mapCoords:'No se pudieron determinar las coordenadas.',selected:'No se pudo leer la ruina seleccionada.',allInRange:'Eliminar todas las ruinas encontradas dentro del alcance',expiryFilter:'Eliminar solo ruinas con menos de:',sortExpiry:'Ordenar ruinas encontradas por hora de expiración',mapLabel:'Mostrar vencimiento en el mapa',displayMode:'Mostrar:',absolute:'Hora de vencimiento',remainingMode:'Tiempo restante',hours:'horas',remaining:'restante',unknown:'tiempo desconocido',hidden:(n)=>`${n} ruina(s) ocultadas por tener poco tiempo restante.`},
    fr: {close:'Fermer',center:'Centre :',none:'non sélectionné',pick:'Choisir une ruine sur la carte',pickNow:'Cliquez sur une ruine sur la carte …',radius:'Rayon de recherche :',fields:'Cases',ready:'Prêt. La recherche démarre automatiquement si le centre ou le rayon change.',noSearch:'Aucune recherche effectuée.',searching:'Recherche …',noRuins:'Aucune ruine trouvée dans le rayon.',found:(n,r)=>`${n} ruine(s) trouvée(s) dans un rayon de ${r}.`,remove:'Supprimer les ruines',restore:n=>`Restaurer les ruines (${n})`,restoreTop:'Restaurer les ruines',hideLabelsTop:'Masquer l’affichage',invalidRuin:'Veuillez sélectionner une vraie ruine sur la carte.',regionMissing:'La région de la carte est indisponible.',gridMissing:'Grille ou type de ruine indisponible.',noCenter:'Veuillez d’abord choisir une ruine comme centre.',scanError:'Impossible de lire les données de la carte.',removed:n=>`${n} ruine(s) supprimée(s).`,partial:n=>`${n} ruine(s) supprimée(s). Certaines n’ont pas pu être supprimées.`,restoring:n=>`${n} ruine(s) restaurée(s).`,restorePartial:n=>`${n} ruine(s) restaurée(s). Restauration incomplète.`,removeProgress:(i,n,d,f)=>`Suppression : ${i}/${n}\nRéussies : ${d} · Échecs : ${f}`,ended:'Suppression terminée.',safe:e=>`Accès sécurisé indisponible : ${e}`,restoreError:e=>`Restauration impossible : ${e}`,mapCoords:'Impossible de déterminer les coordonnées.',selected:'Impossible de lire la ruine sélectionnée.',allInRange:'Supprimer toutes les ruines trouvées dans le rayon',expiryFilter:'Supprimer uniquement les ruines avec moins de :',sortExpiry:'Trier les ruines trouvées par heure d’expiration',mapLabel:'Afficher l’expiration sur la carte',displayMode:'Affichage :',absolute:'Heure d’expiration',remainingMode:'Temps restant',hours:'heures',remaining:'restant',unknown:'durée inconnue',hidden:(n)=>`${n} ruine(s) masquée(s) en raison du temps restant.`}
  };
  function detectGameLanguage(){
    try {
      const params=new URLSearchParams(location.search);
      const preferred=params.get('langPreferred') || params.get('lang');
      const locale=preferred || window.qx?.locale?.Manager?.getInstance?.()?.getLocale?.() || navigator.language || 'de';
      const code=String(locale).toLowerCase().slice(0,2);
      return LANGS[code]?code:'de';
    } catch(_){return 'de';}
  }
  let languageMode='auto';
  try { const saved=localStorage.getItem(LANG_KEY); if(saved==='de'||saved==='en'||saved==='es'||saved==='fr') languageMode=saved; } catch(_) {}
  let lang=languageMode==='auto'?detectGameLanguage():languageMode;
  let T=LANGS[lang];
  const STYLE = `
    #rc-panel{position:fixed;z-index:100000;top:125px;right:24px;width:260px;max-width:calc(100vw - 20px);background:#202832;color:#f1f5f9;border:1px solid #64748b;border-radius:8px;box-shadow:0 8px 28px #0009;font:13px Arial,sans-serif;display:none;}
    #rc-panel *{box-sizing:border-box}#rc-head{padding:9px 10px;background:#334155;border-radius:8px 8px 0 0;display:flex;justify-content:space-between;align-items:center;font-weight:bold;cursor:move;user-select:none;touch-action:none}
    #rc-body{padding:10px}#rc-panel button,#rc-panel input{font:inherit}#rc-panel button{cursor:pointer;border:1px solid #64748b;border-radius:4px;padding:6px 9px;background:#475569;color:white}#rc-panel button.primary{background:#166534;border-color:#22c55e}#rc-panel button.warn{background:#854d0e;border-color:#f59e0b}#rc-panel button:disabled{opacity:.45;cursor:default}
    #rc-panel .rc-row{display:flex;gap:8px;align-items:center;margin:8px 0}#rc-center-row{min-width:0}#rc-center-row strong{flex:1;min-width:0}#rc-language{width:64px;max-width:64px;padding:3px 2px;background:#0f172a;color:#e2e8f0;border:1px solid #475569;border-radius:4px;font:11px Arial,sans-serif}#rc-panel input[type=number]{width:70px;padding:5px;background:#0f172a;color:white;border:1px solid #64748b;border-radius:4px}
    #rc-status{margin:8px 0;padding:6px;background:#0f172a;border-radius:4px;min-height:32px;white-space:pre-wrap}#rc-results{max-height:160px;overflow:auto;background:#0f172a;border-radius:4px;padding:6px;font-family:monospace;font-size:12px}
    #rc-results div{padding:3px 0;border-bottom:1px solid #263445;display:flex;justify-content:space-between;gap:8px}#rc-results .rc-time{color:#a7f3d0;white-space:nowrap}#rc-expiry-row,#rc-all-range-row,#rc-map-label-row{display:flex;align-items:center;gap:6px;margin:7px 0;font-size:12px}#rc-map-label-mode{max-width:145px;padding:3px;background:#0f172a;color:#e2e8f0;border:1px solid #475569;border-radius:4px;font:11px Arial,sans-serif}#rc-expiry-row input[type=checkbox],#rc-all-range-row input[type=checkbox]{margin:0}#rc-expiry-hours{width:48px!important;padding:3px!important}#rc-actions{display:flex;flex-direction:column;gap:7px;margin-top:10px}#rc-actions button{width:100%;text-align:center}
    #rc-toolbar-restore{position:fixed;z-index:100001;display:none;padding:6px 15px;background:linear-gradient(to bottom,#8e1c16 0%,#64100d 48%,#3b0908 100%);color:#fff4d6;border:1px solid #e6b84a;border-radius:3px;box-shadow:0 2px 8px #000b,inset 0 1px 0 #f5d58a88;font:12px Arial,sans-serif;font-weight:bold;letter-spacing:.15px;text-shadow:0 1px 2px #000;white-space:nowrap;cursor:pointer}
    #rc-toolbar-hide-labels{position:fixed;z-index:100001;display:none;padding:6px 15px;background:linear-gradient(to bottom,#8e1c16 0%,#64100d 48%,#3b0908 100%);color:#fff4d6;border:1px solid #e6b84a;border-radius:3px;box-shadow:0 2px 8px #000b,inset 0 1px 0 #f5d58a88;font:12px Arial,sans-serif;font-weight:bold;letter-spacing:.15px;text-shadow:0 1px 2px #000;white-space:nowrap;cursor:pointer}
    #rc-toolbar-hide-labels:hover{background:linear-gradient(to bottom,#b52a20 0%,#811710 52%,#510b09 100%);border-color:#ffe08a}
    #rc-toolbar-hide-labels:active{background:linear-gradient(to bottom,#4b0908,#78120e)}
    #rc-toolbar-restore:hover{background:linear-gradient(to bottom,#b52a20 0%,#811710 52%,#510b09 100%);border-color:#ffe08a;box-shadow:0 3px 10px #000c,inset 0 1px 0 #fff0b0aa}
    #rc-toolbar-restore:active{background:linear-gradient(to bottom,#4b0908,#78120e)}
  `;
  const css = document.createElement('style'); css.textContent = STYLE; document.head.appendChild(css);
  const panel = document.createElement('div'); panel.id = 'rc-panel';
  panel.innerHTML = `<div id="rc-head"><span id="rc-title">CnC-TA-RuineCleaner 0.3.20</span><button id="rc-close" title="Schließen">✕</button></div>
    <div id="rc-body"><div class="rc-row rc-center-row"><span id="rc-center-label">Mittelpunkt:</span><strong id="rc-center">nicht gewählt</strong><select id="rc-language" title="Sprache" aria-label="Sprache"><option value="auto">Auto</option><option value="de">Deutsch</option><option value="en">English</option><option value="es">Español</option><option value="fr">Français</option></select></div>
    <div class="rc-row"><button id="rc-pick">Ruine auf Karte wählen</button></div>
    <div class="rc-row"><label id="rc-radius-label" for="rc-radius">Suchradius:</label><input id="rc-radius" type="number" min="1" max="50" value="10"><span id="rc-fields">Felder</span></div>
    <div id="rc-all-range-row"><input id="rc-all-range" type="checkbox"><label id="rc-all-range-label" for="rc-all-range">Alle gefundenen Ruinen innerhalb der Reichweite entfernen</label></div>
    <div id="rc-expiry-row"><input id="rc-expiry-enabled" type="checkbox"><label id="rc-expiry-label" for="rc-expiry-enabled">Ruinen vor Ablauf ausblenden:</label><input id="rc-expiry-hours" type="number" min="1" max="24" value="5"><span id="rc-expiry-unit">Stunden</span></div>
    <div id="rc-map-label-row"><input id="rc-map-label" type="checkbox"><label id="rc-map-label-label" for="rc-map-label">Ablaufzeit auf der Karte anzeigen</label><select id="rc-map-label-mode"><option value="remaining">Restlaufzeit</option><option value="absolute">Ablaufzeit</option></select></div>
    <div id="rc-sort-row" class="rc-row"><input id="rc-sort-expiry" type="checkbox"><label id="rc-sort-expiry-label" for="rc-sort-expiry">Gefundene Ruinen nach Ablaufzeit sortieren</label></div>
    <div id="rc-status">Bereit. Suche startet automatisch bei Mittelpunkt- oder Radiusänderung.</div>
    <div id="rc-results">Noch keine Suche durchgeführt.</div><div id="rc-actions"><button id="rc-remove" class="primary" disabled>Ruinen entfernen</button><button id="rc-restore" class="warn" disabled>Ruinen wiederherstellen (0)</button></div>
    </div>`;
  document.body.appendChild(panel);

  const $ = id => panel.querySelector('#rc-' + id);
  function applyLanguage(){
    T=LANGS[lang]||LANGS.de;
    $('title').textContent=`CnC-TA-RuineCleaner 0.3.20`;
    $('close').title=T.close; $('center-label').textContent=T.center; $('pick').textContent=picking?T.pickNow:T.pick;
    $('radius-label').textContent=T.radius; $('fields').textContent=T.fields;
    $('all-range-label').textContent=T.allInRange; $('expiry-label').textContent=T.expiryFilter; $('expiry-unit').textContent=T.hours; $('sort-expiry-label').textContent=T.sortExpiry;
    $('remove').textContent=T.remove; $('restore').textContent=T.restore(history.length);
    $('language').value=languageMode; $('language').title=lang==='de'?'Sprache wählen':lang==='en'?'Choose language':lang==='es'?'Elegir idioma':'Choisir la langue';
    if(!center)$('center').textContent=T.none;
    if($('status').textContent.startsWith('Bereit.')||$('status').textContent.startsWith('Ready.')||$('status').textContent.startsWith('Listo.')||$('status').textContent.startsWith('Prêt.')) setStatus(T.ready);
    if($('results').textContent==='Noch keine Suche durchgeführt.'||$('results').textContent==='No search performed yet.'||$('results').textContent==='Todavía no se ha realizado ninguna búsqueda.'||$('results').textContent==='Aucune recherche effectuée.') $('results').textContent=T.noSearch;
  }
  function setLanguage(mode){
    languageMode=mode;lang=mode==='auto'?detectGameLanguage():mode;
    try{if(mode==='auto')localStorage.removeItem(LANG_KEY);else localStorage.setItem(LANG_KEY,mode);}catch(_){}
    applyLanguage();
    if(center)scanRuins();
  }
  const POS_KEY = 'cncta-ruinecleaner-window-position';
  const RADIUS_KEY = 'cncta-ruinecleaner-search-radius';
  const EXPIRY_FILTER_KEY = 'cncta-ruinecleaner-expiry-filter';
  const ALL_RANGE_KEY = 'cncta-ruinecleaner-all-range';
  const EXPIRY_HOURS_KEY = 'cncta-ruinecleaner-expiry-hours';
  const SORT_EXPIRY_KEY = 'cncta-ruinecleaner-sort-expiry';
  const MAP_LABEL_KEY = 'cncta-ruinecleaner-map-label';
  const MAP_LABEL_MODE_KEY = 'cncta-ruinecleaner-map-label-mode';
  const RUIN_LIFETIME_STEPS = 86400; // 24 hours at 1,000 ms per server step
  // Restore the last selected radius across game reloads and panel reopenings.
  try {
    const savedRadius = Number(localStorage.getItem(RADIUS_KEY));
    if (Number.isFinite(savedRadius) && savedRadius >= 1 && savedRadius <= 50) $('radius').value = String(Math.round(savedRadius));
  } catch (_) {}
  try { const saved = JSON.parse(localStorage.getItem(POS_KEY) || 'null'); if (saved && Number.isFinite(saved.left) && Number.isFinite(saved.top)) { panel.style.left = `${saved.left}px`; panel.style.top = `${saved.top}px`; panel.style.right = 'auto'; } } catch (_) {}
  let center = null, hits = [], allHits = [], picking = false, running = false;
  let serverTime = null;
  try { $('expiry-enabled').checked = localStorage.getItem(EXPIRY_FILTER_KEY) === '1'; } catch (_) {}
  try { $('all-range').checked = localStorage.getItem(ALL_RANGE_KEY) === '1'; } catch (_) {}
  if ($('all-range').checked) $('expiry-enabled').checked = false;
  try { $('sort-expiry').checked = localStorage.getItem(SORT_EXPIRY_KEY) === '1'; } catch (_) {}
  try { $('map-label').checked = localStorage.getItem(MAP_LABEL_KEY) === '1'; } catch (_) {}
  try { const m=localStorage.getItem(MAP_LABEL_MODE_KEY); if(m==='absolute'||m==='remaining') $('map-label-mode').value=m; } catch (_) {}
  try { const h=Number(localStorage.getItem(EXPIRY_HOURS_KEY)); if(Number.isFinite(h)&&h>=1&&h<=24) $('expiry-hours').value=String(Math.round(h)); } catch (_) {}
  const history = [];
  let toolbarRestoreButton = null;
  let toolbarHideLabelsButton = null;
  let toolbarMenuBar = null;
  const setStatus = s => $('status').textContent = s;
  const getRegion = () => ClientLib?.Vis?.VisMain?.GetInstance?.()?.get_Region?.() ?? null;
  const getWorld = () => ClientLib?.Data?.MainData?.GetInstance?.()?.get_World?.() ?? null;
  const coordsKey = (x,y) => `${x}:${y}`;
  function updateControls(){
    syncToolbarRestoreButton();
    $('center').textContent = center ? coordsKey(center.x,center.y) : T.none;
    $('remove').disabled = !hits.length || running;
    $('restore').disabled = !history.length || running;
    $('restore').textContent = T.restore(history.length);
  }
  function setCenter(x,y,obj){
    const ruinType=ClientLib?.Vis?.VisObject?.EObjectType?.RegionRuin;
    if(!obj || ruinType==null || obj.get_VisObjectType?.()!==ruinType){setStatus(T.invalidRuin);return false;}
    center={x:Number(obj.get_RawX?.()??x),y:Number(obj.get_RawY?.()??y)};hits=[];allHits=[];
    $('results').textContent=T.searching;updateControls();setStatus(`${T.center} ${coordsKey(center.x,center.y)} · ${T.searching}`);scanRuins();return true;
  }
  function getServerTime(){
    const md=ClientLib?.Data?.MainData?.GetInstance?.();
    const time=md?.get_Time?.();
    if(!time||typeof time.GetServerStep!=='function'||typeof time.GetJSStepTime!=='function')return null;
    const step=Number(time.GetServerStep());
    return Number.isFinite(step)?{time,step}:null;
  }
  function getRemainingSteps(hit){
    if(!serverTime||!Number.isFinite(hit.createStep))return null;
    return hit.createStep+RUIN_LIFETIME_STEPS-serverTime.step;
  }
  function formatRemaining(steps){
    if(!Number.isFinite(steps))return T.unknown;
    if(steps<=0)return '0m';
    const totalMinutes=Math.ceil(steps/60),days=Math.floor(totalMinutes/1440),hours=Math.floor((totalMinutes%1440)/60),minutes=totalMinutes%60;
    return (days?`${days}d `:'')+(hours?`${hours}h `:'')+`${minutes}m`;
  }
  // QoX-Kartenlabels für gefundene Ruinen. Marker werden anhand derselben Koordinaten
  // wie die Ruinen geführt und bei jeder Änderung der Fundmenge synchronisiert.
  const ruinMarkers = new Map();
  let markerDisplaySuppressed=false;
  function removeRuinMarker(key){
    const entry=ruinMarkers.get(key); if(!entry)return;
    try{const desktop=qx?.core?.Init?.getApplication?.()?.getDesktop?.(); if(desktop&&entry.marker)desktop.remove(entry.marker); entry.marker?.dispose?.();}catch(e){console.debug('[CnC-TA-RuineCleaner] Ruinenlabel konnte nicht entfernt werden:',e);}
    ruinMarkers.delete(key);
  }
  function clearRuinMarkers(){for(const key of [...ruinMarkers.keys()])removeRuinMarker(key);syncToolbarRestoreButton();}
  function expiryDate(hit){
    if(!serverTime||!Number.isFinite(hit.createStep))return null;
    const targetStep=hit.createStep+RUIN_LIFETIME_STEPS;
    try{const value=serverTime.time.GetJSStepTime(targetStep);const ms=value instanceof Date?value.getTime():Number(value);if(Number.isFinite(ms)&&ms>0)return new Date(ms);}catch(_){}
    try{const now=Number(serverTime.time.GetJSStepTime(serverTime.step));if(Number.isFinite(now)&&now>0)return new Date(now+(targetStep-serverTime.step)*1000);}catch(_){}
    return null;
  }
  function markerText(hit){
    if($('map-label-mode').value==='absolute'){
      const date=expiryDate(hit);return date?new Intl.DateTimeFormat(lang==='en'?'en-GB':lang==='es'?'es-ES':lang==='fr'?'fr-FR':'de-DE',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'}).format(date):T.unknown;
    }
    const left=getRemainingSteps(hit);return left===null?T.unknown:formatRemaining(left);
  }
  function createRuinMarker(hit){
    try{
      const app=qx?.core?.Init?.getApplication?.(),desktop=app?.getDesktop?.(),backgroundArea=app?.getBackgroundArea?.();
      const visMain=ClientLib?.Vis?.VisMain?.GetInstance?.(),region=visMain?.get_Region?.();
      if(!app||!desktop||!backgroundArea||!visMain||!region)return null;
      const marker=new qx.ui.container.Composite(new qx.ui.layout.Atom());
      const text=markerText(hit);
      const label=new qx.ui.basic.Label(text).set({decorator:new qx.ui.decoration.Decorator().set({color:'#f0b429',style:'solid',width:2,radius:5}),value:text,toolTipText:`Ruine ${hit.x}:${hit.y}`,textColor:'#ffffff',textAlign:'center',backgroundColor:'rgba(18,24,32,0.94)',font:new qx.bom.Font(10,['Arial']),rich:false,wrap:false,padding:3,allowGrowX:true,allowShrinkX:false});
      marker.add(label,{edge:'north'});
      const gw=region.get_GridWidth?.()??region.DATGZE?.(),gh=region.get_GridHeight?.()??region.IKICTJ?.();if(!Number.isFinite(gw)||!Number.isFinite(gh)){marker.dispose?.();return null;}
      desktop.addAfter(marker,backgroundArea,{left:visMain.ScreenPosFromWorldPosX(hit.x*gw),top:visMain.ScreenPosFromWorldPosY(hit.y*gh)});
      return {marker,label,x:hit.x,y:hit.y,text};
    }catch(e){console.warn('[CnC-TA-RuineCleaner] Ruinenlabel konnte nicht erstellt werden:',e);return null;}
  }
  function syncRuinMarkers(){
    if(markerDisplaySuppressed||!$('map-label').checked){clearRuinMarkers();return;}
    const wanted=new Map(allHits.map(hit=>[coordsKey(hit.x,hit.y),hit]));
    for(const key of [...ruinMarkers.keys()])if(!wanted.has(key))removeRuinMarker(key);
    for(const [key,hit] of wanted){
      const text=markerText(hit),current=ruinMarkers.get(key);
      if(current){if(current.text!==text){current.label.setValue?.(text);current.label.set?.({value:text});current.text=text;}continue;}
      const entry=createRuinMarker(hit);if(entry)ruinMarkers.set(key,entry);
    }
    repositionRuinMarkers();
  }
  function repositionRuinMarkers(){
    if(!ruinMarkers.size)return;
    try{const visMain=ClientLib?.Vis?.VisMain?.GetInstance?.(),region=visMain?.get_Region?.();if(!visMain||!region)return;const gw=region.get_GridWidth?.()??region.DATGZE?.(),gh=region.get_GridHeight?.()??region.IKICTJ?.();if(!Number.isFinite(gw)||!Number.isFinite(gh))return;for(const e of ruinMarkers.values()){e.marker.setDomLeft(visMain.ScreenPosFromWorldPosX(e.x*gw));e.marker.setDomTop(visMain.ScreenPosFromWorldPosY(e.y*gh));}}catch(e){console.debug('[CnC-TA-RuineCleaner] Ruinenlabels konnten nicht positioniert werden:',e);}
    syncToolbarRestoreButton();
  }

  function renderResults(){
    // Always display every discovered ruin. The expiry option only affects removal.
    hits=[...allHits];
    if($('sort-expiry').checked){
      hits.sort((a,b)=>{
        const leftA=getRemainingSteps(a),leftB=getRemainingSteps(b);
        if(leftA===null&&leftB!==null)return 1;
        if(leftB===null&&leftA!==null)return -1;
        if(leftA!==null&&leftB!==null&&leftA!==leftB)return leftA-leftB;
        return a.y-b.y||a.x-b.x;
      });
    }
    $('results').replaceChildren();
    if(!hits.length){$('results').textContent=T.noRuins;}
    else hits.forEach(h=>{
      const d=document.createElement('div'),coord=document.createElement('span'),time=document.createElement('span');
      coord.textContent=coordsKey(h.x,h.y);time.className='rc-time';
      const left=getRemainingSteps(h);time.textContent=left===null?T.unknown:`${formatRemaining(left)} ${T.remaining}`;
      d.append(coord,time);$('results').appendChild(d);
    });
    syncRuinMarkers();
    setStatus(T.found(allHits.length,Math.max(1,Math.min(50,Number($('radius').value)||10))));
    updateControls();
  }
  function scanRuins(){
    markerDisplaySuppressed=false;
    if(!center){setStatus(T.noCenter);return;}
    const region=getRegion(); if(!region){setStatus(T.regionMissing);return;}
    const gw=region.get_GridWidth?.()??region.DATGZE?.(),gh=region.get_GridHeight?.()??region.IKICTJ?.();
    const ruinType=ClientLib?.Vis?.VisObject?.EObjectType?.RegionRuin;
    if(!Number.isFinite(gw)||!Number.isFinite(gh)||ruinType==null){setStatus(T.gridMissing);return;}
    const radius=Math.max(1,Math.min(50,Number($('radius').value)||10));$('radius').value=radius;
    serverTime=getServerTime();
    const found=new Map();
    for(let dx=-radius;dx<=radius;dx++)for(let dy=-radius;dy<=radius;dy++){
      if(Math.hypot(dx,dy)>radius)continue;const wx=center.x+dx,wy=center.y+dy;let obj=null;
      try{obj=region.GetObjectFromPosition(wx*gw,wy*gh);}catch(_){}
      if(!obj||obj.get_VisObjectType?.()!==ruinType)continue;
      const x=Number(obj.get_RawX?.()??wx),y=Number(obj.get_RawY?.()??wy);
      let createStep=null;try{const n=Number(obj.get_CreateStep?.());if(Number.isFinite(n)&&n>0)createStep=n;}catch(_){}
      found.set(coordsKey(x,y),{x,y,createStep});
    }
    allHits=[...found.values()].sort((a,b)=>a.y-b.y||a.x-b.x);
    renderResults();
  }

  // Isolated adapter: mirrors only the required PlanRemove data operations; it never accesses TheMovement.
  let adapter=null;
  function createAdapter(){
    const C=ClientLib, world=getWorld(), region=getRegion();
    if(!world||!region)throw new Error('Welt oder Kartenregion nicht verfügbar.');
    const ruinProto=C.Vis.Region.RegionRuin.prototype;
    const cityProto=C.Vis.Region.RegionCity.prototype;
    const worldSectorProto=C.Data.WorldSector.prototype;
    const hubCtor=C.Data.EndGame.HubCenter.prototype.$ctor.toString();
    const ownershipName=hubCtor.match(/[a-z]\.([A-Z]{6})\([a-z],[a-z],\$I\.[A-Z]{6}\.NPC,0,0,100,(?:true|!0)\);/)?.[1];
    const worldSet=world[ownershipName];
    const objectsName=worldSectorProto.SetDetails.toString().match(/case \$I\.[A-Z]{6}\.City:.+?this\.([A-Z]{6})\.[A-Z]{6}\(\(?\(?[a-z]<<(?:16|0x10)\)?\|[a-z]\)?,[a-z]\)/)?.[1];
    const updateName=C.Vis.Region.Region.prototype.SetPosition.toString().match(/this\.([A-Z]{6})\(\)/)?.[1];
    const activeName=C.Vis.Region.Region.prototype.SetActive.toString().match(/this\.([A-Z]{6})\(\)/)?.[1];
    if(!ownershipName||typeof worldSet!=='function'||!objectsName||!updateName||!activeName)throw new Error('Spielinterne Kartenfunktionen konnten nicht sicher erkannt werden.');
    const activeFn=C.Vis.Region.Region.prototype[activeName].toString();
    const sectorMatch=activeFn.match(/([a-z])\.\$r=this\.([A-Z]{6})\.([A-Z]{6})\([a-z],\1\)/);
    const ctorMatch=activeFn.match(/\(new \$I\.([A-Z]{6})\)\.([A-Z]{6})\(this,/);
    if(!sectorMatch||!ctorMatch)throw new Error('Regionsektoren konnten nicht erkannt werden.');
    const sectorClass=$I[ctorMatch[1]], sectorCtor=sectorClass?.prototype?.[ctorMatch[2]]?.toString?.();
    const regionObjectsName=sectorCtor?.match(/this\.([A-Z]{6})=\$I\.[A-Z]{6,12}\.[A-Z]{6}\(\$I\.[A-Z]{6},(?:32|0x20),\s?(?:32|0x20)\)/)?.[1];
    if(!regionObjectsName)throw new Error('Regionsektor-Objektfeld nicht erkannt.');
    const regionSectorsName=sectorMatch[2], tryGetName=sectorMatch[3];
    const radiusName=C.Data.WorldSector.WorldObjectRuin.prototype.$ctor.toString().match(/this\.([A-Z]{6})=\(?\(?[a-z]>>9\)?&15\)?/)?.[1];
    const levelName=ruinProto.get_BaseLevel.toString().match(/return this\.([A-Z]{6})\.([A-Z]{6})/)?.[2];
    const playerIdName=ruinProto.get_PlayerId.toString().match(/(?:return |:)[A-Za-z]+\.([A-Z]{6});?}/)?.[1];
    const allianceIdName=ruinProto.get_AllianceId.toString().match(/(?:return |:)[A-Za-z]+\.([A-Z]{6});?}/)?.[1];
    const ruinWorldObjectName=ruinProto.get_BaseLevel.toString().match(/return this\.([A-Z]{6})\./)?.[1];
    if(!radiusName||!levelName||!playerIdName||!allianceIdName||!ruinWorldObjectName)throw new Error('Ruinen-Sicherungsdaten konnten nicht erkannt werden.');
    const encode=(x,y)=>((y%0x20)<<0x10)|(x%0x20);
    function regionSectorFor(x,y){const sid=world.GetWorldSectorByCoords(x,y).get_Id(),tmp={};if(!region[regionSectorsName][tryGetName](sid,tmp))return null;return tmp.b;}
    function updateVisuals(){region[updateName]();}
    function setInfluence(x,y,ownerType,ownerId,radius,level,blocked){worldSet.call(world,x,y,ownerType,ownerId,radius,level,blocked);}
    function remove(hit){
      const x=hit.x,y=hit.y,sector=world.GetWorldSectorByCoords(x,y),encoded=encode(x,y),worldObjects=sector[objectsName];
      const wo=worldObjects?.d?.[encoded]; if(!wo||wo.Type!==C.Data.WorldSector.ObjectType.Ruin)throw new Error(`Keine Weltsektor-Ruine bei ${x}:${y}.`);
      const vis=region.GetObjectFromPosition(x*(region.get_GridWidth?.()??region.DATGZE?.()),y*(region.get_GridHeight?.()??region.IKICTJ?.()));
      if(!vis||vis.get_VisObjectType?.()!==C.Vis.VisObject.EObjectType.RegionRuin)throw new Error(`Kartenruine bei ${x}:${y} nicht mehr vorhanden.`);
      const rs=regionSectorFor(x,y),rx=x%32,ry=y%32,visObj=rs?.[regionObjectsName]?.[rx]?.[ry];
      const snapshot={x,y,worldObject:wo,playerId:Number(vis.get_PlayerId?.()??0),allianceId:Number(vis.get_AllianceId?.()??0),territoryRadius:wo[radiusName],baseLevel:wo[levelName],regionObject:visObj};
      if(!Number.isFinite(snapshot.territoryRadius)||!Number.isFinite(snapshot.baseLevel))throw new Error(`Ruinenattribute bei ${x}:${y} sind unvollständig.`);
      delete worldObjects.d[encoded];
      setInfluence(x,y,C.Data.EOwnerType.Player,0,0,0,false);
      if(visObj){visObj.Dispose();rs[regionObjectsName][rx][ry]=null;}
      updateVisuals();return snapshot;
    }
    function restore(s){
      const sector=world.GetWorldSectorByCoords(s.x,s.y),encoded=encode(s.x,s.y),worldObjects=sector[objectsName];
      if(worldObjects.d[encoded])throw new Error(`Position ${s.x}:${s.y} ist inzwischen belegt; Wiederherstellung übersprungen.`);
      worldObjects.d[encoded]=s.worldObject;
      const hasAlliance=s.allianceId!==0||s.playerId===0,ownerType=hasAlliance?C.Data.EOwnerType.Alliance:C.Data.EOwnerType.Player,ownerId=hasAlliance?s.allianceId:s.playerId;
      setInfluence(s.x,s.y,ownerType,ownerId,s.territoryRadius,s.baseLevel,true);
      // The game rebuilds region visuals from world state; trigger the region update.
      updateVisuals();
    }
    return {remove,restore};
  }

  async function removeRuins(){
    if(running||!hits.length)return;
    try{adapter=adapter||createAdapter();}catch(e){console.error('[CnC-TA-RuineCleaner] Adapter:',e);setStatus(T.safe(e.message));return;}
    running=true;updateControls();
    const threshold=Math.max(1,Math.min(24,Number($('expiry-hours').value)||5))*3600;
    const expiryFilter=$('expiry-enabled').checked;
    const queue=expiryFilter
      ? allHits.filter(hit=>{const left=getRemainingSteps(hit);return left!==null&&left<threshold;})
      : [...allHits];
    if(!queue.length){running=false;setStatus(T.noRuins);updateControls();return;}
    let done=0,failed=0;const removedKeys=new Set();
    for(const hit of queue){try{const snap=adapter.remove(hit);history.push(snap);removedKeys.add(coordsKey(hit.x,hit.y));done++;}catch(e){failed++;console.error('[CnC-TA-RuineCleaner] Entfernen fehlgeschlagen:',hit,e);}
      setStatus(T.removeProgress(done+failed,queue.length,done,failed));updateControls();await new Promise(r=>setTimeout(r,120));}
    running=false;hits=[];allHits=allHits.filter(hit=>!removedKeys.has(coordsKey(hit.x,hit.y)));syncRuinMarkers();$('results').textContent=T.ended;setStatus(failed ? T.partial(done) : T.removed(done));updateControls();
    if(history.length>0){panel.style.display='none';stopPick();syncToolbarRestoreButton();}
  }
  function restoreRuins(){
    if(running||!history.length)return;
    // Beim Wiederherstellen sämtliche Kartenlabels entfernen und bis zum nächsten
    // bewussten Suchlauf unterdrücken. Die gespeicherte Checkbox-Auswahl bleibt erhalten.
    markerDisplaySuppressed=true;
    clearRuinMarkers();
    try{adapter=adapter||createAdapter();}catch(e){setStatus(T.restoreError(e.message));return;}
    let restored=0,failed=0;while(history.length){const s=history[history.length-1];try{adapter.restore(s);history.pop();restored++;}catch(e){failed++;console.error('[CnC-TA-RuineCleaner] Wiederherstellung fehlgeschlagen:',s.x,s.y,e);break;}}
    // Kein automatischer Suchlauf: Die gerade entfernten Kartenlabels bleiben verschwunden.
    setStatus(failed ? T.restorePartial(restored) : T.restoring(restored));updateControls();
    if(restored>0&&history.length===0){panel.style.display='none';stopPick();}
  }
  function stopPick(){if(!picking)return;picking=false;document.removeEventListener('click',onMapClick,true);$('pick').textContent=T.pick;}
  function onMapClick(e){
    if(!picking||panel.contains(e.target))return;const canvas=[...document.querySelectorAll('canvas')].find(c=>c.offsetWidth&&c.offsetHeight);if(!canvas)return;
    const rect=canvas.getBoundingClientRect();if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)return;
    const r=getRegion(),zoom=r?.get_ZoomFactor?.(),gw=r?.get_GridWidth?.()??r?.DATGZE?.(),gh=r?.get_GridHeight?.()??r?.IKICTJ?.(),px=r?.get_PosX?.(),py=r?.get_PosY?.();
    if(!r||!Number.isFinite(zoom)||zoom<=0||!Number.isFinite(gw)||!Number.isFinite(gh)||!Number.isFinite(px)||!Number.isFinite(py)){setStatus(T.mapCoords);stopPick();return;}
    const x=Math.floor((px+(e.clientX-rect.left)/zoom)/gw),y=Math.floor((py+(e.clientY-rect.top)/zoom)/gh);let obj=null;try{obj=r.GetObjectFromPosition(x*gw,y*gh);}catch(_){}
    if(setCenter(x,y,obj))stopPick();e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();
  }
  function enableDrag(){
    const head=$('head');let drag=null;
    head.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;const rect=panel.getBoundingClientRect();drag={x:e.clientX,y:e.clientY,left:rect.left,top:rect.top};head.setPointerCapture(e.pointerId);e.preventDefault();});
    head.addEventListener('pointermove',e=>{if(!drag)return;const left=Math.max(0,Math.min(window.innerWidth-panel.offsetWidth,drag.left+e.clientX-drag.x));const top=Math.max(0,Math.min(window.innerHeight-40,drag.top+e.clientY-drag.y));panel.style.left=`${left}px`;panel.style.top=`${top}px`;panel.style.right='auto';});
    const end=()=>{if(drag){try{const r=panel.getBoundingClientRect();localStorage.setItem(POS_KEY,JSON.stringify({left:r.left,top:r.top}));}catch(_){}}drag=null;};head.addEventListener('pointerup',end);head.addEventListener('pointercancel',end);
  }
  $('close').addEventListener('click',()=>{panel.style.display='none';stopPick();syncToolbarRestoreButton();});
  $('pick').addEventListener('click',()=>{if(picking){stopPick();return;}picking=true;$('pick').textContent=T.pickNow;document.addEventListener('click',onMapClick,true);});
  let radiusScanTimer=null;
  function scheduleRadiusScan(){
    const value = Number($('radius').value);
    if (Number.isFinite(value) && value >= 1 && value <= 50) {
      try { localStorage.setItem(RADIUS_KEY, String(Math.round(value))); } catch (_) {}
    }
    if(!center||running)return;
    clearTimeout(radiusScanTimer);
    radiusScanTimer=setTimeout(()=>{radiusScanTimer=null;scanRuins();},250);
  }
  $('language').addEventListener('change',e=>setLanguage(e.target.value));
  $('radius').addEventListener('input',scheduleRadiusScan);
  $('radius').addEventListener('change',scheduleRadiusScan);
  $('all-range').addEventListener('change',()=>{if($('all-range').checked)$('expiry-enabled').checked=false;try{localStorage.setItem(ALL_RANGE_KEY,$('all-range').checked?'1':'0');localStorage.setItem(EXPIRY_FILTER_KEY,$('expiry-enabled').checked?'1':'0');}catch(_){}if(allHits.length)renderResults();});
  $('expiry-enabled').addEventListener('change',()=>{if($('expiry-enabled').checked)$('all-range').checked=false;try{localStorage.setItem(EXPIRY_FILTER_KEY,$('expiry-enabled').checked?'1':'0');localStorage.setItem(ALL_RANGE_KEY,$('all-range').checked?'1':'0');}catch(_){}if(allHits.length)renderResults();});
  $('map-label').addEventListener('change',()=>{markerDisplaySuppressed=false;try{localStorage.setItem(MAP_LABEL_KEY,$('map-label').checked?'1':'0');}catch(_){}syncRuinMarkers();});
  $('map-label-mode').addEventListener('change',()=>{try{localStorage.setItem(MAP_LABEL_MODE_KEY,$('map-label-mode').value);}catch(_){}syncRuinMarkers();});
  $('sort-expiry').addEventListener('change',()=>{try{localStorage.setItem(SORT_EXPIRY_KEY,$('sort-expiry').checked?'1':'0');}catch(_){}if(allHits.length)renderResults();});
  $('expiry-hours').addEventListener('change',()=>{const v=Math.max(1,Math.min(24,Number($('expiry-hours').value)||5));$('expiry-hours').value=String(v);try{localStorage.setItem(EXPIRY_HOURS_KEY,String(v));}catch(_){}if(allHits.length)renderResults();});
  // Refresh countdowns from the game's server clock without rescanning the map.
  setInterval(()=>{if(allHits.length){serverTime=getServerTime();renderResults();syncRuinMarkers();}repositionRuinMarkers();},30000);
  setInterval(repositionRuinMarkers,500);
  $('remove').addEventListener('click',removeRuins);$('restore').addEventListener('click',restoreRuins);
  enableDrag();applyLanguage();
  function restorePanelPosition(){try{const r=panel.getBoundingClientRect();const left=Math.max(0,Math.min(window.innerWidth-panel.offsetWidth,r.left));const top=Math.max(0,Math.min(window.innerHeight-40,r.top));panel.style.left=`${left}px`;panel.style.top=`${top}px`;panel.style.right='auto';}catch(_){}}
  window.addEventListener('resize',()=>{if(panel.style.display!=='none')restorePanelPosition();});
  function positionToolbarRestoreButton(){
    if(!toolbarRestoreButton||!toolbarMenuBar)return;
    const bar=toolbarMenuBar.getBounds?.();
    const element=toolbarMenuBar.getContentElement?.()?.getDomElement?.();
    const rect=element?.getBoundingClientRect?.();
    const leftEdge=rect?.left??bar?.left??0;
    const rightEdge=rect?.right??((bar?.left??0)+(bar?.width??window.innerWidth));
    const bottomEdge=rect?.bottom??((bar?.top??0)+(bar?.height??0));
    const buttonWidth=toolbarRestoreButton.offsetWidth||140;
    const left=Math.max(6,Math.min(window.innerWidth-buttonWidth-6,(leftEdge+rightEdge-buttonWidth)/2));
    toolbarRestoreButton.style.left=`${left}px`;
    toolbarRestoreButton.style.top=`${Math.max(0,bottomEdge+8)}px`;
    if(toolbarHideLabelsButton){
      const hideWidth=toolbarHideLabelsButton.offsetWidth||140;
      const hideLeft=Math.max(6,Math.min(window.innerWidth-hideWidth-6,(leftEdge+rightEdge-hideWidth)/2));
      toolbarHideLabelsButton.style.left=`${hideLeft}px`;
      const offset=toolbarRestoreButton.style.display!=='none'?(toolbarRestoreButton.offsetHeight||30)+5:0;
      toolbarHideLabelsButton.style.top=`${Math.max(0,bottomEdge+8+offset)}px`;
    }
  }
  function syncToolbarRestoreButton(){
    if(!toolbarRestoreButton)return;
    const shouldShow=history.length>0&&panel.style.display==='none';
    toolbarRestoreButton.textContent=T.restoreTop;
    toolbarRestoreButton.style.display=shouldShow?'block':'none';
    if(toolbarHideLabelsButton){
      const showHide=panel.style.display==='none'&&ruinMarkers.size>0;
      toolbarHideLabelsButton.textContent=T.hideLabelsTop;
      toolbarHideLabelsButton.style.display=showHide?'block':'none';
    }
    if(shouldShow||toolbarHideLabelsButton?.style.display==='block')positionToolbarRestoreButton();
  }
  const api={open(){panel.style.display='block';syncToolbarRestoreButton();restorePanelPosition();setStatus(T.ready);updateControls();},openForRuin(obj){panel.style.display='block';syncToolbarRestoreButton();restorePanelPosition();const x=Number(obj?.get_RawX?.()),y=Number(obj?.get_RawY?.());if(Number.isFinite(x)&&Number.isFinite(y))setCenter(x,y,obj);else setStatus(T.selected);updateControls();},close(){panel.style.display='none';stopPick();syncToolbarRestoreButton();}};window[KEY]=api;
  function registerScriptMenu(){try{const app=window.qx?.core?.Init?.getApplication?.();if(!app?.initDone||!app.getMenuBar?.()?.getScriptsButton){setTimeout(registerScriptMenu,1000);return;}
    const b=app.getMenuBar().getScriptsButton(),label='CnC-TA-RuineCleaner';if(b.getMenu()?.getChildren?.().some(i=>i.getLabel?.()===label))return;b.Add(label);const item=b.getMenu().getChildren().find(i=>i.getLabel?.()===label);if(item)item.addListener('execute',()=>api.open());
  }catch(e){console.error('[CnC-TA-RuineCleaner] Script-Menüeintrag:',e);setTimeout(registerScriptMenu,1500);}}


  // Temporary restore shortcut below the game toolbar, aligned to the Scripts button.
  // It uses the Cleaner warning-button appearance and never covers the toolbar itself.
  function registerToolbarRestoreButton(){
    try{
      const app=window.qx?.core?.Init?.getApplication?.();
      const menuBar=app?.getMenuBar?.();
      const scriptsButton=menuBar?.getScriptsButton?.();
      if(!menuBar||!scriptsButton){setTimeout(registerToolbarRestoreButton,1000);return;}
      if(toolbarRestoreButton){toolbarMenuBar=menuBar;syncToolbarRestoreButton();return;}
      toolbarMenuBar=menuBar;
      toolbarRestoreButton=document.createElement('button');
      toolbarRestoreButton.id='rc-toolbar-restore';
      toolbarRestoreButton.type='button';
      toolbarRestoreButton.textContent=T.restoreTop;
      toolbarRestoreButton.addEventListener('click',()=>{
        if(history.length)restoreRuins();
        syncToolbarRestoreButton();
      });
      document.body.appendChild(toolbarRestoreButton);
      toolbarHideLabelsButton=document.createElement('button');
      toolbarHideLabelsButton.id='rc-toolbar-hide-labels';
      toolbarHideLabelsButton.type='button';
      toolbarHideLabelsButton.textContent=T.hideLabelsTop;
      toolbarHideLabelsButton.addEventListener('click',()=>{
        markerDisplaySuppressed=true;
        clearRuinMarkers();
        syncToolbarRestoreButton();
      });
      document.body.appendChild(toolbarHideLabelsButton);
      window.addEventListener('resize',positionToolbarRestoreButton);
      syncToolbarRestoreButton();
    }catch(e){
      console.warn('[CnC-TA-RuineCleaner] Restore-Button unter der Spielleiste:',e);
      setTimeout(registerToolbarRestoreButton,1500);
    }
  }

  // Add a dedicated button to The Movement's existing region context menu.
  // Only the menu surface/selected RegionObject is reused; no Movement action,
  // entrypoint or history is called by Ruin Cleaner.
  function registerRegionContextButton(){
    try{
      const MenuClass=window.webfrontend?.gui?.region?.RegionCityMenu;
      const menu=MenuClass?.getInstance?.();
      if(!menu){setTimeout(registerRegionContextButton,1000);return;}
      if(menu.__rc036Listener)return;
      const tickSource=MenuClass.prototype.onTick?.toString?.()||'';
      const memberMatch=tickSource.match(/this\.([A-Za-z0-9_]+)!==null\)?{?&?&?this\.[A-Za-z0-9_]+\(\)/);
      if(!memberMatch){console.warn('[CnC-TA-RuineCleaner] Ausgewähltes Kartenobjekt im Kontextmenü nicht erkannt.');setTimeout(registerRegionContextButton,2000);return;}
      const selectedMember=memberMatch[1];
      const button=new qx.ui.form.Button('Ruin Cleaner').set({paddingLeft:8,paddingRight:8});
      button.addListener('execute',()=>{
        const selected=menu[selectedMember];
        api.openForRuin(selected);
        // Close the native POI information window after the context-menu action.
        // This is the same game API successfully used by Tunnel Range.
        setTimeout(()=>{
          try{
            const backgroundArea=window.qx?.core?.Init?.getApplication?.()?.getBackgroundArea?.();
            if(typeof backgroundArea?.closeCityInfo==='function'){
              backgroundArea.closeCityInfo();
            }else{
              console.debug('[CnC-TA-RuineCleaner] closeCityInfo() ist nicht verfügbar.');
            }
          }catch(e){
            console.warn('[CnC-TA-RuineCleaner] POI-Informationsfenster konnte nicht geschlossen werden:',e);
          }
        },0);
      });
      menu.addListener('appear',()=>{
        try{
          const selected=menu[selectedMember],ruinType=ClientLib?.Vis?.VisObject?.EObjectType?.RegionRuin;
          const isRuin=!!selected&&ruinType!=null&&selected.get_VisObjectType?.()===ruinType;
          const children=menu.getChildren?.()||[];
          if(!children.length)return;
          const subMenu=children[0];
          const parent=button.getLayoutParent?.();
          if(isRuin){if(parent!==subMenu)subMenu.add(button);}
          else if(parent===subMenu)subMenu.remove(button);
        }catch(e){console.warn('[CnC-TA-RuineCleaner] Kontextmenü konnte nicht aktualisiert werden:',e);}
      });
      menu.__rc036Listener=true;
      console.info('[CnC-TA-RuineCleaner] Kontextmenü-Integration bereit.');
    }catch(e){console.warn('[CnC-TA-RuineCleaner] Kontextmenü-Integration wartet:',e);setTimeout(registerRegionContextButton,1500);}
  }
  registerScriptMenu();registerToolbarRestoreButton();registerRegionContextButton();console.info('[CnC-TA-RuineCleaner] Version 0.3.15 geladen.');
})();


