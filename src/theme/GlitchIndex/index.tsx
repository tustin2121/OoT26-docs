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
	
	const footnotes:string[] = [];
	const {glitches, versions} = data;
	function mark(ver:boolean|string) {
		let fn = null;
		if (Array.isArray(ver)) { 
			footnotes.push(ver[1]);
			fn = <sup>{footnotes.length}</sup>;
			ver = ver[0]; 
		}
		if (typeof ver === 'undefined') return '';
		if (ver === "true") return <><span className='glitch-maybe'>&#x2713;</span>{fn}</>;
		if (ver === "false") return <><span className='glitch-maybe'>X</span>{fn}</>;
		if (typeof ver === 'string') return <><span>{ver}</span>{fn}</>;
		if (ver === true) return <><span className='glitch-yes'>&#x2713;</span>{fn}</>;
		if (ver === false) return <><span className='glitch-no'>X</span>{fn}</>;
		return '';
	}

	return (
		<>
			<table>
				<thead>
					<tr>
						<th className='sticky-col'>Glitch</th>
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
							<td className='sticky-col'>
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
			{(footnotes.length)?<ol>{footnotes.map(x=><li>{x}</li>)}</ol>:null}
		</>
	);
}
