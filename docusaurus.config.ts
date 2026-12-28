import {themes as prismThemes} from 'prism-react-renderer';
import type { Config, Plugin, PluginModule } from '@docusaurus/types';
import type * as Preset from '@docusaurus/preset-classic';

import glitchIndexDataPlugin from './src/plugins/glitch-index-data';
import gameDataPlugin from './src/plugins/game-data-plugin';
import docsensePlugin, { type DocsensePluginOptions } from './src/plugins/docusaurus-plugin/src';
import { CustomizedSidebarItemsGenerator } from './src/plugins/sidebar-generator';
// import mermaidLoader from './src/plugins/mermaid-loader';

const assetConfigPlugin = ():Plugin => ({
	name: `asset-config-plugin`,
	configureWebpack(config, isServer, configureWebpackUtils, content) {
		return {
			module: {
				rules: [
					{ 
						test: /\.mmd$/i, 
						type: 'asset/resource', 
						use: [
							{ loader: require.resolve(`./src/plugins/mermaid-to-png.mts`) },
						],
						generator: {
							filename: `assets/mmd/[name][ext]`,
						},
					},{ 
						test: /\.mmd$/i, 
						type: 'asset/source',
						resourceQuery: /raw/,
					},{
						test: /\.csv$/i,
						// type: `asset`,
						use: [
							{ loader: require.resolve(`./src/plugins/csv-parser.mts`) },
						]
					},
					// { test: /\.mmd$/i, use: [
					// 	{ loader: 'mermaid-loader', options:{ mermaidLoader: {} } },
					// ]},
				]
			}
		};
	},
});

// This runs in Node.js - Don't use client-side code here (browser APIs, JSX...)

