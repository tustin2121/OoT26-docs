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
	src: string;
	header?: string;
	caption?: string;
	type?: 'note'|'info'|'tip'|'warning'|'danger';
}

export default function GenericEmbed(props: Props): ReactNode {
	const [isLoaded, setIsLoaded] = useState(false);
	const {
		src,
		className,
		caption, header, type,
		width = 640,
		height = 360,
	} = props;
	
	const assetBaseURL = useDocusaurusContext().siteConfig.customFields?.assetBaseUrl as string;
	let { video, poster } = props;
	if (!video.startsWith(`http://`)) video = `${assetBaseURL}/${video}`;
	
	if (!poster || poster.indexOf('.') <= 0) {
		const parts = video.split('.');
		parts[parts.length-1] = poster ?? 'webp';
		poster = parts.join('.');
	}
	if (!poster.startsWith(`http://`)) poster = `${assetBaseURL}/${poster}`;
	
	return (<>
		<Admonition className={styles.wrapper} type={type ?? "danger"} title={header ?? "Demonstration Video"}>
			{src && <div className={styles.sourceMark}><Link href={src}>Source Link</Link></div>}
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
						src={poster}
						width={width}
						height={height}
						alt="video thumbnail"
						loading="lazy"
					/>
					<span className={styles.playIcon} aria-hidden="true">
						▶
					</span>
				</button>
			) : (
				<video
					src={video}
					poster={poster}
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
