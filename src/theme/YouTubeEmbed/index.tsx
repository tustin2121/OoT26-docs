import React, {type ComponentProps, type ReactNode, useState} from 'react';
import Admonition from '@theme/Admonition';
import clsx from 'clsx';

import styles from './styles.module.css';

function transformImgClassName(className?: string): string {
  return clsx(className, styles.img);
}

export interface Props extends ComponentProps<'iframe'> {
	video: string;
}

export default function YouTubeEmbed(props: Props): ReactNode {
  const [isLoaded, setIsLoaded] = useState(false);
  const {
    video,
    className,
    src: _src,
    width = 560,
    height = 315,
    ...iframeProps
  } = props;

  return (
    <div>
      <Admonition type="info" title="Demonstration Video">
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
    </div>
  );
}
