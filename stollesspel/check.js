const fs = require('fs');
const vm = require('vm');
const html = fs.readFileSync('C:/code/stollesspel/index.html','utf8');
const m = html.match(/<script>([\s\S]*?)<\/script>/);
const js = m[1];

try {
  new vm.Script(js);
  console.log('No syntax errors found!');
} catch(e) {
  console.log('Syntax error:', e.message);
  if (e.stack) {
    const match = e.stack.match(/evalmachine.*?:(\d+)/);
    if (match) {
      const lineNum = parseInt(match[1]);
      console.log('At JS line:', lineNum);
      const lines = js.split('\n');
      lines.slice(Math.max(0, lineNum-5), lineNum+3).forEach((l,i) => {
        console.log((lineNum-4+i)+':', l);
      });
    }
  }
}
