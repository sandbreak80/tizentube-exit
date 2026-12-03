/*
 * Injected by TizenBrew into each page this module opens. ES5 only (Tizen 3.0 is Chromium 47).
 * 1. YouTube's own Exit (Back on the home screen, then Exit) calls window.close, which does
 *    nothing inside TizenBrew. Here it goes back to TizenBrew's module list in the same
 *    session instead, so nothing is killed and TizenBrew's services keep running.
 * 2. Then it runs TizenTube's own script, unchanged and always its latest release, once <body>
 *    exists (otherwise TizenTube throws before its ad blocker installs).
 */
(function () {
    'use strict';
    if (window.__tizentubeExit) return;
    window.__tizentubeExit = true;
    if (!/(^|\.)youtube\.com$/.test(location.hostname)) return;   // not TizenBrew's own pages

    // The module list is the first page in this tab's history: TizenBrew opens modules with
    // location.href.
    function backToMenu() {
        if (history.length > 1) history.go(-(history.length - 1));
    }
    window.close = backToMenu;

    // TizenBrew evaluates this as soon as the page's script context exists, before <body> is
    // parsed. TizenTube's bundle calls MutationObserver.observe(document.body) at top level,
    // ahead of its ad blocker (the JSON.parse hook); with no body that throws and the ad blocker
    // never installs. So fetch TizenTube now, but run it only once <body> exists.
    var url = 'https://cdn.jsdelivr.net/npm/@foxreis/tizentube/dist/userScript.js';
    var code = null, ran = false;
    function run() {
        if (ran || code === null || !document.body) return;
        ran = true;
        try {
            (0, eval)(code);
        } catch (e) {
            if (window.console) console.error('tizentube-exit: TizenTube threw', e);
        }
    }
    var xhr = new XMLHttpRequest();
    xhr.open('GET', url, true);
    xhr.onload = function () {
        if (xhr.status !== 200) { if (window.console) console.error('tizentube-exit: HTTP ' + xhr.status); return; }
        code = xhr.responseText;
        run();
    };
    xhr.send();
    if (!document.body) {
        var poll = setInterval(function () { if (document.body) { clearInterval(poll); run(); } }, 20);
        document.addEventListener('DOMContentLoaded', run);
    }
})();
