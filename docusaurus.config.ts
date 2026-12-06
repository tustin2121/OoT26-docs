import {themes as prismThemes} from 'prism-react-renderer';
import type {Config, PluginModule} from '@docusaurus/types';
import type * as Preset from '@docusaurus/preset-classic';

import glitchIndexDataPlugin from './src/plugins/glitch-index-data';
import docsensePlugin, { type DocsensePluginOptions } from './src/plugins/docusaurus-plugin/src';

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
		[ `@docusaurus/plugin-client-redirects`, {
			redirects: [
				{ from: [`/research/minigame-flag`], to: `/research/mechanics/minigame-flag` },
				{ from: [`/glitches/major/bomb-tpose`], to: `/glitches/minor/bomb-tpose` },
				{ from: [`/glitches/minor/haunted-wasteland-quicksand`], to: `/glitches/tiny/haunted-wasteland-quicksand` },
				{ from: [`/glitches/minor/heart-transfer`], to: `/glitches/tiny/heart-transfer` },
				{ from: [`/glitches/minor/spin-attack-magic`], to: `/glitches/tiny/spin-attack-magic` },
			],
		}],
	],

	presets: [
		[ 'classic', {
			docs: {
				routeBasePath: '/',
				sidebarPath: './sidebars.ts',
				editUrl: 'https://github.com/tustin2121/OoT26-docs/edit/master/',
				admonitions: {
					keywords: ['quote'],
					extendDefaults: true,
				},
				showLastUpdateTime: true,
			},
			blog: false,
			pages: false,
			theme: {
				customCss: './src/css/custom.css',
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
					sidebarId: 'research',
					position: 'left',
					label: 'Research',
				},
				{
					type: 'docSidebar',
					sidebarId: 'glitches',
					position: 'left',
					label: 'Glitches',
				},
				// {to: '/blog', label: 'Blog', position: 'left'},
				{
					href: 'https://github.com/tustin2121/OoTR-docs',
					label: 'GitHub',
					position: 'right',
				},
			],
		},
		// footer: {
		// 	style: 'dark',
		// 	// links: [
		// 	// 	{
		// 	// 		title: 'Docs',
		// 	// 		items: [
		// 	// 			{
		// 	// 				label: 'Tutorial',
		// 	// 				to: '/docs/intro',
		// 	// 			},
		// 	// 		],
		// 	// 	},
		// 	// 	// {
		// 	// 	//   title: 'Community',
		// 	// 	//   items: [
		// 	// 	//     // {
		// 	// 	//     //   label: 'Stack Overflow',
		// 	// 	//     //   href: 'https://stackoverflow.com/questions/tagged/docusaurus',
		// 	// 	//     // },
		// 	// 	//     // {
		// 	// 	//     //   label: 'Discord',
		// 	// 	//     //   href: 'https://discordapp.com/invite/docusaurus',
		// 	// 	//     // },
		// 	// 	//     // {
		// 	// 	//     //   label: 'X',
		// 	// 	//     //   href: 'https://x.com/docusaurus',
		// 	// 	//     // },
		// 	// 	//   ],
		// 	// 	// },
		// 	// 	{
		// 	// 		title: 'More',
		// 	// 		items: [
		// 	// 			// {
		// 	// 			//   label: 'Blog',
		// 	// 			//   to: '/blog',
		// 	// 			// },
		// 	// 			{
		// 	// 				label: 'GitHub',
		// 	// 				href: 'https://github.com/tustin2121/OoTR-docs',
		// 	// 			},
		// 	// 		],
		// 	// 	},
		// 	// ],
		// 	// copyright: `Copyright © ${new Date().getFullYear()} My Project, Inc. Built with Docusaurus.`,
		// },
		prism: {
			theme: prismThemes.github,
			darkTheme: prismThemes.dracula,
		},
	} satisfies Preset.ThemeConfig,
};

export default config;
