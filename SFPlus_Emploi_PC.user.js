// ==UserScript==
// @name         SF+ — Emploi PC
// @namespace    sfplus.community.job
// @version      1.0.0
// @description  Tableau d'emploi modernisé, utilisant les actions natives de SailorFuku.
// @match        https://www.sailorfuku.com/job/work.html*
// @match        https://sailorfuku.com/job/work.html*
// @run-at       document-end
// @grant        GM_addStyle
// @noframes
// ==/UserScript==

(function () {
    'use strict';
    if (location.pathname !== '/job/work.html' || window.self !== window.top) return;

    const JOB_DIALOG = 'html body:has(#content .page-job.sfjob) .ui-dialog:has(> .ui-dialog-content:is(#dialog-bounty-open,#dialog-bounty-bought,#dialog-promotion-success,#dialog-promotion-error,#dialog-quit,#dialog-quitted,#dialog-ruby-insufficient,#dialog-energy-insufficient,#dialog-work,#dialog-work-risk,#dialog-bounty-buy,#dialog-rest))';

    const STYLE = `
        html body .page-job.sfjob {
            --sfj-bg: #f6f2e9;
            --sfj-card: #fffdf8;
            --sfj-text: #41392f;
            --sfj-muted: #74695d;
            --sfj-line: #ded4c5;
            --sfj-green: #4b8177;
            --sfj-gold: #b28a47;
            --sfj-danger: #b66a67;
            --sfj-btn: #34243f;
            --sfj-btn-text: #fff6ee;
            --sfj-btn-price: #a98be8;
            --sfj-btn-price-bg: rgba(169,139,232,.18);
            box-sizing: border-box;
            color: var(--sfj-text);
        }
        html body .page-job.sfjob .page-content-tabs {
            display: block !important;
            background: var(--sfj-bg) !important;
            padding: 14px !important;
            border: 1px solid var(--sfj-line) !important;
            border-radius: 12px !important;
        }
        .sfjob .menu-tabs {
            display: flex !important;
            flex-wrap: wrap;
            gap: 6px;
            margin: 0 0 14px !important;
        }
        .sfjob .menu-tabs .button-tab {
            box-sizing: border-box;
            flex: 1 1 120px;
            min-width: 0;
            text-align: center;
            background: var(--sfj-card) !important;
            color: var(--sfj-muted) !important;
            border: 1px solid var(--sfj-line) !important;
            border-radius: 7px !important;
            padding: 9px 10px !important;
            cursor: pointer;
        }
        /* Les deux onglets natifs sont conservés dans le DOM.
           Seul Travail reste visible, puisqu'il affiche aussi les primes. */
        .sfjob .menu-tabs .button-tab[data-tab-id="tab-bounties"] {
            display: none !important;
        }
        .sfjob .menu-tabs .button-tab.tab-active,
        .sfjob[data-sfj-view="main"] .menu-tabs .button-tab[data-tab-id="tab-work"] {
            background: #e9e1d3 !important;
            color: #5b5147 !important;
            border-color: #c9bba8 !important;
        }
        /* Travail et carrière sont deux vues distinctes. Les mêmes primes
           natives sont accessibles sous chacune, sans dupliquer de boutons. */
        .sfjob[data-sfj-view="main"] #tab-work,
        .sfjob[data-sfj-view="main"] #tab-bounties,
        .sfjob[data-sfj-view="promotion"] #tab-promotion,
        .sfjob[data-sfj-view="promotion"] #tab-bounties {
            display: block !important;
            padding: 0 !important;
            background: transparent !important;
            border: 0 !important;
            clear: both;
        }
        .sfjob:not([data-sfj-view="main"]) #tab-work,
        .sfjob:not([data-sfj-view="main"], [data-sfj-view="promotion"]) #tab-bounties,
        .sfjob:not([data-sfj-view="promotion"]) #tab-promotion,
        .sfjob:not([data-sfj-view="quit"]) #tab-quit { display: none !important; }
        .sfjob[data-sfj-view="quit"] #tab-quit { display: block !important; }
        /* En carrière, les primes apparaissent en dessous, quel que soit
           l'ordre initial des deux conteneurs dans le HTML natif. */
        html body .page-job.sfjob[data-sfj-view="promotion"] .page-content-tabs {
            display: flex !important;
            flex-direction: column !important;
        }
        .sfjob[data-sfj-view="promotion"] .page-content-tabs > .menu-tabs { order: 0; }
        .sfjob[data-sfj-view="promotion"] #tab-promotion { order: 1; }
        .sfjob[data-sfj-view="promotion"] #tab-bounties { order: 2; }
        .sfjob #tab-work > div:first-child {
            display: grid !important;
            grid-template-columns: minmax(0, 1fr) minmax(0, 1.15fr);
            gap: 14px;
            align-items: stretch;
        }
        .sfjob #tab-work .job-work,
        .sfjob #tab-work .job-rest,
        .sfjob #tab-bounties > .card,
        .sfjob #tab-quit > .card,
        .sfjob #tab-promotion > .card-page {
            box-sizing: border-box;
            width: auto !important;
            max-width: none !important;
            min-width: 0 !important;
            margin: 0 !important;
            padding: 18px !important;
            background: var(--sfj-card) !important;
            border: 1px solid var(--sfj-line) !important;
            border-radius: 10px !important;
            color: var(--sfj-text) !important;
        }
        /* Évolution de carrière : les objets, compteurs et liens du jeu
           restent dans leur DOM natif. Les dimensions des photos ne changent pas. */
        html body #content .page-job.sfjob #tab-promotion .card-page {
            box-sizing: border-box !important;
            padding: 18px !important;
            background: var(--sfj-card) !important;
            border: 1px solid var(--sfj-line) !important;
            border-radius: 10px !important;
            color: var(--sfj-text) !important;
            line-height: 1.55 !important;
        }
        html body #content .page-job.sfjob #tab-promotion .job-promotion-action {
            text-align: center !important;
            margin: 16px 0 !important;
        }
        html body #content .page-job.sfjob #tab-promotion .job-promotion-level {
            box-sizing: border-box !important;
            padding: 12px 14px !important;
            border: 1px solid var(--sfj-line) !important;
            border-radius: 8px !important;
            background: var(--sfj-bg) !important;
            color: var(--sfj-text) !important;
            line-height: 1.55 !important;
            text-align: center !important;
        }
        html body #content .page-job.sfjob #tab-promotion .job-promotion-action > button:disabled,
        html body #content .page-job.sfjob #tab-promotion .job-promotion-action > button[aria-disabled="true"] {
            opacity: .55 !important;
            cursor: not-allowed !important;
        }
        /* Même hauteur de carte et alignement inférieur des deux groupes. */
        .sfjob #tab-work .job-work,
        .sfjob #tab-work .job-rest {
            display: flex !important;
            flex-direction: column !important;
        }
        .sfjob #tab-work .job-work > .sfj-energy { margin-top: auto !important; }
        .sfjob #tab-work .job-work > br:last-child { display: none !important; }
        .sfjob #tab-work .job-work-action > .sfj-hours { margin-bottom: 0 !important; }
        .sfjob #tab-work .job-rest > .job-rest-actions { margin-top: auto !important; }
        .sfjob #tab-work .job-rest-actions > .action-line:last-child { margin-bottom: 0 !important; }
        .sfjob #tab-bounties { margin-top: 14px !important; }
        .sfjob #tab-work .job-title {
            font-size: 19px !important;
            line-height: 1.35 !important;
            font-weight: 600 !important;
            color: var(--sfj-text) !important;
            margin: 0 0 10px !important;
        }
        /* La forme textuelle native continue d'être mise à jour par le jeu.
           Elle est reprise plus bas dans la jauge SF+, sans son pourcentage. */
        html body #content .page-job.sfjob .job-rest .job-title .job-form-rate {
            position: absolute !important;
            width: 1px !important;
            height: 1px !important;
            overflow: hidden !important;
            clip-path: inset(50%) !important;
            white-space: nowrap !important;
            margin: 0 !important;
            padding: 0 !important;
            border: 0 !important;
        }
        .sfjob .job-description,
        .sfjob .job-statistics,
        .sfjob .job-rest p,
        .sfjob .job-bounties-introduction {
            line-height: 1.55 !important;
            color: var(--sfj-muted) !important;
        }
        .sfjob .job-statistics {
            padding: 10px 0 !important;
            border-bottom: 1px solid var(--sfj-line);
        }
        .sfjob .job-work-action {
            box-sizing: border-box;
            width: 100% !important;
            margin: 14px 0 0 !important;
        }

        /* Les actions restent natives ; le conteneur et ses deux enfants
           suivent une seule ligne compacte, sans positionnement absolu. */
        html body #content .page-job.sfjob .job-work-action > a.button,
        html body #content .page-job.sfjob .job-rest .action-line > a.button,
        html body #content .page-job.sfjob #tab-bounties .job-bounties-buy a.button,
        html body #content .page-job.sfjob #tab-promotion .job-promotion-action > button,
        html body #content .page-job.sfjob #tab-quit .job-quit-action > button {
            position: relative !important;
            inset: auto !important;
            float: none !important;
            transform: none !important;
            display: inline-flex !important;
            align-items: center !important;
            justify-content: center !important;
            gap: 8px !important;
            box-sizing: border-box !important;
            width: max-content !important;
            min-width: 0 !important;
            max-width: 100% !important;
            height: 32px !important;
            min-height: 32px !important;
            padding: 3px 8px !important;
            border: 0 !important;
            border-radius: 6px !important;
            background: var(--sfj-btn) !important;
            color: var(--sfj-btn-text) !important;
            font-size: 12px !important;
            line-height: 1.25 !important;
            font-weight: 600 !important;
            white-space: nowrap !important;
            text-decoration: none !important;
            text-shadow: none !important;
            box-shadow: none !important;
        }
        html body #content .page-job.sfjob a.button-priced > .button-action,
        html body #content .page-job.sfjob a.button-priced > .button-price {
            position: static !important;
            inset: auto !important;
            transform: none !important;
            display: inline-flex !important;
            align-items: center !important;
            justify-content: center !important;
            float: none !important;
            box-sizing: border-box !important;
            width: auto !important;
            min-width: 0 !important;
            max-width: none !important;
            height: auto !important;
            min-height: 0 !important;
            margin: 0 !important;
            padding: 0 !important;
            background: transparent !important;
            color: var(--sfj-btn-text) !important;
            border: 0 !important;
            border-radius: 4px !important;
            font-size: 12px !important;
            line-height: 1.25 !important;
            white-space: nowrap !important;
            text-shadow: none !important;
            box-shadow: none !important;
        }
        html body #content .page-job.sfjob a.button-priced > .button-price {
            gap: 4px;
            padding: 3px 5px !important;
            background: var(--sfj-btn-price-bg) !important;
            color: var(--sfj-btn-price) !important;
            flex: 0 0 auto;
        }
        html body #content .page-job.sfjob a.button-priced > .button-price .energy,
        html body #content .page-job.sfjob a.button-priced > .button-price .ruby {
            position: static !important;
            float: none !important;
            margin: 0 !important;
            padding: 0 !important;
            color: var(--sfj-btn-price) !important;
            font-size: 12px !important;
            text-shadow: none !important;
        }

        /* Un seul grand bouton de travail entre les deux compteurs. */
        html body #content .page-job.sfjob .job-work-action > a.button {
            display: flex !important;
            width: 100% !important;
            height: auto !important;
            min-height: 84px !important;
            margin: 0 !important;
            padding: 10px 12px !important;
            border-radius: 8px !important;
        }
        html body #content .page-job.sfjob .job-work-action > a.button > .button-action {
            flex: 1 1 auto;
            font-size: 17px !important;
        }
        html body #content .page-job.sfjob .job-work-action > a.button > .button-price {
            padding: 6px 9px !important;
        }

        /* Le compteur natif reste présent pour les mises à jour de SailorFuku. */
        html body #content .page-job.sfjob .job-salaries-collected {
            position: absolute !important;
            width: 1px !important;
            height: 1px !important;
            overflow: hidden !important;
            clip-path: inset(50%) !important;
            white-space: nowrap !important;
            padding: 0 !important;
            margin: 0 !important;
            border: 0 !important;
            pointer-events: none !important;
        }
        html body #content .page-job.sfjob a.button:focus-visible,
        html body #content .page-job.sfjob .job-promotion-action > button:focus-visible,
        html body #content .page-job.sfjob .job-quit-action > button:focus-visible {
            outline: 2px solid var(--sfj-btn-price) !important;
            outline-offset: 2px;
        }
        .sfjob .sfj-energy,
        .sfjob .sfj-hours,
        .sfjob .sfj-form {
            box-sizing: border-box;
            width: 100%;
            border: 1px solid var(--sfj-line);
            border-radius: 8px;
            padding: 12px;
            margin: 12px 0 !important;
            background: var(--sfj-bg);
            color: var(--sfj-text);
            text-align: left;
        }
        .sfjob .sfj-row {
            display: flex;
            justify-content: space-between;
            align-items: center;
            flex-wrap: wrap;
            gap: 5px 10px;
            font-size: 12px;
            line-height: 1.4;
        }
        .sfjob .sfj-row strong { font-size: 13px; font-weight: 700; }
        .sfjob .sfj-meter {
            height: 7px;
            margin: 8px 0 4px;
            overflow: hidden;
            border-radius: 6px;
            background: #e0e5e4;
        }
        .sfjob .sfj-meter > span {
            display: block;
            height: 100%;
            border-radius: inherit;
            background: var(--sfj-green);
            transition: width 180ms ease;
        }
        .sfjob .sfj-help {
            color: var(--sfj-muted);
            font-size: 11px;
            line-height: 1.5;
            margin-top: 6px;
        }
        .sfjob .sfj-slots {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(16px,1fr));
            gap: 5px;
            margin: 9px 0 6px;
        }
        .sfjob .sfj-slot {
            display: grid;
            place-items: center;
            min-height: 24px;
            border-radius: 4px;
            border: 1px solid var(--sfj-line);
            color: var(--sfj-muted);
            background: var(--sfj-card);
            font-size: 10px;
        }
        .sfjob .sfj-slot.sfj-done {
            color: #fff;
            background: var(--sfj-green);
            border-color: var(--sfj-green);
        }
        .sfjob .sfj-zones {
            position: relative;
            display: grid;
            grid-template-columns: 30fr 42fr 28fr;
            height: 14px;
            gap: 2px;
            border-radius: 4px;
            margin: 14px 5px 5px;
        }
        .sfjob .sfj-zones > span:nth-child(1) { background: #d59a97; border-radius: 4px 0 0 4px; }
        .sfjob .sfj-zones > span:nth-child(2) { background: #a9bfba; }
        .sfjob .sfj-zones > span:nth-child(3) { background: #d4bb80; border-radius: 0 4px 4px 0; }
        .sfjob .sfj-marker {
            position: absolute;
            top: -4px;
            bottom: -4px;
            width: 3px;
            transform: translateX(-50%);
            background: #41392f;
            border: 1px solid #fff;
            border-radius: 3px;
            transition: left 180ms ease;
        }
        .sfjob .sfj-zone-labels {
            display: grid;
            grid-template-columns: 30fr 42fr 28fr;
            gap: 2px;
            font-size: 10px;
            text-align: center;
            color: var(--sfj-muted);
        }
        html body #content .page-job.sfjob .job-rest-actions .action-line {
            display: grid !important;
            grid-template-columns: minmax(62px, auto) minmax(20px, 1fr) 148px !important;
            grid-template-areas: "label meter action" "stat meter action" !important;
            grid-template-rows: auto auto !important;
            gap: 2px 10px !important;
            align-items: center !important;
            align-content: center !important;
            box-sizing: border-box;
            position: relative !important;
            border: 1px solid var(--sfj-line);
            border-radius: 8px;
            background-color: #332e28 !important;
            background-image: linear-gradient(90deg, rgba(27,24,22,.70), rgba(27,24,22,.42)), var(--sfj-rest-image, none) !important;
            background-size: cover !important;
            background-position: center 30% !important;
            background-repeat: no-repeat !important;
            padding: 9px 10px !important;
            margin: 0 0 8px !important;
            min-height: 86px !important;
            height: auto !important;
        }
        /* Illustrations d'origine chargées depuis SailorFuku. */
        .sfjob .job-rest-actions .action-line-hunger { --sfj-rest-image: url("https://m.sailorfuku.com/static/images/background/job-rest/hunger.jpg"); }
        .sfjob .job-rest-actions .action-line-fun { --sfj-rest-image: url("https://m.sailorfuku.com/static/images/background/job-rest/fun.jpg"); }
        .sfjob .job-rest-actions .action-line-hygiene { --sfj-rest-image: url("https://m.sailorfuku.com/static/images/background/job-rest/hygiene.jpg"); }
        html body #content .page-job.sfjob .job-rest-actions .action-line > .action-name,
        html body #content .page-job.sfjob .job-rest-actions .action-line > .action-statistic {
            position: static !important;
            inset: auto !important;
            float: none !important;
            transform: none !important;
            display: block !important;
            box-sizing: border-box !important;
            width: auto !important;
            min-width: 0 !important;
            height: auto !important;
            min-height: 0 !important;
            margin: 0 !important;
            padding: 0 !important;
            text-align: left !important;
            justify-self: start !important;
            color: #fffaf1 !important;
            text-shadow: 0 1px 3px #201c18;
            white-space: nowrap !important;
            line-height: 1.2 !important;
        }
        html body #content .page-job.sfjob .job-rest-actions .action-line > .action-name {
            grid-area: label !important;
            align-self: end !important;
            font-size: 13px !important;
            font-weight: 600 !important;
        }
        html body #content .page-job.sfjob .job-rest-actions .action-line > .action-statistic {
            grid-area: stat !important;
            align-self: start !important;
            font-size: 16px !important;
            font-weight: 600 !important;
        }
        html body #content .page-job.sfjob .job-rest-actions .action-statistic > span {
            position: static !important;
            inset: auto !important;
            display: inline !important;
            float: none !important;
            color: inherit !important;
            font-size: inherit !important;
            line-height: inherit !important;
        }
        html body #content .page-job.sfjob .job-rest-actions .action-line > .sfj-meter {
            grid-area: meter !important;
            position: static !important;
            align-self: center !important;
            box-sizing: border-box;
            width: 100% !important;
            height: 7px !important;
            min-width: 0 !important;
            margin: 0 !important;
            background: rgba(235,245,243,.33);
        }
        html body #content .page-job.sfjob .job-rest-actions .action-line > a.button {
            grid-area: action !important;
            align-self: center !important;
            justify-self: end !important;
            width: 148px !important;
            height: 36px !important;
            min-height: 36px !important;
            margin: 0 !important;
        }
        html body #content .page-job.sfjob .job-rest-actions .action-line > a.button > .button-action {
            flex: 1 1 auto;
        }
        .sfjob .action-line-hunger .sfj-meter > span { background: #4b8177; }
        .sfjob .action-line-fun .sfj-meter > span { background: #b28a47; }
        .sfjob .action-line-hygiene .sfj-meter > span { background: #7084a1; }
        .sfjob .sfj-primes-title {
            font-size: 18px;
            color: var(--sfj-text) !important;
            font-weight: 600;
            margin: 0 0 10px;
        }
        .sfjob[data-sfj-primes="empty"] .job-bounties-open,
        .sfjob[data-sfj-primes="available"] .job-bounties-empty {
            display: none !important;
        }

        /* Habillage purement chromatique des dialogues natifs.
           Pas de modification des dimensions, des paddings, de la police,
           des positions, de l'affichage ou de la structure interne. */
        ${JOB_DIALOG} {
            --sfj-dialog-bg: #fffdf8;
            --sfj-dialog-text: #41392f;
            --sfj-dialog-line: #ded4c5;
            --sfj-dialog-title: #34243f;
            --sfj-dialog-title-text: #fff6ee;
            background-color: var(--sfj-dialog-bg) !important;
            color: var(--sfj-dialog-text) !important;
            border-color: var(--sfj-dialog-line) !important;
            border-radius: 10px !important;
            box-shadow: 0 12px 30px rgba(34,22,44,.20) !important;
        }
        ${JOB_DIALOG} > .ui-dialog-titlebar {
            background: var(--sfj-dialog-title) !important;
            color: var(--sfj-dialog-title-text) !important;
            border-color: var(--sfj-dialog-title) !important;
            border-radius: 8px 8px 0 0 !important;
            box-shadow: none !important;
            text-shadow: none !important;
        }
        ${JOB_DIALOG} > .ui-dialog-titlebar > .ui-dialog-title {
            color: var(--sfj-dialog-title-text) !important;
            text-shadow: none !important;
        }
        ${JOB_DIALOG} > .ui-dialog-titlebar > .ui-dialog-titlebar-close {
            background: #e9e1d3 !important;
            color: #34243f !important;
            border-color: #c9bba8 !important;
            box-shadow: none !important;
        }
        ${JOB_DIALOG} > .ui-dialog-content {
            background-color: var(--sfj-dialog-bg) !important;
            color: var(--sfj-dialog-text) !important;
            border-color: var(--sfj-dialog-line) !important;
        }
        ${JOB_DIALOG} > .ui-dialog-content:not(#dialog-bounty-open),
        ${JOB_DIALOG} .work-message,
        ${JOB_DIALOG} .rest-result {
            color: var(--sfj-dialog-text) !important;
        }
        ${JOB_DIALOG} > .ui-dialog-buttonpane {
            background-color: #f6f2e9 !important;
            color: var(--sfj-dialog-text) !important;
            border-color: var(--sfj-dialog-line) !important;
            border-radius: 0 0 8px 8px !important;
        }
        ${JOB_DIALOG} > .ui-dialog-buttonpane button.ui-button {
            background: var(--sfj-dialog-title) !important;
            color: var(--sfj-dialog-title-text) !important;
            border-color: var(--sfj-dialog-title) !important;
            border-radius: 6px !important;
            box-shadow: none !important;
            text-shadow: none !important;
        }
        ${JOB_DIALOG} > .ui-dialog-buttonpane button.ui-button > .ui-button-text {
            color: inherit !important;
        }
        ${JOB_DIALOG} > .ui-dialog-buttonpane button.ui-button:hover {
            background: #4b3859 !important;
        }
        ${JOB_DIALOG} button:focus-visible {
            outline: 2px solid #a98be8 !important;
            outline-offset: 2px;
        }

        @media (max-width: 790px) {
            .sfjob #tab-work > div:first-child { grid-template-columns: minmax(0,1fr); }
        }
        @media (max-width: 430px) {
            html body #content .page-job.sfjob .job-rest-actions .action-line {
                grid-template-columns: minmax(0, 1fr) max-content !important;
                grid-template-areas: "label action" "stat action" "meter meter" !important;
                grid-template-rows: auto auto auto !important;
                row-gap: 4px !important;
            }
        }
        @media (prefers-reduced-motion: reduce) {
            .sfjob .sfj-meter > span, .sfjob .sfj-marker { transition: none; }
        }
    `;

    if (typeof GM_addStyle === 'function') GM_addStyle(STYLE);
    else {
        const style = document.createElement('style');
        style.textContent = STYLE;
        document.head.appendChild(style);
    }

    const readNumber = value => {
        const text = String(value ?? '').trim().replace(/[\s\u00a0\u202f]/g, '');
        return /^\d+$/.test(text) ? Number(text) : null;
    };
    const clamp = (x, max = 100) => Math.min(max, Math.max(0, x));
    const setText = (node, text) => {
        if (node && node.textContent !== text) node.textContent = text;
    };
    const readNode = node => readNumber(node?.textContent);
    function readFraction(text) {
        const match = String(text || '').match(/(\d+)\s*\/\s*(\d+)/);
        if (!match) return null;
        const done = Number(match[1]);
        const total = Number(match[2]);
        return total > 0 && done >= 0 && done <= total ? {done,total} : null;
    }
    const make = (cls, markup) => {
        const element = document.createElement('div');
        element.className = cls;
        element.innerHTML = markup;
        return element;
    };

    let current = null;

    function getJobView(root) {
        const activeTab = root.querySelector('.menu-tabs .button-tab.tab-active[data-tab-id]')?.dataset.tabId
            || root.querySelector('.page-content-tabs > .tab.tab-active')?.id;
        if (activeTab === 'tab-promotion') return 'promotion';
        if (activeTab === 'tab-quit') return 'quit';
        if (!activeTab || activeTab === 'tab-work' || activeTab === 'tab-bounties') return 'main';
        // Laisser les autres onglets éventuels au mécanisme natif.
        return 'native';
    }

    function attach(root) {
        const work = root.querySelector('#tab-work .job-work');
        const rest = root.querySelector('#tab-work .job-rest');
        const primeCard = root.querySelector('#tab-bounties > .card');
        const restActions = rest?.querySelector('.job-rest-actions');
        const worked = work?.querySelector('.job-salaries-collected');
        if (!work || !rest || !restActions || !worked || !primeCard) return null;

        root.classList.add('sfjob');
        const efficiencyTitle = rest.querySelector('.job-title');
        if (efficiencyTitle) {
            for (const child of efficiencyTitle.childNodes) {
                if (child.nodeType === 3 && /Efficacité\s*:/i.test(child.nodeValue || '')) {
                    child.nodeValue = child.nodeValue.replace(/Efficacité\s*:/i, 'Efficacité');
                }
            }
        }

        const energy = make('sfj-energy', `
            <div class="sfj-row"><strong>Énergie</strong><strong data-sfj-energy-value>—</strong></div>
            <div class="sfj-meter" role="progressbar" aria-label="Énergie"><span></span></div>
            <div class="sfj-help" data-sfj-energy-time></div>
        `);
        const hours = make('sfj-hours', `
            <div class="sfj-row"><strong>Heures du jour</strong><strong data-sfj-hours-value>—</strong></div>
            <div class="sfj-slots" aria-label="Heures effectuées"></div>
            <div class="sfj-help" data-sfj-hours-help></div>
        `);
        const form = make('sfj-form', `
            <div class="sfj-row"><strong>Forme générale : <span data-sfj-form-value>—</span></strong></div>
            <div class="sfj-zones" role="meter" aria-label="Forme générale" aria-valuemin="0" aria-valuemax="100">
                <span></span><span></span><span></span><i class="sfj-marker" hidden></i>
            </div>
            <div class="sfj-zone-labels"><span>Risque d'échec</span><span>Salaire</span><span>Primes possibles</span></div>
            <div class="sfj-help" data-sfj-form-help></div>
        `);
        const title = document.createElement('h3');
        title.className = 'sfj-primes-title';
        title.textContent = 'Primes surprises';

        const action = work.querySelector('.job-work-action');
        if (action) action.before(energy);
        else work.appendChild(energy);
        worked.after(hours);
        restActions.before(form);
        primeCard.prepend(title);

        const meters = {};
        for (const kind of ['hunger','fun','hygiene']) {
            const line = restActions.querySelector('.action-line-' + kind);
            const number = line?.querySelector('#work-statistic-' + kind);
            if (!line || !number) continue;
            const meter = make('sfj-meter', '<span></span>');
            meter.setAttribute('role','progressbar');
            meter.setAttribute('aria-label', line.querySelector('.action-name')?.textContent.trim() || kind);
            meter.setAttribute('aria-valuemin','0');
            meter.setAttribute('aria-valuemax','100');
            const button = line.querySelector('a.job-button-rest');
            if (button) button.before(meter);
            else line.appendChild(meter);
            meters[kind] = meter;
        }

        // Les onglets natifs ne sont ni remplacés ni interceptés.
        // On fait simplement défiler la page vers la section choisie.
        const tabMenu = root.querySelector('.menu-tabs');
        const onTabClick = event => {
            const tab = event.target.closest('.button-tab[data-tab-id]');
            const id = tab?.dataset.tabId;
            if (!id) return;
            requestAnimationFrame(() => {
                root.dataset.sfjView = getJobView(root);
                if (id === 'tab-bounties') root.querySelector('#tab-bounties')?.scrollIntoView({block:'start'});
                else if (id === 'tab-work') root.querySelector('#tab-work')?.scrollIntoView({block:'start'});
            });
        };
        tabMenu?.addEventListener('click', onTabClick);
        return {root,work,rest,primeCard,energy,hours,form,meters,tabMenu,onTabClick,last:''};
    }

    function updateMeter(meter, value, max) {
        if (!meter) return;
        const bar = meter.querySelector('span');
        if (value === null || !Number.isFinite(max) || max <= 0) {
            meter.removeAttribute('aria-valuenow');
            bar.style.width = '0%';
            return;
        }
        meter.setAttribute('aria-valuemin','0');
        meter.setAttribute('aria-valuemax',String(max));
        meter.setAttribute('aria-valuenow',String(clamp(value,max)));
        bar.style.width = (clamp(value,max)/max*100) + '%';
    }

    function update(state) {
        const {root,energy,hours,form,meters} = state;
        const energyBox = document.querySelector('#box_energy .energy-value');
        const energyFraction = readFraction(energyBox?.textContent);
        const energyTimer = document.querySelector('#box_energy .energy-timer')?.textContent.trim() || '';
        const worked = readFraction(root.querySelector('#tab-work .job-salaries-collected')?.textContent);
        const values = {};
        for (const kind of ['hunger','fun','hygiene']) {
            const number = readNode(root.querySelector('#work-statistic-' + kind));
            values[kind] = number !== null && number <= 100 ? number : null;
        }
        const risk = readNumber(root.querySelector('.job-work-action [data-fail-risk]')?.getAttribute('data-fail-risk'));
        const count = readNode(root.querySelector('.menu-tabs .job-bounties-count') || root.querySelector('.job-bounties-count'));
        const view = getJobView(root);
        const nativeForm = root.querySelector('#tab-work .job-rest .job-form-rate')?.textContent.trim() || '';
        const formLabel = nativeForm.replace(/\s*(?:\(\s*\d+(?:[.,]\d+)?\s*%\s*\)|[·–—-]?\s*\d+(?:[.,]\d+)?\s*%)\s*$/, '').trim();
        const snapshot = JSON.stringify([energyFraction,energyTimer,worked,values,risk,count,view,formLabel]);
        root.dataset.sfjView = view;
        const workTab = root.querySelector('.menu-tabs .button-tab[data-tab-id="tab-work"]');
        setText(workTab, 'Travail et primes surprises' + (count === null ? '' : ' (' + count + ')'));
        if (state.last === snapshot) return;
        state.last = snapshot;

        setText(energy.querySelector('[data-sfj-energy-value]'), energyFraction ? energyFraction.done + ' / ' + energyFraction.total : '—');
        updateMeter(energy.querySelector('.sfj-meter'), energyFraction?.done ?? null, energyFraction?.total ?? 0);
        setText(energy.querySelector('[data-sfj-energy-time]'),
            energyFraction && energyFraction.done === energyFraction.total ? 'Énergie pleine.' :
            energyTimer ? 'Prochain point : ' + energyTimer : '');

        setText(hours.querySelector('[data-sfj-hours-value]'), worked ? worked.done + ' / ' + worked.total : '—');
        const slots = hours.querySelector('.sfj-slots');
        slots.replaceChildren();
        if (worked && worked.total <= 50) {
            for (let i=0;i<worked.total;i++) {
                const slot = document.createElement('span');
                const completed = i < worked.done;
                slot.className = 'sfj-slot' + (completed ? ' sfj-done' : '');
                slot.textContent = String(i+1);
                slot.title = completed ? 'Heure effectuée (résultat non fourni)' : 'Heure restante';
                slot.setAttribute('aria-label', 'Heure ' + (i+1) + ' : ' + slot.title);
                slots.appendChild(slot);
            }
        }
        setText(hours.querySelector('[data-sfj-hours-help]'), worked
            ? (worked.total-worked.done) + ' heure(s) restante(s). Les heures ratées sont également comptées.'
            : 'Le compteur d’heures n’est pas disponible.');

        for (const kind of Object.keys(meters)) updateMeter(meters[kind], values[kind], 100);
        const all = Object.values(values);
        const level = all.every(v => v !== null) ? Math.min(...all) : null;
        const marker = form.querySelector('.sfj-marker');
        const zone = form.querySelector('.sfj-zones');
        marker.hidden = level === null;
        if (level !== null) {
            marker.style.left = level + '%';
            zone.setAttribute('aria-valuenow', String(level));
        } else zone.removeAttribute('aria-valuenow');
        setText(form.querySelector('[data-sfj-form-value]'), formLabel ? formLabel.charAt(0).toLocaleLowerCase('fr-FR') + formLabel.slice(1) : '—');
        let help = 'Le niveau correspond à la plus basse des trois jauges.';
        if (level !== null && level <= 30) {
            help += risk !== null && risk <= 100 && risk > 0 ? ' Risque d’échec affiché par SF : ' + risk + ' %.' : ' Une heure de travail peut échouer.';
        } else if (level !== null && level > 72) {
            help += ' Des primes surprises peuvent être obtenues en travaillant.';
        } else if (level !== null) {
            help += ' Salaire assuré ; pas de prime surprise liée à la forme.';
        }
        setText(form.querySelector('[data-sfj-form-help]'), help);

        root.dataset.sfjPrimes = count === null ? 'unknown' : count > 0 ? 'available' : 'empty';
    }

    function tick() {
        const root = document.querySelector('#content .page-job');
        if (!root || !root.querySelector('#tab-work .job-work')) return;
        if (!current || current.root !== root || !root.contains(current.energy) || !root.contains(current.form)) {
            if (current) {
                current.tabMenu?.removeEventListener('click',current.onTabClick);
                current.root.classList.remove('sfjob');
                for (const selector of ['.sfj-energy','.sfj-hours','.sfj-form','.sfj-meter','.sfj-primes-title']) {
                    current.root.querySelectorAll(selector).forEach(el => el.remove());
                }
            }
            current = attach(root);
        }
        if (current) update(current);
    }

    tick();
    const timer = window.setInterval(tick, 500);
    window.addEventListener('pagehide', event => {
        if (!event.persisted) window.clearInterval(timer);
    });
})();
