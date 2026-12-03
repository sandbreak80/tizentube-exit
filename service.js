/*
 * Runs TizenTube's own service (casting from the phone app, on :8085), unchanged and always its
 * latest release. TizenBrew runs module services in one process, so if TizenTube's original
 * module already started it this session, leave that copy alone: a second one would fail to
 * bind :8085 and could take the whole service process (and every other module service) down.
 */
(function () {
    'use strict';
    var net = require('net');
    var https = require('https');
    var URL = 'https://cdn.jsdelivr.net/npm/@foxreis/tizentube/dist/service.js';

    var probe = net.connect({ host: '127.0.0.1', port: 8085 });
    probe.setTimeout(2000);
    probe.on('connect', function () { probe.destroy(); });   // already running
    probe.on('timeout', function () { probe.destroy(); start(); });
    probe.on('error', function () { start(); });

    var started = false;
    var lastError = null;   // kept for debugging; TizenTube's service is optional (casting only)
    function start() {
        if (started) return;
        started = true;
        https.get(URL, function (res) {
            if (res.statusCode !== 200) { res.resume(); return; }
            var body = '';
            res.setEncoding('utf8');
            res.on('data', function (c) { body += c; });
            res.on('end', function () {
                // TizenBrew runs a module's service inside try/catch; do the same, or an error
                // thrown here (outside TizenBrew's try) kills the whole service process, and
                // every module service with it (TV Stats included).
                try { (0, eval)(body); } catch (e) { lastError = String(e && e.stack || e); }
            });
        }).on('error', function () {});
    }
})();
