import React, {type ComponentProps, type ReactNode, useState} from 'react';
import {useDoc} from '@docusaurus/plugin-content-docs/client';
import type {Props} from '@theme/DocItem/Content';

export default function Description(props: Props): ReactNode {
	const { frontMatter} = useDoc();
	if (frontMatter.description) {
		return (<p>{frontMatter.description}</p>);
	} else return <></>;
}
