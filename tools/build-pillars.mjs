import "./guard.mjs";
import { organize } from './discipline-architecture.mjs';
// WOLF: struttura a 5 pilastri (RUN RIDE SWIM STRENGTH ARTICOLI). Home, hub discipline, hub articoli, nav e footer.
// Usa solo pagine esistenti (controlla ogni link). Idempotente. Uso: node tools/build-pillars.mjs [root]
import fs from 'node:fs'; import path from 'node:path';
const root = path.resolve(process.argv[2] || path.join(import.meta.dirname, '..'));
const SITE = 'https://wolflabsystem.com';
const rd = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const wr = (f, s) => { fs.mkdirSync(path.dirname(path.join(root, f)), { recursive: true }); fs.writeFileSync(path.join(root, f), s); };
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const exists = (href) => { const p = href.split('#')[0].split('?')[0]; const c = [p + '.html', p.endsWith('/') ? p + 'index.html' : p + '/index.html', p + 'index.html']; return p === '/' || c.some((x) => fs.existsSync(path.join(root, x))); };
const bad = [];
const TODAY = new Date().toLocaleDateString('en-CA', { timeZone: 'Europe/Rome' });
const BIKE_RACES = JSON.parse(fs.readFileSync(path.join(root, 'content/races.json'), 'utf8')).races.filter((r) => r.sport === 'bike' && r.listed !== false && r.date >= TODAY).length;
const RUN_RACES = JSON.parse(fs.readFileSync(path.join(root, 'content/races.json'), 'utf8')).races.filter((r) => r.sport === 'run' && r.listed !== false && r.date >= TODAY).length;
const link = (href) => { if (!exists(href)) bad.push(href); return href; };

