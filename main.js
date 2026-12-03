/*
 * Injected by TizenBrew at the start of every page this module opens (evaluateScriptOnDocumentStart,
 * so the exit hook is always in place before YouTube's own scripts run, even on the first launch
 * after TizenBrew's service starts). ES5 only (Tizen 3.0 is Chromium 47).
 * 1. YouTube's own Exit (Back on the home screen, then Exit) calls window.close, which does
 *    nothing inside TizenBrew. Here it goes back to TizenBrew's module list in the same
 *    session instead, so nothing is killed and TizenBrew's services keep running.
 * 2. Then it runs TizenTube's own script, unchanged and always its latest release.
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

    var url = 'https://cdn.jsdelivr.net/npm/@foxreis/tizentube/dist/userScript.js';
    try {
        var xhr = new XMLHttpRequest();
        xhr.open('GET', url, false);   // synchronous, so TizenTube starts as early as it normally does
        xhr.send();
        if (xhr.status !== 200) throw new Error('HTTP ' + xhr.status);
        (0, eval)(xhr.responseText);
    } catch (e) {
        // TizenBrew evaluates module scripts through the debugger, which swallows exceptions;
        // TizenTube can throw at startup on Tizen 3.0 (MutationObserver on a node that isn't
        // there yet) after its hooks are in place. Match that: log it, never block with an alert.
        if (window.console) console.error('tizentube-exit: TizenTube threw', e);
    }
})();
