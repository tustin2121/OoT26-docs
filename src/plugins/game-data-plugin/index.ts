import PATH from 'node:path';
import FS from 'node:fs/promises';
import type {LoadContext, Plugin} from '@docusaurus/types';
import YAML from 'yamljs';

/*
TODO: 
Load up everything in src/data/* into memory, parsing CSVs, 
YAML, and JSON files, and put them into Global Data for use
by the data table pages. This should theoretically make the
data server-side only.
*/
