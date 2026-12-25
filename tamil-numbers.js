// Numbers to Tamil words, in Tamil script and English transliteration.
// Original tool by T. Rajkumar (2013). Works in the browser and in Node.
(function (root) {
  'use strict';

  const MAX_DIGITS = 15;             // modern (lakh / crore) system
  const MAX_TRADITIONAL_DIGITS = 10; // arpudham / nigarpudham system
  const TAMIL_DIGITS = '௦௧௨௩௪௫௬௭௮௯';

  const words = (s) => s.split(' ');

  const LANG = {
    ta: {
      ones: words('சுழியம் ஒன்று இரண்டு மூன்று நான்கு ஐந்து ஆறு ஏழு எட்டு ஒன்பது பத்து பதினொன்று பன்னிரண்டு பதிமூன்று பதினான்கு பதினைந்து பதினாறு பதினேழு பதினெட்டு பத்தொன்பது'),
      tens: ['', '', ...words('இருபது முப்பது நாற்பது ஐம்பது அறுபது எழுபது எண்பது தொண்ணூறு')],
      tensJoin: ['', '', ...words('இருபத்தி முப்பத்தி நாற்பத்தி ஐம்பத்தி அறுபத்தி எழுபத்தி எண்பத்தி தொண்ணூற்றி')],
      hundreds: ['', ...words('நூறு இருநூறு முன்னூறு நாநூறு ஐநூறு அறுநூறு எழுநூறு எண்ணூறு தொள்ளாயிரம்')],
      hundredsJoin: ['', ...words('நூற்றி இருநூற்றி முன்னூற்று நாநூற்று ஐநூற்று அறுநூற்று எழுநூற்று எண்ணூற்று தொள்ளாயிரத்து')],
      oneThousand: 'ஓர் ஆயிரம்', thousand: 'ஆயிரம்', thousandJoin: 'ஆயிரத்தி',
      one: 'ஒரு', lakh: 'இலட்சம்', lakhJoin: 'இலட்சத்தி',
      crore: 'கோடி', croreJoin: 'கோடியே',
      oneBig: 'ஓர்', arpudham: 'அற்புதம்', nigarpudham: 'நிகர்ப்புதம்'
    },
    en: {
      ones: words('suliyam onru irandu moondru naangu aintu aaru elu ettu onpadhu patthu pathinondru pannirendu pathimoondru pathinaangu pathinainthu pathinaaru pathinelu pathinettu pathonpadhu'),
      tens: ['', '', ...words('irubadhu muppadhu naarpadhu aimbadhu arupadhu elupadhu enpadhu thonnooru')],
      tensJoin: ['', '', ...words('irubathi muppathi naarpathi aimbathi arubathi elubathi enbathi thonnootri')],
      hundreds: ['', ...words('nooru irunooru munnooru naanooru ainooru arunooru elunooru ennooru thollaayiram')],
      hundredsJoin: ['', ...words('nootri irunootri munnootru naanootru ainootru arunootru elunootru ennootru thollaayirathu')],
      oneThousand: 'or aayiram', thousand: 'aayiram', thousandJoin: 'aayirathi',
      one: 'oru', lakh: 'latcham', lakhJoin: 'latchathi',
      crore: 'kodi', croreJoin: 'kodiyae',
      oneBig: 'or', arpudham: 'arpudham', nigarpudham: 'nigarpudham'
    }
  };

  // Each helper takes n > 0 and returns a list of words.
  function below100(n, L) {
    if (n < 20) return [L.ones[n]];
    const t = Math.floor(n / 10), u = n % 10;
    return u ? [L.tensJoin[t], L.ones[u]] : [L.tens[t]];
  }

  function below1000(n, L) {
    const h = Math.floor(n / 100), r = n % 100;
    if (!h) return below100(r, L);
    return r ? [L.hundredsJoin[h], ...below100(r, L)] : [L.hundreds[h]];
  }

  // Indian grouping: crore (10^7), lakh (10^5), thousand, then the rest.
  function modern(n, L) {
    const out = [];
    const crore = Math.floor(n / 1e7); n %= 1e7;
    if (crore) {
      out.push(...(crore === 1 ? [L.one] : modern(crore, L)), n ? L.croreJoin : L.crore);
    }
    const lakh = Math.floor(n / 1e5); n %= 1e5;
    if (lakh) {
      out.push(...(lakh === 1 ? [L.one] : below100(lakh, L)), n ? L.lakhJoin : L.lakh);
    }
    const thousand = Math.floor(n / 1000); n %= 1000;
    if (thousand) {
      if (thousand > 1) out.push(...below100(thousand, L));
      out.push(n ? L.thousandJoin : L.thousand);
    }
    if (n) out.push(...below1000(n, L));
    return out;
  }

  // As in the 2013 tool: arpudham = 10^8, nigarpudham = 10^9.
  function traditional(n, L) {
    const out = [];
    for (const [value, name] of [[1e9, L.nigarpudham], [1e8, L.arpudham]]) {
      const d = Math.floor(n / value); n %= value;
      if (d) out.push(d === 1 ? L.oneBig : L.ones[d], name);
    }
    if (n) out.push(...modern(n, L));
    return out;
  }

  // Accepts 0-9 or Tamil digits, with optional commas and spaces.
  // Returns a plain digit string; throws an Error with a readable message.
  function parse(input) {
    const text = String(input)
      .replace(/[௦-௯]/g, (c) => TAMIL_DIGITS.indexOf(c))
      .replace(/[,\s]/g, '');
    if (!text) throw new Error('Please enter a number.');
    if (!/^\d+$/.test(text)) {
      throw new Error('Only whole, non-negative numbers are supported.');
    }
    const digits = text.replace(/^0+(?=\d)/, '');
    if (digits.length > MAX_DIGITS) {
      throw new Error(`Numbers up to ${MAX_DIGITS} digits are supported.`);
    }
    return digits;
  }

  function convert(input, options = {}) {
    const digits = parse(input);
    const useTraditional = options.system === 'traditional';
    if (useTraditional && digits.length > MAX_TRADITIONAL_DIGITS) {
      throw new Error(`The traditional system supports up to ${MAX_TRADITIONAL_DIGITS} digits.`);
    }
    const n = Number(digits);
    const say = (L) => (n === 0 ? [L.ones[0]]
      : n === 1000 ? [L.oneThousand]
      : (useTraditional ? traditional : modern)(n, L)).join(' ');

    return {
      digits,
      grouped: digits.replace(/\B(?=(\d\d)*\d{3}$)/g, ','),
      tamilNumerals: digits.replace(/\d/g, (d) => TAMIL_DIGITS[d]),
      tamil: say(LANG.ta),
      english: say(LANG.en).replace(/\b[a-z]/g, (c) => c.toUpperCase())
    };
  }

  const api = { convert, MAX_DIGITS, MAX_TRADITIONAL_DIGITS };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.TamilNumbers = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
