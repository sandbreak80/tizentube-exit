/*
 * Injected by TizenBrew into each page this module opens. ES5 only (Tizen 3.0 is Chromium 47).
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

    // TizenTube calls new MutationObserver(...).observe(document.body, ...) at top level, before
    // it installs its ad blocker (a JSON.parse hook). TizenBrew runs this script before <body>
    // is parsed, so that call throws, the rest of TizenTube never runs, and ads play. Until the
    // body exists, hold any observe() on a missing node and replay it on document.body. This
    // keeps TizenTube running at the same early moment it normally does (ad blocker in place
    // before YouTube's first data loads, and its load-time setup still waiting for 'load').
    var origObserve = MutationObserver.prototype.observe;
    var held = [];
    MutationObserver.prototype.observe = function (target, options) {
        if (target || document.body) return origObserve.call(this, target || document.body, options);
        held.push([this, options]);
    };
    (function waitForBody() {
        if (!document.body) return setTimeout(waitForBody, 20);
        MutationObserver.prototype.observe = origObserve;
        for (var i = 0; i < held.length; i++) origObserve.call(held[i][0], document.body, held[i][1]);
        held = null;
    })();

    var url = 'https://cdn.jsdelivr.net/npm/@foxreis/tizentube/dist/userScript.js';
    try {
        var xhr = new XMLHttpRequest();
        xhr.open('GET', url, false);   // synchronous, so TizenTube starts as early as it normally does
        xhr.send();
        if (xhr.status !== 200) throw new Error('HTTP ' + xhr.status);
        (0, eval)(xhr.responseText);
    } catch (e) {
        // TizenBrew evaluates module scripts through the debugger, which swallows exceptions.
        // Match that: log it, never block the screen with an alert.
        if (window.console) console.error('tizentube-exit: TizenTube threw', e);
    }
})();
