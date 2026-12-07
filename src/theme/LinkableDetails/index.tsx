import { ComponentProps, useLayoutEffect, useState, type ReactNode } from 'react';
import Details from '@theme/Details';
import { useLocation } from '@docusaurus/router';

export interface Props extends ComponentProps<'details'> {
	id: string;
}

export default function LinkableDetails({ id, ...props }: Props): ReactNode {
	const location = useLocation();
	const [open, setOpen] = useState(false);

	useLayoutEffect(() => {
		let targetId = '';
		try {
			targetId = decodeURIComponent(location.hash.slice(1));
		} catch {
			targetId = location.hash.slice(1);
		}

		if (targetId === id) setOpen(true);
	}, [location.hash, id]);

	return (
		<Details
			key={`${id}-${open ? 'open' : 'closed'}`}
			{...props}
			open={open}
		/>
	);
}