// Native MathML generated from the LaTeX annotations; no external renderer.
const mathMarkup = {
  H: '<math display="inline" xmlns="http://www.w3.org/1998/Math/MathML"><semantics><mi>H</mi><annotation encoding="application/x-tex">H</annotation></semantics></math>',
  d: '<math display="inline" xmlns="http://www.w3.org/1998/Math/MathML"><semantics><mi>d</mi><annotation encoding="application/x-tex">d</annotation></semantics></math>',
  T: '<math display="inline" xmlns="http://www.w3.org/1998/Math/MathML"><semantics><mi>T</mi><annotation encoding="application/x-tex">T</annotation></semantics></math>',
  app: '<math display="inline" xmlns="http://www.w3.org/1998/Math/MathML"><semantics><msub><mi>T</mi><mrow><mi mathvariant="normal">a</mi><mi mathvariant="normal">p</mi><mi mathvariant="normal">p</mi></mrow></msub><annotation encoding="application/x-tex">T_{\\mathrm{app}}</annotation></semantics></math>',
  vi: '<math display="inline" xmlns="http://www.w3.org/1998/Math/MathML"><semantics><msub><mi>V</mi><mi>i</mi></msub><annotation encoding="application/x-tex">V_i</annotation></semantics></math>',
  a: '<math display="inline" xmlns="http://www.w3.org/1998/Math/MathML"><semantics><mfrac><mi>d</mi><mrow><mi>g</mi><msup><mi>T</mi><mn>2</mn></msup></mrow></mfrac><annotation encoding="application/x-tex">\\frac{d}{gT^2}</annotation></semantics></math>',
  b: '<math display="inline" xmlns="http://www.w3.org/1998/Math/MathML"><semantics><mfrac><msub><mi>V</mi><mi>i</mi></msub><mrow><mi>g</mi><mi>T</mi></mrow></mfrac><annotation encoding="application/x-tex">\\frac{V_i}{gT}</annotation></semantics></math>',
  r: '<math display="inline" xmlns="http://www.w3.org/1998/Math/MathML"><semantics><mfrac><msub><mi>T</mi><mrow><mi mathvariant="normal">a</mi><mi mathvariant="normal">p</mi><mi mathvariant="normal">p</mi></mrow></msub><mi>T</mi></mfrac><annotation encoding="application/x-tex">\\frac{T_{\\mathrm{app}}}{T}</annotation></semantics></math>',
  x: '<math display="inline" xmlns="http://www.w3.org/1998/Math/MathML"><semantics><mfrac><mi>d</mi><mrow><mi>g</mi><msubsup><mi>T</mi><mrow><mi mathvariant="normal">a</mi><mi mathvariant="normal">p</mi><mi mathvariant="normal">p</mi></mrow><mn>2</mn></msubsup></mrow></mfrac><annotation encoding="application/x-tex">\\frac{d}{gT_{\\mathrm{app}}^2}</annotation></semantics></math>',
  y: '<math display="inline" xmlns="http://www.w3.org/1998/Math/MathML"><semantics><mfrac><mi>H</mi><mrow><mi>g</mi><msubsup><mi>T</mi><mrow><mi mathvariant="normal">a</mi><mi mathvariant="normal">p</mi><mi mathvariant="normal">p</mi></mrow><mn>2</mn></msubsup></mrow></mfrac><annotation encoding="application/x-tex">\\frac{H}{gT_{\\mathrm{app}}^2}</annotation></semantics></math>',
  hb: '<math display="inline" xmlns="http://www.w3.org/1998/Math/MathML"><semantics><mfrac><mi>H</mi><msub><mi>H</mi><mi>b</mi></msub></mfrac><annotation encoding="application/x-tex">\\frac{H}{H_b}</annotation></semantics></math>',
  equal:
    '<math display="inline" xmlns="http://www.w3.org/1998/Math/MathML"><semantics><mrow><msub><mi>T</mi><mrow><mi mathvariant="normal">a</mi><mi mathvariant="normal">p</mi><mi mathvariant="normal">p</mi></mrow></msub><mo>=</mo><mi>T</mi></mrow><annotation encoding="application/x-tex">T_{\\mathrm{app}}=T</annotation></semantics></math>',
  shallow:
    '<math display="inline" xmlns="http://www.w3.org/1998/Math/MathML"><semantics><mrow><mfrac><mi>d</mi><mrow><mi>g</mi><msubsup><mi>T</mi><mrow><mi mathvariant="normal">a</mi><mi mathvariant="normal">p</mi><mi mathvariant="normal">p</mi></mrow><mn>2</mn></msubsup></mrow></mfrac><mo>&lt;</mo><mn>0.003</mn></mrow><annotation encoding="application/x-tex">\\frac{d}{gT_{\\mathrm{app}}^2}&lt;0.003</annotation></semantics></math>',
  near: '<math display="inline" xmlns="http://www.w3.org/1998/Math/MathML"><semantics><mrow><mfrac><mi>H</mi><msub><mi>H</mi><mi>b</mi></msub></mfrac><mo>&gt;</mo><mn>0.9</mn></mrow><annotation encoding="application/x-tex">\\frac{H}{H_b}&gt;0.9</annotation></semantics></math>',
  m: '<math display="inline" xmlns="http://www.w3.org/1998/Math/MathML"><semantics><mi mathvariant="normal">m</mi><annotation encoding="application/x-tex">\\mathrm{m}</annotation></semantics></math>',
  s: '<math display="inline" xmlns="http://www.w3.org/1998/Math/MathML"><semantics><mi mathvariant="normal">s</mi><annotation encoding="application/x-tex">\\mathrm{s}</annotation></semantics></math>',
  speed:
    '<math display="inline" xmlns="http://www.w3.org/1998/Math/MathML"><semantics><mrow><mi mathvariant="normal">m</mi><mi mathvariant="normal">/</mi><mi mathvariant="normal">s</mi></mrow><annotation encoding="application/x-tex">\\mathrm{m/s}</annotation></semantics></math>',
};
function typeset(root = document) {
  for (const node of root.querySelectorAll('[data-math]')) {
    const html = mathMarkup[node.dataset.math];
    if (html) node.innerHTML = html;
  }
}
