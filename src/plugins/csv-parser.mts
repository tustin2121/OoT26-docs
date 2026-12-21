import FS from 'node:fs/promises';
import PATH from 'node:path';
import { type LoaderContext } from 'webpack';

export default async function CSVConvert(this:LoaderContext<Record<string,never>>, src:string) {
	if (!this.resourcePath.endsWith('.csv')) return src;
	
	const callback = this.async();
	try {
		const stem = PATH.basename(this.resourcePath, '.csv');
		const outPath = `assets/data/${stem}.json`;
		
		const inData = await FS.readFile(this.resourcePath, { encoding:'utf8' });
		let headers: Array<string> | undefined = undefined;
		const outData = [];
		for (const line of inData.split('\n')) {
			if (line.trim().startsWith('#')) continue;
			if (!line.trim()) continue;
			if (!headers) {
				headers = line.split(',');
				continue;
			}
			const lineData = line.split(','); // Doesn't handle quoted strings correctly
			if (lineData.length !== headers.length) {
				throw new SyntaxError(`Malformed CSV file: rows do not match length!\n${headers.join('|')}\n${lineData.join('|')}`);
			}
			const outLine: Record<string, any> = {};
			for (let i = 0; i < headers.length; i++) {
				outLine[headers[i]] = lineData[i];
			}
			outData.push(outLine);
		}
		console.log(outData);
		// this.emitFile(outPath, JSON.stringify(outData));
		// callback(null, src);
		callback(null, JSON.stringify(outData));
	} catch (ex) {
		callback(ex instanceof Error ? ex : new Error(String(ex)));
	}
	
}
