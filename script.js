(function () {
    var cfg = window.SITE || {};
    var base = 'https://github.com/' + cfg.githubUser + '/' + cfg.githubRepo + '/releases/download/';
    var NAMES = { win: 'Windows', mac: 'macOS', linux: 'Linux' }, ORDER = ['win', 'mac', 'linux'];
    var links = document.querySelectorAll('[data-download]');
    var hero = document.getElementById('hero-dl');
    var meta = document.getElementById('rel-meta');
    var other = document.getElementById('other-os');
    var list = document.getElementById('list');
    function setLinks(u) { for (var i = 0; i < links.length; i++) links[i].href = u; }
    function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
    function filesOf(x) { return x.files || (x.file ? { win: x.file } : {}); }
    function url(x, f) { return base + encodeURIComponent(x.tag || ('v' + x.version)) + '/' + encodeURIComponent(f); }
    function fmtDate(d) { var x = new Date(d); return isNaN(x) ? '' : x.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }); }
    function detect() {
        var ua = navigator.userAgent || '';
        if (/Android|iPhone|iPad|iPod/i.test(ua)) return '';
        if (/Windows/i.test(ua)) return 'win';
        if (/Mac/i.test(ua)) return 'mac';
        if (/Linux|X11|CrOS/i.test(ua)) return 'linux';
        return '';
    }
    setLinks('./#install');
    var shows = document.querySelectorAll('.show');
    if ('IntersectionObserver' in window) {
        var io = new IntersectionObserver(function (es) { es.forEach(function (e) { e.target.classList.toggle('in', e.isIntersecting); }); }, { threshold: 0.25 });
        for (var si = 0; si < shows.length; si++) io.observe(shows[si]);
    } else { for (var sj = 0; sj < shows.length; sj++) shows[sj].classList.add('in'); }
    var yr = document.getElementById('yr'); if (yr) yr.textContent = new Date().getFullYear();

    var burger = document.getElementById('burger'), menu = document.getElementById('menu');
    if (burger && menu) {
        burger.addEventListener('click', function () { var o = menu.classList.toggle('open'); burger.setAttribute('aria-expanded', o); });
        menu.addEventListener('click', function (e) { if (e.target.tagName === 'A') menu.classList.remove('open'); });
    }

    // releases.json lives on this same site (no CORS); the installers are GitHub Release files
    fetch('releases.json?t=' + Date.now(), { cache: 'no-store' })
        .then(function (r) { return r.ok ? r.json() : Promise.reject(); })
        .then(function (d) {
            var rel = (d.releases || []).filter(function (x) { return x && Object.keys(filesOf(x)).length; });
            if (!rel.length) throw 0;
            var top = rel[0], f = filesOf(top), have = ORDER.filter(function (o) { return f[o]; });
            var os = detect(), pick = f[os] ? os : have[0];
            setLinks(url(top, f[pick]));
            if (hero) hero.textContent = 'Download for ' + NAMES[pick];
            var size = top.sizes && top.sizes[pick];
            if (meta) meta.textContent = 'Version ' + top.version + (size ? ' \u00b7 ' + size : '') + ' \u00b7 ' + have.map(function (o) { return NAMES[o]; }).join(' / ') + (os ? '' : ' \u00b7 desktop app (open on a computer)');
            if (other) {
                var rest = have.filter(function (o) { return o !== pick; });
                other.innerHTML = rest.length ? 'Also for: ' + rest.map(function (o) { return '<a href="' + url(top, f[o]) + '">' + NAMES[o] + '</a>'; }).join(' \u00b7 ') : '';
            }
            if (!list) return;
            list.innerHTML = rel.map(function (x, i) {
                var fs = filesOf(x), notes = (x.notes || []).map(function (n) { return '<li>' + esc(n) + '</li>'; }).join('');
                var btns = ORDER.filter(function (o) { return fs[o]; }).map(function (o) {
                    return '<a class="btn small' + (i === 0 ? '' : ' ghost') + '" href="' + url(x, fs[o]) + '">' + NAMES[o] + '</a>';
                }).join('');
                return '<div class="rel"><div><h3>Version ' + esc(x.version) + (i === 0 ? '<span class="tag">Latest</span>' : '') + '</h3>' +
                    (fmtDate(x.date) ? '<div class="sub">' + esc(fmtDate(x.date)) + '</div>' : '') + (notes ? '<ul>' + notes + '</ul>' : '') + '</div>' +
                    '<div class="dl">' + btns + '</div></div>';
            }).join('');
        })
        .catch(function () { if (list) list.innerHTML = '<p class="center" style="color:var(--mut)">Could not load the list. Please try again later.</p>'; });
})();
