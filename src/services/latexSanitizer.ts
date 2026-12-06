/**
 * Utility to convert LaTeX syntax into clean, crystal-clear readable plain text.
 * Strictly eliminates $, $$, \frac, \times, \mu, \sigma, etc., replacing them with
 * standard human-readable mathematical notations.
 */

export function cleanLatexToPlainText(input: string): string {
  if (!input) return '';
  let str = String(input);

  // 1. Remove display math and inline math delimiters
  str = str.replace(/\$\$([\s\S]*?)\$\$/g, '$1');
  str = str.replace(/\$([^\$]+?)\$/g, '$1');
  str = str.replace(/\\\[([\s\S]*?)\\\]/g, '$1');
  str = str.replace(/\\\(([\s\S]*?)\\\)/g, '$1');

  // 2. Fractions: \frac{a}{b} and \dfrac{a}{b} -> (a) / b or (a) / (b)
  for (let iter = 0; iter < 4; iter++) {
    str = str.replace(/\\(?:d?frac)\{([^{}]+)\}\{([a-zA-Z0-9_μσµ\\ ]+)\}/g, '($1) / $2');
    str = str.replace(/\\(?:d?frac)\{([^{}]+)\}\{([^{}]+)\}/g, '($1) / ($2)');
  }

  // 3. Roots: \sqrt[n]{x} -> racine_n(x), \sqrt{x} -> racine(x)
  str = str.replace(/\\sqrt\[(.*?)\]\{([^{}]+)\}/g, 'racine_$1($2)');
  str = str.replace(/\\sqrt\{([^{}]+)\}/g, 'racine($1)');

  // 4. Binomial coefficients: \binom{n}{k} -> C(n, k)
  str = str.replace(/\\binom\{([^{}]+)\}\{([^{}]+)\}/g, 'C($1, $2)');

  // 5. Greek letters to readable Unicode or plain names
  str = str.replace(/\\mu\b/g, 'μ');
  str = str.replace(/\\sigma\b/g, 'σ');
  str = str.replace(/\\alpha\b/g, 'alpha');
  str = str.replace(/\\beta\b/g, 'beta');
  str = str.replace(/\\gamma\b/g, 'gamma');
  str = str.replace(/\\delta\b/g, 'delta');
  str = str.replace(/\\epsilon\b/g, 'epsilon');
  str = str.replace(/\\theta\b/g, 'theta');
  str = str.replace(/\\lambda\b/g, 'lambda');
  str = str.replace(/\\pi\b/g, 'pi');
  str = str.replace(/\\omega\b/g, 'omega');
  str = str.replace(/\\rho\b/g, 'rho');
  str = str.replace(/\\tau\b/g, 'tau');
  str = str.replace(/\\phi\b/g, 'phi');
  str = str.replace(/\\Delta\b/g, 'Delta');
  str = str.replace(/\\Sigma\b/g, 'Somme');
  str = str.replace(/\\Omega\b/g, 'Omega');

  // 6. Operators and Relations
  str = str.replace(/\\times\b/g, ' * ');
  str = str.replace(/\\cdot\b/g, ' * ');
  str = str.replace(/\\div\b/g, ' / ');
  str = str.replace(/\\pm\b/g, '±');
  str = str.replace(/\\mp\b/g, '∓');
  str = str.replace(/\\le\b|\\leq\b/g, '<=');
  str = str.replace(/\\ge\b|\\geq\b/g, '>=');
  str = str.replace(/\\ne\b|\\neq\b/g, '!=');
  str = str.replace(/\\approx\b/g, '≈');
  str = str.replace(/\\equiv\b/g, '≡');
  str = str.replace(/\\sim\b/g, '~');
  str = str.replace(/\\to\b|\\rightarrow\b/g, ' -> ');
  str = str.replace(/\\Leftarrow\b/g, ' <= ');
  str = str.replace(/\\Rightarrow\b/g, ' => ');
  str = str.replace(/\\Leftrightarrow\b/g, ' <=> ');
  str = str.replace(/\\in\b/g, ' appartient à ');
  str = str.replace(/\\notin\b/g, ' n\'appartient pas à ');
  str = str.replace(/\\subset\b/g, ' inclus dans ');
  str = str.replace(/\\cup\b/g, ' union ');
  str = str.replace(/\\cap\b/g, ' inter ');
  str = str.replace(/\\forall\b/g, 'pour tout ');
  str = str.replace(/\\exists\b/g, 'il existe ');
  str = str.replace(/\\infty\b/g, 'infini');

  // 7. Calculus & Functions
  str = str.replace(/\\int_\{([^{}]+)\}\^\{([^{}]+)\}/g, 'intégrale de $1 à $2 de ');
  str = str.replace(/\\int\b/g, 'intégrale de ');
  str = str.replace(/\\sum_\{([^{}]+)\}\^\{([^{}]+)\}/g, 'somme de $1 à $2 de ');
  str = str.replace(/\\sum\b/g, 'somme de ');
  str = str.replace(/\\prod_\{([^{}]+)\}\^\{([^{}]+)\}/g, 'produit de $1 à $2 de ');
  str = str.replace(/\\lim_\{([^{}]+)\}/g, 'limite ($1) ');
  str = str.replace(/\\lim\b/g, 'limite ');
  str = str.replace(/\\ln\b/g, 'ln');
  str = str.replace(/\\log\b/g, 'log');
  str = str.replace(/\\exp\b/g, 'exp');
  str = str.replace(/\\cos\b/g, 'cos');
  str = str.replace(/\\sin\b/g, 'sin');
  str = str.replace(/\\tan\b/g, 'tan');

  // 8. Formatting wrappers: \text{...}, \mathrm{...}, \mathbf{...}, etc.
  str = str.replace(/\\(?:text|mathrm|mathbf|mathit|textbf|textit|underline|overline|widehat|bar|operatorname)\{([^{}]+)\}/g, '$1');

  // 9. Delimiters cleanup: \left(, \right), \big, etc.
  str = str.replace(/\\left[\(\[\{\|\.]/g, '');
  str = str.replace(/\\right[\)\]\}\|\.]/g, '');
  str = str.replace(/\\[bB]ig[glr]?/g, '');

  // 10. Superscripts and Subscripts
  str = str.replace(/\^\{([^{}]+)\}/g, '^$1');
  str = str.replace(/_\{([^{}]+)\}/g, '_$1');

  // 11. Clean LaTeX spacing commands (\,, \;, \quad, \qquad, \!)
  str = str.replace(/\\(?:quad|qquad|,|;|!|\s)/g, ' ');

  // 12. Unescape escaped characters like \{ \} \% \& \_
  str = str.replace(/\\([%&_{}#])/g, '$1');

  // 13. Remove any lingering lonely backslashes before plain words
  str = str.replace(/\\([a-zA-Z]+)/g, '$1');

  // 14. Clean multiple spaces
  str = str.replace(/[ \t]{2,}/g, ' ');

  return str.trim();
}

/**
 * Specifically converts symbols to safe WinAnsi compatible characters for PDF-lib Helvetica font.
 * Ensures pdf-lib never throws "WinAnsi cannot encode" error.
 */
export function sanitizeForPdfWinAnsi(input: string): string {
  if (!input) return '';
  let str = cleanLatexToPlainText(input);

  // Map non-WinAnsi mathematical characters to standard readable ASCII/WinAnsi
  str = str.replace(/μ/g, 'µ'); // U+03BC to WinAnsi micro sign 0x00B5
  str = str.replace(/σ/g, 'sigma');
  str = str.replace(/α/g, 'alpha');
  str = str.replace(/β/g, 'beta');
  str = str.replace(/γ/g, 'gamma');
  str = str.replace(/θ/g, 'theta');
  str = str.replace(/λ/g, 'lambda');
  str = str.replace(/π/g, 'pi');
  str = str.replace(/ω/g, 'omega');
  str = str.replace(/Δ/g, 'Delta');
  str = str.replace(/Σ/g, 'Somme');
  str = str.replace(/≤/g, '<=');
  str = str.replace(/≥/g, '>=');
  str = str.replace(/≠/g, '!=');
  str = str.replace(/≈/g, '~=');
  str = str.replace(/≡/g, '===');
  str = str.replace(/±/g, '+/-');
  str = str.replace(/∓/g, '-/+');
  str = str.replace(/→/g, '->');
  str = str.replace(/←/g, '<-');
  str = str.replace(/⇒/g, '=>');
  str = str.replace(/⇔/g, '<=>');
  str = str.replace(/∈/g, ' dans ');
  str = str.replace(/∉/g, ' hors de ');
  str = str.replace(/∞/g, 'infini');
  str = str.replace(/×/g, '*');
  str = str.replace(/·/g, '*');
  str = str.replace(/÷/g, '/');
  str = str.replace(/•/g, '-');
  str = str.replace(/’/g, "'");
  str = str.replace(/‘/g, "'");
  str = str.replace(/“/g, '"');
  str = str.replace(/”/g, '"');
  str = str.replace(/–/g, '-');
  str = str.replace(/—/g, '-');
  str = str.replace(/…/g, '...');
  str = str.replace(/√/g, 'racine');
  str = str.replace(/∫/g, 'integrale');
  str = str.replace(/∑/g, 'somme');
  str = str.replace(/²/g, '^2');
  str = str.replace(/³/g, '^3');

  // Strip any remaining characters outside WinAnsi range (0x20 to 0xFF)
  // Keep standard newlines and tabs
  str = str.replace(/[^\x20-\xFF\n\r\t]/g, '');

  return str;
}
