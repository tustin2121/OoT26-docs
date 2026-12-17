// import { mkdir, rename, writeFile } from 'node:fs/promises';
import FS from 'node:fs/promises';
import PATH from 'node:path';
import process from 'node:process';

const MIRRORED_FILES = [
	{
		from: `https://raw.githubusercontent.com/PracticeROM/sloperina/refs/heads/master/docs/FINDINGS.md`,
		to: PATH.resolve('docs/research/mirrors/FINDINGS.mdx'),
		// name: `the FINDINGS.md file`,
		srcProject: `the Practice ROM project`,
		link: `https://github.com/PracticeROM/sloperina/blob/master/docs/FINDINGS.md`,
		desc: `A mirror of the FINDINGS.md technical details file from making the practice ROM.`,
		/** @param {string} data */
		transform(data) {
			// Remove table of contents; docusaurous will do that for us
			data = data.replace(/## Contents(.+?)---/ms, `---`);
			data = data.replaceAll("[COLLISION.md](COLLISION.md)", `[COLLISION.md](https://github.com/PracticeROM/sloperina/blob/master/docs/COLLISION.md)`);
			// Simplify anchors
			data = data.replaceAll(/^#+\s+(\d+\.\d*)\s+(?:.*)$/gm, (str, heading)=>{
				if (heading.endsWith('.')) heading += '0';
				return `${str} {/*#s${heading}*/}`;
			});
			return data;
		},
	},{
		from: `https://rentry.co/ootremakev111PatchNotes/raw`, 
		skip: `Requires API key. Must be updated manually.`,
		to: PATH.resolve('docs/research/mirrors/patchnotes-111.mdx'),
		// name: `the FINDINGS.md file`,
		srcProject: `the Practice ROM project`,
		link: `https://rentry.co/ootremakev111PatchNotes`,
		desc: ``,
		/** @param {string} data */
		transform(data) {
			return data;
		},
	}
];

async function main() {
	await Promise.allSettled(MIRRORED_FILES.map((meta)=>mirror(meta)));
	console.log(`Done.`);
}

/**
 * 
 * @param {typeof MIRRORED_FILES[0]} meta 
 */
async function mirror(meta) {
	if (meta.skip) { 
		console.log(`Skipped ${meta.from}: ${meta.skip}`)
		return;
	}
	let data = await download(meta.from);
	data = transform(meta, data);
	
	await FS.mkdir(PATH.dirname(meta.to), { recursive: true });
	await FS.writeFile(meta.to, data, { flush: true });
	console.log(`Mirrored ${meta.from} to ${PATH.relative(process.cwd(), meta.to)}`);
}

/**
 * 
 * @param {typeof MIRRORED_FILES[0]} meta 
 * @param {string} data 
 */
function transform(meta, data) {
	data = stripExistingFrontmatter(data);
	// Escape any instances of {, as the parser thinks its trying to inline js
	data = data.replaceAll(/(?!\\)\{/g, `\\{`);
	data = data.replaceAll(/(?!\\)\</g, `\\<`);
	
	return (
`---
title: ${meta.name ?? PATH.basename(meta.from)}
---

:::info
This is a mirror of ${meta.name ?? PATH.basename(meta.from)} from ${meta.srcProject}, last mirrored on ${new Date().toUTCString()}. Click [here](${meta.link ?? meta.from}) for the original.
:::

---

${meta.transform(data)}
`);
}

function stripExistingFrontmatter(markdown) {
  if (!markdown.startsWith('---')) return markdown;
  const match = markdown.match(/^---\s*$\n[\s\S]*?^---\s*$\n?/m);
  return match ? markdown.slice(match[0].length) : markdown;
}

async function download(url) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Download failed: ${response.status} ${response.statusText}`);
  }
  return response.text();
}


main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
