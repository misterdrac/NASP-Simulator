const escape = text => String(text).replace(/[&<>]/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[character]));

function row(parts) {
  const contents = [parts].flat(Infinity).map(part => {
    if (part?.markup) return part.markup;
    return (String(part).match(/\d+(?:[.,]\d+)?|\p{L}+|[^\s]/gu) ?? []).map(token => {
      if (token === 'mod') return '<mo lspace="0.22em" rspace="0.22em">mod</mo>';
      const tag = /^\d/.test(token) ? 'mn' : /^\p{L}/u.test(token) ? 'mi' : 'mo';
      return '<' + tag + '>' + escape(token) + '</' + tag + '>';
    }).join('');
  }).join('');
  return '<mrow>' + contents + '</mrow>';
}

function structure(tag, parts) {
  return { markup: '<' + tag + '>' + parts.map(row).join('') + '</' + tag + '>' };
}

export const fraction = (numerator, denominator) => structure('mfrac', [numerator, denominator]);
export const power = (base, exponent) => structure('msup', [base, exponent]);
export const subscript = (base, index) => structure('msub', [base, index]);
export const root = element => structure('msqrt', [element]);
export const sum = (lower, upper) => structure('munderover', ['∑', lower, upper]);

export function notation(...parts) {
  return '<math class="nasp-math" xmlns="http://www.w3.org/1998/Math/MathML">' + row(parts) + '</math>';
}

export function equation(...parts) {
  return '<div class="math-equation"><math class="nasp-math" xmlns="http://www.w3.org/1998/Math/MathML" display="block">'
    + row(parts) + '</math></div>';
}
