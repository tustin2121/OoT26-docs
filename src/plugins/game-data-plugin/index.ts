import PATH from 'node:path';
import FS from 'node:fs/promises';
import FSS from 'node:fs';
import type {LoadContext, Plugin} from '@docusaurus/types';
import _ from 'lodash';
import YAML from 'yamljs';
import { parse as csvParse } from 'csv-parse';

/*
TODO: 
Load up everything in src/data/* into memory, parsing CSVs, 
YAML, and JSON files, and put them into Global Data for use
by the data table pages. This should theoretically make the
data server-side only.
*/

export default function gameDataPlugin(context: LoadContext): Plugin {
  	return {
		name: 'game-data',
		
		async loadContent() {
			const out = {};
			const dataDir = PATH.join(context.siteDir, 'src', 'data');
			for (const entry of await FS.readdir(dataDir, { recursive:true, withFileTypes:true })) {
				if (!entry.isFile()) continue;
				const absPath = PATH.join(entry.parentPath, entry.name);
				const objPath = PATH.relative(dataDir, absPath).split(/[\/\\]/g);
				{
					const p = objPath[objPath.length-1];
					objPath[objPath.length-1] = PATH.basename(p, p.slice(p.lastIndexOf('.')));
				}
				
				let obj = undefined;
				switch (PATH.extname(entry.name)) {
					case '.json':
						obj = JSON.parse(await FS.readFile(absPath, 'utf8'));
						break;
					case '.yml':
						obj = YAML.parse(await FS.readFile(absPath, 'utf8'));
						break;
					case '.csv': {
						obj = [];
						let headers: string[] | undefined;
						const input = FSS.createReadStream(absPath).pipe(csvParse({}));
						for await (const record of input) {
							if (!headers) {
								headers = record;
								continue;
							}
							const row: Record<string, any> = {}
							for (let i = 0; i < headers.length; i++) {
								row[headers[i]] = record[i];
							}
							obj.push(row);
						}
					} break;
					case '.js':
					case '.ts':
						obj = await import(absPath);
						break;
				}
				if (Array.isArray(obj)) {
					const colWidth:Record<string,number> = {};
					for (const entry of obj) {
						for (const key of Object.keys(entry)) {
							colWidth[key] = Math.max(colWidth[key] ?? 0, `${entry[key]}`.length);
						}
					}
					obj = { meta:{ colWidth }, data:obj };
				}
				_.set(out, objPath, obj);
			}
			return out;
		},
		
		async contentLoaded({actions, content}) {
			actions.setGlobalData(content);
		},
	};
}