// ---- articoli: tag disciplina + tipo (da conferma editoriale dove marcato ?)
const TAGS = {
  'campaccio-2027-70-edizione-programma-orari-battocletti': ['RUN', 'GUIDA'],
  'gp-sven-nys-baal-2027-van-der-poel-brand-centesima': ['RIDE', 'ANALISI'],
  'zonhoven-2027-coppa-mondo-ciclocross-kuil-orari': ['RIDE', 'GUIDA'],
  'san-silvestre-vallecana-2026-gressier-marta-garcia-tre-di-fila': ['RUN', 'ANALISI'],
  'gp-sven-nys-2027-baal-orari-van-der-poel': ['RIDE', 'GUIDA'],
  'boclassic-2026-battocletti-quarto-successo-crippa-cade': ['RUN', 'ANALISI'],
  'winter-gala-ancona-2027-meeting-indoor-iapichino-60': ['RIDE', 'ANALISI'],
  'ostenda-2027-mondiali-ciclocross-programma-percorso': ['RIDE', 'ANALISI'],
  'san-silvestre-vallecana-2026-partenza-donne-elite': ['RIDE', 'ANALISI'],
  'crippa-pista-strada-maratona-bolzano-2027': ['RIDE', 'ANALISI'],
  'besancon-coppa-mondo-ciclocross-2026-risultati-del-grosso': ['RIDE', 'ANALISI'],
  'world-athletics-veicoli-30-metri-corse-strada': ['RUN', 'ANALISI'],
  'besancon-coppa-mondo-ciclocross-2026-orari-cosa-guardare': ['RIDE', 'GUIDA'],
  'world-cup-acque-libere-2027-calendario-golfo-aranci': ['SWIM', 'GUIDA'],
  'tricolori-indoor-2027-calendario-ancona-taranto-padova': ['RIDE', 'GUIDA'],
  'tricolori-ciclocross-2027-cattolica-mugello-date-orari': ['RIDE', 'GUIDA'],
  'namur-2026-brand-casasola-van-aert-risultati': ['RIDE', 'GUIDA'],
  'namur-coppa-mondo-ciclocross-2026-orari-cosa-guardare': ['RIDE', 'GUIDA'],
  'podistica-santo-stefano-2026-bouih-guidotti': ['RUN', 'ANALISI'],
  'ciclocross-gavere-2026-casasola-van-der-poel': ['RIDE', 'ANALISI'],
  'budapest-masters-2027-calendario-nuoto-fondo': ['SWIM', 'ANALISI'],
  'san-silvestre-vallecana-2026-partenza-elite-femminile': ['RUN', 'ANALISI'],
  'ciclocross-heusden-zolder-2026-van-alphen-wyseure': ['RIDE', 'ANALISI'],
  'mywhoosh-festive-300-500-rainbow-100-2026': ['RIDE', 'GUIDA'],
  'triathlon-t50-2027-mondiale-amburgo-finale-doha': ['HYBRID', 'ANALISI'],
  'gijon-carrera-nochebuena-2026-menendez-alvarez': ['RUN', 'ANALISI'],
  'calendario-uci-gravel-2027-qualificazioni-chatel': ['RIDE', 'ANALISI'],
  'boclassic-2026-battocletti-crippa-bolzano': ['RUN', 'ANALISI'],
  'azencross-loenhout-2026-brand-nieuwenhuis': ['RIDE', 'ANALISI'],
  'carboidrati-120-g-ora-studio-maratonete': ['RUN', 'ANALISI'],
  'ciclocross-hofstade-2026-brand-kuypers': ['RIDE', 'ANALISI'],
  'zwift-gravel-mountain-test-scia-23-dicembre-2026': ['RIDE', 'GUIDA'],
  'runna-su-amazfit-seduta-non-compare': ['RUN', 'GUIDA'],
  'triathlon-t2-corsa-dopo-bici': ['HYBRID', 'ANALISI'],
  'fitri-hybrid-racing-massa-2027': ['HYBRID', 'ANALISI'],
  'garda-trentino-2027-mtb-gravel-uci': ['RIDE', 'GUIDA'],
  'kolkata-25k-2026-geay-alemayehu': ['RUN', 'ANALISI'],
  'ciclocross-koksijde-2026-casasola': ['RIDE', 'ANALISI'],
  'isl-all-star-londra-2026-risultati-ceccon': ['SWIM', 'ANALISI'],
  'coppa-mondo-ciclocross-anversa-2026-casasola': ['RIDE', 'ANALISI'],
  'aeropace-mibro-gps-mappe-offline': ['RUN', 'ANALISI'],
  'maratona-roma-2027-sold-out-lista-attesa': ['RUN', 'GUIDA'],
  'volume-o-intensita-talsnes-2026': ['TRASVERSALE', 'METODO'],
  'corsa-della-bora-2027-logistica': ['RUN', 'GUIDA'],
  'coros-dura-aggiornamento-dicembre-2026': ['RIDE', 'GUIDA'],
  'utmb-2027-tds-courmayeur-iscrizioni': ['RUN', 'GUIDA'],
  'strava-chat-allenamento-sonno-recupero-beta': ['TRASVERSALE', 'GUIDA'],
  'bahrain-victorious-favero-assioma-pro-rs-2': ['RIDE', 'ANALISI'],
  'isl-all-star-londra-19-dicembre-2026': ['SWIM', 'ANALISI'],
  'maratona-valencia-2027-sorteggio-pettorali': ['RUN', 'GUIDA'],
 "marathon-project-2026-izewski-record-rogers": ["RUN", "ANALISI"],
 "bbc-world-sport-star-2026-pogacar": ["RIDE", "ANALISI"],
 "maratona-abu-dhabi-2026-regasa-bis-chekole-tripletta": ["RUN", "ANALISI"],
 "maratona-honolulu-2026-limo-ramakongoana": ["RUN", "ANALISI"],
 "coppa-del-mondo-ciclocross-glasgow-2026-casasola-vanthourenhout": ["RIDE", "ANALISI"],
 "best-bike-split-rullo-simulazione-erg": ["RIDE", "GUIDA"],
 "europei-cross-belgrado-2026-battocletti-terzo-titolo": ["RUN", "ANALISI"],
 "maratona-reggio-emilia-2026-risultati-lolkurraru-mukandanga": ["RUN", "ANALISI"],
 "ironman-valdivia-2026-primo-ironman-cile-70-3": ["HYBRID", "ANALISI"],
 "coppa-del-mondo-ciclocross-tabor-2026-casasola-nys": ["RIDE", "ANALISI"],
 "suunto-run-2-recensione-mappe-offline-cardio": ["RUN", "ANALISI"],
 "adidas-adizero-evo-sl-2-prezzo-peso-cosa-dichiara": ["RUN", "ANALISI"],
 "amazfit-liveshare-condivisione-live-cosa-si-sa": ["RUN", "ANALISI"],
 "brooks-glycerin-max-3-adidas-evo-sl-2-schede-confronto": ["RUN", "ANALISI"],
 "goteborgsvarvet-2026-studio-1046-partecipanti-chi-corre-la-mezza": ["RUN", "ANALISI"],
 "elba-marathon-2027-9-maggio-quote-orari-regolamento-sito-ufficiale": ["RUN", "GUIDA"],
 "maratona-dles-dolomites-2027-sorteggiati-pagamento-10-dicembre": ["RIDE", "GUIDA"],
 "salomon-slab-slr-max-scheda-dichiarata-prezzo-listino": ["RUN", "ANALISI"],
 "strava-year-in-sport-2026-forza-recupero-caldo-dati-dichiarati": ["HYBRID", "ANALISI"],
 "valencia-maratona-2026-previsione-meteo-domenica-6-dicembre-aemet-stampa": ["RUN", "ANALISI"],
 "maratona-di-valencia-2026-risultati-ngetich-debutta-deriba-vince-sotto-la-pioggia": ["RUN", "ANALISI"],
 "t100-qatar-2026-derron-campionessa-mondiale-taylor-brown-sesta-seconda-classifica-secondo-world-triathlon": ["HYBRID", "ANALISI"],
  "da-garmin-a-suunto-importare-storico-allenamenti-fit-portale-secondo-test-dc-rainmaker": ["RUN", "GUIDA"],
  "maratona-reggio-emilia-13-dicembre-2026-ritiro-pettorali-orari-percorso-secondo-regolamento": ["RUN", "GUIDA"],
 "madrid-2027-indoor-tour-gold-werro-tentoglou-primi-confermati-4-febbraio-secondo-world-athletics": ["RUN", "ANALISI"],
 "superhalfs-europa-2027-sei-mezze-maratone-calendario-completo-con-napoli-apripista-secondo-superhalfs": ["RUN", "GUIDA"],
 "t100-qatar-2026-finale-mondiale-taylor-brown-derron-wilde-lusail-secondo-i-comunicati-t100": ["HYBRID", "ANALISI"],
 "world-indoor-tour-2027-broeders-bol-lyles-annunciati-a-boston-calendario-gold-secondo-world-athletics": ["RUN", "ANALISI"],
 "europei-cross-belgrado-2026-battocletti-cerca-il-tris-kwizera-esordisce-con-la-spagna-secondo-european-athletics": ["RUN", "ANALISI"],
 "world-athletics-ratifica-record-staffetta-mista-giamaica-39-62-italia-u20-41-21-secondo-world-athletics": ["RUN", "ANALISI"],
 "world-cup-dubai-2026-guerrero-vince-di-3-secondi-su-denizot-secondo-world-triathlon-e-arab-news": ["HYBRID", "ANALISI"],
 "california-international-marathon-2026-parker-record-percorso-iverson-vince-esordio-secondo-running-usa": ["RUN", "ANALISI"],
 "ironman-western-australia-2026-geens-hollioake-vincono-busselton-secondo-triathlons-tri247": ["HYBRID", "ANALISI"],
 "mondiali-vasca-corta-pechino-2026-32-record-del-mondo-ultima-giornata-secondo-world-aquatics": ["SWIM", "ANALISI"],
 "maratona-di-valencia-2026-record-nazionali-santos-batte-mota-schlumpf-svizzera-secondo-european-athletics": ["RUN", "ANALISI"],
 "xtep-2000km-gen-6-scarpe-senza-piastra-dati-dichiarati-dal-produttore": ["RUN", "ANALISI"],
 "kiprun-kipnext-connect-cosa-misura-davvero-il-sensore-sollo-secondo-il-dossier-decathlon": ["RUN", "ANALISI"],
 "lungo-tapis-roulant-passo-o-battiti-fissi-studio-staunton": ["RUN", "ANALISI"],
 "t100-qatar-2026-wilde-vince-finale-secondo-titolo": ["HYBRID", "ANALISI"],
 "maratona-di-latina-25-edizione-lazzaroni-ungania-vincono-42-km-secondo-fidal": ["RUN", "ANALISI"],
 "maratona-fukuoka-2026-annullata-per-maltempo-comunicati-organizzatori": ["RUN", "ANALISI"],
 "maratona-di-valencia-2026-italiani-ouhda-2-07-26-selvarolo-2-08-48-fidal": ["RUN", "ANALISI"],
 "mondiali-vasca-corta-pechino-2026-bilancio-italia-1-oro-3-argenti-6-bronzi-secondo-fin": ["SWIM", "ANALISI"],
 "shanghai-marathon-2026-risultati-cheptegei-vince-in-2-07-00-con-caldo-e-umidita": ["RUN", "ANALISI"],
 "etna-supermaratona-2027-12-giugno-iscrizioni-7-dicembre-off-road-14-5-o-18-km": ["RUN", "GUIDA"],
 "shanghai-marathon-2026-chi-corre-domenica-6-dicembre-anteprima-world-athletics": ["RUN", "ANALISI"],
 "tour-de-france-2028-grand-depart-reims-prime-quattro-tappe-gravel": ["RIDE", "ANALISI"],
 "world-athletics-awards-2026-dos-santos-russell-sawe": ["RUN", "ANALISI"],
 "garmin-aggiornamento-q4-2026-cani-mappe-edge-cosa-arriva": ["RUN", "ANALISI"],
 "torino-firenze-marathon-2026-risultati": ["RUN", "ANALISI"],
 "amazing-thailand-marathon-bangkok-2026-risultati": ["RUN", "ANALISI"],
 "pheidippides-run-2026-ferraro-terza-assoluta-pinto": ["RUN", "ANALISI"],
 "elite-avanti-rivo-zwift-cambiata-wifi-sensor-relay": ["RIDE", "ANALISI"],
 "manchester-road-race-2026-risultati-atkin-van-es": ["RUN", "ANALISI"],
 "coros-vertix-4-prezzo-italia-caratteristiche": ["RUN", "ANALISI"],
 "asics-gel-cumulus-29-ff-luxe-prezzo-150-euro": ["RUN", "ANALISI"],
 "piu-leggeri-piu-veloci-restrizione-calorica-atletica": ["RUN", "ANALISI"],
 "shimano-carenza-circuiti-stampati-di2-ebike-date-consegna": ["RIDE", "ANALISI"],
 "nike-gyakusou-2026-alphafly-4-vomero-plus": ["RUN", "ANALISI"],
 "nike-visma-lease-a-bike-2027-logo-maglia": ["RIDE", "ANALISI"],
 "valencia-2026-korir-forfait-bekele-start-list": ["RUN", "ANALISI"],
 "corsa-invernale-per-ciclisti-evidenze": ["RIDE", "ANALISI"],
 "mondiali-vasca-corta-pechino-2026-italia-convocati": ["SWIM", "ANALISI"],
 "sonno-infortuni-corsa-studio-339-runner": ["RUN", "ANALISI"],
 "ironman-cozumel-2026-sarzilla-record-italiano": ["HYBRID", "ANALISI"],
 "maratona-san-sebastian-2026-fouad-saussez": ["RUN", "ANALISI"],
 "cinque-mulini-2026-amebaw-amanuel-arnoldo": ["RUN", "ANALISI"],
  "davide-re-prima-maratona-torino-2026": ["RUN", "ANALISI"], 'zwift-manutenzione-17-dicembre-2026-orari-cosa-sapere': ['RIDE', 'GUIDA'], 'ganna-lidl-trek-2027-sanremo-tour-milan-ineos': ['RIDE', 'ANALISI'], 'san-francesco-marathon-2026-risultati-lotti': ['RUN', 'ANALISI'], 'milano21-2026-risultati-musau-hassan': ['RUN', 'ANALISI'], 'long-distance-mondiali-2026-abu-dhabi-risultati': ['HYBRID', 'ANALISI'], 'world-cup-tauranga-2026-risultati-missaglia-crociani': ['HYBRID', 'ANALISI'], 'world-cup-tauranga-2026-azzurri-anteprima': ['HYBRID', 'ANALISI'], 'zwift-cyber-week-2026-offerte-rulli': ['RIDE', 'GUIDA'], 'roglic-nsn-2027-ciclomercato': ['RIDE', 'ANALISI'], 'long-distance-mondiali-2026-abu-dhabi-anteprima': ['HYBRID', 'ANALISI'], 'aquathlon-mondiali-2026-abu-dhabi-risultati': ['HYBRID', 'ANALISI'], 'aiu-squalifiche-jepchirchir-loleo-korir-epo': ['RUN', 'ANALISI'], 'collective-cycling-group-24-squadre-cosa-cambia': ['RIDE', 'ANALISI'], 'honor-watch-6-pro-prezzo-italia-lancio': ['TRASVERSALE', 'ANALISI'], 'duathlon-cross-mondiali-2026-abu-dhabi-risultati': ['HYBRID', 'ANALISI'], 'milano-half-marathon-2026-guida-gara': ['RUN', 'GUIDA'], 'hyrox-world-triathlon-affiliazioni-fitri-2027': ['HYBRID', 'ANALISI'], 'coros-dura-2-solar-prezzo-test': ['RIDE', 'ANALISI'], 'maratone-torino-firenze-2026-ultime-iscrizioni': ['RUN', 'GUIDA'], 'aero-elite-italia-prezzo-test': ['RUN', 'ANALISI'], 'hdrop-strava-sudore-idratazione': ['TRASVERSALE', 'ANALISI'], 'xiaomi-watch-s5-band-11-prezzi-italia': ['TRASVERSALE', 'ANALISI'], 'nike-vomero-19-vaporfly-5-anteprima': ['RUN', 'ANALISI'], 'shimano-spd-slr-spd-sl-compatibilita': ['RIDE', 'GUIDA'], 'verona-run-marathon-2026-risultati': ['RUN', 'ANALISI'], 'maratona-palermo-2026-risultati': ['RUN', 'ANALISI'], 'rulli-erg-cadenza-resistenza': ['RIDE', 'GUIDA'], 'forza-endurance-collocare-sedute': ['STRENGTH', 'GUIDA'], 'bici-ruote-coperture-compatibilita': ['RIDE', 'GUIDA'], 'potenza-bici-misuratori-dati': ['RIDE', 'GUIDA'], 'carboidrati-idratazione-bici': ['RIDE', 'GUIDA'], 'nuoto-alimentazione-recupero': ['SWIM', 'GUIDA'], 'nuoto-attrezzatura-muta-occhialini': ['SWIM', 'GUIDA'], 'orologio-nuoto-vasche-gps': ['SWIM', 'GUIDA'], 'forza-volume-intensita-rir': ['STRENGTH', 'GUIDA'], 'forza-progressione-deload': ['STRENGTH', 'GUIDA'],  'cadenza-bici-protocolli': ['RIDE', 'METODO'], 'sprint-interval-training-ciclismo': ['RIDE', 'METODO'], 'push-pull-legs-varianti': ['STRENGTH', 'METODO'], 'starting-strength-progressione-novizi': ['STRENGTH', 'METODO'], 'phul-campbell-upper-lower': ['STRENGTH', 'METODO'], '8020-running-fitzgerald': ['RUN', 'METODO'], 'gzclp-progressione-lineare': ['STRENGTH', 'METODO'],
  'bici-per-la-maratona': ['RUN', 'ANALISI'], 'caffeina-e-prestazione': ['TRASVERSALE', 'GUIDA'], 'integratori-prove-efficacia': ['TRASVERSALE', 'GUIDA'],  'carboidrati-maratona': ['RUN', 'GUIDA'],
  'forza-per-endurance': ['STRENGTH', 'ANALISI'], 'ftp-e-zone-di-potenza': ['RIDE', 'GUIDA'], 'hyrox-triathlon-lungo-studi': ['HYBRID', 'ANALISI'],
  'quanta-intensita-serve': ['HYBRID', 'ANALISI'], 'nuoto-acque-libere-regole-fin-master': ['SWIM', 'GUIDA'], 'nuoto-acque-libere-sicurezza': ['SWIM', 'GUIDA'],
  'nuoto-css-velocita-critica': ['SWIM', 'GUIDA'], 'nuoto-gare-e-formati': ['SWIM', 'GUIDA'], 'nuoto-metodi-di-allenamento': ['SWIM', 'METODO'], 'usrpt-nuoto-ritmo-gara': ['SWIM', 'METODO'], 'total-immersion-nuoto': ['SWIM', 'GUIDA'], 'swim-smooth-zone-css': ['SWIM', 'METODO'],
  'nuoto-orientamento-sighting': ['SWIM', 'GUIDA'], 'nuoto-piscina-acque-libere': ['SWIM', 'ANALISI'], 'nuoto-ritmo-gara-triathlon': ['SWIM', 'GUIDA'],
  'nuoto-sedute-esercizi-transizione': ['SWIM', 'METODO'], 'nuoto-tecnica-bracciata': ['SWIM', 'ANALISI'], 'scarpe-con-piastra-carbonio': ['RUN', 'ANALISI'],
  'sonno-e-recupero': ['TRASVERSALE', 'GUIDA'], 'garmin-cirqa-confronto-fasce-senza-schermo': ['RUN', 'ANALISI'], 'venicemarathon-2026-record-del-percorso': ['RUN', 'ANALISI'], 'maratona-atene-2026-doppio-record': ['RUN', 'ANALISI'], 'cross-italica-2026-kwizera-amebaw': ['RUN', 'ANALISI'], 'boston-half-2026-record-samuel': ['RUN', 'ANALISI'], 'olimpiadi-la28-qualificazione-maratona': ['RUN', 'ANALISI'], 'maratona-palermo-2026-prima-del-via': ['RUN', 'GUIDA'], 'maratona-di-pisa-2026-prima-del-via': ['RUN', 'GUIDA'], 'verona-run-marathon-2026-prima-del-via': ['RUN', 'GUIDA'], 'wahoo-my-readiness-oura-recupero': ['TRASVERSALE', 'ANALISI'], 'orologio-gps-maratona-42-km': ['RUN', 'GUIDA'], 'altra-vanish-tempo-2': ['RUN', 'ANALISI'], 'atleta-dell-anno-2026-finalisti-monaco': ['RUN', 'ANALISI'], 'campagnolo-zwift-cambio-virtuale': ['RIDE', 'ANALISI'], 'garmin-waze-livetrack-ciclisti': ['RIDE', 'ANALISI'], 'maratona-di-new-york-cinque-distretti': ['RUN', 'GUIDA'], 'puma-fast-rb-nitro-elite-2': ['RUN', 'ANALISI'], 'nike-apex-alphafly-4': ['RUN', 'ANALISI'], 'scarpe-podio-new-york-2026': ['RUN', 'ANALISI'], 'saucony-endorphin-speed-6': ['RUN', 'ANALISI'], 'indoor-cycling-evidenze-benefici': ['RIDE', 'ANALISI'], 'moto-watch-2-fit-polar': ['RUN', 'ANALISI'], 'suunto-race-3s': ['RUN', 'ANALISI'], '4x4-norvegese': ['RUN', 'METODO'], 'metodo-norvegese-triathlon-sci-nuoto': ['HYBRID', 'ANALISI'], 'new-york-2026-tre-preparazioni-confronto': ['RUN', 'ANALISI'], 'maraton-valencia-2026-milione-record': ['RUN', 'ANALISI'], 'andreas-almgren-new-york-metodo': ['RUN', 'ANALISI'], 'metodo-norvegese-doppia-soglia': ['RUN', 'METODO'], 'forza-corsa-metodi': ['STRENGTH', 'METODO'], 'forza-nuoto-metodi': ['STRENGTH', 'METODO'], 'forza-bici-metodi': ['STRENGTH', 'METODO'], 'daniels-vdot-metodo': ['RUN', 'METODO'], 'pfitzinger-maratona-18-settimane': ['RUN', 'METODO'], 'sweet-spot-ciclismo': ['RIDE', 'METODO'], 'intervalli-vo2max-ciclismo': ['RIDE', 'METODO'], 'maf-180-maffetone': ['RUN', 'METODO'], 'hansons-maratona-metodo': ['RUN', 'METODO'], 'lydiard-fasi-base-aerobica': ['RUN', 'METODO'], 'stronglifts-5x5-programma': ['STRENGTH', 'METODO'], 'texas-method-programma': ['STRENGTH', 'METODO'], '531-wendler-principianti': ['STRENGTH', 'METODO'], 'scarico-pre-gara': ['RUN', 'GUIDA'],
 'preparare-maratona': ['RUN','GUIDA'],
};
const arts = fs.readdirSync(path.join(root, 'content/articles')).filter((f) => f.endsWith('.it.html')).map((f) => {
  const m = JSON.parse(fs.readFileSync(path.join(root, 'content/articles', f), 'utf8').match(/<!--meta([\s\S]*?)-->/)[1]);
  const t = TAGS[m.slug]; if (!t) bad.push('TAG mancante ' + m.slug);
  return { ...m, d: (t || ['?', '?'])[0], k: (t || ['?', '?'])[1], href: link('/articoli/' + m.slug + '/') };
}).sort((a, b) => (b.date + b.slug).localeCompare(a.date + a.slug));
const PICKS = [
  ['Guida: scarpe da allenamento', '/picks/scarpe-allenamento/', 'RUN', 'GUIDA'], ['Confronto Evo SL, Novablast 6, Ghost 18', '/picks/confronto-evo-sl-novablast-6-ghost-18/', 'RUN', 'COMPARAZIONE'],
  ['Gel di carboidrati: tre confronti sui dati dichiarati', '/picks/gel-carboidrati/', 'RUN', 'COMPARAZIONE'], ['Ciclocomputer: come scegliere', '/picks/ciclocomputer/', 'RIDE', 'GUIDA'],
].map(([title, href, d, k]) => ({ title, href: link(href), d, k }));

