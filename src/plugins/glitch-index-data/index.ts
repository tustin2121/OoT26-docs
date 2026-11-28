import PATH from 'node:path';
import FS from 'node:fs/promises';
import type {LoadContext, Plugin} from '@docusaurus/types';

interface GlitchEntry {
  title: string;
  permalink: string;
  versions: Record<string, boolean>;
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

function extractFrontMatter(source: string): {frontMatter: string; content: string} {
  const match = source.match(/^---\s*\r?\n([\s\S]*?)\r?\n---\s*(?:\r?\n|$)/);
  return match
	? {frontMatter: match[1], content: source.slice(match[0].length)}
	: {frontMatter: '', content: source};
}

function extractTitle(content: string, fallback: string): string {
  const heading = content.match(/^#\s+(.+)$/m);
  return heading?.[1]?.trim() || fallback;
}

function extractTitleFromFrontMatter(frontMatter: string): string | undefined {
  const match = frontMatter.match(/^title:\s*["']?([^"'\r\n]+)["']?\s*$/m);
  return match?.[1]?.trim();
}

function extractVersions(frontMatter: string): Record<string, boolean> | undefined {
  const match = frontMatter.match(/^versions:\s*\r?\n((?:\s+[^\r\n]+(?:\r?\n|$))+)/m);
  if (!match) {
	return undefined;
  }

  const versions: Record<string, boolean> = {};
  for (const line of match[1].split(/\r?\n/)) {
	const entry = line.match(/^\s+([^:#]+):\s*(true|false)\s*$/i);
	if (entry) {
	  versions[entry[1].trim()] = entry[2].toLowerCase() === 'true';
	}
  }

  return versions;
}

export default function glitchIndexDataPlugin(context: LoadContext): Plugin {
  return {
	name: 'glitch-index-data',
	
	async loadContent() {
		
	},
	
	async contentLoaded({actions}) {
	  const directory = PATH.join(context.siteDir, 'docs', 'glitches');
	  const files = await getMdxFiles(directory);
	  const glitches: GlitchEntry[] = [];
	  const versionSet = new Set<string>();

	  await Promise.all(files.map(async (file) => {
		const source = await FS.readFile(file, 'utf8');
		const {frontMatter, content} = extractFrontMatter(source);

		const relative = PATH.relative(directory, file).replace(/\\/g, '/');
		const relativeWithoutExtension = relative.replace(/\.mdx?$/, '');
		if (/^(?:.*\/)?index$/.test(relativeWithoutExtension)) {
		  return;
		}

		const rawVersions = extractVersions(frontMatter);
		if (!rawVersions || typeof rawVersions !== 'object' || Array.isArray(rawVersions)) {
		  return;
		}

		const versions: Record<string, boolean> = {};
		for (const [version, present] of Object.entries(rawVersions)) {
		  versions[version] = present === true;
		  versionSet.add(version);
		}

		const route = relativeWithoutExtension;
		const fallbackTitle = PATH.basename(relativeWithoutExtension);
		const frontmatterTitle = extractTitleFromFrontMatter(frontMatter);

		glitches.push({
		  title: frontmatterTitle || extractTitle(content, fallbackTitle),
		  permalink: `/glitches/${route}`,
		  versions,
		});
	  }));

	  glitches.sort((a, b) => a.title.localeCompare(b.title, undefined, {sensitivity: 'base'}));
	  const versions = [...versionSet].sort((a, b) =>
		a.localeCompare(b, undefined, {numeric: true, sensitivity: 'base'}),
	  );

	  actions.setGlobalData({glitches, versions});
	},
  };
}
