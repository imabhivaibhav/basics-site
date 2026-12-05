(function () {
    var cfg = window.SITE || {};
    var base = 'https://github.com/' + cfg.githubUser + '/' + cfg.githubRepo + '/releases/download/';
    var links = document.querySelectorAll('[data-download]');
    var meta = document.getElementById('rel-meta');
    var list = document.getElementById('list');
    function setLinks(u) { for (var i = 0; i < links.length; i++) links[i].href = u; }
    function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
    function fileUrl(x) { return base + encodeURIComponent(x.tag || ('v' + x.version)) + '/' + encodeURIComponent(x.file); }
    function fmtDate(d) { var x = new Date(d); return isNaN(x) ? '' : x.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }); }
    setLinks('./#install');
    var yr = document.getElementById('yr'); if (yr) yr.textContent = new Date().getFullYear();

    // mobile menu
    var burger = document.getElementById('burger'), menu = document.getElementById('menu');
    if (burger && menu) {
        burger.addEventListener('click', function () { var o = menu.classList.toggle('open'); burger.setAttribute('aria-expanded', o); });
        menu.addEventListener('click', function (e) { if (e.target.tagName === 'A') menu.classList.remove('open'); });
    }

    // releases.json lives on this same site (no CORS needed); the installers themselves are GitHub Release files
    fetch('releases.json?t=' + Date.now(), { cache: 'no-store' })
        .then(function (r) { return r.ok ? r.json() : Promise.reject(); })
        .then(function (d) {
            var rel = (d.releases || []).filter(function (x) { return x && x.file; });
            if (!rel.length) throw 0;
            setLinks(fileUrl(rel[0]));
            if (meta) meta.textContent = 'Version ' + rel[0].version + (rel[0].size ? ' \u00b7 ' + rel[0].size : '') + ' \u00b7 Windows 10 / 11 (64-bit)';
            if (!list) return;
            list.innerHTML = rel.map(function (x, i) {
                var notes = (x.notes || []).map(function (n) { return '<li>' + esc(n) + '</li>'; }).join('');
                var sub = [fmtDate(x.date), x.size].filter(Boolean).join(' \u00b7 ');
                return '<div class="rel"><div><h3>Version ' + esc(x.version) + (i === 0 ? '<span class="tag">Latest</span>' : '') + '</h3>' +
                    (sub ? '<div class="sub">' + esc(sub) + '</div>' : '') + (notes ? '<ul>' + notes + '</ul>' : '') + '</div>' +
                    '<a class="btn' + (i === 0 ? '' : ' ghost') + ' small" href="' + fileUrl(x) + '">Download</a></div>';
            }).join('');
        })
        .catch(function () { if (list) list.innerHTML = '<p class="center" style="color:var(--mut)">Could not load the list. Please try again later.</p>'; });
})();
