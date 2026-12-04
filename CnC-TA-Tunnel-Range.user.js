// ==UserScript==
// @name         CnC-TA Tunnel Range
// @namespace    https://github.com/Harzi66
// @version      0.2.77
// @description  Displays tunnel ranges and evaluates nearby alliance tunnel activation from directly queried OFF data.
// @author       Harzi66
// @copyright    Copyright (c) 2026 Harzi66
// @license      No license specified (all rights reserved)
// @homepageURL  https://github.com/Harzi66/CnC-TA_Tunnel-Range
// @supportURL   https://github.com/Harzi66/CnC-TA_Tunnel-Range/issues
// @downloadURL  https://raw.githubusercontent.com/Harzi66/CnC-TA_Tunnel-Range/main/CnC-TA-Tunnel-Range.user.js
// @updateURL    https://raw.githubusercontent.com/Harzi66/CnC-TA_Tunnel-Range/main/CnC-TA-Tunnel-Range.user.js
// @match        https://*.alliances.commandandconquer.com/*/index.aspx*
// @grant        none
// ==/UserScript==

// Changelog

// Version 0.2.77

// - Das Informationsfenster des Spiels wird nach Auswahl von „Tunnel Range“ automatisch geschlossen.
// - Das Informationsfenster wird auch nach Auswahl von „Koordinaten Einfügen“ geschlossen.
// - Zum Schließen wird die native Spielfunktion closeCityInfo() verwendet.
// - Der ausgewählte Tunnel und das Tunnel-Range-Fenster bleiben erhalten.
// - „Tunnel Range“ wird dem Karten-Kontextmenü hinzugefügt, wenn ein Tunnel-POI ausgewählt ist.
// - Das Tunnel-Range-Fenster wird geöffnet und der ausgewählte Tunnel automatisch übernommen und aktiviert.
// - Das vollständige POI-Informationsfenster wird nach Auswahl von „Tunnel Range“ oder „Koordinaten Einfügen“ über die Spielfunktion closeCityInfo() geschlossen.

