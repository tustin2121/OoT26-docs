import React, { type ReactNode } from 'react';
import clsx from 'clsx';
import { ThemeClassNames } from '@docusaurus/theme-common';
import { useDoc } from '@docusaurus/plugin-content-docs/client';
import type { Props } from '@theme/DocVersionBadge';
import { DocFrontMatter } from '@docusaurus/plugin-content-docs';

import styles from './styles.module.css';

interface FrontMatter extends DocFrontMatter { 
  versions?: Record<string, boolean|string>;
}

function useVersions() {
  try {
    const frontMatter = useDoc().frontMatter as FrontMatter;
    if (frontMatter?.versions === undefined) return {};
    return frontMatter.versions;
  } catch (ex) {
    console.warn(`No versions for this page.`);
    return {};
  }
}

export default function DocVersionBadge({className}: Props): ReactNode {
  const versions = useVersions();
  
  return (<>
  <div style={{ textAlign: 'start'}}>
    {Object.keys(versions)
      .filter(v=> versions[v] === true || versions[v] === 'true')
      .map(ver=>(<span 
          className={clsx(
            className,
            ThemeClassNames.docs.docVersionBadge,
            'badge badge--primary',
            styles.versionTag,
            (versions[ver] === 'true'? styles.versionPresumed : undefined)
          )}
        >
          v{ver}
        </span>)
      )}
  </div>
  </>);
}
