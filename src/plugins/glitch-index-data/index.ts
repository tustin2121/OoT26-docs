import PATH from 'node:path';
import FS from 'node:fs/promises';
import type {LoadContext, Plugin} from '@docusaurus/types';
import YAML from 'yamljs';

interface GlitchEntry {
  title: string;
  permalink: string;
  versions: Record<string, boolean|string|[boolean, string]>;
}

interface GlitchIndexData {
  glitches: GlitchEntry[];
  versions: string[];
}

async function getMdxFiles(directory: string): Promise<string[]> {
	const entries = await FS.readdir(directory, {withFileTypes: true});
	const files = await Promise.all(entries.map(async (entry) => {
		const entryPath = PATH.join(directory, entry.name);
		if (entry.isDirectory()) {
			return getMdxFiles(entryPath);
		}
		return /\.mdx?$/.test(entry.name) ? [entryPath] : [];
	}));
	return files.flat();
}

function parseFrontMatter(source: string): {frontMatter: Record<string, unknown>; content: string} {
	const match = source.match(/^---\s*\r?\n([\s\S]*?)\r?\n---\s*(?:\r?\n|$)/);
	if (!match) return { frontMatter: {}, content: source};
	const content = source.slice(match[0].length);
	try {
		const parsed = YAML.parse(match[1]);
		return {
			frontMatter: parsed && typeof parsed === 'object' && !Array.isArray(parsed)
				? parsed as Record<string, unknown>
				: {},
			content,
		};
	} catch (error) {
		throw new Error(`Invalid YAML frontmatter: ${error}`);
	}
}

function extractTitle(content: string, fallback: string): string {
	const heading = content.match(/^#\s+(.+)$/m);
	return heading?.[1]?.trim() || fallback;
}

export default function glitchIndexDataPlugin(context: LoadContext): Plugin {
  	return {
		name: 'glitch-index-data',
		
		// async loadContent() {
		// },
		
		async contentLoaded({actions}) {
			const directory = PATH.join(context.siteDir, 'docs', 'glitches');
			const files = await getMdxFiles(directory);
			const glitches: GlitchEntry[] = [];
			const versionSet = new Set<string>();

			await Promise.all(files.map(async (file) => {
				const path = PATH.posix.normalize(PATH.relative(directory, PATH.normalize(file)));
				if (!path.endsWith('.mdx')) return;
				
				const source = await FS.readFile(file, 'utf8');
				const { frontMatter, content } = parseFrontMatter(source);
				
				if (frontMatter['unlisted'] === true) return;
				if (!frontMatter['versions']) return;
				if (typeof frontMatter['versions'] !== 'object') return;
				
				for (const v of Object.keys(frontMatter.versions)) {
					versionSet.add(v);
				}
				
				glitches.push({
					title: frontMatter.title as string ?? extractTitle(content, PATH.basename(path, '.mdx')),
					permalink: frontMatter.slug as string ?? `/glitches/${path.slice(0, -4)}`,
					versions: frontMatter.versions as any,
				});
			}));
			
			// console.log(glitches);

			glitches.sort((a, b) => a.title.localeCompare(b.title, undefined, {sensitivity: 'base'}));
			const versions = [...versionSet].sort((a, b) =>
				a.localeCompare(b, undefined, {numeric: true, sensitivity: 'base'}),
			);
			// console.log(versions);

			actions.setGlobalData({glitches, versions});
		},
	};
}
