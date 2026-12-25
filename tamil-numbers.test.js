// Run with: node --test
const test = require('node:test');
const assert = require('node:assert');
const { convert } = require('./tamil-numbers.js');

const en = (n, o) => convert(n, o).english;

test('basic values', () => {
  assert.equal(convert(0).tamil, 'சுழியம்');
  assert.equal(convert(12).tamil, 'பன்னிரண்டு');
  assert.equal(en(1000), 'Or Aayiram');
  assert.equal(en(1001), 'Aayirathi Onru');
  assert.equal(en(3000), 'Moondru Aayiram');
});

test('internal zeros (broken in the 2013 version)', () => {
  assert.equal(en(101000), 'Oru Latchathi Aayiram');
  assert.equal(en(1100005), 'Pathinondru Latchathi Aintu');
  assert.equal(en(10100000), 'Oru Kodiyae Oru Latcham');
  assert.equal(en(10001000), 'Oru Kodiyae Aayiram');
  assert.equal(en(200000000), 'Irubadhu Kodi');
});

test('traditional names (2000000000 used to crash)', () => {
  const o = { system: 'traditional' };
  assert.equal(en(200000000, o), 'Irandu Arpudham');
  assert.equal(en(2000000000, o), 'Irandu Nigarpudham');
  assert.throws(() => convert('10000000000', o), /10 digits/);
});

test('input handling', () => {
  assert.equal(convert('1,23,456').digits, '123456');
  assert.equal(convert('௧௨').digits, '12');
  assert.equal(convert('007').tamilNumerals, '௭');
  assert.equal(convert(105).tamilNumerals, '௧௦௫');
  assert.equal(convert('12345678').grouped, '1,23,45,678');
  for (const bad of ['', 'abc', '3.14', '-5', '1'.repeat(16)]) {
    assert.throws(() => convert(bad), Error, bad);
  }
});

test('no gaps or stray spaces across a wide sweep', () => {
  const check = (n) => {
    for (const system of ['modern', 'traditional']) {
      const r = convert(n, { system });
      for (const s of [r.tamil, r.english]) {
        assert.ok(!/undefined|NaN|  |^ | $/.test(s), `${n}: ${s}`);
        if (n) assert.ok(!/சுழியம்|Suliyam/.test(s), `${n}: ${s}`);
      }
    }
  };
  for (let n = 0; n <= 200000; n++) check(n);
  for (let n = 200000; n <= 9999999999; n += 100003) check(n);
});
