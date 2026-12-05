// One short-lived process per import. The parent enforces file and time limits.
const chunks = [];
for await (const chunk of process.stdin) chunks.push(chunk);
const bytes = Buffer.concat(chunks);
let text;
try {
  if (process.argv[2] === 'docx') {
    const {default:mammoth} = await import('mammoth');
    text = (await mammoth.extractRawText({buffer:bytes})).value;
  } else {
    const {getDocument} = await import('pdfjs-dist/legacy/build/pdf.mjs');
    const pdf = await getDocument({data:new Uint8Array(bytes),isEvalSupported:false,useSystemFonts:false,verbosity:0}).promise;
    const pages = [];
    let length = 0;
    for (let number = 1; number <= pdf.numPages; number++) {
      const page = await pdf.getPage(number);
      const content = await page.getTextContent();
      const body = content.items.map(item => (item.str || '') + (item.hasEOL ? '\n' : ' ')).join('').trim();
      if (body) pages.push('[Page '+number+']\n'+body);
      length += body.length;
      if (length > 80000) break;
      page.cleanup();
    }
    text = pages.join('\n\n');
    await pdf.destroy();
  }
  process.stdout.write('\nOPTRA_RESULT '+JSON.stringify({text:text.slice(0,80001)}));
} catch(error) {
  process.stdout.write('\nOPTRA_RESULT '+JSON.stringify({error:error.code === 'ERR_MODULE_NOT_FOUND' ? 'Install the project dependencies with npm install.' : 'Could not extract text. Check that the file opens and is unprotected.'}));
}
