// The red key is deliberately smaller than the yellow one: 14 beside 18, same
// centre line, edges touching. See "Logo" in public/brand/DESIGN.md.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (path) => readFileSync(new URL(`../public/${path}`, import.meta.url), "utf8");

for (const [file, selector] of [["brand/cr.css", ".cr-logo i{"], ["index.html", ".logo i{"]]) {
  test(`${file}: header logo is red 14, yellow 18`, () => {
    const css = read(file);
    const start = css.indexOf(selector);
    assert.notEqual(start, -1, `${selector} not found`);
    const rule = css.slice(start, css.indexOf("}", start));
    assert.match(rule, /width:14px;height:14px/);
    // The yellow key is a shadow of the 14px box, grown 2px on every side.
    assert.match(rule, /box-shadow:16px 0 0 var\([^)]+\),16px 0 0 2px /);
  });
}

test("favicon.svg: red 14, yellow 18, touching, same centre line", () => {
  const keys = [...read("favicon.svg").matchAll(/<rect ([^>]*stroke-width="2")/g)].map(([, a]) => {
    const n = (name) => Number(a.match(new RegExp(`(?:^| )${name}="([^"]+)"`))[1]);
    return { left: n("x") - 1, size: n("width") + 2, tall: n("height") + 2, middle: n("y") + n("height") / 2 };
  });
  assert.equal(keys.length, 2);
  const [red, yellow] = keys;
  assert.deepEqual([red.size, red.tall], [14, 14]);
  assert.deepEqual([yellow.size, yellow.tall], [18, 18]);
  assert.equal(red.left + red.size, yellow.left);
  assert.equal(red.middle, yellow.middle);
});

test("the kit's favicon.svg is the site's favicon.svg", () => {
  assert.equal(read("brand/icons/favicon.svg"), read("favicon.svg"));
});
