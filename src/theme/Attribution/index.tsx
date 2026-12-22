import React, {type ComponentProps, type ReactNode, useState} from 'react';
import { useDoc } from '@docusaurus/plugin-content-docs/client';
import { DocFrontMatter } from '@docusaurus/plugin-content-docs';

export interface Props extends ComponentProps<'div'> {
	type?: 'sentence'|'list';
}

interface FrontMatter extends DocFrontMatter{ 
	discoverer?: string|string[];
	researchers?: string[];
	contributors?: string[];
}

function makeList(d?:string[]) {
	if (!d) return undefined;
	if (d.length === 0) return undefined;
	if (d.length === 1) return d[0];
	if (d.length === 2) return d.join(' and ');
	d[d.length-1] = `and ${d[d.length-1]}`;
	return d.join(', ');
}
export default function Attribution(props: Props): ReactNode {
	const frontMatter = useDoc().frontMatter as FrontMatter;
	
	frontMatter.discoverer = (typeof frontMatter.discoverer === 'string')?[frontMatter.discoverer] : frontMatter.discoverer;
	
	if (props.type === 'sentence') {
		const discoverers = makeList(frontMatter.discoverer);
		const researchers = makeList(frontMatter.researchers);
		const contributors = makeList(frontMatter.contributors);
		
		return (<>
			<p style={{ fontStyle:'italic' }}>
				{discoverers?(<>Discovered by {discoverers}. </>):null}
				{researchers?(<>Researched by {researchers}. </>):null}
				{contributors?(<>With contributions from {contributors}. </>):null}
			</p>
		</>);
	} else {
		return (<>
			<div>
			</div>
		</>);
	}
}