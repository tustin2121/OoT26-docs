import React, {type ComponentProps, type ReactNode, useState} from 'react';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import Admonition from '@theme/Admonition';
import Link from '@docusaurus/Link';
import clsx from 'clsx';

import globalStyles from '../styles.module.css';
import myStyles from './styles.module.css';
const styles = Object.assign({}, globalStyles, myStyles);

function transformImgClassName(className?: string): string {
	return clsx(className, styles.img);
}

export interface Props extends ComponentProps<'video'> {
	video: string;
	poster: string;
	header?: string;
	caption?: string;
	type?: 'note'|'info'|'tip'|'warning'|'danger';
}

export default function InternalEmbed(props: Props): ReactNode {
	const [isLoaded, setIsLoaded] = useState(false);
	const {
		className,
		caption, header, type,
		width = 640,
		height = 360,
	} = props;
	let { video, poster } = props;
	if (!poster || poster.indexOf('.') <= 0) {
		const parts = video.split('.');
		parts[parts.length-1] = poster ?? 'webp';
		poster = parts.join('.');
	}
  
	const assetBaseURL = useDocusaurusContext().siteConfig.customFields?.assetBaseUrl as string;

	return (<>
		<Admonition className={styles.wrapper} type={type ?? "danger"} title={header ?? "Demonstration Video"}>
			{caption? <p>{caption}</p> : null}
			<div className={styles.container}>
			{!isLoaded ? (
				<button
					type="button"
					className={styles.thumbnailButton}
					onClick={() => setIsLoaded(true)}
					aria-label="Load and play video"
				>
					<img
						className={styles.thumbnail}
						src={`${assetBaseURL}/${poster}`}
						alt="video thumbnail"
						width={width}
						height={height}
						loading="lazy"
					/>
					<span className={styles.playIcon} aria-hidden="true">
						▶
					</span>
				</button>
			) : (
				<video
					src={`${assetBaseURL}/${video}`}
					poster={`${assetBaseURL}/${poster}`}
					width={width}
					height={height}
					className={transformImgClassName(className)}
					autoPlay={true}
					controls={true}
				></video>
			)}
			</div>
		</Admonition>
	</>);
}
