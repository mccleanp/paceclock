/*
 * Sends the screen to the clock's new address, but only once that address is
 * known to work: its relay must answer with a valid state. Until then this
 * clock carries on as normal, and it tries again every minute.
 */
(function () {
    var URL_NEW = '{{ move.url }}';
    var FIRST_TRY_MS = 2000;
    var RETRY_MS = 60000;
    var TIMEOUT_MS = 15000;

    function check() {
        var ws = null, done = false, timer;

        function finish(ok) {
            if (done) return;
            done = true;
            clearTimeout(timer);
            try { if (ws) ws.close(); } catch (e) { /* already closed */ }
            /* Set first, so a switch that doesn't happen is tried again. */
            setTimeout(check, RETRY_MS);
            if (ok) window.location.replace(URL_NEW);
        }

        timer = setTimeout(function () { finish(false); }, TIMEOUT_MS);
        try {
            ws = new WebSocket(URL_NEW.replace(/^http/, 'ws') + '/ws');
            ws.onmessage = function (e) {
                var msg = null;
                try { msg = JSON.parse(e.data); } catch (err) { /* not our relay */ }
                finish(!!(msg && msg.type === 'state' && msg.state));
            };
            ws.onerror = ws.onclose = function () { finish(false); };
        } catch (e) {
            finish(false);
        }
    }

    if (URL_NEW && window.WebSocket) setTimeout(check, FIRST_TRY_MS);
})();