// ---- shell
const shell = rd('run.html'); const head0 = shell.slice(0, shell.indexOf('<main')); const foot0 = shell.slice(shell.indexOf('</main>') + 7);
const NAV = [['RUN', '/run'], ['RIDE', '/ride'], ['SWIM', '/swim'], ['STRENGTH', '/strength/'], ['ARTICOLI', '/articoli/']];
const navHtml = (cur) => `<nav class="nav" aria-label="Principale">${NAV.map(([l, h]) => `<a href="${h}"${cur === l ? ' aria-current="page"' : ''}>${l}</a>`).join('')}<a href="/app/web/#/builder">BUILDER</a></nav>`;
const footHtml = `<nav class="foot-links" aria-label="Piè di pagina"><a href="/metodologia">Metodologia</a> <a href="/contatti/">Contatti</a> <a href="/app/">App Android</a> <a href="https://www.instagram.com/wolflabsystem/" rel="noopener" target="_blank">Instagram</a> <a href="/feed.xml">RSS</a></nav>`;
const patchChrome = (h, cur) => h.replace(/<nav class="nav"[\s\S]*?<\/nav>/, navHtml(cur)).replace(/<nav class="foot-links"[\s\S]*?<\/nav>/, footHtml);
const meta = (h, { title, desc, url, en }) => h.replace(/<title>.*?<\/title>/, `<title>${esc(title)}</title>`).replace(/(<meta name="description" content=")[^"]*/, `$1${esc(desc)}`)
  .replace(/(<link rel="canonical" href=")[^"]*/, `$1${SITE}${url}`).replace(/(<link rel="alternate" hreflang="it" href=")[^"]*/, `$1${SITE}${url}`).replace(/(<link rel="alternate" hreflang="en" href=")[^"]*/, `$1${SITE}${en}`)
  .replace(/(<meta property="og:title" content=")[^"]*/, `$1${esc(title)}`).replace(/(<meta property="og:description" content=")[^"]*/, `$1${esc(desc)}`).replace(/(<meta property="og:url" content=")[^"]*/, `$1${SITE}${url}`)
  .replace(/(<meta name="twitter:title" content=")[^"]*/, `$1${esc(title)}`).replace(/(<a class="lang" href=")[^"]*/, `$1${en}`);
