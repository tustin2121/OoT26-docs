import React, {type ComponentProps, type ReactNode, useState} from 'react';
import Admonition from '@theme/Admonition';
import clsx from 'clsx';

import styles from './styles.module.css';
import Link from '@docusaurus/Link';

function transformImgClassName(className?: string): string {
  return clsx(className, styles.img);
}

export interface Props extends ComponentProps<'video'> {
	video: string;
	src: string;
	header?: string;
	caption?: string;
	type?: 'note'|'info'|'tip'|'warning'|'danger';
}

const assetBaseURL = process.env.NODE_ENV === 'development' 
	? `https://localhost:3000/`
	: `https://tustin2121.github.io/OoT26-docs.res`;

export default function DiscordEmbed(props: Props): ReactNode {
  const [isLoaded, setIsLoaded] = useState(false);
  const {
	src,
	video,
	className,
	caption, header, type,
	width = 640,
	height = 360,
  } = props;
  
  let vid = video;
  if (video.startsWith(`https://`)) {
	vid = video.slice(video.lastIndexOf('/'));
  }

  return (
	<>
	  <Admonition className={styles.wrapper} type={type ?? "danger"} title={header ?? "Demonstration Video"}>
		<div className={styles.sourceMark}><Link href={src}>Source Link</Link></div>
		{caption? <p>{caption}</p> : null}
		<div className={styles.container}>
		  {!isLoaded ? (
			<button
				type="button"
				className={styles.thumbnailButton}
				onClick={() => setIsLoaded(true)}
				aria-label="Load and play Discord video"
			>
			  <img
				className={styles.thumbnail}
				src={`https://tustin2121.github.io/OoT26-docs.res/dc/${vid}.webp`}
				alt="Discord video thumbnail"
				loading="lazy"
			  />
			  <span className={styles.playIcon} aria-hidden="true">
				▶
			  </span>
			</button>
		  ) : (
			<video
				src={`https://tustin2121.github.io/OoT26-docs.res/dc/${vid}.mp4`}
				poster={`https://tustin2121.github.io/OoT26-docs.res/dc/${vid}.webp`}
				width={width}
				height={height}
				className={transformImgClassName(className)}
				autoPlay={true}
				controls={true}
			></video>
		  )}
		</div>
	  </Admonition>
	</>
  );
}