(() => {
    "use strict";
    // Version 0.2.69: Refresh analysis controls and base-list visibility immediately after switching views.
    const KEY = "cncta-tunnel-spawn-range";
    const POSITION_KEY = "cncta-tunnel-spawn-range-position";
    const MODULE_ID = "tunnel-spawn-range";
    if (window[KEY]) return;
    const TUNNEL_RANGE = 7;
    // Neutrale Kennzeichnung für Vorposten, die im 7-Felder-Bereich mehrerer aktivierter Tunnel liegen.
    const NEUTRAL_OUTPOST_COLOR = "#c5cbd3";
    const RANGE_COLORS = {
      tunnel: "#ff4545",
      u8: "#24bfff",
      u10: "#ffd43b",
      u12: "#b36bff"
    };
    const U_WEAPON_RANGES = [
      { radius: 8, color: RANGE_COLORS.u8 },
      { radius: 10, color: RANGE_COLORS.u10 },
      { radius: 12, color: RANGE_COLORS.u12 }
    ];
    const TUNNEL_COLORS = [
      RANGE_COLORS.tunnel,
      "#36d399", "#ff9f43", "#b36bff", "#ff5db1", "#a3e635",
      "#00bcd4", "#7c83ff", "#f97316", "#22c55e", "#e879f9", "#94a3b8"
    ];
    // Die 10er-Geometrie bleibt exakt mit cornerCut=7 und edgeOffset=4 erhalten.
    // Andere Radien übernehmen dieselbe proportionale Form.
    function rangeGeometry(radius) {
      return {
        cornerCut: Math.round(radius * 0.7),
        edgeOffset: Math.round(radius * 0.4)
      };
    }
    const LANGS = ["de", "en", "es", "fr"];
    const TXT = {
      de:{title:"Tunnel Spawn & Range Skript",viewLabel:"Ansicht",viewCompact:"Kompakt",viewDetailed:"Ausführlich",sectionCollapse:"Tunnelbereich einklappen",sectionExpand:"Tunnelbereich ausklappen",analysisLoad:"Auslastung",analysisRefresh:"OFF-Daten aktualisieren",analysisAverageActivating:"Ø OFF aktivierend",analysisAverageAll:"Ø OFF alle Basen",analysisAverageRemaining:"Ø OFF nach Ausblenden",analysisNoBasesInRange:"Keine Basen im 4-Felder-Bereich",analysisNoOffInRange:"Keine Basen mit ermittelter OFF im 4-Felder-Bereich",analysisActiveInRange:"aktiv / im Bereich",analysisRequiredOff:"Aktivierung ab OFF",outpostTitle:"Vorposten in der 7-Felder-Range",outpostName:"Vorposten",outpostCoords:"Koordinaten",outpostLevel:"Stufe",outpostEmpty:"Keine Vorposten in dieser Tunnelrange",analysisBaseList:"Basen im 4-Felder-Bereich",analysisBaseShow:"Basen im Aktivierungsbereich – Einblenden",analysisBaseHide:"Basen im Aktivierungsbereich – Ausblenden",analysisBaseTopFiveHint:"✓ = aktiviert · × = OFF zu niedrig · ? = OFF fehlt",analysisBaseMapAction:"Ausgewählte Basen – Ausblenden",analysisBaseMapHide:"Ausgewählte Basen – Ausblenden",analysisBaseMapShow:"Ausgewählte Basen – Einblenden",analysisBaseCollapse:"Basenanzeige einklappen",analysisBaseExpand:"Basenanzeige ausklappen",analysisBaseHeaderBase:"Basis",analysisBaseHeaderCoords:"Koordinaten",analysisBaseHeaderOff:"OFF-Höhe",analysisNoActivatingBases:"Keine aktivierenden Basen",analysisGoToCoords:"Kartenansicht auf diese Koordinaten zentrieren",analysisBases:"Basen",analysisLoading:"Allianzbasen im Einzugsgebiet werden geprüft …",analysisMembers:"Allianzmitglieder werden abgefragt …",analysisNotLoaded:"Noch keine OFF-Daten – ↻ drücken",analysisNoData:"Keine OFF-Daten ermittelt",analysisNoAlliance:"Keine Allianz-Mitgliederdaten verfügbar",analysisNoTunnel:"Tunnel-Level auf der Karte nicht gefunden",analysisOffPending:"OFF-Werte werden geladen …",analysisOffMissing:"OFF-Werte nicht verfügbar",analysisPartial:"Daten unvollständig",analysisReady:"Auswertung aktuell",placeholder:"345:345",show:"Einblenden",hide:"Ausblenden",remove:"Entfernen",invalid:"Format: 345:345",duplicate:"Tunnel bereits vorhanden",tunnelRange:"Tunnel Range (7 Felder)",uWeaponRange:"U-Waffen Range (8 / 10 / 12 Felder)",attackRange:"Angriffs Range (10 Felder)",pick:"Zentrierung direkt auf Karte setzen",pickActive:"Kartenfeld anklicken – Zentrierung wird gesetzt",stop:"Script beenden",fields:"Felder",u8:"8 Felder",u10:"10 Felder",u12:"12 Felder",coordinateCross:"Großes Koordinatenkreuz anzeigen",tunnelFill:"Tunnel-/Angriffs-Range transparent füllen",outpostLabels:"Vorposten-Labels anzeigen",offBasesStart:"OFF-Basen beim Start anzeigen",rangeShow:"Range – Einblenden",rangeHide:"Range – Ausblenden"},
      en:{title:"Tunnel Spawn & Range Script",viewLabel:"View",viewCompact:"Compact",viewDetailed:"Detailed",sectionCollapse:"Collapse tunnel section",sectionExpand:"Expand tunnel section",analysisLoad:"Load",analysisRefresh:"Refresh OFF data",analysisAverageActivating:"Avg. OFF activating",analysisAverageAll:"Avg. OFF all bases",analysisAverageRemaining:"Avg. OFF remaining bases",analysisNoBasesInRange:"No bases within 4 fields",analysisNoOffInRange:"No bases with a retrieved OFF level within 4 fields",analysisActiveInRange:"active / in range",analysisRequiredOff:"Activation from OFF",outpostTitle:"Outposts within the 7-field range",outpostName:"Outpost",outpostCoords:"Coordinates",outpostLevel:"Level",outpostEmpty:"No outposts in this tunnel range",analysisBaseList:"Bases within 4 fields",analysisBaseTopFiveHint:"✓ = active · × = OFF too low · ? = OFF missing",analysisBaseMapAction:"Selected bases – Hide",analysisBaseMapHide:"Selected bases – Hide",analysisBaseMapShow:"Selected bases – Show",analysisBaseCollapse:"Collapse base list",analysisBaseExpand:"Expand base list",analysisBaseHeaderBase:"Base",analysisBaseHeaderCoords:"Coordinates",analysisBaseHeaderOff:"OFF level",analysisNoActivatingBases:"No activating bases",analysisGoToCoords:"Center map on these coordinates",analysisBases:"bases",analysisLoading:"Checking alliance bases in tunnel range …",analysisMembers:"Requesting alliance members …",analysisNotLoaded:"No OFF data yet – press ↻",analysisNoData:"No OFF data retrieved",analysisNoAlliance:"Alliance member data unavailable",analysisNoTunnel:"Tunnel level not found on map",analysisOffPending:"Loading OFF values …",analysisOffMissing:"OFF values unavailable",analysisPartial:"Data incomplete",analysisReady:"Analysis up to date",placeholder:"345:345",show:"Show",hide:"Hide",remove:"Remove",invalid:"Format: 345:345",duplicate:"Tunnel already added",tunnelRange:"Tunnel Range (7 fields)",uWeaponRange:"U-Weapon Range (8 / 10 / 12 fields)",attackRange:"Attack Range (10 fields)",pick:"Set centering directly on map",pickActive:"Click a map tile – centering will be set",stop:"Stop script",fields:"fields",u8:"8 fields",u10:"10 fields",u12:"12 fields",coordinateCross:"Show large coordinate crosshair",tunnelFill:"Fill Tunnel/Attack Range transparently",outpostLabels:"Show outpost labels on map",offBasesStart:"Show OFF bases on startup",analysisBaseShow:"Bases in activation area – Show",analysisBaseHide:"Bases in activation area – Hide",rangeShow:"Range – Show",rangeHide:"Range – Hide"},
      es:{title:"Script de rango y aparición de túneles",viewLabel:"Vista",viewCompact:"Compacta",viewDetailed:"Detallada",sectionCollapse:"Contraer sección del túnel",sectionExpand:"Expandir sección del túnel",analysisLoad:"Activación",analysisRefresh:"Actualizar datos OFF",analysisAverageActivating:"OFF media activadora",analysisAverageAll:"OFF media todas las bases",analysisAverageRemaining:"OFF media tras ocultar",analysisNoBasesInRange:"No hay bases en un radio de 4 campos",analysisNoOffInRange:"No hay bases con nivel OFF disponible en un radio de 4 campos",analysisActiveInRange:"activas / en alcance",analysisRequiredOff:"Activación desde OFF",outpostTitle:"Avanzadas dentro del alcance de 7 campos",outpostName:"Avanzada",outpostCoords:"Coordenadas",outpostLevel:"Nivel",outpostEmpty:"No hay avanzadas en este alcance",analysisBaseList:"Bases en un radio de 4 campos",analysisBaseTopFiveHint:"✓ = activa · × = OFF demasiado baja · ? = OFF no disponible",analysisBaseMapAction:"Bases seleccionadas – Ocultar",analysisBaseMapHide:"Bases seleccionadas – Ocultar",analysisBaseMapShow:"Bases seleccionadas – Mostrar",analysisBaseCollapse:"Contraer lista de bases",analysisBaseExpand:"Expandir lista de bases",analysisBaseHeaderBase:"Base",analysisBaseHeaderCoords:"Coordenadas",analysisBaseHeaderOff:"Nivel OFF",analysisNoActivatingBases:"No hay bases activadoras",analysisGoToCoords:"Centrar el mapa en estas coordenadas",analysisBases:"bases",analysisLoading:"Comprobando bases de alianza en el alcance …",analysisMembers:"Consultando miembros de la alianza …",analysisNotLoaded:"Aún no hay datos OFF – pulsa ↻",analysisNoData:"No se pudieron obtener datos OFF",analysisNoAlliance:"Datos de miembros no disponibles",analysisNoTunnel:"No se encontró el nivel del túnel",analysisOffPending:"Cargando valores OFF …",analysisOffMissing:"Valores OFF no disponibles",analysisPartial:"Datos incompletos",analysisReady:"Análisis actualizado",placeholder:"345:345",show:"Mostrar",hide:"Ocultar",remove:"Eliminar",invalid:"Formato: 345:345",duplicate:"El túnel ya está añadido",tunnelRange:"Alcance del túnel (7 campos)",uWeaponRange:"Alcance de armas U (8 / 10 / 12 campos)",attackRange:"Alcance de ataque (10 campos)",pick:"Establecer el centrado directamente en el mapa",pickActive:"Haz clic en una casilla – se establecerá el centrado",stop:"Finalizar script",fields:"campos",u8:"8 campos",u10:"10 campos",u12:"12 campos",coordinateCross:"Mostrar cruz grande de coordenadas",tunnelFill:"Rellenar de forma transparente el alcance del túnel/ataque",outpostLabels:"Mostrar etiquetas de avanzadas en el mapa",offBasesStart:"Mostrar bases OFF al iniciar",analysisBaseShow:"Bases en el área de activación – Mostrar",analysisBaseHide:"Bases en el área de activación – Ocultar",rangeShow:"Alcance – Mostrar",rangeHide:"Alcance – Ocultar"},
      fr:{title:"Script de portée et d’apparition des tunnels",viewLabel:"Affichage",viewCompact:"Compact",viewDetailed:"Détaillé",sectionCollapse:"Réduire la section du tunnel",sectionExpand:"Développer la section du tunnel",analysisLoad:"Activation",analysisRefresh:"Actualiser les données OFF",analysisAverageActivating:"OFF moy. activante",analysisAverageAll:"OFF moy. toutes les bases",analysisAverageRemaining:"OFF moy. après masquage",analysisNoBasesInRange:"Aucune base dans un rayon de 4 cases",analysisNoOffInRange:"Aucune base avec niveau OFF disponible dans un rayon de 4 cases",analysisActiveInRange:"actives / dans la portée",analysisRequiredOff:"Activation à partir de OFF",outpostTitle:"Avant-postes dans la portée de 7 cases",outpostName:"Avant-poste",outpostCoords:"Coordonnées",outpostLevel:"Niveau",outpostEmpty:"Aucun avant-poste dans cette portée",analysisBaseList:"Bases dans un rayon de 4 cases",analysisBaseTopFiveHint:"✓ = active · × = OFF trop faible · ? = OFF manquante",analysisBaseMapAction:"Bases sélectionnées – Masquer",analysisBaseMapHide:"Bases sélectionnées – Masquer",analysisBaseMapShow:"Bases sélectionnées – Afficher",analysisBaseCollapse:"Réduire la liste des bases",analysisBaseExpand:"Développer la liste des bases",analysisBaseHeaderBase:"Base",analysisBaseHeaderCoords:"Coordonnées",analysisBaseHeaderOff:"Niveau OFF",analysisNoActivatingBases:"Aucune base activante",analysisGoToCoords:"Centrer la carte sur ces coordonnées",analysisBases:"bases",analysisLoading:"Vérification des bases dans la portée du tunnel …",analysisMembers:"Interrogation des membres de l’alliance …",analysisNotLoaded:"Aucune donnée OFF – appuyez sur ↻",analysisNoData:"Aucune donnée OFF récupérée",analysisNoAlliance:"Données des membres indisponibles",analysisNoTunnel:"Niveau du tunnel introuvable",analysisOffPending:"Chargement des valeurs OFF …",analysisOffMissing:"Valeurs OFF indisponibles",analysisPartial:"Données incomplètes",analysisReady:"Analyse à jour",placeholder:"345:345",show:"Afficher",hide:"Masquer",remove:"Supprimer",invalid:"Format : 345:345",duplicate:"Tunnel déjà ajouté",tunnelRange:"Portée du tunnel (7 cases)",uWeaponRange:"Portée des armes U (8 / 10 / 12 cases)",attackRange:"Portée d’attaque (10 cases)",pick:"Définir le centrage directement sur la carte",pickActive:"Cliquez sur une case – le centrage sera défini",stop:"Arrêter le script",fields:"cases",u8:"8 cases",u10:"10 cases",u12:"12 cases",coordinateCross:"Afficher le grand réticule de coordonnées",tunnelFill:"Remplir en transparence la portée du tunnel/de l’attaque",outpostLabels:"Afficher les étiquettes des avant-postes sur la carte",offBasesStart:"Afficher les bases OFF au démarrage",analysisBaseShow:"Bases dans la zone d’activation – Afficher",analysisBaseHide:"Bases dans la zone d’activation – Masquer",rangeShow:"Portée – Afficher",rangeHide:"Portée – Masquer"}
    };

    function detectLanguage() {
      const values = [document.documentElement.lang,
        document.querySelector('meta[http-equiv="content-language"]')?.content,
        new URLSearchParams(location.search).get("lang"),
        new URLSearchParams(location.search).get("language")].filter(Boolean).join(" ").toLowerCase();
      for (const lang of LANGS) if (new RegExp(`(^|[^a-z])${lang}([^a-z]|$)`).test(values)) return lang;
      return "de";
    }
    let lang = detectLanguage(), visible = true;
    let started = false;
    let observer = null, timer = null;

    let pickMode = false;
    const allianceState = {
      fetching: false, complete: false, error: null, bases: [], partial: false, stage: "members",
      cycle: 0, requested: 0, received: 0, failed: 0, updatedAt: 0, refreshQueued: false
    };
    // Ausgewählte Basen und reversible Karten-Ausblendungen (nur laufende Sitzung).
    const selectedBaseKeys = new Set();
    const hiddenBaseObjects = new Map();
    // Globale Checkbox-Einstellungen dauerhaft speichern, damit sie auch nach einem Spielneustart erhalten bleiben.
    const SETTINGS_STORAGE_KEY = "CnCTA_TunnelSpawnRange_Settings_v1";
    function loadSavedCheckboxSettings() {
      try {
        const saved=JSON.parse(localStorage.getItem(SETTINGS_STORAGE_KEY) || "{}");

        // Migration älterer Einstellungen: Bis 0.2.53 waren Tunnel- und
        // U-Waffen-Range ein gemeinsamer Umschaltmodus. Ab 0.2.54 werden
        // alle drei Anzeigen getrennt gespeichert. Die Tunnel-Range hat
        // dabei immer Vorrang und schließt beide anderen Anzeigen aus.
        let showTunnelRange = typeof saved.showTunnelRange === "boolean"
          ? saved.showTunnelRange
          : saved.rangeMode !== "uweapon";
        let showUWeaponRange = typeof saved.showUWeaponRange === "boolean"
          ? saved.showUWeaponRange
          : saved.rangeMode === "uweapon";
        let showAttackRange = saved.showAttackRange === true;

        if (showTunnelRange) {
          showUWeaponRange = false;
          showAttackRange = false;
        }

        return {
          showTunnelRange,
          showUWeaponRange,
          showAttackRange,
          showCoordinateCrosshair:typeof saved.showCoordinateCrosshair==="boolean"?saved.showCoordinateCrosshair:true,
          fillTunnelRange:typeof saved.fillTunnelRange==="boolean"?saved.fillTunnelRange:true,
          showOutpostLabels:typeof saved.showOutpostLabels==="boolean"?saved.showOutpostLabels:true,
          showOffBasesOnStart:typeof saved.showOffBasesOnStart==="boolean"?saved.showOffBasesOnStart:true
        };
      } catch(error) {
        console.warn("[Tunnel Spawn Range] Gespeicherte Checkbox-Einstellungen konnten nicht gelesen werden:",error);
        return {showTunnelRange:true,showUWeaponRange:false,showAttackRange:false,showCoordinateCrosshair:true,fillTunnelRange:true,showOutpostLabels:true,showOffBasesOnStart:true};
      }
    }
    function saveCheckboxSettings() {
      try {
        localStorage.setItem(SETTINGS_STORAGE_KEY,JSON.stringify({
          showTunnelRange,
          showUWeaponRange,
          showAttackRange,
          showCoordinateCrosshair,
          fillTunnelRange,
          showOutpostLabels,
          showOffBasesOnStart
        }));
      } catch(error) {
        console.warn("[Tunnel Spawn Range] Checkbox-Einstellungen konnten nicht gespeichert werden:",error);
      }
    }
    const savedCheckboxSettings=loadSavedCheckboxSettings();

    // Tunnelkoordinaten werden weiterhin nur für die aktuelle Spielsitzung gehalten.
    let tunnels = [];
    let showTunnelRange = savedCheckboxSettings.showTunnelRange;
    let showUWeaponRange = savedCheckboxSettings.showUWeaponRange;
    let showAttackRange = savedCheckboxSettings.showAttackRange;
    let showCoordinateCrosshair = savedCheckboxSettings.showCoordinateCrosshair;
    let fillTunnelRange = savedCheckboxSettings.fillTunnelRange;
    let showOutpostLabels = savedCheckboxSettings.showOutpostLabels;
    let showOffBasesOnStart = savedCheckboxSettings.showOffBasesOnStart;

    const css = document.createElement("style");
    css.textContent = `
      #tsr-panel{display:none;position:fixed;right:12px;top:150px;z-index:2147483000;width:270px;padding:8px;background:rgba(20,24,30,.94);color:#eee;border:1px solid #657080;border-radius:5px;font:12px Arial,sans-serif;box-shadow:0 2px 8px #0008}
      #tsr-panel.tsr-detailed{width:300px}
      #tsr-dock{box-sizing:border-box;display:none;position:fixed;z-index:2147482999;padding:10px;background:rgba(20,24,30,.96);color:#eee;border:1px solid #657080;border-radius:5px;box-shadow:0 2px 8px #0008;overflow:auto}
      #tsr-dock .tsr-entry{padding:7px 0 9px;border-top:1px solid #ffffff30}
      #tsr-dock .tsr-item{font-size:15px;gap:8px}
      #tsr-dock .tsr-item-toggle{width:16px;height:16px}
      #tsr-dock .tsr-item-color{width:13px;height:13px}
      #tsr-dock .tsr-item button{font-size:20px}
      #tsr-dock .tsr-item .tsr-section-toggle{display:inline-flex;align-items:center;justify-content:center;flex:none;width:25px;height:23px;margin:0;padding:0;border:1px solid #718398;border-radius:3px;background:#263746;color:#dce3eb;font:bold 17px Arial,sans-serif;line-height:1;cursor:pointer}
      #tsr-dock .tsr-item .tsr-section-toggle:hover{background:#34485b;border-color:#a1b4c8}
      #tsr-dock #tsr-list{margin:0;max-height:none;overflow:visible}
      #tsr-dock .tsr-analysis{margin:7px 0 0 24px;padding:10px 12px;font-size:15px}
      #tsr-dock .tsr-analysis-line{gap:12px;line-height:1.6}
      #tsr-dock .tsr-analysis-value{font-size:16px}
      #tsr-dock .tsr-analysis-bar{height:9px;margin:6px 0}
      #tsr-dock .tsr-analysis-note{margin-top:5px;font-size:13px;line-height:1.4}
      #tsr-dock .tsr-analysis-base-title{margin-top:7px;padding-top:5px;font-size:16px;line-height:1.25}
      #tsr-dock .tsr-analysis-base-toggle{margin-top:8px;padding:8px 10px;font-size:13px;line-height:1.35;text-align:center}
      #tsr-dock .tsr-analysis-base-hint{margin-top:2px;font-size:13px;line-height:1.2}
      #tsr-dock .tsr-analysis-base-header,#tsr-dock .tsr-analysis-base-row{grid-template-columns:18px minmax(0,1fr) 82px 62px;column-gap:5px}
      #tsr-dock .tsr-analysis-base-select{width:14px;height:14px;margin:0;accent-color:#48a9e8;cursor:pointer}
      #tsr-dock .tsr-analysis-base-header{margin-top:5px;padding:4px 5px;font-size:14px;line-height:1.2}
      #tsr-dock .tsr-analysis-base-row{padding:3px 5px;font-size:14px;line-height:1.2}
      #tsr-dock .tsr-analysis-base-empty{font-size:13px;padding:4px 5px}
      #tsr-dock .tsr-analysis-base-section[hidden]{display:none!important}
      #tsr-view-row{display:block;margin-top:9px;padding:7px 8px 8px;border:1px solid #4b9bc8;border-radius:4px;background:rgba(48,105,139,.20);color:#dce3eb}
      #tsr-view-label{display:block;margin:0 0 5px;color:#9bdcff;font-size:11px;font-weight:bold;letter-spacing:.45px;text-transform:uppercase}
      #tsr-panel #tsr-view{display:block;width:100%;min-height:31px;padding:5px 8px;border:1px solid #6aa9cf;border-radius:3px;background:#172b39;color:#fff;font: bold 13px Arial,sans-serif;cursor:pointer}
      #tsr-panel #tsr-view:hover{border-color:#a1d9fa;background:#203d50}
      #tsr-map-hide{display:block;width:100%;margin-top:5px;padding:5px 7px;border:1px solid #657080;border-radius:3px;background:#263746;color:#dce3eb;font:11px Arial,sans-serif;line-height:1.25;cursor:pointer}
      #tsr-map-hide:hover{background:#34485b;border-color:#8da2b8}
      @media(max-width:850px){#tsr-panel.tsr-detailed{width:270px}}
      #tsr-panel *{box-sizing:border-box}#tsr-head{display:flex;align-items:center;justify-content:space-between;gap:5px;margin-bottom:7px;font-weight:bold;cursor:move;user-select:none}
      #tsr-title{flex:1;cursor:move}#tsr-lang{cursor:pointer}
      #tsr-panel input,#tsr-panel select{background:#111820;color:#fff;border:1px solid #596575;border-radius:3px;padding:4px;min-width:0}
      #tsr-coord{width:145px}#tsr-add,#tsr-toggle,#tsr-pick,#tsr-refresh{background:#34485b;color:white;border:1px solid #718398;border-radius:3px;padding:4px 8px;cursor:pointer}#tsr-refresh:disabled{opacity:.45;cursor:wait}
      #tsr-pick{width:100%;margin-top:5px}#tsr-pick.active{background:#76521e;border-color:#e0ad52}
      #tsr-stop{background:#713737;color:#fff;border:1px solid #a96868;border-radius:3px;padding:4px 8px;cursor:pointer}
      #tsr-stop:hover{background:#914444}
      #tsr-settings{margin-top:8px;padding-top:6px;border-top:1px solid #ffffff30}
      .tsr-choice{display:flex;align-items:flex-start;gap:7px;margin:6px 0;color:#dce3eb;line-height:1.3;cursor:pointer}
      .tsr-choice input{margin:1px 0 0;accent-color:#48a9e8;flex:none}
      #tsr-legend{display:grid;gap:3px;margin-top:6px;font-size:11px;color:#dce3eb}.tsr-legend-item{display:flex;align-items:center;gap:6px}.tsr-swatch{display:inline-block;width:11px;height:11px;border-radius:2px;flex:none}
      #tsr-list{margin-top:7px;max-height:260px;overflow:auto}.tsr-entry{padding:3px 0;border-top:1px solid #ffffff20}.tsr-item{display:flex;align-items:center;gap:6px}
      .tsr-analysis{margin:3px 0 2px 22px;padding:4px 5px;background:#ffffff0b;border-radius:3px;font-size:10px;color:#d4dde7}
      .tsr-analysis-line{display:flex;justify-content:space-between;gap:6px;line-height:1.45}.tsr-analysis-value{font-weight:bold;color:#fff;white-space:nowrap}
      .tsr-analysis-bar{height:5px;background:#39424e;border-radius:4px;overflow:hidden;margin:3px 0}.tsr-analysis-fill{height:100%;width:0;background:#28b879;transition:width .2s}
      .tsr-analysis-note{margin-top:2px;color:#f0c674;font-size:9px;line-height:1.25}
      .tsr-analysis-base-title{margin-top:5px;padding-top:5px;border-top:1px solid #ffffff30;color:var(--tsr-tunnel-color);font-weight:bold;line-height:1.35}
      .tsr-analysis-base-toggle{display:block;width:100%;margin-top:4px;padding:3px 5px;border:1px solid #657080;border-radius:3px;background:#263746;color:#dce3eb;font:9px Arial,sans-serif;line-height:1.2;text-align:left;cursor:pointer}
      .tsr-analysis-base-toggle:hover{background:#34485b;border-color:#8da2b8}
      .tsr-analysis-base-section{margin-top:2px}
      #tsr-panel .tsr-analysis-base-section[hidden]{display:none!important}
      .tsr-analysis-base-hint{margin-top:1px;color:var(--tsr-tunnel-color);font-size:9px;line-height:1.25;opacity:.9}
      .tsr-analysis-base-header,.tsr-analysis-base-row{display:grid;grid-template-columns:16px minmax(0,1fr) 76px 48px;align-items:center;column-gap:4px}
      .tsr-analysis-base-header{margin-top:4px;padding:3px 2px;background:#ffffff10;border-radius:2px;color:var(--tsr-tunnel-color);font-size:9px;font-weight:bold;line-height:1.25}
      .tsr-analysis-base-header span:nth-child(3),.tsr-analysis-base-header span:nth-child(4){text-align:center}
      .tsr-analysis-base-select{width:13px;height:13px;margin:0;accent-color:#48a9e8;cursor:pointer}
      .tsr-analysis-base-list{display:grid;gap:1px;margin-top:2px}
      .tsr-analysis-base-row{padding:3px 2px;color:var(--tsr-base-status-color);font-size:10px;line-height:1.25}
      .tsr-analysis-base-row:nth-child(even){background:#ffffff08}
      .tsr-analysis-base-name{min-width:0;overflow-wrap:anywhere;text-align:left;color:inherit}
      .tsr-analysis-base-coord{display:block;width:100%;padding:0;border:0;background:transparent;color:inherit;font:inherit;text-align:center;text-decoration:underline;cursor:pointer;white-space:nowrap}
      .tsr-analysis-base-coord:hover{filter:brightness(1.25)}
      .tsr-analysis-base-off{color:inherit;font-variant-numeric:tabular-nums;font-weight:bold;text-align:center;white-space:nowrap}
      .tsr-analysis-base-empty{color:#aab4c0;font-style:italic;font-size:10px;padding:3px 2px}
      .tsr-item-toggle{margin:0;accent-color:#48a9e8;flex:none;cursor:pointer}
      .tsr-item-color{display:inline-block;width:10px;height:10px;border-radius:2px;flex:none}
      .tsr-item-coord{flex:1;min-width:0}
      .tsr-item.disabled .tsr-item-coord{opacity:.45;text-decoration:line-through}
      .tsr-item button{background:transparent;color:#ddd;border:0;cursor:pointer;margin-left:auto}.tsr-item .tsr-section-toggle{display:inline-flex;align-items:center;justify-content:center;flex:none;width:20px;height:19px;margin:0 2px;padding:0;border:1px solid #718398;border-radius:3px;background:#263746;color:#dce3eb;font:bold 15px Arial,sans-serif;line-height:1;cursor:pointer}.tsr-item .tsr-section-toggle:hover{background:#34485b;border-color:#a1b4c8}#tsr-foot{display:flex;justify-content:space-between;align-items:center;margin-top:7px;gap:5px;color:#c4ccd5;font-size:11px}
      #tsr-error{color:#ff9b9b;min-height:14px;margin-top:4px;font-size:11px}#tsr-overlay{position:fixed;z-index:2147482000;pointer-events:none}
    `;
    document.head.appendChild(css);

    const panel = document.createElement("div");
    panel.id = "tsr-panel";
    panel.innerHTML = `<div id="tsr-head"><span id="tsr-title"></span><select id="tsr-lang" aria-label="Language"><option value="de">DE</option><option value="en">EN</option><option value="es">ES</option><option value="fr">FR</option></select></div>
      <div style="display:flex;gap:4px"><input id="tsr-coord" maxlength="9" placeholder="345:345"><button id="tsr-add" type="button">+</button></div>
      <button id="tsr-pick" type="button"></button>
      <div id="tsr-view-row"><label id="tsr-view-label" for="tsr-view"></label><select id="tsr-view"><option value="compact"></option><option value="detailed"></option></select></div>
      <button id="tsr-map-hide" type="button"></button>
      <div id="tsr-error"></div><div id="tsr-list"></div>
      <div id="tsr-settings">
        <label class="tsr-choice"><input id="tsr-mode-tunnel" type="checkbox"><span id="tsr-label-tunnel"></span></label>
        <label class="tsr-choice"><input id="tsr-mode-uweapon" type="checkbox"><span id="tsr-label-uweapon"></span></label>
        <label class="tsr-choice"><input id="tsr-attack-range" type="checkbox"><span id="tsr-label-attack-range"></span></label>
        <label class="tsr-choice"><input id="tsr-tunnel-fill" type="checkbox"><span id="tsr-label-tunnel-fill"></span></label>
        <label class="tsr-choice"><input id="tsr-outpost-labels" type="checkbox"><span id="tsr-label-outpost-labels"></span></label>
        <label class="tsr-choice"><input id="tsr-off-bases-start" type="checkbox"><span id="tsr-label-off-bases-start"></span></label>
        <label class="tsr-choice"><input id="tsr-coordinate-cross" type="checkbox"><span id="tsr-label-coordinate-cross"></span></label>
        <div id="tsr-legend"></div>
      </div>
      <div id="tsr-foot"><span id="tsr-range"></span><div style="display:flex;gap:4px"><button id="tsr-refresh" type="button">↻</button><button id="tsr-toggle" type="button"></button><button id="tsr-stop" type="button"></button></div></div>`;
    document.body.appendChild(panel);
    const dock = document.createElement("div");
    dock.id = "tsr-dock";
    document.body.appendChild(dock);
    let viewMode = "compact";
    try { viewMode = localStorage.getItem("cncta-tunnel-range-view") === "detailed" ? "detailed" : "compact"; } catch (_) {}
    function positionAnalysisDock() {
      if (viewMode !== "detailed" || panel.style.display === "none") return;
      const rect = panel.getBoundingClientRect();
      const gap = 10;
      const margin = 12;
      const spaceRight = Math.max(0, window.innerWidth - rect.right - gap - margin);
      const spaceLeft = Math.max(0, rect.left - gap - margin);
      // Die Auswertung wird immer seitlich angedockt. Reicht rechts der Platz
      // nicht aus (z. B. Bedienfenster am rechten Bildschirmrand), wechselt sie
      // auf die linke Seite statt unter das Bedienfenster zu springen.
      const dockOnRight = spaceRight >= 280 || (spaceRight >= spaceLeft && spaceRight >= 220);
      const available = dockOnRight ? spaceRight : spaceLeft;
      const width = Math.min(380, Math.max(220, available));
      const left = dockOnRight ? rect.right + gap : rect.left - gap - width;
      dock.style.left = `${Math.max(margin, Math.min(left, window.innerWidth - width - margin))}px`;
      dock.style.right = "auto";
      dock.style.top = `${Math.max(margin, rect.top)}px`;
      dock.style.width = `${width}px`;
      dock.style.maxHeight = `calc(100vh - ${Math.max(margin, rect.top + margin)}px)`;
    }
    function applyViewMode() {
      const list = $("tsr-list");
      panel.classList.toggle("tsr-detailed", viewMode === "detailed");
      $("tsr-map-hide").style.display = viewMode === "compact" ? "block" : "none";
      if (viewMode === "detailed") {
        dock.appendChild(list);
        dock.style.display = panel.style.display === "block" ? "block" : "none";
        panel.style.width = window.innerWidth <= 850 ? "270px" : "300px";
        positionAnalysisDock();
      } else {
        panel.insertBefore(list, $("tsr-settings"));
        dock.style.display = "none";
        panel.style.width = "270px";
      }
      $("tsr-view").value = viewMode;
    }
    const overlay = document.createElement("canvas");
    overlay.id = "tsr-overlay";
    document.body.appendChild(overlay);
    const ctx = overlay.getContext("2d");
    const $ = id => document.getElementById(id);
    $("tsr-map-hide").addEventListener("click",toggleSelectedBasesOnMap);
    $("tsr-lang").value = lang;
    saveCheckboxSettings();

    function renderPanel() {
      const t = TXT[lang];
      $("tsr-title").textContent=t.title;
      $("tsr-view-label").textContent=t.viewLabel;
      $("tsr-view").options[0].textContent=t.viewCompact;
      $("tsr-view").options[1].textContent=t.viewDetailed;
      $("tsr-map-hide").textContent=getSelectedBaseMapActionText();
      $("tsr-coord").placeholder=t.placeholder;
      $("tsr-pick").textContent=pickMode?t.pickActive:t.pick;
      $("tsr-pick").classList.toggle("active",pickMode);
      $("tsr-label-tunnel").textContent=t.tunnelRange;
      $("tsr-label-uweapon").textContent=t.uWeaponRange;
      $("tsr-label-attack-range").textContent=t.attackRange;
      $("tsr-attack-range").checked=showAttackRange;
      $("tsr-label-coordinate-cross").textContent=t.coordinateCross;
      $("tsr-label-tunnel-fill").textContent=t.tunnelFill;
      $("tsr-label-outpost-labels").textContent=t.outpostLabels;
      $("tsr-label-off-bases-start").textContent=t.offBasesStart;
      $("tsr-mode-tunnel").checked=showTunnelRange;
      $("tsr-mode-uweapon").checked=showUWeaponRange;
      $("tsr-attack-range").checked=showAttackRange;
      $("tsr-tunnel-fill").checked=fillTunnelRange;
      const canFillVisibleRanges=showTunnelRange || showAttackRange;
      $("tsr-tunnel-fill").disabled=!canFillVisibleRanges;
      $("tsr-tunnel-fill").style.opacity=canFillVisibleRanges?"1":"0.45";
      $("tsr-coordinate-cross").checked=showCoordinateCrosshair;
      $("tsr-outpost-labels").checked=showOutpostLabels;
      $("tsr-off-bases-start").checked=showOffBasesOnStart;
      const activeRangeLabels=[];
      if(showTunnelRange) activeRangeLabels.push(t.tunnelRange);
      if(showUWeaponRange) activeRangeLabels.push(t.uWeaponRange);
      if(showAttackRange) activeRangeLabels.push(t.attackRange);
      $("tsr-range").textContent=activeRangeLabels.join(" + ") || "—";
      $("tsr-toggle").textContent=visible?t.rangeHide:t.rangeShow;
      $("tsr-stop").textContent=t.stop;
      $("tsr-refresh").title=t.analysisRefresh;
      $("tsr-refresh").disabled=allianceState.fetching;

      $("tsr-legend").replaceChildren();
      const legendItems=[];
      if(showUWeaponRange){
        legendItems.push(
          {label:t.u8,color:RANGE_COLORS.u8},
          {label:t.u10,color:RANGE_COLORS.u10},
          {label:t.u12,color:RANGE_COLORS.u12}
        );
      }
      if(showAttackRange){
        legendItems.push({label:t.attackRange,color:RANGE_COLORS.tunnel});
      }
      for(const entry of legendItems){
        const row=document.createElement("div");row.className="tsr-legend-item";
        const swatch=document.createElement("span");swatch.className="tsr-swatch";swatch.style.background=entry.color;
        const label=document.createElement("span");label.textContent=entry.label;
        row.append(swatch,label);$("tsr-legend").appendChild(row);
      }

      $("tsr-list").replaceChildren();
      tunnels.forEach((item,index)=>{
        const entry=document.createElement("div");
        entry.className="tsr-entry";
        const row=document.createElement("div");
        row.className="tsr-item"+(item.enabled===false?" disabled":"");

        const toggle=document.createElement("input");
        toggle.type="checkbox";
        toggle.className="tsr-item-toggle";
        toggle.checked=item.enabled!==false;
        toggle.title=lang==="de"?"Tunnel anzeigen":"Show tunnel";
        toggle.setAttribute("aria-label",toggle.title);
        toggle.addEventListener("change",()=>{
          item.enabled=toggle.checked;
          row.classList.toggle("disabled",!item.enabled);
          // Vorposten werden direkt für aktivierte Tunnelbereiche neu ermittelt;
          // die OFF-Suche bleibt weiterhin dem manuellen Refresh vorbehalten.
          refreshTunnelOutposts();
          draw();
        });

        const swatch=document.createElement("span");
        swatch.className="tsr-item-color";
        swatch.style.background=item.color;

        const label=document.createElement("span");
        label.className="tsr-item-coord";
        label.textContent=`${item.x}:${item.y}`;
        label.style.color=item.color;
        label.style.fontWeight="bold";

        const sectionToggle=document.createElement("button");
        sectionToggle.type="button";
        sectionToggle.className="tsr-section-toggle";
        sectionToggle.textContent=item.showDetailedAnalysis===false?"+":"−";
        sectionToggle.title=item.showDetailedAnalysis===false?t.sectionExpand:t.sectionCollapse;
        sectionToggle.setAttribute("aria-label",sectionToggle.title);
        sectionToggle.setAttribute("aria-expanded",String(item.showDetailedAnalysis!==false));
        sectionToggle.addEventListener("click",()=>{
          item.showDetailedAnalysis=item.showDetailedAnalysis===false;
          updateTunnelAnalysisDisplay();
        });

        const remove=document.createElement("button");
        remove.type="button";
        remove.textContent="×";
        remove.title=t.remove;
        remove.addEventListener("click",()=>{tunnels.splice(index,1);renderPanel();refreshTunnelOutposts();draw();});

        const analysis=document.createElement("div");
        analysis.className="tsr-analysis";
        analysis.innerHTML=`<div class="tsr-analysis-line"><span class="tsr-analysis-load-label"></span><span class="tsr-analysis-value tsr-analysis-load-value">—</span></div><div class="tsr-analysis-bar"><div class="tsr-analysis-fill"></div></div><div class="tsr-analysis-line"><span class="tsr-analysis-average-activating-label"></span><span class="tsr-analysis-value tsr-analysis-average-activating-value">—</span></div><div class="tsr-analysis-line"><span class="tsr-analysis-average-all-label"></span><span class="tsr-analysis-value tsr-analysis-average-all-value">—</span></div><div class="tsr-analysis-line"><span class="tsr-analysis-average-remaining-label"></span><span class="tsr-analysis-value tsr-analysis-average-remaining-value">—</span></div><div class="tsr-analysis-note"></div><button class="tsr-analysis-base-toggle" type="button"></button><div class="tsr-analysis-base-section"><div class="tsr-analysis-base-title"></div><div class="tsr-analysis-base-hint"></div><div class="tsr-analysis-base-header"><span></span><span></span><span></span><span hidden></span></div><div class="tsr-analysis-base-list"></div></div>`;

        const baseToggle=analysis.querySelector(".tsr-analysis-base-toggle");
        baseToggle.addEventListener("click",()=>{
          if (viewMode === "detailed") {
            // Ausführliche Ansicht: Der Button blendet die ausgewählten Basen auf der Karte aus/ein.
            toggleSelectedBasesOnMap();
            return;
          }
          // Kompaktansicht: Der Button klappt ausschließlich die Basenliste ein/aus.
          item.showBaseList = item.showBaseList === false;
          updateTunnelAnalysisDisplay();
        });

        row.append(toggle,swatch,label,sectionToggle,remove);
        entry.append(row,analysis);
        $("tsr-list").appendChild(entry);
      });
      updateTunnelAnalysisDisplay();
      applyViewMode();
    }
    function nextTunnelColor() {
      const used = new Set(tunnels.map(tunnel => tunnel.color));
      return TUNNEL_COLORS.find(color => !used.has(color)) ??
        TUNNEL_COLORS[tunnels.length % TUNNEL_COLORS.length];
    }
    function getMainData() {
      try { return ClientLib?.Data?.MainData?.GetInstance?.() ?? null; }
      catch (_) { return null; }
    }

    function scanTunnelOutposts(tunnel) {
      const region=ClientLib?.Vis?.VisMain?.GetInstance?.()?.get_Region?.();
      if (!region) return [];
      const gridW=region.get_GridWidth?.() ?? region.DATGZE?.();
      const gridH=region.get_GridHeight?.() ?? region.IKICTJ?.();
      if (!Number.isFinite(gridW) || !Number.isFinite(gridH)) return [];

      const expectedCampType=ClientLib?.Vis?.VisObject?.EObjectType?.RegionNPCCamp;
      if (expectedCampType==null) {
        console.warn("[Tunnel Spawn Range] RegionNPCCamp-Objekttyp ist nicht verfügbar; Vorposten können nicht sicher klassifiziert werden.");
        return [];
      }

      const found=new Map();
      const radius=TUNNEL_RANGE;
      for (let dx=-radius;dx<=radius;dx++) {
        for (let dy=-radius;dy<=radius;dy++) {
          if (!inRange(dx,dy,radius)) continue;
          const worldX=tunnel.x+dx;
          const worldY=tunnel.y+dy;
          let object=null;
          try {
            object=region.GetObjectFromPosition(worldX*gridW,worldY*gridH);
          } catch (_) {
            continue;
          }
          if (!object || object.get_VisObjectType?.()!==expectedCampType) continue;

          let campType=null;
          try { campType=Number(object.get_CampType?.()); } catch (_) {}
          // CampType 3 is the game's outpost type; CampType 2 (camp) is deliberately excluded.
          if (campType!==3) continue;

          const x=Number(object.get_RawX?.() ?? worldX);
          const y=Number(object.get_RawY?.() ?? worldY);
          const levelValue=object.get_BaseLevelFloat?.() ?? object.get_BaseLevel?.() ?? object.get_Level?.();
          const level=Number(levelValue);
          let name="";
          try { name=String(object.get_Name?.() || "Vorposten"); } catch (_) { name="Vorposten"; }
          const key=`${x}:${y}`;
          // Das Rohobjekt wird nur für die einmalige Herkunftsdiagnose im Arbeitsspeicher gehalten.
          // Es werden weiterhin weder Watcher- noch Spielerdaten abgefragt.
          found.set(key,{x,y,name,level:Number.isFinite(level)?level:null,campType,rawObject:object});
        }
      }
      const outposts=[...found.values()].sort((a,b)=>a.y-b.y || a.x-b.x);
      console.info(`[Tunnel Spawn Range] Tunnel ${tunnel.x}:${tunnel.y}: ${outposts.length} Vorposten (CampType 3) in der 7-Felder-Range gefunden.`);
      return outposts;
    }

    // QoX-Kartenlabels für erkannte Vorposten. Die Marker werden ausschließlich
    // aus der bestehenden CampType-3-Erkennung gespeist; Watcher-/Spielerdaten
    // werden weder abgefragt noch angezeigt.
    const outpostMarkers = new Map();

    function removeOutpostMarker(key) {
      const entry=outpostMarkers.get(key);
      if (!entry) return;
      try {
        const desktop=qx?.core?.Init?.getApplication?.()?.getDesktop?.();
        if (desktop && entry.marker) desktop.remove(entry.marker);
        entry.marker?.dispose?.();
      } catch (error) {
        console.debug("[Tunnel Spawn Range] Vorposten-Label konnte nicht sauber entfernt werden:",error);
      }
      outpostMarkers.delete(key);
    }

    function clearOutpostMarkers() {
      for (const key of [...outpostMarkers.keys()]) removeOutpostMarker(key);
    }

    function formatOutpostLevel(level) {
      if (!Number.isFinite(level)) return "";
      const formatted=Number(level).toFixed(2);
      // Dezimaltrennzeichen passend zur gewählten Oberflächensprache.
      return ["de","es","fr"].includes(lang)?formatted.replace(".",","):formatted;
    }

    function createOutpostMarker(outpost,color) {
      try {
        const app=qx?.core?.Init?.getApplication?.();
        const desktop=app?.getDesktop?.();
        const backgroundArea=app?.getBackgroundArea?.();
        const visMain=ClientLib?.Vis?.VisMain?.GetInstance?.();
        const region=visMain?.get_Region?.();
        if (!app || !desktop || !backgroundArea || !visMain || !region) return null;

        const marker=new qx.ui.container.Composite(new qx.ui.layout.Atom());
        const level=formatOutpostLevel(outpost.level);
        const labelText=level?`VP ${level}`:"VP";
        const label=new qx.ui.basic.Label(labelText).set({
          decorator:new qx.ui.decoration.Decorator().set({
            color,
            style:"solid",
            width:2,
            radius:5
          }),
          value:labelText,
          toolTipText:`${outpost.name || "Vorposten"} · ${outpost.x}:${outpost.y}`,
          textColor:"#ffffff",
          textAlign:"center",
          backgroundColor:"rgba(18, 24, 32, 0.92)",
          font:new qx.bom.Font(10,["Arial"]),
          rich:false,
          wrap:false,
          padding:3,
          allowGrowX:true,
          allowShrinkX:false
        });
        marker.add(label,{edge:"north"});

        const gridW=region.get_GridWidth?.() ?? region.DATGZE?.();
        const gridH=region.get_GridHeight?.() ?? region.IKICTJ?.();
        if (!Number.isFinite(gridW) || !Number.isFinite(gridH)) {
          marker.dispose?.();
          return null;
        }
        const screenX=visMain.ScreenPosFromWorldPosX(outpost.x*gridW);
        const screenY=visMain.ScreenPosFromWorldPosY(outpost.y*gridH);
        desktop.addAfter(marker,backgroundArea,{left:screenX,top:screenY});
        return marker;
      } catch (error) {
        console.warn("[Tunnel Spawn Range] Vorposten-Label konnte nicht erstellt werden:",error);
        return null;
      }
    }

    function syncOutpostMarkers() {
      if (!showOutpostLabels) {
        clearOutpostMarkers();
        return;
      }
      const wanted=new Map();
      for (const tunnel of tunnels) {
        if (tunnel.enabled===false) continue;
        for (const outpost of (Array.isArray(tunnel.outposts)?tunnel.outposts:[])) {
          const key=`${outpost.x}:${outpost.y}`;
          const existing=wanted.get(key);
          if (existing) {
            // Ein identischer Vorposten wurde auch im 7-Felder-Bereich eines
            // weiteren aktivierten Tunnels gefunden: seine Herkunft ist derzeit
            // nicht eindeutig und wird deshalb neutral markiert.
            existing.tunnelCount++;
          } else {
            wanted.set(key,{...outpost,color:tunnel.color,tunnelCount:1});
          }
        }
      }

      for (const key of [...outpostMarkers.keys()]) {
        if (!wanted.has(key)) removeOutpostMarker(key);
      }

      for (const [key,outpost] of wanted) {
        const markerColor=outpost.tunnelCount>1?NEUTRAL_OUTPOST_COLOR:outpost.color;
        const level=formatOutpostLevel(outpost.level);
        const signature=`${outpost.name}|${level}|${markerColor}`;
        const current=outpostMarkers.get(key);
        if (current?.signature===signature) continue;
        if (current) removeOutpostMarker(key);
        const marker=createOutpostMarker(outpost,markerColor);
        if (marker) outpostMarkers.set(key,{marker,x:outpost.x,y:outpost.y,signature});
      }
      repositionOutpostMarkers();
    }

    // Läuft im vorhandenen Karten-Refresh-Takt mit und hält die QoX-Labels
    // beim Verschieben und Zoomen der Weltkarte an den Vorposten-Koordinaten.
    function repositionOutpostMarkers() {
      if (!outpostMarkers.size) return;
      try {
        const visMain=ClientLib?.Vis?.VisMain?.GetInstance?.();
        const region=visMain?.get_Region?.();
        if (!visMain || !region) return;
        const gridW=region.get_GridWidth?.() ?? region.DATGZE?.();
        const gridH=region.get_GridHeight?.() ?? region.IKICTJ?.();
        if (!Number.isFinite(gridW) || !Number.isFinite(gridH)) return;
        for (const entry of outpostMarkers.values()) {
          entry.marker.setDomLeft(visMain.ScreenPosFromWorldPosX(entry.x*gridW));
          entry.marker.setDomTop(visMain.ScreenPosFromWorldPosY(entry.y*gridH));
        }
      } catch (error) {
        console.debug("[Tunnel Spawn Range] Vorposten-Labels konnten nicht neu positioniert werden:",error);
      }
    }

    // Einmalige Strukturdiagnose: zuerst Vorposten mit genau einem möglichen
    // Tunnel als Vergleichsbasis, danach Vorposten in überlappenden Bereichen.
    // Ausgegeben werden nur Objektstruktur und mögliche IDs/Herkunfts-Getter.
    const diagnosedUniqueOutposts = new Set();
    const diagnosedOverlapOutposts = new Set();
    const diagnosticGetterPattern = /(id|guid|uid|key|camp|base|spawn|tunnel|origin|source|owner|parent|coord|position|world|raw|name|level|type|region|player|alliance)/i;

    function diagnosticObjectSummary(value) {
      if (value===null || value===undefined) return value;
      const kind=typeof value;
      if (kind!=='object' && kind!=='function') return value;
      let className='';
      try { className=value.constructor?.classname || value.constructor?.name || ''; } catch (_) {}
      let keys=[];
      try { keys=Object.getOwnPropertyNames(value).slice(0,40); } catch (_) {}
      const idLike={};
      for (const key of keys) {
        if (!diagnosticGetterPattern.test(key)) continue;
        try {
          const descriptor=Object.getOwnPropertyDescriptor(value,key);
          if (descriptor && 'value' in descriptor && (descriptor.value===null || ['string','number','boolean','undefined'].includes(typeof descriptor.value))) {
            idLike[key]=descriptor.value;
          }
        } catch (_) {}
      }
      return {kind,className,ownKeys:keys,idLike};
    }

    function inspectOutpostObject(outpost,status,tunnelCoordinates) {
      const object=outpost.rawObject;
      if (!object) {
        console.warn('[Tunnel Spawn Range][ID-DIAG] Kein Rohobjekt für Vorposten',outpost.x,outpost.y);
        return;
      }
      const ownProperties={};
      let ownKeys=[];
      try { ownKeys=Object.getOwnPropertyNames(object); } catch (_) {}
      for (const key of ownKeys) {
        try {
          const descriptor=Object.getOwnPropertyDescriptor(object,key);
          if (descriptor && 'value' in descriptor) ownProperties[key]=diagnosticObjectSummary(descriptor.value);
          else if (descriptor?.get) ownProperties[key]='[Getter – nicht direkt aufgerufen]';
        } catch (error) { ownProperties[key]=`[nicht lesbar: ${error?.message || error}]`; }
      }

      const getters={};
      const prototypeMethods=[];
      let prototype=object;
      let depth=0;
      while (prototype && depth<5) {
        let names=[];
        try { names=Object.getOwnPropertyNames(prototype); } catch (_) {}
        for (const name of names) {
          if (name==='constructor' || prototypeMethods.includes(name)) continue;
          let candidate;
          try { candidate=object[name]; } catch (_) { continue; }
          if (typeof candidate!=='function') continue;
          prototypeMethods.push(name);
          if (!/^get_/i.test(name) || !diagnosticGetterPattern.test(name) || candidate.length!==0) continue;
          try { getters[name]=diagnosticObjectSummary(candidate.call(object)); }
          catch (error) { getters[name]=`[Fehler: ${error?.message || error}]`; }
        }
        try { prototype=Object.getPrototypeOf(prototype); } catch (_) { prototype=null; }
        depth++;
      }

      const record={
        status,
        coordinates:`${outpost.x}:${outpost.y}`,
        name:outpost.name,
        campType:outpost.campType,
        level:outpost.level,
        possibleTunnelCoordinates:tunnelCoordinates,
        className:(()=>{try{return object.constructor?.classname || object.constructor?.name || 'unknown';}catch(_){return 'unknown';}})(),
        ownKeys,
        prototypeMethods
      };
      console.groupCollapsed(`[Tunnel Spawn Range][ID-DIAG][${status}] Vorposten ${record.coordinates} · ${record.name}`);
      console.log('Übersicht:',record);
      console.log('Eigene Eigenschaften:',ownProperties);
      console.log('ID-/Herkunfts-relevante Getter:',getters);
      console.log('Rohes ClientLib-Objekt (zur manuellen Prüfung):',object);
      console.groupEnd();
    }

    function diagnoseOutpostAssignments() {
      const assignments=new Map();
      for (const tunnel of tunnels) {
        if (tunnel.enabled===false) continue;
        for (const outpost of (Array.isArray(tunnel.outposts)?tunnel.outposts:[])) {
          const key=`${outpost.x}:${outpost.y}`;
          if (!assignments.has(key)) assignments.set(key,{outpost,tunnels:[]});
          const entry=assignments.get(key);
          const tunnelKey=`${tunnel.x}:${tunnel.y}`;
          if (!entry.tunnels.includes(tunnelKey)) entry.tunnels.push(tunnelKey);
        }
      }
      for (const [key,entry] of assignments) {
        const overlapping=entry.tunnels.length>1;
        const seen=overlapping?diagnosedOverlapOutposts:diagnosedUniqueOutposts;
        if (seen.has(key)) continue;
        seen.add(key);
        inspectOutpostObject(entry.outpost,overlapping?'ÜBERLAPPUNGSKANDIDAT':'EINDEUTIG',entry.tunnels);
      }
    }

    function refreshTunnelOutposts() {
      for (const tunnel of tunnels) {
        tunnel.outposts=tunnel.enabled===false?[]:scanTunnelOutposts(tunnel);
      }
      diagnoseOutpostAssignments();
      syncOutpostMarkers();
      updateTunnelAnalysisDisplay();
    }


    let cachedPollFunction = null;

    function getCommunicationManager() {
      return ClientLib?.Net?.CommunicationManager?.GetInstance?.() ?? null;
    }

    function getPollFunction() {
      if (cachedPollFunction) return cachedPollFunction;
      try {
        const proto = ClientLib.Net.CommunicationManager.prototype;
        for (const key of Object.keys(proto)) {
          const fn = proto[key];
          if (typeof fn === "function" && fn.toString().includes('"Poll"')) {
            if (typeof getCommunicationManager()?.$Poll !== "function") {
              Object.defineProperty(proto, "$Poll", {
                configurable: true,
                get() { return this[key]; }
              });
            }
            cachedPollFunction = fn;
            return fn;
          }
        }
      } catch (error) {
        console.debug("[Tunnel Spawn Range] Poll-Methode nicht gefunden:", error);
      }
      return null;
    }

    function sendGameCommand(command, parameters, timeoutMs=20000) {
      return new Promise((resolve,reject)=>{
        const communicationManager=getCommunicationManager();
        const delegateFactory=webfrontend?.phe?.cnc?.Util?.createEventDelegate;
        if (!communicationManager || typeof communicationManager.SendSimpleCommand!=="function" || typeof delegateFactory!=="function") {
          reject(new Error("Spiel-Kommunikationsschnittstelle nicht verfügbar"));
          return;
        }
        let settled=false;
        const timeout=setTimeout(()=>finish(new Error(`${command}: Zeitüberschreitung`)),timeoutMs);
        const finish=(error,data)=>{
          if(settled)return;
          settled=true;
          clearTimeout(timeout);
          if(error)reject(error);else resolve(data);
        };
        try {
          const delegate=delegateFactory(
            ClientLib.Net.CommandResult,
            null,
            (_context,data)=>{
              if(data==null)finish(new Error(`${command}: keine Daten erhalten`));
              else finish(null,data);
            }
          );
          // Match the Lister call signature and route command errors into the Promise.
          communicationManager.SendSimpleCommand(command,parameters,delegate,error=>finish(error || new Error(`${command}: Anfrage fehlgeschlagen`)));
        } catch(error) { finish(error); }
      });
    }

    function getAllianceMembers(mainData) {
      const alliance=mainData?.get_Alliance?.();
      const byId=new Map();

      // Source 1: enumerate the exact member-ID collection in the same way as the Lister.
      try {
        const raw=alliance?.getMemberIds?.()?.l;
        if (raw && typeof raw[Symbol.iterator]==="function") {
          for (const value of raw) {
            const id=Number(value);
            if(Number.isFinite(id)) byId.set(id,{id,name:""});
          }
        } else if (Array.isArray(raw)) {
          for (const value of raw) {
            const id=Number(value);
            if(Number.isFinite(id)) byId.set(id,{id,name:""});
          }
        }
      } catch(error) {
        console.warn("[Tunnel Spawn Range] getMemberIds() konnte nicht gelesen werden:",error);
      }

      // Source 2: enrich/complete the list from the alliance member records.
      try {
        const members=alliance?.get_MemberDataAsArray?.();
        if(Array.isArray(members)) {
          for(const member of members) {
            const id=Number(member?.Id);
            if(!Number.isFinite(id)) continue;
            const existing=byId.get(id) || {id,name:""};
            existing.name=String(member?.Name || existing.name || "");
            byId.set(id,existing);
          }
        }
      } catch(error) {
        console.warn("[Tunnel Spawn Range] get_MemberDataAsArray() konnte nicht gelesen werden:",error);
      }

      const result=[...byId.values()];
      console.info(`[Tunnel Spawn Range] Allianzmitglieder ermittelt: ${result.length}`,result.map(member=>({id:member.id,name:member.name})));
      return result;
    }

    function distanceBetween(x1,y1,x2,y2) {
      try {
        const calculate=ClientLib?.Base?.Util?.CalculateDistance;
        const distance=typeof calculate==="function"?calculate(x1,y1,x2,y2):Math.hypot(x1-x2,y1-y2);
        return Number(distance);
      } catch (_) { return Math.hypot(x1-x2,y1-y2); }
    }

    function getEnabledTunnels() {
      return tunnels.filter(tunnel=>tunnel.enabled!==false);
    }

    function isNearAnyTunnel(base, tunnelList=getEnabledTunnels()) {
      return tunnelList.some(tunnel=>distanceBetween(base.x,base.y,tunnel.x,tunnel.y)<=4);
    }

    async function loadAllianceBase(id) {
      const mainData=getMainData();
      const cityCollection=mainData?.get_Cities?.();
      const setView=ClientLib?.API?.Util?.SetPlayAreaView;
      const viewMode=ClientLib?.Data?.PlayerAreaViewMode?.pavmNone;
      if(typeof setView!=="function" || viewMode==null || !cityCollection) {
        throw new Error("Basis-Ladefunktion des Spielclients nicht verfügbar");
      }
      return await new Promise((resolve,reject)=>{
        let settled=false;
        const startedAt=Date.now();
        const finish=(error,city)=>{
          if(settled)return;
          settled=true;
          clearInterval(checkTimer);
          if(error)reject(error);else resolve(city);
        };
        const checkTimer=setInterval(()=>{
          try {
            const city=cityCollection.get_CurrentCity?.();
            if(city && Number(city.get_Id?.())===Number(id)) {
              // Exactly mirror the Lister's load-complete check:
              // get_FoundStep() must be truthy, not merely non-null.
              const hasFoundStep=typeof city.get_FoundStep!=="function" || Boolean(city.get_FoundStep());
              if(hasFoundStep) {
                console.info(`[Tunnel Spawn Range] Basis ${id} vollständig geladen; FoundStep=${city.get_FoundStep?.() ?? "n/a"}`);
                finish(null,city);
                return;
              }
            }
            if(Date.now()-startedAt>25000) finish(new Error(`Basis ${id}: Laden nicht abgeschlossen`));
          } catch(error) { finish(error); }
        },100);
        try {
          setView.call(ClientLib.API.Util,viewMode,Number(id),0,0);
          const communicationManager=getCommunicationManager();
          const poll=getPollFunction();
          if(poll && communicationManager) poll.call(communicationManager);
        } catch(error) { finish(error); }
      });
    }

    async function refreshAllianceData() {
      if (!started || allianceState.fetching) return;
      const activeTunnels=getEnabledTunnels();
      if (!activeTunnels.length) {
        console.info("[Tunnel Spawn Range] Keine aktivierten Tunnel – keine Allianz- oder OFF-Abfrage gestartet.");
        updateTunnelAnalysisDisplay();
        return;
      }
      const previousBases=allianceState.bases.slice();
      const mainData=getMainData();
      const members=getAllianceMembers(mainData);
      if (!members.length) {
        allianceState.fetching=false;
        allianceState.complete=true;
        allianceState.error="noAlliance";
        allianceState.bases=[];
        allianceState.partial=false;
        updateTunnelAnalysisDisplay();
        return;
      }
      const cycle=++allianceState.cycle;
      allianceState.fetching=true;
      allianceState.complete=false;
      allianceState.error=null;
      allianceState.received=0;
      allianceState.failed=0;
      allianceState.requested=0;
      allianceState.partial=false;
      allianceState.stage="members";
      allianceState.requested=members.length;
      updateTunnelAnalysisDisplay();

      // Preserve the currently selected city and view so the user's map can be restored.
      let originalCityId=null;
      let originalViewMode=null;
      try {
        const cities=mainData?.get_Cities?.();
        const currentCity=cities?.get_CurrentCity?.() || cities?.get_CurrentOwnCity?.();
        originalCityId=currentCity?.get_Id?.() ?? null;
        originalViewMode=window.qx?.core?.Init?.getApplication?.()?.getPlayArea?.()?.getViewMode?.() ?? null;
      } catch (_) {}

      try {
        const basesById=new Map();
        let memberFailures=0;
        let publicPlayerResponses=0;
        let publicBasesSeen=0;
        for (const member of members) {
          if(cycle!==allianceState.cycle || !started)return;
          try {
            // First use the same ID-based command as the Lister.
            let playerData=null;
            let requestMode="id";
            try {
              playerData=await sendGameCommand("GetPublicPlayerInfo",{id:member.id});
            } catch(idError) {
              console.warn(`[Tunnel Spawn Range] GetPublicPlayerInfo für ${member.name || member.id} fehlgeschlagen; versuche Namensabfrage:`,idError);
            }

            // If the ID request returns a different player or no base list, retry by the alliance name.
            const returnedId=Number(playerData?.i);
            const idMismatch=Number.isFinite(returnedId) && returnedId!==member.id;
            if((!Array.isArray(playerData?.c) || idMismatch) && member.name) {
              requestMode="name";
              playerData=await sendGameCommand("GetPublicPlayerInfoByName",{name:member.name});
            }
            if(!Array.isArray(playerData?.c)) {
              throw new Error(`Keine öffentliche Basenliste für ${member.name || member.id} erhalten`);
            }
            const finalPlayerId=Number(playerData?.i);
            if(Number.isFinite(finalPlayerId) && finalPlayerId!==member.id) {
              throw new Error(`Spieler-ID stimmt nicht: erwartet ${member.id}, erhalten ${finalPlayerId}`);
            }

            publicPlayerResponses++;
            publicBasesSeen+=playerData.c.length;
            let nearbyForMember=0;
            for(const city of playerData.c) {
              const id=Number(city?.i),x=Number(city?.x),y=Number(city?.y);
              if(!Number.isFinite(id)||!Number.isFinite(x)||!Number.isFinite(y))continue;
              const base={id,x,y,off:null,ghost:false,ownerId:member.id,ownerName:playerData.n||member.name||"",baseName:city.n||""};
              basesById.set(id,base);
              if(isNearAnyTunnel(base,activeTunnels)) nearbyForMember++;
            }
            console.info(`[Tunnel Spawn Range] Spieler ${playerData.n || member.name || member.id} (${member.id}): ${playerData.c.length} öffentliche Basen, ${nearbyForMember} im Tunnel-Einzugsgebiet; Abfrage=${requestMode}`);
          } catch(error) {
            memberFailures++;
            console.warn(`[Tunnel Spawn Range] Öffentliche Basisdaten für Spieler ${member.name || member.id} fehlgeschlagen:`,error);
          }
          allianceState.received++;
          allianceState.failed=memberFailures;
          allianceState.partial=memberFailures>0;
          updateTunnelAnalysisDisplay();
        }

        const allPublicBases=Array.from(basesById.values());
        // Log the nearest candidates only for tunnels that are currently enabled.
        for (const tunnel of activeTunnels) {
          const nearest=allPublicBases
            .map(base=>({name:base.baseName,player:base.ownerName,id:base.id,coords:`${base.x}:${base.y}`,distance:distanceBetween(base.x,base.y,tunnel.x,tunnel.y)}))
            .sort((a,b)=>a.distance-b.distance)
            .slice(0,10);
          console.info(`[Tunnel Spawn Range] Nächste öffentliche Basen zu Tunnel ${tunnel.x}:${tunnel.y} (4-Felder-Grenze):`,nearest);
        }
        const nearbyBases=allPublicBases.filter(base=>isNearAnyTunnel(base,activeTunnels));
        console.info(`[Tunnel Spawn Range] Öffentliche Allianzabfrage abgeschlossen: ${members.length} Mitglieder, ${publicPlayerResponses} Spielerantworten, ${publicBasesSeen} öffentliche Basen insgesamt, ${nearbyBases.length} Basen im Einzugsgebiet, ${memberFailures} Mitgliedsabfragen fehlgeschlagen.`);
        const retainedDisabledAreaBases=previousBases.filter(base=>!isNearAnyTunnel(base,activeTunnels));
        const mergedBasesById=new Map(retainedDisabledAreaBases.map(base=>[base.id,base]));
        for (const base of nearbyBases) mergedBasesById.set(base.id,base);
        allianceState.bases=Array.from(mergedBasesById.values());
        console.info(`[Tunnel Spawn Range] OFF-Suche nur für ${activeTunnels.length} aktivierte Tunnel; ${nearbyBases.length} Basen werden geladen. ${retainedDisabledAreaBases.length} gecachte Basen aus deaktivierten Tunnelgebieten bleiben unangetastet.`);
        allianceState.stage="bases";
        allianceState.requested=nearbyBases.length;
        allianceState.received=0;
        allianceState.failed=memberFailures;
        allianceState.partial=memberFailures>0;
        updateTunnelAnalysisDisplay();

        // Only bases inside at least one configured tunnel radius are loaded for their actual OFF level.
        for(const base of nearbyBases) {
          if(cycle!==allianceState.cycle || !started)return;
          try {
            const city=await loadAllianceBase(base.id);
            if(city.get_IsGhostMode?.()) {
              base.ghost=true;
            } else {
              const off=Number(city.get_LvlOffense?.());
              if(Number.isFinite(off)&&off>=0) {
                base.off=off;
                console.info(`[Tunnel Spawn Range] OFF gelesen: ${base.ownerName} · ${base.baseName} · ${base.x}:${base.y} · OFF ${off.toFixed(2)}`);
              } else {
                allianceState.failed++;
                console.warn(`[Tunnel Spawn Range] Ungültiger OFF-Wert für ${base.ownerName} · ${base.baseName} (${base.id}):`,off);
              }
            }
          } catch(error) {
            allianceState.failed++;
            console.warn(`[Tunnel Spawn Range] OFF konnte für Basis ${base.id} nicht gelesen werden:`,error);
          }
          allianceState.received++;
          allianceState.partial=allianceState.partial || allianceState.failed>0;
          updateTunnelAnalysisDisplay();
        }

        allianceState.complete=true;
        allianceState.error=null;
        allianceState.partial=allianceState.partial || allianceState.failed>0;
        allianceState.updatedAt=Date.now();
        const offReadCount=nearbyBases.filter(base=>Number.isFinite(base.off)).length;
        const offMissingCount=nearbyBases.length-offReadCount;
        console.info(`[Tunnel Spawn Range] OFF-Auswertung abgeschlossen: ${offReadCount}/${nearbyBases.length} Basen mit OFF gelesen, ${offMissingCount} OFF-Werte fehlen, ${allianceState.failed} Fehler insgesamt.`);
      } catch(error) {
        if(cycle!==allianceState.cycle || !started)return;
        allianceState.error="queryFailed";
        allianceState.complete=true;
        allianceState.partial=true;
        console.error("[Tunnel Spawn Range] Eigenständige Allianz-OFF-Abfrage fehlgeschlagen:",error);
      } finally {
        // Restore the previous play-area context after scanning the nearby bases.
        if(originalCityId!=null && started && cycle===allianceState.cycle) {
          try {
            const restoreMode=originalViewMode ?? ClientLib?.Data?.PlayerAreaViewMode?.pavmNone;
            ClientLib.API.Util.SetPlayAreaView(restoreMode,Number(originalCityId),0,0);
            const communicationManager=getCommunicationManager();
            const poll=getPollFunction();
            if(poll && communicationManager) poll.call(communicationManager);
          } catch(error) {
            console.warn("[Tunnel Spawn Range] Ursprüngliche Kartenansicht konnte nicht wiederhergestellt werden:",error);
          }
        }
        if (cycle===allianceState.cycle && started) {
          allianceState.fetching=false;
          updateTunnelAnalysisDisplay();
          if (allianceState.refreshQueued) {
            allianceState.refreshQueued=false;
            queueMicrotask(()=>refreshAllianceData());
          }
        }
      }
    }

    function findTunnelLevel(tunnel) {
      try {
        const region=ClientLib?.Vis?.VisMain?.GetInstance?.()?.get_Region?.();
        if (!region) return null;
        const gridW=region.get_GridWidth?.() ?? region.DATGZE?.();
        const gridH=region.get_GridHeight?.() ?? region.IKICTJ?.();
        if (!Number.isFinite(gridW)||!Number.isFinite(gridH)) return null;
        const object=region.GetObjectFromPosition?.(tunnel.x*gridW,tunnel.y*gridH);
        if (!object) return null;
        const poiType=object.get_VisObjectType?.();
        const expected=ClientLib?.Vis?.VisObject?.EObjectType?.RegionPointOfInterest;
        if (expected!=null && poiType!==expected) return null;
        if (object.get_Type?.()!==0) return null;
        const level=Number(object.get_Level?.());
        return Number.isFinite(level)&&level>0?level:null;
      } catch (_) { return null; }
    }

    function baseSelectionKey(base) {
      return `${base.id ?? ""}@${base.x}:${base.y}`;
    }

    function getCurrentRegion() {
      try { return ClientLib?.Vis?.VisMain?.GetInstance?.()?.get_Region?.() ?? null; }
      catch (_) { return null; }
    }

    // Das Ausblenden verwendet denselben bewährten Weg wie Raidhelper 0.3.9:
    // Infos ausblenden und die Grafik-Deckkraft auf 0 setzen. Kartenobjekte
    // werden ausdrücklich NICHT aus dem Regionsektor entfernt oder zerstört.
    function hideAllianceBaseOnMap(base) {
      const key = baseSelectionKey(base);
      if (hiddenBaseObjects.has(key)) return true;
      const region = getCurrentRegion();
      if (!region) {
        console.warn("[Tunnel Spawn Range] Keine Kartenregion für das Ausblenden verfügbar.");
        return false;
      }
      const gridW = region.get_GridWidth?.() ?? region.DATGZE?.();
      const gridH = region.get_GridHeight?.() ?? region.IKICTJ?.();
      if (!Number.isFinite(gridW) || !Number.isFinite(gridH)) return false;

      let object = null;
      try {
        object = region.GetObjectFromPosition?.(Number(base.x) * gridW, Number(base.y) * gridH) ?? null;
      } catch (error) {
        console.warn("[Tunnel Spawn Range] Kartenobjekt konnte nicht gelesen werden:", base, error);
        return false;
      }
      if (!object) {
        console.warn(`[Tunnel Spawn Range] Keine sichtbare Basis bei ${base.x}:${base.y} gefunden.`);
        return false;
      }

      const graphic = object.ITBZWC;
      if (typeof object.HideInfos !== "function" || !graphic || typeof graphic.DDTSQI !== "function") {
        console.warn(`[Tunnel Spawn Range] Basis ${base.x}:${base.y} bietet nicht die benötigten HideInfos-/Grafik-Funktionen; nichts verändert.`, object);
        return false;
      }

      let originalOpacity = 1;
      try {
        const opacity = typeof graphic.WIXBZN === "function" ? Number(graphic.WIXBZN()) : NaN;
        if (Number.isFinite(opacity)) originalOpacity = opacity;
      } catch (_) {}

      try {
        hiddenBaseObjects.set(key, { object, graphic, originalOpacity });
        object.HideInfos();
        graphic.DDTSQI(0);
        console.info(`[Tunnel Spawn Range] Basis auf Karte ausgeblendet: ${base.baseName || base.ownerName || base.id} (${base.x}:${base.y})`);
        return true;
      } catch (error) {
        hiddenBaseObjects.delete(key);
        try { object.ShowInfos?.(); } catch (_) {}
        try { graphic.DDTSQI(originalOpacity); } catch (_) {}
        console.error("[Tunnel Spawn Range] Basis konnte nicht ausgeblendet werden:", base, error);
        return false;
      }
    }

    function restoreAllianceBaseOnMap(base) {
      const key = baseSelectionKey(base);
      const saved = hiddenBaseObjects.get(key);
      if (!saved) return true;
      try {
        saved.object?.ShowInfos?.();
        saved.graphic?.DDTSQI?.(saved.originalOpacity);
        hiddenBaseObjects.delete(key);
        console.info(`[Tunnel Spawn Range] Basis auf Karte wiederhergestellt: ${base.baseName || base.ownerName || base.id} (${base.x}:${base.y})`);
        return true;
      } catch (error) {
        console.error("[Tunnel Spawn Range] Basis konnte nicht wiederhergestellt werden:", base, error);
        return false;
      }
    }

    function toggleSelectedBasesOnMap() {
      const selected = allianceState.bases.filter(base => selectedBaseKeys.has(baseSelectionKey(base)) && !base.ghost);
      if (!selected.length) {
        console.info("[Tunnel Spawn Range] Keine Basen ausgewählt.");
        return;
      }
      // Pro Auswahl wird der Zustand umgeschaltet: sichtbare Basen ausblenden,
      // bereits ausgeblendete Basen mit ihren Originalwerten wiederherstellen.
      let changed = 0;
      for (const base of selected) {
        const ok = hiddenBaseObjects.has(baseSelectionKey(base))
          ? restoreAllianceBaseOnMap(base)
          : hideAllianceBaseOnMap(base);
        if (ok) changed++;
      }
      updateTunnelAnalysisDisplay();
      console.info(`[Tunnel Spawn Range] Karten-Ausblendung abgeschlossen: ${changed}/${selected.length} ausgewählte Basen verarbeitet.`);
    }

    function restoreAllHiddenBases() {
      for (const [key, saved] of Array.from(hiddenBaseObjects.entries())) {
        try {
          saved.object?.ShowInfos?.();
          saved.graphic?.DDTSQI?.(saved.originalOpacity);
        } catch (error) {
          console.warn(`[Tunnel Spawn Range] Ausgeblendete Basis ${key} konnte beim Beenden nicht wiederhergestellt werden:`, error);
        }
      }
      hiddenBaseObjects.clear();
    }

    function calculateTunnelAnalysis(tunnel) {
      const t=TXT[lang];
      if (allianceState.error==="noAlliance") return {loadText:"—",averageActivatingText:"—",averageAllText:"—",averageRemainingText:"—",note:t.analysisNoAlliance,percent:0,displayBases:[]};
      if (allianceState.error==="queryFailed") return {loadText:"—",averageActivatingText:"—",averageAllText:"—",averageRemainingText:"—",note:t.analysisNoData,percent:0,displayBases:[]};
      if (allianceState.fetching) {
        const progressLabel=allianceState.stage==="members"?t.analysisMembers:t.analysisLoading;
        return {loadText:"…",averageActivatingText:"—",averageAllText:"—",averageRemainingText:"—",note:`${progressLabel} ${allianceState.received}/${allianceState.requested}`,percent:0,displayBases:[]};
      }
      if (!allianceState.complete) return {loadText:"—",averageActivatingText:"—",averageAllText:"—",averageRemainingText:"—",note:t.analysisNotLoaded,percent:0,displayBases:[]};
      const tunnelLevel=findTunnelLevel(tunnel);
      if (tunnelLevel==null) return {loadText:"—",averageActivatingText:"—",averageAllText:"—",averageRemainingText:"—",note:t.analysisNoTunnel,percent:0,displayBases:[]};

      const inRange=[];
      const mainData=getMainData();
      let activationDifference=Number(mainData?.get_Server?.()?.get_POIActivationLevelDifference?.() ?? 6);
      if (!Number.isFinite(activationDifference)) activationDifference=6;
      const minimumOff=tunnelLevel-activationDifference;

      for (const base of allianceState.bases) {
        const distance=distanceBetween(base.x,base.y,tunnel.x,tunnel.y);
        if (!Number.isFinite(distance)||distance>4) continue;
        if (base.ghost) continue;
        inRange.push({...base,distance,activates:Number.isFinite(base.off)&&base.off>=minimumOff});
      }

      const activating=inRange.filter(base=>base.activates).sort((a,b)=>b.off-a.off);
      const count=activating.length;
      const percent=Math.min(5,count)*20;
      // Der Durchschnitt berücksichtigt alle Basen mit bekanntem OFF-Wert
      // innerhalb der 4-Felder-Range – unabhängig davon, ob ihre OFF zur
      // Aktivierung des Tunnels ausreicht.
      const basesWithOff=inRange.filter(base=>Number.isFinite(base.off));
      const averageActivating=activating.length
        ? activating.reduce((sum,base)=>sum+base.off,0)/activating.length
        : null;
      const averageAll=basesWithOff.length
        ? basesWithOff.reduce((sum,base)=>sum+base.off,0)/basesWithOff.length
        : null;
      // Prognose-Durchschnitt: alle bekannten OFF-Werte im 4-Felder-Bereich,
      // deren Basen nicht per Checkbox für das Ausblenden ausgewählt wurden.
      const remainingBasesWithOff=basesWithOff.filter(base=>!selectedBaseKeys.has(baseSelectionKey(base)));
      const averageRemaining=remainingBasesWithOff.length
        ? remainingBasesWithOff.reduce((sum,base)=>sum+base.off,0)/remainingBasesWithOff.length
        : null;
      const loadText=`${percent}% · ${count} ${t.analysisActiveInRange} / ${inRange.length}`;
      const averageActivatingText=averageActivating==null?"—":averageActivating.toFixed(2);
      const averageAllText=averageAll==null?"—":averageAll.toFixed(2);
      const averageRemainingText=averageRemaining==null?"—":averageRemaining.toFixed(2);

      const unknownOff=inRange.filter(base=>!Number.isFinite(base.off)).length;
      let note=`${t.analysisRequiredOff} ≥ ${minimumOff.toFixed(2)}`;
      if (unknownOff>0 || allianceState.partial) {
        note+=` · ${t.analysisPartial}${unknownOff>0?` · ${t.analysisOffMissing}: ${unknownOff}`:""}`;
      } else {
        note+=` · ${t.analysisReady}`;
      }

      // Basen ohne erfolgreich ermittelte OFF werden bewusst nicht in der Tabelle aufgeführt.
      // Die übrige Berechnung verwendet weiterhin ausschließlich bekannte OFF-Werte.
      const displayBases=inRange
        .filter(base=>Number.isFinite(base.off))
        .sort((a,b)=>b.off-a.off);

      return {
        loadText,averageActivatingText,averageAllText,averageRemainingText,note,percent,count,averageActivating,averageAll,averageRemaining,unknownOff,tunnelLevel,minimumOff,
        displayBases
      };
    }
    function getSelectedBaseMapActionText() {
      const selected = allianceState.bases.filter(base => selectedBaseKeys.has(baseSelectionKey(base)) && !base.ghost);
      const allHidden = selected.length > 0 && selected.every(base => hiddenBaseObjects.has(baseSelectionKey(base)));
      return allHidden ? TXT[lang].analysisBaseMapShow : TXT[lang].analysisBaseMapHide;
    }

    function updateTunnelAnalysisDisplay() {
      const list=$("tsr-list");
      if (!list) return;
      $("tsr-map-hide").textContent=getSelectedBaseMapActionText();
      $("tsr-refresh").disabled=allianceState.fetching;
      const entries=list.querySelectorAll(".tsr-analysis");
      entries.forEach((element,index)=>{
        const tunnel=tunnels[index];
        if (!tunnel) return;
        const result=calculateTunnelAnalysis(tunnel);
        element.querySelector(".tsr-analysis-load-label").textContent=TXT[lang].analysisLoad;
        element.querySelector(".tsr-analysis-load-value").textContent=result.loadText;
        element.querySelector(".tsr-analysis-fill").style.width=`${result.percent||0}%`;
        element.querySelector(".tsr-analysis-average-activating-label").textContent=TXT[lang].analysisAverageActivating;
        element.querySelector(".tsr-analysis-average-activating-value").textContent=result.averageActivatingText;
        element.querySelector(".tsr-analysis-average-all-label").textContent=TXT[lang].analysisAverageAll;
        element.querySelector(".tsr-analysis-average-all-value").textContent=result.averageAllText;
        element.querySelector(".tsr-analysis-average-remaining-label").textContent=TXT[lang].analysisAverageRemaining;
        element.querySelector(".tsr-analysis-average-remaining-value").textContent=result.averageRemainingText;
        element.querySelector(".tsr-analysis-note").textContent=result.note;

        const baseTitle=element.querySelector(".tsr-analysis-base-title");
        const baseList=element.querySelector(".tsr-analysis-base-list");
        const baseToggle=element.querySelector(".tsr-analysis-base-toggle");
        const baseSection=element.querySelector(".tsr-analysis-base-section");
        const sectionToggle=list.querySelectorAll(".tsr-entry .tsr-section-toggle")[index];
        if (sectionToggle) {
          const expanded=tunnel.showDetailedAnalysis!==false;
          sectionToggle.textContent=expanded?"−":"+";
          sectionToggle.title=expanded?TXT[lang].sectionCollapse:TXT[lang].sectionExpand;
          sectionToggle.setAttribute("aria-label",sectionToggle.title);
          sectionToggle.setAttribute("aria-expanded",String(expanded));
          sectionToggle.style.display="inline-flex";
        }
        element.style.display=tunnel.showDetailedAnalysis===false?"none":"";
        // Der Einklapp-Button am Tunnelkopf steuert in beiden Ansichten den gesamten
        // Auswertungsbereich. Der separate Button bleibt nur in Ausführlich für
        // das Aus-/Einblenden ausgewählter Basen auf der Karte sichtbar.
        baseToggle.style.display=viewMode==="detailed"?"block":"none";
        baseToggle.textContent=getSelectedBaseMapActionText();
        baseToggle.setAttribute("aria-expanded","true");
        baseSection.hidden=false;
        baseSection.style.setProperty("display","block","important");
        const tunnelColor=tunnel.color || RANGE_COLORS.tunnel;
        element.style.setProperty("--tsr-tunnel-color",tunnelColor);
        baseTitle.textContent=TXT[lang].analysisBaseList;
        element.querySelector(".tsr-analysis-base-hint").textContent=TXT[lang].analysisBaseTopFiveHint;
        const baseHeader=element.querySelector(".tsr-analysis-base-header");
        const headerCells=baseHeader.querySelectorAll("span");
        headerCells[0].textContent="";
        headerCells[1].textContent=TXT[lang].analysisBaseHeaderBase;
        headerCells[2].textContent=TXT[lang].analysisBaseHeaderCoords;
        headerCells[3].textContent=TXT[lang].analysisBaseHeaderOff;
        headerCells[3].hidden=false;
        baseHeader.style.color=tunnelColor;
        baseList.replaceChildren();

        if (Array.isArray(result.displayBases)) {
          if (!result.displayBases.length) {
            const empty=document.createElement("div");
            empty.className="tsr-analysis-base-empty";
            empty.textContent=result.displayBases.length===0 && result.unknownOff>0
              ? TXT[lang].analysisNoOffInRange
              : TXT[lang].analysisNoBasesInRange;
            baseList.appendChild(empty);
          } else {
            for (const base of result.displayBases) {
              const row=document.createElement("div");
              row.className="tsr-analysis-base-row";
              row.style.setProperty("--tsr-tunnel-color",tunnelColor);
              row.style.setProperty("--tsr-base-status-color",base.activates?"#35d98a":"#ff6268");
              row.classList.add(base.activates?"activates":"too-weak");

              const key=baseSelectionKey(base);
              const select=document.createElement("input");
              select.type="checkbox";
              select.className="tsr-analysis-base-select";
              select.checked=selectedBaseKeys.has(key);
              select.title=lang==="de"?"Basis für Karten-Ausblendung auswählen":"Select base for map hiding";
              select.setAttribute("aria-label",select.title);
              select.addEventListener("change",()=>{
                if (select.checked) selectedBaseKeys.add(key);
                else selectedBaseKeys.delete(key);
                updateTunnelAnalysisDisplay();
              });

              const status=base.activates?"✓ ":"× ";
              const name=document.createElement("span");
              name.className="tsr-analysis-base-name";
              name.textContent=`${status}${base.baseName || base.ownerName || `Basis ${base.id}`}`;

              const coordinates=document.createElement("button");
              coordinates.type="button";
              coordinates.className="tsr-analysis-base-coord";
              coordinates.textContent=`${base.x}:${base.y}`;
              coordinates.title=TXT[lang].analysisGoToCoords;
              coordinates.addEventListener("click",()=>centerMapOnCoordinates(base.x,base.y));

              const off=document.createElement("span");
              off.className="tsr-analysis-base-off";
              off.textContent=Number.isFinite(base.off)?base.off.toFixed(2):"—";

              row.append(select,name,coordinates,off);
              baseList.appendChild(row);
            }
          }
        } else {
          baseTitle.textContent="";
        }

      });
    }

    function centerMapOnCoordinates(x,y) {
      try {
        const utilView=webfrontend?.gui?.util;
        if (typeof utilView?.centerCoordinatesOnRegionViewWindow==="function") {
          utilView.centerCoordinatesOnRegionViewWindow(Number(x),Number(y));
          return;
        }
      } catch (error) {
        console.warn("[Tunnel Spawn Range] Koordinaten-Navigation über UtilView fehlgeschlagen:",error);
      }
      try {
        const visMain=ClientLib?.Vis?.VisMain?.GetInstance?.();
        if (typeof visMain?.CenterGridPosition==="function") {
          visMain.CenterGridPosition(Number(x),Number(y));
          visMain.Update?.();
          visMain.ViewUpdate?.();
          return;
        }
      } catch (error) {
        console.warn("[Tunnel Spawn Range] Koordinaten-Navigation fehlgeschlagen:",error);
      }
      console.warn("[Tunnel Spawn Range] Keine Karten-Navigationsfunktion verfügbar.");
    }

    function addTunnelAt(x,y) {
      $("tsr-error").textContent="";
      if(tunnels.some(t=>t.x===x&&t.y===y)){
        $("tsr-error").textContent=TXT[lang].duplicate;
        return false;
      }
      tunnels.push({x,y,color:nextTunnelColor(),enabled:true,showBaseList:showOffBasesOnStart});
      // Die gespeicherte Checkbox-Einstellung für die transparente Füllung bleibt erhalten.
      allianceState.complete=false;
      allianceState.error=null;
      // Bereits ermittelte OFF-Daten in deaktivierten Tunnelgebieten als Cache behalten.
      allianceState.updatedAt=0;
      $("tsr-coord").value="";
      renderPanel();
      refreshTunnelOutposts();
      draw();
      // Die OFF-Ermittlung beginnt unmittelbar; ein laufender Scan wird anschließend erneut ausgeführt.
      if (allianceState.fetching) allianceState.refreshQueued=true;
      else refreshAllianceData();
      return true;
    }
    function addTunnel() {
      const match=$("tsr-coord").value.trim().match(/^(\d{1,4})\s*:\s*(\d{1,4})$/);
      $("tsr-error").textContent="";
      if(!match){$("tsr-error").textContent=TXT[lang].invalid;return;}
      addTunnelAt(Number(match[1]),Number(match[2]));
    }
    $("tsr-add").addEventListener("click",addTunnel);
    $("tsr-coord").addEventListener("keydown",e=>{if(e.key==="Enter")addTunnel();});
    $("tsr-mode-tunnel").addEventListener("change",e=>{
      showTunnelRange=!!e.target.checked;
      if(showTunnelRange){
        // Tunnel-Range darf nie gemeinsam mit U-Waffen- oder Angriffs-Range laufen.
        showUWeaponRange=false;
        showAttackRange=false;
      }
      saveCheckboxSettings();
      renderPanel();
      draw();
    });
    $("tsr-mode-uweapon").addEventListener("change",e=>{
      showUWeaponRange=!!e.target.checked;
      if(showUWeaponRange){
        // U-Waffen-Range schaltet nur die exklusive Tunnel-Range aus.
        // Die Angriffs-Range bleibt unverändert und darf kombiniert werden.
        showTunnelRange=false;
      }
      saveCheckboxSettings();
      renderPanel();
      draw();
    });
    $("tsr-attack-range").addEventListener("change",e=>{
      showAttackRange=!!e.target.checked;
      if(showAttackRange){
        // Angriffs-Range schaltet nur die exklusive Tunnel-Range aus.
        // Die U-Waffen-Range bleibt unverändert und darf kombiniert werden.
        showTunnelRange=false;
      }
      saveCheckboxSettings();
      renderPanel();
      draw();
    });
    $("tsr-coordinate-cross").addEventListener("change",e=>{
      showCoordinateCrosshair=!!e.target.checked;
      saveCheckboxSettings();
      draw();
    });
    $("tsr-outpost-labels").addEventListener("change",e=>{
      showOutpostLabels=!!e.target.checked;
      saveCheckboxSettings();
      if (showOutpostLabels) syncOutpostMarkers();
      else clearOutpostMarkers();
    });
    $("tsr-off-bases-start").addEventListener("change",e=>{
      showOffBasesOnStart=!!e.target.checked;
      // Die globale Vorgabe wirkt sofort auf alle vorhandenen Tunnel und gilt auch für neue Tunnel.
      tunnels.forEach(item=>{item.showBaseList=showOffBasesOnStart;});
      saveCheckboxSettings();
      updateTunnelAnalysisDisplay();
    });
    $("tsr-tunnel-fill").addEventListener("change",e=>{
      fillTunnelRange=!!e.target.checked;
      saveCheckboxSettings();
      draw();
    });
    $("tsr-toggle").addEventListener("click",()=>{visible=!visible;renderPanel();draw();});
    $("tsr-lang").addEventListener("change",e=>{lang=LANGS.includes(e.target.value)?e.target.value:"de";renderPanel();if(showOutpostLabels)syncOutpostMarkers();});
    $("tsr-view").addEventListener("change",e=>{
      // Den aktuellen linken oberen Fensteranker vor dem Moduswechsel sichern.
      // So bleibt das Bedienfenster an seiner Position, auch wenn seine Breite
      // zwischen Kompakt und Ausführlich leicht variiert.
      const panelRect=panel.getBoundingClientRect();
      panel.style.left=`${panelRect.left}px`;
      panel.style.top=`${panelRect.top}px`;
      panel.style.right="auto";
      viewMode=e.target.value==="detailed"?"detailed":"compact";
      try { localStorage.setItem("cncta-tunnel-range-view",viewMode); } catch (_) {}
      // Nach dem Verschieben der Liste die Ansichts-abhängigen Elemente neu zeichnen:
      // In "Ausführlich" muss die Basenliste unabhängig vom Kompakt-Einklappzustand
      // sichtbar sein und der Button muss die Kartenausblendung steuern.
      applyViewMode();
      updateTunnelAnalysisDisplay();
    });

    function stopCoordinatePick() {
      if(!pickMode)return;
      pickMode=false;
      document.removeEventListener("click",handleMapPick,true);
      renderPanel();
    }
    function handleMapPick(e) {
      if(!pickMode)return;
      if(panel.contains(e.target))return;
      const mapCanvas=[...document.querySelectorAll("canvas")].find(c=>c!==overlay);
      if(!mapCanvas)return;
      const rect=mapCanvas.getBoundingClientRect();
      if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)return;
      const region=ClientLib?.Vis?.VisMain?.GetInstance?.()?.get_Region?.();
      if(!region)return;
      const zoom=region.get_ZoomFactor?.();
      const gridW=region.get_GridWidth?.() ?? region.DATGZE?.();
      const gridH=region.get_GridHeight?.() ?? region.IKICTJ?.();
      const posX=region.get_PosX?.(),posY=region.get_PosY?.();
      if(!rect.width||!rect.height||!Number.isFinite(zoom)||zoom<=0||
         !Number.isFinite(gridW)||!Number.isFinite(gridH)||!Number.isFinite(posX)||!Number.isFinite(posY)){
        $("tsr-error").textContent="Kartenkoordinaten konnten nicht ermittelt werden.";
        stopCoordinatePick();
        return;
      }
      // Umrechnung eines Klicks auf dem Karten-Canvas in die Weltzelle.
      const localX=e.clientX-rect.left,localY=e.clientY-rect.top;
      const x=Math.floor((posX+localX/zoom)/gridW);
      const y=Math.floor((posY+localY/zoom)/gridH);
      // Der Kartenklick übernimmt die Koordinaten und fügt den Tunnel sofort hinzu.
      // Die Plus-Schaltfläche wird nur noch für manuell eingetragene Koordinaten benötigt.
      addTunnelAt(x,y);
      stopCoordinatePick();
      e.preventDefault();
      e.stopPropagation();
      e.stopImmediatePropagation();
    }
    $("tsr-pick").addEventListener("click",()=>{
      if(pickMode){stopCoordinatePick();return;}
      pickMode=true;
      document.addEventListener("click",handleMapPick,true);
      renderPanel();
    });

    // Fenster frei verschieben; die Position bleibt nach einem Neuladen erhalten.
    function restorePanelPosition() {
      try {
        const saved = JSON.parse(localStorage.getItem(POSITION_KEY) || "null");
        if (saved && Number.isFinite(saved.left) && Number.isFinite(saved.top)) {
          panel.style.left = `${Math.max(0, Math.min(saved.left, window.innerWidth - panel.offsetWidth))}px`;
          panel.style.top = `${Math.max(0, Math.min(saved.top, window.innerHeight - panel.offsetHeight))}px`;
          panel.style.right = "auto";
        }
      } catch (_) {}
    }
    let dragState = null;
    $("tsr-head").addEventListener("pointerdown", e => {
      if (e.target.closest("select")) return;
      const rect = panel.getBoundingClientRect();
      dragState = { pointerId: e.pointerId, offsetX: e.clientX - rect.left, offsetY: e.clientY - rect.top };
      panel.style.left = `${rect.left}px`;
      panel.style.top = `${rect.top}px`;
      panel.style.right = "auto";
      $("tsr-head").setPointerCapture(e.pointerId);
      e.preventDefault();
    });
    $("tsr-head").addEventListener("pointermove", e => {
      if (!dragState || e.pointerId !== dragState.pointerId) return;
      const maxLeft = Math.max(0, window.innerWidth - panel.offsetWidth);
      const maxTop = Math.max(0, window.innerHeight - panel.offsetHeight);
      const left = Math.max(0, Math.min(e.clientX - dragState.offsetX, maxLeft));
      const top = Math.max(0, Math.min(e.clientY - dragState.offsetY, maxTop));
      panel.style.left = `${left}px`;
      panel.style.top = `${top}px`;
      positionAnalysisDock();
    });
    function finishPanelDrag(e) {
      if (!dragState || e.pointerId !== dragState.pointerId) return;
      dragState = null;
      const rect = panel.getBoundingClientRect();
      try { localStorage.setItem(POSITION_KEY, JSON.stringify({left: rect.left, top: rect.top})); } catch (_) {}
    }
    $("tsr-head").addEventListener("pointerup", finishPanelDrag);
    $("tsr-head").addEventListener("pointercancel", finishPanelDrag);
    restorePanelPosition();
    window.addEventListener("resize", () => {
      if (panel.style.left) {
        const rect = panel.getBoundingClientRect();
        const left = Math.max(0, Math.min(rect.left, window.innerWidth - panel.offsetWidth));
        const top = Math.max(0, Math.min(rect.top, window.innerHeight - panel.offsetHeight));
        panel.style.left = `${left}px`;
        panel.style.top = `${top}px`;
      }
      positionAnalysisDock();
    });

    // Spielgeometrie: Mittelpunkt = Ring 0, angrenzende Felder = Ring 1.
    // Für Radius 10 bleiben die bestätigten Werte der Referenzversion 0.2.26
    // unverändert (cornerCut 7, edgeOffset 4). Die anderen Radien verwenden
    // dieselbe Form proportional zu ihrer Reichweite.
    function inRange(dx,dy,radius) {
      const {cornerCut}=rangeGeometry(radius);
      const ax=Math.abs(dx), ay=Math.abs(dy);
      if(ax>radius || ay>radius) return false;
      const base = Math.min(ax,ay)<=radius-cornerCut ||
                   ax+ay<=2*radius-cornerCut;
      const diagonalExtension = Math.min(ax,ay)>radius-cornerCut &&
                                ax+ay===2*radius-cornerCut+1;
      return base || diagonalExtension;
    }
    // Ermittelt die sichtbare Außenkontur. Die Korrekturen entsprechen exakt
    // den bisher verwendeten Strichverschiebungen aus drawRange.
    // Füllung und Umrandung greifen bewusst auf dieselben Segmente zurück.
    function getRangeBoundarySegments(radius){
      const {edgeOffset}=rangeGeometry(radius);
      const segments=[];
      const edges=[[0,-1,0,0,1,0],[1,0,1,0,1,1],[0,1,1,1,0,1],[-1,0,0,1,0,0]];
      for(let dx=-radius;dx<=radius;dx++)for(let dy=-radius;dy<=radius;dy++){
        if(!inRange(dx,dy,radius))continue;
        for(const [nx,ny,x1,y1,x2,y2] of edges){
          if(inRange(dx+nx,dy+ny,radius))continue;

          // Erste bestätigte Linienkorrektur aus 0.2.26:
          // Linien an den seitlichen Enden, jeweils mit Spiegelung oben/unten.
          const moveHorizontalLine =
            nx===0 &&
            ((dx===-radius && dy===-edgeOffset && ny===-1) ||
             (dx===-radius && dy=== edgeOffset && ny=== 1) ||
             (dx=== radius && dy===-edgeOffset && ny===-1) ||
             (dx=== radius && dy=== edgeOffset && ny=== 1));
          const moveVerticalLine =
            ny===0 &&
            ((dx===-radius && dy===-edgeOffset && nx===-1) ||
             (dx===-radius && dy=== edgeOffset && nx===-1) ||
             (dx=== radius && dy===-edgeOffset && nx=== 1) ||
             (dx=== radius && dy=== edgeOffset && nx=== 1));

          // Zweite bestätigte Linienkorrektur aus 0.2.26:
          // die vier gespiegelten Eckübergänge bei (±edgeOffset, ±radius).
          const moveNewHorizontal =
            nx===0 && (
              (dx===-edgeOffset && dy===-radius && ny===-1) ||
              (dx=== edgeOffset && dy===-radius && ny===-1) ||
              (dx===-edgeOffset && dy=== radius && ny=== 1) ||
              (dx=== edgeOffset && dy=== radius && ny=== 1)
            );
          const moveNewVertical =
            ny===0 && (
              (dx===-edgeOffset && dy===-radius && nx===-1) ||
              (dx=== edgeOffset && dy===-radius && nx=== 1) ||
              (dx===-edgeOffset && dy=== radius && nx===-1) ||
              (dx=== edgeOffset && dy=== radius && nx=== 1)
            );

          const shiftY = (moveHorizontalLine || moveNewHorizontal)
            ? (dy < 0 ? 1 : -1) : 0;
          const shiftX = (moveVerticalLine || moveNewVertical)
            ? (dx < 0 ? 1 : -1) : 0;

          segments.push({
            x1:dx+x1+shiftX,y1:dy+y1+shiftY,
            x2:dx+x2+shiftX,y2:dy+y2+shiftY
          });
        }
      }
      return segments;
    }
    function drawTunnelFill(tunnel,radius,color,sx,sy){
      const segments=getRangeBoundarySegments(radius);
      if(!segments.length)return;

      // Die Randsegmente bilden eine geschlossene Kontur. Über den Endpunkt
      // jedes Segments wird der jeweils nächste Abschnitt gefunden.
      const pointKey=(x,y)=>`${x},${y}`;
      const byStart=new Map(segments.map(segment=>[pointKey(segment.x1,segment.y1),segment]));
      const first=segments[0];
      const startKey=pointKey(first.x1,first.y1);
      let current=first;
      let traced=0;
      ctx.beginPath();
      ctx.moveTo(sx(tunnel.x+first.x1),sy(tunnel.y+first.y1));
      while(current && traced<segments.length){
        ctx.lineTo(sx(tunnel.x+current.x2),sy(tunnel.y+current.y2));
        traced++;
        const nextKey=pointKey(current.x2,current.y2);
        if(nextKey===startKey)break;
        current=byStart.get(nextKey);
      }

      // Bei einer unerwartet offenen Kontur lieber keine falsch zugeschnittene
      // Fläche zeichnen. Die Kontur selbst bleibt davon unberührt.
      if(!current || traced!==segments.length || pointKey(current.x2,current.y2)!==startKey){
        ctx.closePath();
        return;
      }
      ctx.closePath();
      ctx.save();
      ctx.globalAlpha=0.15;
      ctx.fillStyle=color;
      ctx.fill();
      ctx.restore();
    }
    function drawRange(tunnel,radius,color,region,sx,sy){
      const segments=getRangeBoundarySegments(radius);
      ctx.beginPath();
      // Getrennte Teilstrecken und Linienbreite bleiben wie bisher erhalten.
      for(const segment of segments){
        ctx.moveTo(sx(tunnel.x+segment.x1),sy(tunnel.y+segment.y1));
        ctx.lineTo(sx(tunnel.x+segment.x2),sy(tunnel.y+segment.y2));
      }
      ctx.strokeStyle=color;ctx.lineWidth=2.5;ctx.lineJoin="miter";ctx.stroke();
    }

    // Kalibrierhilfe: Fadenkreuz vom Mittelpunkt aus jeweils 12 Kartenfelder
    // nach links/rechts und oben/unten. Kleine Teilstriche markieren jedes Feld.
    function drawCalibrationCrosshair(tunnel,sx,sy){
      const reach=12, cx=sx(tunnel.x+.5), cy=sy(tunnel.y+.5);
      const left=sx(tunnel.x+.5-reach), right=sx(tunnel.x+.5+reach);
      const top=sy(tunnel.y+.5-reach), bottom=sy(tunnel.y+.5+reach);
      ctx.save();
      ctx.strokeStyle="#00ffff";
      ctx.lineWidth=1.4;
      ctx.setLineDash([6,4]);
      ctx.beginPath();
      ctx.moveTo(left,cy);ctx.lineTo(right,cy);
      ctx.moveTo(cx,top);ctx.lineTo(cx,bottom);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.lineWidth=1.2;
      ctx.beginPath();
      for(let i=-reach;i<=reach;i++){
        if(i===0)continue;
        const tx=sx(tunnel.x+.5+i);
        const ty=sy(tunnel.y+.5+i);
        ctx.moveTo(tx,cy-3);ctx.lineTo(tx,cy+3);
        ctx.moveTo(cx-3,ty);ctx.lineTo(cx+3,ty);
      }
      ctx.stroke();
      ctx.fillStyle="#00ffff";
      ctx.beginPath();ctx.arc(cx,cy,3,0,Math.PI*2);ctx.fill();
      ctx.restore();
    }
    function draw() {
      if (!started) { overlay.style.display = "none"; return; }
      repositionOutpostMarkers();
      const mapCanvas=[...document.querySelectorAll("canvas")].find(c=>c!==overlay);
      if(!mapCanvas||!window.ClientLib?.Vis?.VisMain){overlay.style.display="none";return;}
      const region=ClientLib.Vis.VisMain.GetInstance()?.get_Region?.();
      if(!region||typeof region.ScreenPosFromWorldPosX!=="function"){overlay.style.display="none";return;}
      const rect=mapCanvas.getBoundingClientRect();
      if(!rect.width||!rect.height){overlay.style.display="none";return;}
      overlay.style.display=visible?"block":"none";
      overlay.style.left=`${rect.left}px`;overlay.style.top=`${rect.top}px`;
      overlay.style.width=`${rect.width}px`;overlay.style.height=`${rect.height}px`;
      const dpr=window.devicePixelRatio||1,w=Math.max(1,Math.round(rect.width*dpr)),h=Math.max(1,Math.round(rect.height*dpr));
      if(overlay.width!==w||overlay.height!==h){overlay.width=w;overlay.height=h;}
      ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,rect.width,rect.height);
      if(!visible)return;
      const fw=region.DATGZE(),fh=region.IKICTJ();
      const sx=x=>region.ScreenPosFromWorldPosX(x*fw),sy=y=>region.ScreenPosFromWorldPosY(y*fh);
      for(const tunnel of tunnels){
        if(tunnel.enabled===false) continue;

        // Exklusive Tunnel-Range: wird nur gezeichnet, wenn sie allein aktiv ist.
        if(showTunnelRange){
          if(fillTunnelRange){
            drawTunnelFill(tunnel,TUNNEL_RANGE,tunnel.color,sx,sy);
          }
          drawRange(tunnel,TUNNEL_RANGE,tunnel.color,region,sx,sy);
        }

        // U-Waffen-Range ist unabhängig von der Angriffs-Range schaltbar.
        if(showUWeaponRange){
          for(const range of U_WEAPON_RANGES){
            drawRange(tunnel,range.radius,range.color,region,sx,sy);
          }
        }

        // Angriffs-Range ist separat schaltbar und darf mit der U-Waffen-Range
        // kombiniert werden. Sie wird zuletzt gezeichnet und bleibt dadurch rot.
        // Bei aktivierter Fülloption wird auch ihr Innenbereich transparent rot gefüllt.
        if(showAttackRange){
          if(fillTunnelRange){
            drawTunnelFill(tunnel,10,RANGE_COLORS.tunnel,sx,sy);
          }
          drawRange(tunnel,10,RANGE_COLORS.tunnel,region,sx,sy);
        }
        if(showCoordinateCrosshair){
          drawCalibrationCrosshair(tunnel,sx,sy);
        }
        // Das kleine weiße Mittelpunktkreuz bleibt unabhängig von der Option sichtbar.
        const cx=sx(tunnel.x+.5),cy=sy(tunnel.y+.5);
        ctx.strokeStyle="#fff";ctx.lineWidth=2;ctx.beginPath();
        ctx.moveTo(cx-8,cy);ctx.lineTo(cx+8,cy);
        ctx.moveTo(cx,cy-8);ctx.lineTo(cx,cy+8);ctx.stroke();
      }
    }
    renderPanel();

    // Die eigentliche Kartenüberwachung beginnt erst beim ersten Aufruf über die Script-Leiste.
    function startRuntime() {
      if (started) return;
      started = true;
      panel.style.display = "block";
      applyViewMode();
      overlay.style.display = visible ? "block" : "none";
      observer = new MutationObserver(draw);
      observer.observe(document.body, { childList: true, subtree: true });
      timer = setInterval(draw, 180);
      updateTunnelAnalysisDisplay();
      window.addEventListener("resize", draw);
      window.addEventListener("scroll", draw, true);
      draw();
    }

    // Script beenden: Laufzeit vollständig stoppen, Markierungen entfernen und Einstellungen zurücksetzen.
    // Der Eintrag in der Script-Leiste bleibt erhalten und kann das Script erneut starten.
    function stopRuntime() {
      stopCoordinatePick();
      restoreAllHiddenBases();
      started = false;
      if (timer !== null) { clearInterval(timer); timer = null; }
      if (observer) { observer.disconnect(); observer = null; }
      allianceState.cycle++;
      allianceState.fetching=false; allianceState.complete=false; allianceState.error=null; allianceState.refreshQueued=false;
      allianceState.bases=[]; allianceState.requested=0; allianceState.received=0; allianceState.failed=0; allianceState.updatedAt=0; allianceState.partial=false;
      window.removeEventListener("resize", draw);
      window.removeEventListener("scroll", draw, true);

      clearOutpostMarkers();
      tunnels = [];
      // showTunnelRange, showUWeaponRange, showAttackRange, showCoordinateCrosshair, fillTunnelRange und showOutpostLabels bleiben erhalten
      // und werden zusätzlich dauerhaft über localStorage gespeichert.
      visible = true;
      $("tsr-coord").value = "";
      $("tsr-error").textContent = "";
      if (ctx) ctx.clearRect(0, 0, overlay.width, overlay.height);
      overlay.style.display = "none";
      panel.style.display = "none";
      dock.style.display = "none";
      renderPanel();
      console.log("[Tunnel Spawn Range] Script beendet und zurückgesetzt.");
    }

    $("tsr-stop").addEventListener("click", stopRuntime);
    $("tsr-refresh").addEventListener("click",()=>{refreshTunnelOutposts();refreshAllianceData();});

    // Public module API: der erste Aufruf startet das Script und öffnet sofort die Optionen.
    const api = {
      id: MODULE_ID,
      title: "Tunnel Spawn Range",
      icon: "⌖",
      open() {
        if (!started) startRuntime();
        panel.style.display = "block";
        applyViewMode();
        draw();
      },
      openForTunnel(obj) {
        const poiType = ClientLib?.Vis?.VisObject?.EObjectType?.RegionPointOfInterest;
        if (!obj || poiType == null || obj.get_VisObjectType?.() !== poiType || obj.get_Type?.() !== 0) {
          console.warn("[Tunnel Spawn Range] Das ausgewählte Kartenobjekt ist kein Tunnel-POI.");
          return;
        }
        const x = Number(obj.get_RawX?.());
        const y = Number(obj.get_RawY?.());
        if (!Number.isFinite(x) || !Number.isFinite(y)) {
          console.warn("[Tunnel Spawn Range] Tunnelkoordinaten konnten nicht gelesen werden.");
          return;
        }
        if (!started) startRuntime();
        panel.style.display = "block";
        applyViewMode();
        const existingTunnel = tunnels.find(tunnel => tunnel.x === x && tunnel.y === y);
        if (existingTunnel) {
          existingTunnel.enabled = true;
          renderPanel();
          refreshTunnelOutposts();
          draw();
          if (allianceState.fetching) allianceState.refreshQueued = true;
          else refreshAllianceData();
        } else {
          addTunnelAt(x, y);
        }
      },
      close() { panel.style.display = "none"; dock.style.display = "none"; },
      toggle() {
        if (!started) { startRuntime(); return; }
        panel.style.display = panel.style.display === "none" ? "block" : "none";
        applyViewMode();
        draw();
      },
      setVisible(value) { visible = !!value; renderPanel(); draw(); },
      getTunnels: () => tunnels.map(t => ({...t})),
      destroy() {
        stopCoordinatePick();
        clearOutpostMarkers();
        if (timer !== null) clearInterval(timer);
        allianceState.cycle++;
        if (observer) observer.disconnect();
        window.removeEventListener("resize", draw);
        window.removeEventListener("scroll", draw, true);
        panel.remove(); overlay.remove(); css.remove();
        delete window[KEY];
      }
    };

    // Eintrag in der vorhandenen C&C-TA-Script-Leiste.
    // Die Spieloberfläche muss dafür vollständig initialisiert sein.
    function registerInGameScriptsMenu() {
      try {
        const app = window.qx?.core?.Init?.getApplication?.();
        if (!app?.initDone || !app.getMenuBar?.()?.getScriptsButton) {
          setTimeout(registerInGameScriptsMenu, 1000);
          return;
        }
        const scriptsButton = app.getMenuBar().getScriptsButton();
        const label = "Tunnel Spawn Range";
        const existing = scriptsButton.getMenu()?.getChildren?.().find(item => item.getLabel?.() === label);
        if (existing) return;
        scriptsButton.Add(label);
        const menuItem = scriptsButton.getMenu().getChildren().find(item => item.getLabel() === label);
        if (menuItem) {
          menuItem.addListener("execute", () => api.open());
          menuItem.set({
            toolTip: new qx.ui.tooltip.ToolTip("CnC-TA Tunnel Spawn Range").set({ rich: true }),
            blockToolTip: false
          });
        }
        console.log("%c[Tunnel Spawn Range] Script-Leisten-Eintrag erstellt.", "background:#c4e2a0;color:darkred;font-weight:bold;padding:3px;border-radius:4px;");
      } catch (error) {
        console.error("[Tunnel Spawn Range] Fehler beim Eintrag in der Script-Leiste:", error);
        setTimeout(registerInGameScriptsMenu, 1000);
      }
    }

    // Add a context-menu action for tunnel POIs, following the proven
    // RegionCityMenu integration used by RuineCleaner.
    function registerTunnelContextButton() {
      try {
        const MenuClass = window.webfrontend?.gui?.region?.RegionCityMenu;
        const menu = MenuClass?.getInstance?.();
        if (!menu) { setTimeout(registerTunnelContextButton, 1000); return; }
        if (menu.__tsr075Listener) return;
        const tickSource = MenuClass.prototype.onTick?.toString?.() || "";
        const memberMatch = tickSource.match(/this\.([A-Za-z0-9_]+)!==null\)?{?&?&?this\.[A-Za-z0-9_]+\(\)/);
        if (!memberMatch) {
          console.warn("[Tunnel Spawn Range] Ausgewähltes Kartenobjekt im Kontextmenü nicht erkannt.");
          setTimeout(registerTunnelContextButton, 2000);
          return;
        }
        const selectedMember = memberMatch[1];
        const Button = window.qx?.ui?.form?.Button;
        if (typeof Button !== "function") {
          setTimeout(registerTunnelContextButton, 1500);
          return;
        }
        const button = new Button("Tunnel Range").set({ paddingLeft: 8, paddingRight: 8 });
        const closePoiInfo = () => {
          // Use the game's own close routine. It closes the complete POI info
          // view and clears the map selection/highlight just like a map click.
          try {
            const backgroundArea = window.qx?.core?.Init?.getApplication?.()?.getBackgroundArea?.();
            if (typeof backgroundArea?.closeCityInfo === "function") {
              backgroundArea.closeCityInfo();
              return true;
            }
            console.debug("[Tunnel Spawn Range] closeCityInfo() ist nicht verfügbar.");
          } catch (error) {
            console.debug("[Tunnel Spawn Range] POI-Informationsfenster konnte nicht geschlossen werden:", error);
          }
          return false;
        };
        button.addListener("execute", () => {
          api.openForTunnel(menu[selectedMember]);
          // Defer until the menu action has completed, then invoke the same
          // game routine used by The Movement and other ScriptPack tools.
          setTimeout(closePoiInfo, 0);
        });
        menu.addListener("appear", () => {
          try {
            const selected = menu[selectedMember];
            const poiType = ClientLib?.Vis?.VisObject?.EObjectType?.RegionPointOfInterest;
            const isTunnel = !!selected && poiType != null &&
              selected.get_VisObjectType?.() === poiType && selected.get_Type?.() === 0;
            const children = menu.getChildren?.() || [];
            if (!children.length) return;
            const subMenu = children[0];
            const parent = button.getLayoutParent?.();
            if (isTunnel) {
              if (parent !== subMenu) subMenu.add(button);
            } else if (parent === subMenu) {
              subMenu.remove(button);
            }
            // The game's existing "Koordinate Einfügen" action lives in the
            // same POI submenu. Attach once to that action so its popup closes
            // after the native coordinate insertion has run.
            for (const child of subMenu.getChildren?.() || []) {
              let label = "";
              try { label = String(child.getLabel?.() ?? child.getCaption?.() ?? child.getText?.() ?? ""); } catch (_) {}
              if (/Koordinate\s*Einf|Insert\s*Coordinate|Paste\s*Coordinate/i.test(label) && !child.__tsrClosePoiInfo) {
                child.__tsrClosePoiInfo = true;
                // The native coordinate action runs first; close the complete
                // POI view immediately afterwards using the game's own method.
                child.addListener?.("execute", () => setTimeout(closePoiInfo, 0));
              }
            }
          } catch (error) {
            console.warn("[Tunnel Spawn Range] Kontextmenü konnte nicht aktualisiert werden:", error);
          }
        });
        menu.__tsr077Listener = true;
        console.info("[Tunnel Spawn Range] Tunnel-Kontextmenü bereit.");
      } catch (error) {
        console.warn("[Tunnel Spawn Range] Kontextmenü-Integration wartet:", error);
        setTimeout(registerTunnelContextButton, 1500);
      }
    }

    window[KEY]=api;
    registerInGameScriptsMenu();
    registerTunnelContextButton();
})();







