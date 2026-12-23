/*! DF18 first-party analytics: no cookies, no storage, no personal data. Pageviews (also
client-side navigation and back/forward-cache restores), engaged time, outbound clicks and custom
events go to /api/m. Custom events: data-analytics="name" on a clickable element, or
window.df18a('name', { key: 'value' }); calls queued in window.df18aq before this script loaded
are replayed. */
;(function (w, d, n) {
  'use strict'
  if (w.df18a || n.webdriver || /bot|crawl|spider|headless/i.test(n.userAgent)) return
  var l = w.location
  var page = null
  var active = 0
  var since = 0
  // Our hosts (df18.co.id and csirt.df18.co.id, from the script tag): links between them are
  // not outbound.
  var s = d.currentScript
  var own = ((s && s.getAttribute('data-hosts')) || '').split(' ').concat(l.host)

  function send(t, data) {
    data.t = t
    data.g = n.globalPrivacyControl ? 1 : 0
    data.w = w.innerWidth
    var body = JSON.stringify(data)
    try {
      if (n.sendBeacon && n.sendBeacon('/api/m', new Blob([body], { type: 'text/plain' }))) return
      fetch('/api/m', { method: 'POST', body: body, keepalive: true, credentials: 'same-origin' })
      // eslint-disable-next-line @typescript-eslint/no-unused-vars -- ES5: the binding is required
    } catch (e) {}
  }

  function visible() {
    return d.visibilityState === 'visible'
  }

  // Engaged time: only while the tab is visible; sent when hidden or when the page changes.
  function engaged() {
    if (page && since) active += Date.now() - since
    since = visible() ? Date.now() : 0
    if (page && active >= 1000) send('e', { p: page, d: active })
    active = 0
  }

  function utm() {
    var q = new URLSearchParams(l.search)
    var map = { s: 'utm_source', m: 'utm_medium', c: 'utm_campaign', t: 'utm_term', n: 'utm_content' }
    var out = {}
    for (var k in map) if (q.get(map[k])) out[k] = q.get(map[k]).slice(0, 100)
    return out
  }

  // `again`: the same page shown anew (restored from the back/forward cache).
  function pageview(again) {
    var path = l.pathname
    if (path === page && !again) return
    var first = page === null
    engaged()
    page = path
    send('p', { p: path, r: first ? d.referrer : '', u: utm() })
  }

  // Next.js navigates with the History API; replaceState with the same path is ignored above.
  ;['pushState', 'replaceState'].forEach(function (name) {
    var original = history[name]
    history[name] = function () {
      var result = original.apply(this, arguments)
      setTimeout(pageview, 0)
      return result
    }
  })
  w.addEventListener('popstate', function () {
    setTimeout(pageview, 0)
  })
  w.addEventListener('pageshow', function (e) {
    if (e.persisted) pageview(true)
  })
  d.addEventListener('visibilitychange', engaged)
  w.addEventListener('pagehide', engaged)

  // Clicks (and middle clicks, which open a new tab) on tagged elements and links to other sites.
  function click(e) {
    if (e.type === 'auxclick' && e.button !== 1) return
    var el = e.target && e.target.closest ? e.target : null
    if (!el) return
    var tagged = el.closest('[data-analytics]')
    if (tagged) send('v', { p: page || l.pathname, n: tagged.getAttribute('data-analytics') })
    var a = el.closest('a[href]')
    // Only scheme, host and path leave the browser: query strings can carry tokens.
    if (a && /^https?:$/.test(a.protocol) && own.indexOf(a.host) < 0)
      send('o', { p: page || l.pathname, h: a.protocol + '//' + a.host + a.pathname })
  }
  d.addEventListener('click', click, true)
  d.addEventListener('auxclick', click, true)

  w.df18a = function (name, props) {
    send('v', { p: page || l.pathname, n: String(name), o: props || undefined })
  }

  pageview()
  var queued = w.df18aq
  w.df18aq = undefined
  if (queued) for (var i = 0; i < queued.length; i++) w.df18a(queued[i][0], queued[i][1])
})(window, document, navigator)
