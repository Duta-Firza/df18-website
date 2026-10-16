import { describe, expect, it } from 'vitest'
import { checkSvg, looksLikeSvg } from './svg'

const ok = (svg: string) => expect(checkSvg(Buffer.from(svg))).toEqual({ ok: true })
const bad = (svg: string, reason?: RegExp) => {
  const result = checkSvg(Buffer.from(svg))
  expect(result.ok).toBe(false)
  if (reason && !result.ok) expect(result.reason).toMatch(reason)
}

describe('checkSvg', () => {
  it('accepts ordinary logos (Illustrator/Inkscape style)', () => {
    ok(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><path d="M0 0h10v10z" fill="#fff"/></svg>',
    )
    ok(`<?xml version="1.0" encoding="UTF-8"?>
<!-- Generator: Adobe Illustrator 27.0.0 -->
<!DOCTYPE svg PUBLIC "-//W3C//DTD SVG 1.1//EN" "http://www.w3.org/Graphics/SVG/1.1/DTD/svg11.dtd">
<svg version="1.1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" x="0px" y="0px"
   viewBox="0 0 100 50" xml:space="preserve">
<style type="text/css">
  .st0{fill:url(#grad);}
  .st1 > g { opacity: .5 }
</style>
<defs><linearGradient id="grad"><stop offset="0" stop-color="#000"/></linearGradient></defs>
<g><path class="st0" d="M0,0h100v50H0z"/><use xlink:href="#grad"/>
<image width="1" height="1" href="data:image/png;base64,iVBORw0KGgo="/>
<text x="1" y="2">A &amp; B &lt; C</text></g>
</svg>
`)
  })

  it('rejects scripts, event handlers and foreignObject', () => {
    bad('<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>', /script/)
    bad('<svg xmlns="http://www.w3.org/2000/svg"><svg:script>alert(1)</svg:script></svg>', /script/)
    bad('<svg xmlns="http://www.w3.org/2000/svg" onload="alert(1)"></svg>', /onload/)
    bad('<svg xmlns="http://www.w3.org/2000/svg"><rect ONCLICK=\'x()\'/></svg>', /event/)
    bad(
      '<svg xmlns="http://www.w3.org/2000/svg"><foreignObject><div/></foreignObject></svg>',
      /foreignObject/,
    )
    bad('<svg xmlns="http://www.w3.org/2000/svg"><handler/></svg>', /handler/)
  })

  it('rejects javascript: and external references, also when encoded', () => {
    bad(
      '<svg xmlns="http://www.w3.org/2000/svg"><a href="javascript:alert(1)"><rect/></a></svg>',
      /javascript/,
    )
    bad(
      '<svg xmlns="http://www.w3.org/2000/svg"><a href="&#106;avascript&#x3a;alert(1)"><rect/></a></svg>',
      /javascript/,
    )
    bad(
      '<svg xmlns="http://www.w3.org/2000/svg"><a href="java\tscript:alert(1)"><rect/></a></svg>',
      /javascript/,
    )
    bad(
      '<svg xmlns="http://www.w3.org/2000/svg"><image href="https://evil.test/x.png"/></svg>',
      /href/,
    )
    bad('<svg xmlns="http://www.w3.org/2000/svg"><use xlink:href="other.svg#a"/></svg>', /href/)
    bad(
      '<svg xmlns="http://www.w3.org/2000/svg"><image href="data:image/svg+xml;base64,PHN2Zz4="/></svg>',
      /href/,
    )
    bad(
      '<svg xmlns="http://www.w3.org/2000/svg"><set attributeName="xlink:href" to="#a"/></svg>',
      /href/,
    )
    bad(
      '<svg xmlns="http://www.w3.org/2000/svg"><style>@import url(https://evil.test/a.css);</style></svg>',
      /CSS/,
    )
    bad(
      '<svg xmlns="http://www.w3.org/2000/svg"><rect style="fill:url(https://evil.test/a)"/></svg>',
      /url/,
    )
  })

  it('rejects malformed documents, entities and non-SVG content', () => {
    bad('<html><body><script>alert(1)</script></body></html>')
    bad('<!DOCTYPE html><svg></svg>')
    bad('<?xml version="1.0"?><!DOCTYPE svg [<!ENTITY x "y">]><svg>&x;</svg>')
    bad('<?xml version="1.0"?><?xml-stylesheet href="https://evil.test/a.css"?><svg></svg>')
    bad('<svg><g></svg>', /tidak sesuai|tidak ditutup/)
    bad('<svg><rect width=10/></svg>', /XML/)
    bad('<svg></svg><svg></svg>', /akar/)
    bad('<svg></svg>trailing text')
    bad('just text')
    expect(checkSvg(Buffer.from([0xc3, 0x28, 0x3c, 0x73])).ok).toBe(false)
  })
})

describe('looksLikeSvg', () => {
  it('sniffs SVG documents', () => {
    expect(
      looksLikeSvg(Buffer.from('<?xml version="1.0"?>\n<svg xmlns="http://www.w3.org/2000/svg"/>')),
    ).toBe(true)
    expect(looksLikeSvg(Buffer.from('  <svg>'))).toBe(true)
    expect(looksLikeSvg(Buffer.from('<html><svg></svg></html>'))).toBe(false)
    expect(looksLikeSvg(Buffer.from('%PDF-1.7'))).toBe(false)
  })
})
