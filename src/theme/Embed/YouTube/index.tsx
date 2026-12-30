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

export interface Props extends ComponentProps<'iframe'> {
	video: string;
	header?: string;
	caption?: string;
	type?: 'note'|'info'|'tip'|'warning'|'danger';
}

export default function YouTubeEmbed(props: Props): ReactNode {
  const [isLoaded, setIsLoaded] = useState(false);
  const {
	video,
	className,
	caption, header, type,
	width = 560,
	height = 315,
	...iframeProps
  } = props;

  return (
	<>
	  <Admonition className={styles.wrapper} type={type ?? "danger"} title={header ?? "Demonstration Video"}>
		<div className={styles.sourceMark}><Link href={`https://www.youtube.com/watch?v=${video}`}>Source Video</Link></div>
		{caption? <p>{caption}</p> : null}
		<div className={styles.container}>
		  {!isLoaded ? (
			<button
				type="button"
				className={styles.thumbnailButton}
				onClick={() => setIsLoaded(true)}
				aria-label="Load and play YouTube video"
			>
			  <img
				className={styles.thumbnail}
				src={`https://i.ytimg.com/vi/${video}/hqdefault.jpg`}
				width={width}
				height={height}
				alt="YouTube video thumbnail"
				loading="lazy"
			  />
			  <span className={styles.playIcon} aria-hidden="true">
				▶
			  </span>
			</button>
		  ) : (
			<iframe
				src={`https://www.youtube.com/embed/${video}`}
				width={width}
				height={height}
				title="YouTube video player"
				frameBorder="0"
				allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
				referrerPolicy="strict-origin-when-cross-origin"
				allowFullScreen
				loading="lazy"
				{...iframeProps}
				className={transformImgClassName(className)}
			></iframe>
		  )}
		</div>
	  </Admonition>
	</>
  );
}
