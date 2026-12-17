import React, {type ComponentProps, type ReactNode, useState} from 'react';
import Admonition from '@theme/Admonition';
import Link from '@docusaurus/Link';

declare interface DocLink {
	label: string;
	url: string;
	useSection?: boolean;
	caption?: string;
};

const DOCS : Record<string, DocLink> = {
	findings: {
		label: `the practice ROM's FINDINGS.md`,
		// url: `https://github.com/PracticeROM/sloperina/blob/master/docs/FINDINGS.md`,
		url: `/research/mirrors/FINDINGS`,
		useSection: true,
	},
	zsr: {
		label: `the ZeldaSpeedRuns page on it`,
		url: `https://www.zsr.gg/oot2026/`,
		caption: `For the tricks speedrunners use,`,
	},
};

export interface Props extends ComponentProps<'div'> {
	header?: string;
	caption?: string;
	type?: 'note'|'info'|'tip'|'warning'|'danger';
	
	link?: string | keyof typeof DOCS;
	section?: string;
	anchor?: string;
}

export default function TechRef(props: Props): ReactNode {
	let { caption, section, anchor, link = 'findings' } = props;
	const doc = DOCS[link as keyof typeof DOCS];
	
	const label = doc?.label ?? 'here';
	caption = caption ?? doc?.caption ?? `For a more technical write up,`;
	link = doc?.url ?? link;
	anchor = (doc?.useSection)? `#s${section}` : anchor;
	
	let extra = {} as any;
	if (props.header) extra['title'] = props.header;
	
	return (<>
		<Admonition type={props.type ?? "info"} {...extra}>
			{caption} see <Link to={`${link}${anchor}`}>{label}</Link>{section? <> &sect;{section}</> : null}.
		</Admonition>
	</>);
}