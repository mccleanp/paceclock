/*
 * Capability probe for the NovaStar web widget.
 * ES5 only. Runs each check once and reports results through
 * report(key, label, state, text), where state is 'ok', 'bad' or 'wait'.
 * PROBE_CHECKS lists the keys in a fixed order (the order of the dots on the clock).
 * Every check is wrapped so a failure here can never break the clock.
 */
var PROBE_CHECKS = ['es6', 'fetch', 'es', 'ls', 'same', 'offset', 'cors1', 'cors2', 'ws', 'poll'];

function runProbe(report) {

    function safe(fn) {
        try { fn(); } catch (e) { /* never let the probe break the page */ }
    }

    function bust(url) {
        return url + (url.indexOf('?') < 0 ? '?' : '&') + '_=' + new Date().getTime();
    }

    function xhr(method, url, done) {
        var x, finished = false;
        function finish(ok, info) {
            if (finished) return;
            finished = true;
            done(ok, info);
        }
        try {
            x = new XMLHttpRequest();
            x.open(method, bust(url), true);
            x.timeout = 8000;
            x.onreadystatechange = function () {
                if (x.readyState !== 4) return;
                if (x.status >= 200 && x.status < 400) finish(true, x);
                else finish(false, 'status ' + x.status);
            };
            x.send();
        } catch (e) {
            finish(false, 'error');
        }
    }

    var here = location.href.split('#')[0];

    safe(function () {
        var es6 = false;
        try { es6 = new Function('let a = () => 1; return `${a()}` === "1";')(); } catch (e) {}
        report('es6', 'ES6 syntax', es6 ? 'ok' : 'bad', es6 ? 'yes' : 'NO');
    });

    safe(function () {
        var f = typeof fetch !== 'undefined' && typeof Promise !== 'undefined';
        report('fetch', 'Promise + fetch', f ? 'ok' : 'bad', f ? 'yes' : 'NO');
    });

    safe(function () {
        var e = typeof EventSource !== 'undefined';
        report('es', 'EventSource', e ? 'ok' : 'bad', e ? 'yes' : 'NO');
    });

    safe(function () {
        var ls = false;
        try { localStorage.setItem('probe', '1'); ls = localStorage.getItem('probe') === '1'; } catch (e) {}
        report('ls', 'localStorage', ls ? 'ok' : 'bad', ls ? 'yes' : 'NO');
    });

    /* Same-origin XHR, and clock offset from the server's Date header (1s resolution) */
    safe(function () {
        report('same', 'XHR same-origin', 'wait', '...');
        report('offset', 'Clock vs server', 'wait', '...');
        var t0 = new Date().getTime();
        xhr('HEAD', here, function (ok, x) {
            var t1 = new Date().getTime();
            report('same', 'XHR same-origin', ok ? 'ok' : 'bad', ok ? 'yes' : x);
            if (!ok) { report('offset', 'Clock vs server', 'bad', 'n/a'); return; }
            var d = x.getResponseHeader('Date');
            if (!d) { report('offset', 'Clock vs server', 'bad', 'no Date'); return; }
            var off = Math.round(((t0 + t1) / 2 - Date.parse(d)) / 1000);
            report('offset', 'Clock vs server', Math.abs(off) <= 2 ? 'ok' : 'bad',
                (off > 0 ? '+' : '') + off + 's');
        });
    });

    /* Cross-origin XHR (the relay will be on another domain) */
    safe(function () {
        report('cors1', 'XHR cross-origin A', 'wait', '...');
        xhr('GET', 'https://httpbin.org/get', function (ok, x) {
            report('cors1', 'XHR cross-origin A', ok ? 'ok' : 'bad', ok ? 'yes' : x);
        });
    });

    safe(function () {
        report('cors2', 'XHR cross-origin B', 'wait', '...');
        xhr('GET', 'https://api.github.com/zen', function (ok, x) {
            report('cors2', 'XHR cross-origin B', ok ? 'ok' : 'bad', ok ? 'yes' : x);
        });
    });

    safe(function () {
        if (typeof WebSocket === 'undefined') {
            report('ws', 'WebSocket', 'bad', 'NO');
            return;
        }
        report('ws', 'WebSocket', 'wait', '...');
        var done = false;
        function end(state, text) {
            if (done) return;
            done = true;
            report('ws', 'WebSocket', state, text);
        }
        var ws = new WebSocket('wss://echo.websocket.org');
        ws.onopen = function () { end('ok', 'yes'); try { ws.close(); } catch (e) {} };
        ws.onerror = function () { end('bad', 'failed'); };
        setTimeout(function () { end('bad', 'timeout'); try { ws.close(); } catch (e) {} }, 8000);
    });

    /* Sustained polling: 30 requests 2s apart (about 1 minute), like the remote would do */
    safe(function () {
        var okCount = 0, failCount = 0, total = 30;
        report('poll', 'Polling 2s ok/fail', 'wait', '0/0');
        function poll() {
            xhr('HEAD', here, function (ok) {
                if (ok) okCount++; else failCount++;
                var finished = okCount + failCount >= total;
                var state = failCount ? 'bad' : (finished ? 'ok' : 'wait');
                report('poll', 'Polling 2s ok/fail', state, okCount + '/' + failCount);
                if (!finished) setTimeout(poll, 2000);
            });
        }
        poll();
    });
}
