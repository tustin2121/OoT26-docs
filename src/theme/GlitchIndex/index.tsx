import React, {type ReactNode} from 'react';
import Link from '@docusaurus/Link';
import useGlobalData from '@docusaurus/useGlobalData';

interface GlitchEntry {
	title: string;
	permalink: string;
	versions: Record<string, boolean|string>;
}

interface GlitchIndexData {
	glitches: GlitchEntry[];
	versions: string[];
}

export default function GlitchIndex(): ReactNode {
	const globalData = useGlobalData();
	const data = globalData['glitch-index-data']?.default as
		| GlitchIndexData
		| undefined;

	if (!data) return null;

	const {glitches, versions} = data;
	function mark(ver:boolean|string) {
		if (typeof ver === 'undefined') return '';
		if (typeof ver === 'string') return ver;
		if (ver === true) return <span style={{color:'orange'}}>&#x2713;</span>;
		if (ver === false) return <span style={{color:'#005fad'}}>X</span>;
		return '';
	}

	return (
		<table>
			<thead>
				<tr>
					<th>Glitch</th>
					{versions.map((version) => (
						<th key={version} style={{textAlign: 'center'}}>
							v{version}
						</th>
					))}
				</tr>
			</thead>
			<tbody>
				{glitches.map((glitch) => (
					<tr key={glitch.permalink}>
						<td>
							<Link to={glitch.permalink}>{glitch.title}</Link>
						</td>
						{versions.map((version) => (
							<td key={version} style={{textAlign: 'center'}}>
								{mark(glitch.versions[version])}
							</td>
						))}
					</tr>
				))}
			</tbody>
		</table>
	);
}