const page = (cur, m, main) => patchChrome(meta(head0, m), cur) + `<main id="main">\n${main}\n</main>` + foot0.replace(/<nav class="foot-links"[\s\S]*?<\/nav>/, footHtml);
const item = (n, t, s, href) => `<li class="w-item"><a href="${link(href)}"><span class="w-num">${String(n).padStart(2, '0')}</span><span class="w-txt"><b>${esc(t)}</b></span><span class="w-go" aria-hidden="true">→</span></a></li>`;
const tag = (d, k) => `<span class="pl-tag">${d} · ${k}</span>`;

// ---- discipline: 4 blocchi, solo link a pagine esistenti
const DISC = {
  RUN: { url: '/run', en: '/en/run', desc: 'Allenamento, prestazione, gare e materiali per la corsa.', lead: 'Allenamento, prestazione, gare e materiali.', leadHtml: 'Maratona di New York, 1 novembre 2026: <a href="/articoli/scarico-pre-gara/" style="color:#D6FF35;text-decoration:underline">scarico pre-gara</a> · <a href="/articoli/carboidrati-maratona/" style="color:#D6FF35;text-decoration:underline">carboidrati</a>.', blocks: [
    ['TRAINING', [['80/20 Running', 'Zone, conteggio dei minuti e limiti.', '/articoli/8020-running-fitzgerald/'], ['Distribuzione dell\'intensità', 'Piramidale e polarizzato in corsa.', '/allenamento/?s=run#allenamento-0'], ['Scarico pre-gara', 'Quanto e come ridurre.', '/articoli/scarico-pre-gara/'], ['La bici per preparare la maratona', 'Cosa trasferisce e cosa no.', '/articoli/bici-per-la-maratona/'], ['Pfitzinger', 'Maratona in 18 settimane.', '/articoli/pfitzinger-maratona-18-settimane/'], ['Daniels e il VDOT', 'Cinque intensità e 24 settimane.', '/articoli/daniels-vdot-metodo/'], ['Lydiard', 'Base aerobica, colline e rifinitura.', '/articoli/lydiard-fasi-base-aerobica/'], ['Hansons', 'Maratona con fatica accumulata.', '/articoli/hansons-maratona-metodo/'], ['MAF di Maffetone', 'La formula 180 e i suoi limiti.', '/articoli/maf-180-maffetone/'], ['Metodo norvegese', 'Soglia guidata dal lattato: versioni, prove, limiti.', '/articoli/metodo-norvegese-doppia-soglia/'], ['Forza per la corsa', 'Metodi studiati e protocolli.', '/articoli/forza-corsa-metodi/'], ['Metodi di allenamento', 'Libreria dei metodi, filtro Corsa.', '/allenamento/?s=run#allenamento']]],
    ['PERFORMANCE', [['Wolf Engine', 'Ritmi, VDOT e zone dai tuoi tempi.', '/engine'], ['Passaggi in maratona', 'Tempi di passaggio a ritmo costante.', '/allenamento/#passaggi']]],
    ['RACE', [['Gare di corsa', 'Date, distanze e fonti.', '/gare/?f=run']]],
    ['FUEL & RECOVERY', [['Carboidrati in maratona', 'Quanti all\'ora, in base alla durata.', '/articoli/carboidrati-maratona/'], ['Calcolatore carboidrati', 'Gel, grammi e tempi di assunzione.', '/allenamento/#carboidrati'], ['Gel di carboidrati', 'Confronto sui dati dichiarati.', '/picks/gel-carboidrati/'], ['Sonno e recupero', 'Il miglioramento più economico.', '/articoli/sonno-e-recupero/'], ['Caffeina e prestazione', 'Dosi, tempi e quando evitarla.', '/articoli/caffeina-e-prestazione/']]],
    ['GEAR', [['Scarpe da allenamento', 'Guida e criteri.', '/picks/scarpe-allenamento/'], ['Confronto Evo SL, Novablast 6, Ghost 18', 'Dati con fonte, nessun punteggio.', '/picks/confronto-evo-sl-novablast-6-ghost-18/'], ['Scarpe con piastra in carbonio', 'Cosa dicono gli studi.', '/articoli/scarpe-con-piastra-carbonio/']]]] },
  RIDE: { url: '/ride', en: '/en/ride', desc: 'Potenza, FTP, gare e materiali per la bici.', lead: 'Potenza, gare e materiali.', blocks: [
    ['TRAINING', [['Cadenza in bici', 'Protocolli, recuperi e limiti delle prove.', '/articoli/cadenza-bici-protocolli/'], ['Sprint interval training', 'Protocollo massimale e limiti delle prove.', '/articoli/sprint-interval-training-ciclismo/'], ['FTP e zone di potenza', 'Cosa misurano e quanto fidarsi.', '/articoli/ftp-e-zone-di-potenza/'], ['Distribuzione dell\'intensità', 'Piramidale e polarizzato in bici.', '/allenamento/?s=ride#allenamento-4'], ['Sweet spot', 'Una convenzione, non una soglia.', '/articoli/sweet-spot-ciclismo/'], ['Intervalli per il VO₂max', 'Brevi o lunghi, con lo studio.', '/articoli/intervalli-vo2max-ciclismo/'], ['Forza per la bici', 'Carichi pesanti e protocollo studiato.', '/articoli/forza-bici-metodi/'], ['Metodi di allenamento', 'Libreria dei metodi, filtro Bici.', '/allenamento/?s=ride#allenamento']]],
    ['PERFORMANCE', [['Wolf Engine', 'Zone di potenza dalla tua FTP.', '/engine']]],
    ['RACE', [['Gare in bici', 'Granfondo, date e fonti.', '/gare/?f=bike']]],
    ['FUEL & RECOVERY', [['Sonno e recupero', 'Il miglioramento più economico.', '/articoli/sonno-e-recupero/']]],
    ['GEAR', [['Ciclocomputer', 'Guida.', '/picks/ciclocomputer/']]]] },
  SWIM: { url: '/swim', en: '/en/swim', desc: 'Velocità critica, metodi, acque libere e gare di nuoto.', lead: 'Velocità critica, metodi e acque libere.', blocks: [
    ['TRAINING', [['Velocità critica (CSS)', 'Cos\'è e dove smette di valere.', '/articoli/nuoto-css-velocita-critica/'], ['Forza per nuotatori', 'Metodi a secco e in acqua.', '/articoli/forza-nuoto-metodi/'], ['Metodi di allenamento', 'Distribuzione dell\'intensità.', '/articoli/nuoto-metodi-di-allenamento/'], ['USRPT', 'Ripetizioni brevi a ritmo gara.', '/articoli/usrpt-nuoto-ritmo-gara/'], ['Total Immersion', 'Una scuola di tecnica.', '/articoli/total-immersion-nuoto/'], ['Swim Smooth', 'Zone basate sulla CSS.', '/articoli/swim-smooth-zone-css/'], ['Tecnica di nuoto', 'Frequenza e lunghezza di bracciata.', '/articoli/nuoto-tecnica-bracciata/'], ['Sedute ed esercizi', 'Struttura, esercizi e passaggio al triathlon.', '/articoli/nuoto-sedute-esercizi-transizione/'], ['Piscina e acque libere', 'Cosa cambia tra i due ambienti.', '/articoli/nuoto-piscina-acque-libere/']]],
    ['PERFORMANCE', [['Wolf Engine', 'CSS dai tuoi test su 200 e 400 m. Zone di nuoto non ancora disponibili.', '/engine'], ['Ritmo di gara nel triathlon', 'Gestire la frazione di nuoto.', '/articoli/nuoto-ritmo-gara-triathlon/']]],
    ['RACE', [['Gare e formati', 'Acque libere, triathlon, IRONMAN.', '/articoli/nuoto-gare-e-formati/'], ['Regolamento FIN Master', 'Acque libere in Italia.', '/articoli/nuoto-acque-libere-regole-fin-master/'], ['Sicurezza in acque libere', 'Acqua fredda e muta.', '/articoli/nuoto-acque-libere-sicurezza/'], ['Orientamento in acque libere', 'Sighting ed esercizi in piscina.', '/articoli/nuoto-orientamento-sighting/']]],
    ['FUEL & RECOVERY', [['Sonno e recupero', 'Il miglioramento più economico.', '/articoli/sonno-e-recupero/']]],
    ['GEAR', []]] },
  STRENGTH: { url: '/strength/', en: '/en/strength/', desc: 'Forza per l\'atleta endurance: programmi, esercizi, metodi.', lead: 'Come deve allenare la forza un atleta endurance?', blocks: [
    ['PROGRAMS', [['Push/Pull/Legs', 'Ripartizione e versioni: tre giorni non sono sei.', '/articoli/push-pull-legs-varianti/'], ['Starting Strength', 'Progressione del novizio e tre fasi ufficiali.', '/articoli/starting-strength-progressione-novizi/'], ['PHUL', 'Upper/lower: forza e ipertrofia in quattro giorni.', '/articoli/phul-campbell-upper-lower/'], ['GZCLP', 'Tre livelli, progressione e ripartenze.', '/articoli/gzclp-progressione-lineare/'], ['Bill Starr 5×5', 'Origine, struttura e varianti, con fonti.', '/train/strength/starr-5x5/'], ['StrongLifts 5×5', 'Due sedute a corpo intero alternate: struttura e progressione.', '/articoli/stronglifts-5x5-programma/'], ['Texas Method', 'Volume, recupero e intensità nella settimana.', '/articoli/texas-method-programma/'], ['5/3/1 di Wendler', 'Variante per principianti e training max.', '/articoli/531-wendler-principianti/'], ['Protocolli studiati: corsa', 'Serie, ripetizioni e carichi negli studi.', '/articoli/forza-corsa-metodi/#protocolli'], ['Protocolli studiati: bici', 'Il protocollo di 12 settimane testato.', '/articoli/forza-bici-metodi/#protocolli']]],
    ['EXERCISES', [['Catalogo esercizi', 'esercizi per muscolo, attrezzo e schema.', '/train/strength/esercizi/']]],
    ['METHODS', [['Forza per la corsa', 'Carichi alti, pliometria e altri metodi.', '/articoli/forza-corsa-metodi/'], ['Forza per la bici', 'Cosa mostrano gli studi sui ciclisti.', '/articoli/forza-bici-metodi/'], ['Forza, ipertrofia e potenza', 'Tre risultati diversi, da non confondere.', '/allenamento/#allenamento-4'], ['Forza e endurance insieme', 'Cosa dicono le revisioni.', '/allenamento/#allenamento-4']]],
    ['ENDURANCE STRENGTH', [['Forza per nuotatori', 'Studi in piscina, protocolli e limiti di trasferimento.', '/articoli/forza-nuoto-metodi/'], ['Forza per runner e ciclisti', 'Interferenza o vantaggio?', '/articoli/forza-per-endurance/'], ['Sonno e recupero', 'Il miglioramento più economico.', '/articoli/sonno-e-recupero/']]],
    ['GEAR', []]] },
};
organize(DISC, false);
const SECTION_COPY={
 RUN:['Allenamento, prestazione, nutrizione e materiali.',{'TRAINING':'Metodi, programmi, tabelle e sedute','PERFORMANCE':'Ritmi, zone, test e calcolatori','FUEL & RECOVERY':'Nutrizione, idratazione e recupero','GEAR':'Scarpe, abbigliamento e attrezzatura'}],
 RIDE:['Allenamento, prestazione, nutrizione e materiali.',{'TRAINING':'Metodi, programmi, tabelle e sedute','PERFORMANCE':'Potenza, zone, test e calcolatori','FUEL & RECOVERY':'Nutrizione, idratazione e recupero','GEAR':'Bici, componenti e attrezzatura'}],
 SWIM:['Allenamento, prestazione, nutrizione e materiali.',{'TRAINING':'Metodi, programmi, tecnica e sedute','PERFORMANCE':'Ritmi, CSS, test e calcolatori','FUEL & RECOVERY':'Nutrizione, idratazione e recupero','GEAR':'Muta, occhialini e attrezzatura'}],
 STRENGTH:['Programmi, esercizi e metodi per costruire forza utile alla performance.',{'PROGRAMS':'Schede complete e programmi progressivi','EXERCISES':'Catalogo esercizi, tecnica e muscoli coinvolti','METHODS':'5×5, forza massimale, ipertrofia e progressioni','ENDURANCE':'Forza specifica per running, cycling e swimming'}]
};
for (const [name, d] of Object.entries(DISC)) {
  const file = name === 'STRENGTH' ? 'strength/index.html' : name.toLowerCase() + '.html';
  const blocks = d.blocks.map(([b, items]) => `<details class="pl-d"><summary><span class="discipline-summary-title">${b}</span><span class="discipline-summary-desc">${SECTION_COPY[name][1][b]}</span></summary>${items.length ? `<ul class="w-list">${items.map((it, i) => item(i + 1, ...it)).join('')}</ul>` : '<p class="pl-empty">Nessuna guida pubblicata in questa categoria.</p>'}</details>`).join('');
  const more = `<p class="pl-more"><a href="/articoli/?d=${name}">Tutti gli articoli ${name} →</a></p>`;
  wr(file, page(name, { title: `${name} - Wolf Lab`, desc: d.desc, url: d.url, en: d.en },
    `<section class="wrap discipline-panel" data-discipline="${name}"><header><p class="w-kicker">${name}</p><h1>${name === 'STRENGTH' ? 'Forza per chi corre, pedala e nuota.' : name}</h1><p class="discipline-lead">${SECTION_COPY[name][0]}</p></header><div class="pl-blocks">${blocks}</div>${more}</section>`));
}

