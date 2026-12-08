import FS from 'node:fs/promises';
import PATH from 'node:path';
import { type LoaderContext } from 'webpack';
import { renderMermaid } from '@mermaid-js/mermaid-cli';
import puppeteer, { type Browser } from 'puppeteer'; // peer dependency of mermaid-cli


export default async function MermaidConvert(this:LoaderContext<Record<string,never>>, src:string) {
	if (!this.resourcePath.endsWith('.mmd')) {
		return src;
	}
	
	const callback = this.async();
	let browser: Browser|null = null;
	try {
		const stem = PATH.basename(this.resourcePath, '.mmd');
		const outPath = `assets/mmd/${stem}.png`;
		
		browser = await puppeteer.launch({ 
			args: ['--no-sandbox'],
		});
		const { data } = await renderMermaid(browser, src, 'png', { 
			backgroundColor: 'black', 
			mermaidConfig: {theme:'redux-dark'},
			viewport: {
				width: 0, height: 0,
				deviceScaleFactor: 2,
			}
		});
		// await FS.writeFile(outPath, data);
		this.emitFile(outPath, data as Buffer<ArrayBufferLike>);
		
		callback(null, `export default __webpack_public_path__ + ${outPath};`,);
	} catch (ex) {
		callback(ex instanceof Error ? ex : new Error(String(ex)));
	} finally {
		await browser?.close();
	}
}