const config: Config = {
	title: 'OoT26-docs',
	tagline: 'Documentation about Ocarina of Time 2026',
	favicon: 'img/favicon.ico',

	// Future flags, see https://docusaurus.io/docs/api/docusaurus-config#future
	future: {
		v4: true, // Improve compatibility with the upcoming Docusaurus v4
	},

	// Set the production url of your site here
	url: 'https://tustin2121.github.io',
	// Set the /<baseUrl>/ pathname under which your site is served
	// For GitHub pages deployment, it is often '/<projectName>/'
	baseUrl: '/OoT26-docs/',

	// GitHub pages deployment config.
	// If you aren't using GitHub pages, you don't need these.
	organizationName: 'tustin2121', // Usually your GitHub org/user name.
	projectName: 'OoT26-docs', // Usually your repo name.
	deploymentBranch: 'gh-pages',
	trailingSlash: false,

	onBrokenLinks: 'throw',

	// Even if you don't use internationalization, you can use this field to set
	// useful metadata like html lang. For example, if your site is Chinese, you
	// may want to replace "en" with "zh-Hans".
	i18n: {
		defaultLocale: 'en',
		locales: ['en'],
	},
	
	markdown: {
		mermaid: true,
	},
	
	themes: [
		'@docusaurus/theme-mermaid',
	],
	
	customFields: {
		assetBaseUrl: process.env.NODE_ENV === 'development'
			? `http://localhost:3003`
			: `https://tustin2121.github.io/OoT26-docs.res`,
	},
	// staticDirectories: process.env.NODE_ENV === 'development'
	// 	? ['static', 'static-res']
	// 	: ['static'],

	plugins: [
		`docusaurus-plugin-sass`,
		assetConfigPlugin,
		[ docsensePlugin as PluginModule, {
			docsDirs: ['docs'],
			docsRouteBasePath: '/',
			resultLimit: 8,
			searchBar: {
				placeholder: 'Search the docs…',
				triggerLabel: 'Search',
				shortcut: 'mod+k',
				emptyResultsLabel: 'Nothing like that found in our documents.',
				showShortcutHint: false,
			},
		} satisfies DocsensePluginOptions ],
		glitchIndexDataPlugin,
		gameDataPlugin,
		[ `@docusaurus/plugin-client-redirects`, {
			redirects: [
				{ from: [`/research`], to: `/info` },
				{ from: [`/research/misc`], to: `/info/misc` },
				{ from: [`/research/changelog`], to: `/info/changelog` },
				{ from: [`/research/minigame-flag`, `/research/mechanics/minigame-flag`], to: `/info/minigame-flag` },
				{ from: [`/research/mechanics/speed`], to: `/info/links-speed` },
				{ from: [`/research/mechanics/voids`], to: `/info/void-system` },
				{ from: [`/research/mechanics/time-of-day`], to: `/info/time-of-day` },
				
				{ from: [`/research/mechanics/safety-manager`], to: `/game/safety-manager` },
				
				{ from: [`/research/mechanics/damage-tables`], to: `/data/damage-tables` },
				
				{ from: [`/glitches/major/bomb-tpose`], to: `/glitches/bomb-tpose` },
				{ from: [`/glitches/minor/haunted-wasteland-quicksand`], to: `/glitches/haunted-wasteland-quicksand` },
				{ from: [`/glitches/minor/spin-attack-magic`], to: `/glitches/spin-attack-magic` },
				{ from: ['/glitches/minor/heart-transfer', `/glitches/tiny/heart-transfer`], to: `/glitches/load-transfer` },
				{ from: [`/glitches/new-game/kokiri-shop`], to: `/glitches/kokiri-shop-sold-out` },
				{ from: [`/glitches/minor/silver-scale`], to: `/glitches/upgrade-overwrite` },
				{ from: [`/glitches/minor/hover-jump`], to: `/glitches/hover-boots-jump` },
				{ from: [`/glitches/major/jsc`], to: `/glitches/jump-slash-cancel` },
				{ from: [`/glitches/major/chest-minigame`], to: `/glitches/chest-minigame-storage` },
				{ from: [`/glitches/major/bottle-oob`], to: `/glitches/bottle-oob` },
				{ from: [`/glitches/hammer-double-damage`], to: `/glitches/infinite-swing-glitch` },
				{ from: [`/glitches/ganondorf-softlock`], to: `/glitches/cutscene-softlock` },
			],
		}],
	],

	presets: [
		[ 'classic', {
			docs: { 
				// include: ['**/*.{md,mdx,tsx}'],
				// exclude: [
				// 	'**/_*.{js,jsx,ts,tsx,md,mdx}',
				// 	'**/_*/**',
				// 	'**/*.test.{js,jsx,ts,tsx}',
				// 	'**/__tests__/**',
				// ],
				routeBasePath: '/',
				sidebarPath: './sidebars.ts',
				editUrl: 'https://github.com/tustin2121/OoT26-docs/edit/master/',
				admonitions: {
					keywords: ['quote'],
					extendDefaults: true,
				},
				showLastUpdateTime: true,
				remarkPlugins: [
					// TODO https://github.com/ipikuka/remark-flexible-toc ?
				],
				sidebarItemsGenerator: CustomizedSidebarItemsGenerator,
			},
			blog: false,
			pages: false,
			theme: {
				customCss: './src/css/custom.scss',
			},
		} satisfies Preset.Options],
	],

	themeConfig: {
		// Replace with your project's social card
		image: 'img/docusaurus-social-card.jpg',
		colorMode: {
			defaultMode: 'dark',
			respectPrefersColorScheme: true,
		},
		navbar: {
			title: 'OoTR-docs',
			logo: {
				alt: 'OoTR-docs',
				src: 'img/oot-ocarina.png',
			},
			items: [
				{
					type: 'docSidebar',
					sidebarId: 'glitches',
					position: 'left',
					label: 'Glitches',
				},
				{
					type: 'docSidebar',
					sidebarId: 'info',
					position: 'left',
					label: 'Explanations',
				},
				{
					type: 'docSidebar',
					sidebarId: 'game',
					position: 'left',
					label: 'Game Systems',
				},
				{
					type: 'docSidebar',
					sidebarId: 'data',
					position: 'left',
					label: 'Game Data',
				},
				// {to: '/blog', label: 'Blog', position: 'left'},
				{
					href: 'https://github.com/tustin2121/OoTR-docs',
					label: 'GitHub',
					position: 'right',
				},
			],
		},
		prism: {
			theme: prismThemes.github,
			darkTheme: prismThemes.dracula,
		},
	} satisfies Preset.ThemeConfig,
};

export default config;