// ---- articoli: un solo hub con tag
const DISCS = ['RUN', 'RIDE', 'SWIM', 'STRENGTH', 'HYBRID'], TYPES = ['ANALISI', 'GUIDA', 'REVIEW', 'COMPARAZIONE', 'METODO'];
const rows = [...arts.map((a) => ({ title: a.title, href: a.href, d: a.d, k: a.k, min: a.minutes })), ...PICKS];
const row = (r) => `<li class="pl-row" data-d="${r.d}" data-k="${r.k}"><a href="${r.href}">${tag(r.d, r.k)}<b>${esc(r.title)}</b>${r.min ? `<small>${r.min} min</small>` : ''}</a></li>`;
const chips = (arr, key) => arr.map((x) => `<button type="button" class="pl-chip" data-${key}="${x}">${x}</button>`).join('');
wr('articoli/index.html', page('ARTICOLI', { title: 'Articoli - Wolf Lab', desc: 'Analisi, guide, review, comparazioni e metodi per RUN, RIDE, SWIM e STRENGTH.', url: '/articoli/', en: '/en/articles/' },
  `<header class="w-page-hero"><div class="wrap"><p class="w-kicker">ARTICOLI</p><h1>Articoli</h1></div></header><div class="wrap w-body"><div class="pl-filters" aria-label="Filtri"><div>${chips(DISCS, 'd')}</div><div>${chips(TYPES, 'k')}</div></div><ul class="pl-rows" id="pl-rows">${rows.map(row).join('')}</ul><p class="pl-empty" id="pl-empty" hidden>Nessun contenuto ancora.</p><p class="pl-more"><a href="/allenamento/">Libreria dei metodi →</a></p></div>
<script>(function(){var s={},rows=[].slice.call(document.querySelectorAll('.pl-row'));function a(){rows.forEach(function(r){r.hidden=!!((s.d&&r.dataset.d!==s.d&&r.dataset.d!=='TRASVERSALE')||(s.k&&r.dataset.k!==s.k))});document.getElementById('pl-empty').hidden=rows.some(function(r){return !r.hidden});[].forEach.call(document.querySelectorAll('.pl-chip'),function(c){var k=c.dataset.d?'d':'k';c.setAttribute('aria-pressed',s[k]===(c.dataset.d||c.dataset.k))})}[].forEach.call(document.querySelectorAll('.pl-chip'),function(c){c.addEventListener('click',function(){var k=c.dataset.d?'d':'k',v=c.dataset.d||c.dataset.k;s[k]=s[k]===v?null:v;a()})});var q=new URLSearchParams(location.search);if(q.get('d')){s.d=q.get('d');}if(q.get('k')){s.k=q.get('k');}a()})()</script>`));

