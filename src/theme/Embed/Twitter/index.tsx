import React, {type ComponentProps, type ReactNode, useState} from 'react';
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
	header?: string;
	caption?: string;
	type?: 'note'|'info'|'tip'|'warning'|'danger';
}

export default function TwitterEmbed(props: Props): ReactNode {
  const [isLoaded, setIsLoaded] = useState(false);
  const {
	video,
	className,
	caption, header, type,
	width = 560,
	height = 315,
  } = props;
  
  let vid = video;
  if (video.startsWith(`https://`)) {
	vid = video.slice(video.lastIndexOf('/'));
  }

  return (
	<>
	  <Admonition className={styles.wrapper} type={type ?? "danger"} title={header ?? "Demonstration Video"}>
		<div className={styles.sourceMark}><Link href={video}>Source Tweet</Link></div>
		{caption? <p>{caption}</p> : null}
		<div className={styles.container}>
		  {!isLoaded ? (
			<button
				type="button"
				className={styles.thumbnailButton}
				onClick={() => setIsLoaded(true)}
				aria-label="Load and play Twitter video"
			>
			  <img
				className={styles.thumbnail}
				src={`https://tustin2121.github.io/OoT26-docs.res/tw/${vid}.jpg`}
						width={width}
						height={height}
				alt="Twitter video thumbnail"
				loading="lazy"
			  />
			  <span className={styles.playIcon} aria-hidden="true">
				▶
			  </span>
			</button>
		  ) : (
			<video
				src={`https://tustin2121.github.io/OoT26-docs.res/tw/${vid}.mp4`}
				poster={`https://tustin2121.github.io/OoT26-docs.res/tw/${vid}.jpg`}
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
