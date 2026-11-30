import React, {type ReactNode} from 'react';
import clsx from 'clsx';
import Translate from '@docusaurus/Translate';
import type {Props} from '@theme/Admonition/Type/Note';
import AdmonitionLayout from '@theme/Admonition/Layout';
import IconDialog from '@site/src/theme/Admonition/Icon/Quote';

const infimaClassName = 'alert alert--secondary';

const defaultProps = {
	icon: <IconDialog />,
	title: (
		<Translate
			id="theme.admonition.dialog"
			description="The default label used for the Dialog admonition (:::dialog)">
			Quote
		</Translate>
	),
};

export default function AdmonitionTypeQuote(props: Props): ReactNode {
	return (
		<AdmonitionLayout
			{...defaultProps}
			{...props}
			className={clsx(infimaClassName, props.className)}>
			{props.children}
		</AdmonitionLayout>
	);
}