// ---- home
const lab = [...DISCS.map((d) => arts.find((a) => a.d === d)).filter(Boolean)]; for (const a of arts) { if (lab.length >= 6) break; if (!lab.includes(a)) lab.push(a); }
const PL_ICO = {RUN: `<svg class="pl-ico" viewBox="0 0 420 460" fill="currentColor" aria-hidden="true" focusable="false"><path fill-rule="evenodd" d="M318 447C315 446 310 445 308 445C298 443 285 430 278 415C272 403 271 400 270 370C268 333 268 325 265 320C264 317 263 312 262 308C261 304 260 299 257 294C254 289 253 284 252 279C251 276 248 264 245 254C241 243 239 234 238 228C238 224 236 218 235 215C221 174 240 110 270 99C275 97 281 95 284 94C292 91 305 90 312 93C314 94 319 95 323 96C332 97 340 100 347 104C351 107 356 110 358 111C364 114 365 115 377 131C389 147 398 165 400 176C401 180 403 186 405 190C409 199 410 221 408 252C408 261 407 270 406 272C405 273 404 279 402 286C400 292 398 299 397 302C396 306 395 311 394 315C394 319 392 324 392 328C390 333 390 341 390 364C390 392 390 393 388 401C386 405 385 409 385 410C385 431 342 455 318 447ZM338 407C349 403 350 399 350 374C349 350 350 350 330 350C311 350 311 351 310 370C309 404 317 415 338 407ZM78 367C76 367 72 365 70 365C62 363 59 362 51 353C34 337 30 323 30 280C30 251 28 237 25 229C22 223 19 215 18 203C18 198 16 192 15 188C12 183 12 180 12 173C12 168 12 161 11 157C9 146 14 109 20 96C22 91 24 85 25 82C26 75 27 74 33 66C36 63 39 58 40 54C46 39 71 21 89 18C93 18 98 16 101 15C108 12 122 10 128 12C130 13 136 14 140 15C167 21 183 44 188 85C191 101 190 105 188 116C186 122 185 128 185 133C185 139 184 144 182 152C176 172 173 180 171 189C170 194 168 201 166 204C164 208 162 213 161 217C161 221 159 227 158 230C156 234 155 239 155 243C154 246 153 251 152 254C151 257 151 265 150 288C149 314 149 317 147 322C146 325 145 329 145 330C145 350 100 376 78 367ZM98 327C109 323 110 319 110 294C109 270 110 270 90 270C71 270 71 271 70 290C69 324 77 335 98 327ZM347 309C353 307 357 303 358 295C359 292 360 287 361 284C371 256 372 218 365 199C363 195 362 191 362 189C362 177 342 148 328 138C307 125 278 132 275 151C274 155 273 161 272 166C270 173 270 176 270 182C272 201 273 209 275 217C277 221 279 229 280 234C281 239 283 247 285 250C287 254 289 260 290 266C291 271 293 277 295 280C298 285 299 290 300 298C301 303 305 308 309 309C314 310 341 310 347 309ZM110 229C116 227 122 216 126 198C126 196 128 190 130 185C132 180 134 173 135 170C136 167 138 160 141 154C145 144 145 142 145 135C145 130 146 123 148 115C153 90 146 62 132 53C121 47 90 55 81 67C79 70 75 74 72 78C65 85 64 88 61 99C60 104 58 111 56 114C49 128 49 178 55 191C57 194 59 201 60 207C65 229 66 230 92 230C100 230 108 230 110 229Z"/></svg>`, RIDE: `<svg class="pl-ico" viewBox="0 0 460 400" fill="currentColor" aria-hidden="true" focusable="false"><path fill-rule="evenodd" d="M90 389C30 381 -6 321 17 267C49 191 152 191 184 267C209 329 155 399 90 389ZM346 389C291 382 255 318 277 266C309 192 411 191 443 266C470 329 416 398 346 389ZM112 348C146 340 160 300 141 272C120 241 76 243 56 276C35 312 71 359 112 348ZM380 345C416 328 420 283 389 260C358 237 313 258 310 297C308 334 348 361 380 345ZM224 316C212 310 211 307 210 272C209 237 212 242 184 214C154 183 152 180 154 164C156 154 157 153 170 145C176 141 185 135 189 130C194 126 203 120 208 116C213 113 221 108 224 106C248 88 261 87 271 103C273 107 277 114 280 118C283 122 288 130 292 136C301 149 303 150 317 150C344 150 357 167 342 182C335 191 306 193 289 188C271 182 274 184 260 162C245 140 242 139 230 151C226 154 220 158 217 161C202 170 203 173 224 194C238 208 246 219 249 229C251 238 250 300 247 306C242 316 231 321 224 316ZM279 89C256 82 244 54 254 33C270 2 311 2 326 34C341 63 311 98 279 89Z"/></svg>`, SWIM: `<svg class="pl-ico" viewBox="0 0 460 340" fill="currentColor" aria-hidden="true" focusable="false"><path fill-rule="evenodd" d="M71 329C68 329 65 328 63 327C61 327 57 326 54 325C48 325 41 322 38 319C37 318 33 315 29 313C15 305 8 292 15 281C22 269 36 269 51 281C68 295 92 293 114 276C121 270 136 261 138 261C138 261 142 259 147 257C160 251 180 248 194 252C197 253 203 254 206 255C213 255 217 257 221 261C223 263 228 266 233 268C239 271 244 274 249 279C257 286 259 287 272 289C287 292 296 289 315 275C347 253 370 246 398 253C403 254 409 255 411 256C413 256 417 258 420 260C423 262 428 266 432 268C454 279 452 308 429 307C420 307 418 306 409 299C392 286 368 287 347 303C340 309 324 319 323 319C322 319 318 321 314 323C301 329 271 332 264 327C263 327 259 326 254 325C245 324 245 324 239 319C236 317 230 313 227 312C223 311 219 308 213 303C201 292 196 290 179 291C167 291 162 293 145 305C118 325 93 333 71 329ZM68 208C65 208 60 207 56 206C46 204 44 203 39 200C37 198 32 194 28 192C16 186 9 174 14 164C20 149 36 148 51 161C68 175 91 173 114 155C129 145 152 133 162 132C179 130 185 130 193 132C197 133 203 134 206 135C213 136 215 136 220 140C223 142 228 145 232 147C237 149 242 153 247 157C266 174 290 174 312 157C340 136 371 126 392 132C395 132 400 134 404 134C414 136 416 137 421 140C423 142 428 146 432 148C444 154 451 166 446 176C440 191 424 192 409 179C392 165 369 167 346 185C331 195 308 207 298 208C281 210 275 210 267 208C263 207 257 206 254 205C247 204 245 204 240 200C237 198 232 195 228 193C223 191 218 187 213 183C194 166 170 166 148 183C120 204 88 214 68 208ZM72 90C71 89 52 85 49 85C47 84 43 82 40 80C37 78 32 74 28 72C6 61 8 32 31 33C40 33 42 34 51 41C68 54 92 53 113 37C120 31 136 21 137 21C138 21 142 19 146 17C159 11 189 8 196 13C197 13 201 14 206 15C214 16 216 16 220 20C223 22 229 26 233 28C239 31 244 34 249 39C257 46 259 47 272 49C287 52 296 49 315 35C345 14 373 6 396 13C398 13 403 14 406 15C412 15 419 18 422 21C423 22 427 25 431 27C445 35 452 48 445 59C438 71 424 71 409 59C392 45 368 47 346 64C339 70 324 79 322 79C322 79 318 81 313 83C300 89 280 92 266 88C263 87 257 86 254 85C246 85 244 84 238 78C235 76 230 73 227 72C223 71 219 68 213 63C201 52 196 50 179 51C167 51 162 53 145 65C119 83 87 94 72 90Z"/></svg>`, STRENGTH: `<svg class="pl-ico" viewBox="0 0 460 340" fill="currentColor" aria-hidden="true" focusable="false"><path fill-rule="evenodd" d="M110 329C86 325 73 310 70 284C69 273 67 271 56 270C32 267 17 255 12 234C10 226 10 114 12 106C17 85 32 73 56 70C67 69 69 67 70 56C74 23 90 10 130 10C156 10 165 13 176 24C189 37 189 40 190 97C191 157 185 150 230 150C275 150 269 157 270 97C271 41 271 38 282 25C292 14 303 11 330 11C370 11 386 23 390 56C391 67 393 69 404 70C430 73 444 86 448 109C451 121 451 219 448 231C444 254 430 267 404 270C393 271 391 273 390 284C386 317 370 329 330 329C303 329 292 326 282 315C271 302 271 299 270 243C269 183 275 190 230 190C185 190 191 183 190 243C189 300 189 303 176 316C164 328 135 333 110 329ZM147 287C151 282 151 58 147 53C142 49 118 49 113 53C109 57 109 282 113 286C117 291 142 291 147 287ZM347 287C351 282 351 58 347 53C342 49 318 49 313 53C309 57 309 282 313 286C317 291 342 291 347 287ZM67 227C71 223 71 117 67 113C63 110 57 110 53 113C50 116 50 116 50 170C50 231 50 229 60 229C63 229 65 228 67 227ZM405 228C410 225 410 223 410 170C410 117 410 115 405 112C402 110 396 111 393 113C389 117 389 223 393 227C396 229 402 230 405 228Z"/></svg>`};
const card = (n, t, s, href) => `<a class="pl-card" href="${link(href)}"><span class="pl-card-h">${PL_ICO[t]||''}<span class="pl-card-t">${t}</span></span><span class="w-go" aria-hidden="true">→</span></a>`;
const NEWS_HOME = JSON.parse(fs.readFileSync(path.join(root, 'content/news.json'), 'utf8')).items.sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5); const NEWS_CAT = {watches:'Orologi',computers:'Ciclocomputer',shoes:'Scarpe',bikes:'Bici',groupsets:'Gruppi',gear:'Attrezzatura'}; const newsRows = NEWS_HOME.map((n) => `<li class="pl-row"><a href="${link('/novita/')}#${n.id}"><span class="pl-tag">${NEWS_CAT[n.category]} · ${n.date}</span><b>${esc(n.name)}</b></a></li>`).join('');
const home = `<section class="w-hero"><div class="wrap pl-hero pl-hero-with-image"><div class="pl-hero-text"><h1 lang="en"><span>ENDURANCE.</span><span class="acc">ENGINEERED.</span></h1><p class="pl-lead">Run. Ride. Swim. Strength.</p></div><picture class="pl-hero-picture"><source media="(max-width:700px)" srcset="/assets/hero-multisport-a-800.jpg"><img src="/assets/hero-multisport-a-1200.jpg" alt="Nuotatore, ciclista e runner in un paesaggio costiero scuro." width="1200" height="1600" fetchpriority="high" decoding="async"></picture></div></section>
<section class="pl-cards-wrap"><div class="wrap pl-cards">${card(1, 'RUN', 'Corsa', '/run')}${card(2, 'RIDE', 'Bici', '/ride')}${card(3, 'SWIM', 'Nuoto', '/swim')}${card(4, 'STRENGTH', 'Forza', '/strength/')}</div></section>
<section class="w-band"><div class="wrap pl-engine"><p class="w-kicker">WOLF ENGINE</p><h2 class="w-big">Calcola la tua prestazione.</h2><p class="pl-lead">Ritmi · FTP · Zone · Fuel · Gara · CSS</p><p class="w-btns"><a class="w-btn" href="${link('/engine')}">COSTRUISCI IL TUO ENGINE <span aria-hidden="true">→</span></a></p></div></section>
<section class="w-latest"><div class="wrap"><p class="w-kicker">LATEST FROM THE LAB</p><div class="pl-filters lab-filters" aria-label="Filtra gli ultimi articoli"><div>${['ALL','RUN','RIDE','SWIM','STRENGTH'].map(d=>`<button type="button" class="pl-chip" data-lab-d="${d}" aria-pressed="${d==='ALL'}">${d}</button>`).join('')}</div></div><ul class="pl-rows" id="lab-rows">${lab.map((a) => row({ title: a.title, href: a.href, d: a.d, k: a.k, min: a.minutes })).join('')}</ul><p class="pl-more"><a href="/articoli/">Tutti gli articoli →</a></p></div></section><script>(function(){var root=document.querySelector('.w-latest');if(!root)return;root.querySelectorAll('[data-lab-d]').forEach(function(b){b.addEventListener('click',function(){var d=b.dataset.labD;root.querySelectorAll('.pl-row').forEach(function(r){r.hidden=d!=='ALL'&&r.dataset.d!==d});root.querySelectorAll('[data-lab-d]').forEach(function(c){c.setAttribute('aria-pressed',c===b?'true':'false')})})})})()</script><section class="w-latest pl-news"><div class="wrap"><p class="w-kicker">NOVITÀ</p><ul class="pl-rows">${newsRows}</ul><p class="pl-more"><a href="${link('/novita/')}">Tutte le novità →</a><a href="${link('/gear')}">Guide GEAR →</a></p></div></section>`;
wr('index.html', patchChrome(meta(rd('index.html').slice(0, rd('index.html').indexOf('<main')), { title: 'Wolf Lab - Endurance. Engineered.', desc: 'Run, ride, swim, strength: articoli con fonti e il Wolf Engine per calcolare la tua prestazione.', url: '/', en: '/en/' }), '') + `<main id="main">\n${home}\n</main>` + foot0.replace(/<nav class="foot-links"[\s\S]*?<\/nav>/, footHtml));

// ---- nav e footer su tutte le altre pagine IT (non toccano il contenuto)
const cur = (rel) => /^articoli\//.test(rel) ? 'ARTICOLI' : /^(run|ride|swim)\.html$/.test(rel) ? rel.split('.')[0].toUpperCase() : /^train\/strength\//.test(rel) || /^strength\//.test(rel) ? 'STRENGTH' : '';
const skip = new Set(['index.html', 'run.html', 'ride.html', 'swim.html', 'strength/index.html', 'articoli/index.html']);
let n = 0; const walk = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { if (['.git', 'node_modules', 'assets', 'tools', 'content', 'builds', 'en'].includes(e.name)) continue; const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else if (e.name.endsWith('.html')) { const rel = path.relative(root, p); if (skip.has(rel)) continue; const h = fs.readFileSync(p, 'utf8'); if (!/<nav class="nav"/.test(h)) continue; const o = patchChrome(h, cur(rel)); if (o !== h) { fs.writeFileSync(p, o); n++; } } } };
walk(root);
if (bad.length) { console.error('PROBLEMI:', bad); process.exit(1); }
console.log('pillars ok; nav/footer aggiornati in', n, 'pagine IT; articoli', arts.length);
