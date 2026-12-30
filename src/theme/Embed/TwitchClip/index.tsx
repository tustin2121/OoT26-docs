import React, {type ComponentProps, type ReactNode, useState} from 'react';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import Admonition from '@theme/Admonition';
import clsx from 'clsx';

import globalStyles from '../styles.module.css';
import myStyles from './styles.module.css';
const styles = Object.assign({}, globalStyles, myStyles);

export interface Props extends ComponentProps<'iframe'> {
	video: string;
	poster?: string|boolean;
	parent?: string;
}

export default function TwitchClipEmbed(props: Props): ReactNode {
	const [isLoaded, setIsLoaded] = useState(false);
	const {
		video,
		parent,
		className,
		src: _src,
		width = 620,
		height = 378,
		...iframeProps
	} = props;
	let { poster } = props;
	if (poster === true) poster = `${video}`;
	
	const assetBaseURL = useDocusaurusContext().siteConfig.customFields?.assetBaseUrl as string;
	
	const embedParent = parent ?? (
		typeof window === 'undefined' ? 'localhost' : window.location.hostname
	);

	return (
		<div>
			<Admonition className={styles.wrapper} type="danger" title="Demonstration Video">
				<div className={styles.container}>
		{!isLoaded ? (
			// Twitch's clip embed requires some sort of API call to get the thumbnail,
			// so we can't use a thumbnail image like we do for YouTube. 
			<button
				type="button"
				className={styles.thumbnailButton}
				onClick={() => setIsLoaded(true)}
				aria-label="Load and play Twitch clip"
			> 
				{poster? (<>
					<img
						className={styles.thumbnail}
						src={`${assetBaseURL}/tv/${poster}.jpg`}
						width={width}
						height={height}
						alt="Twitch clip video thumbnail"
						loading="lazy"
					/>
					<span className={styles.playIcon} aria-hidden="true">▶</span>
				</>) : (<>
					<span className={styles.brand} aria-hidden="true">Twitch</span>
					<span className={styles.playIcon} aria-hidden="true">▶</span>
					<span className={styles.brand} aria-hidden="true">Clip</span>
				</>)}
			</button>
		) : (
			<iframe
				src={`https://clips.twitch.tv/embed?clip=${encodeURIComponent(video)}&parent=${encodeURIComponent(embedParent)}&autoplay=true`}
				width={width}
				height={height}
				title="Twitch clip player"
				frameBorder="0"
				allowFullScreen
				scrolling="no"
				loading="lazy"
				{...iframeProps}
				className={clsx(className, styles.img)}
			></iframe>
		)}
				</div>
			</Admonition>
		</div>
	);
		
}


