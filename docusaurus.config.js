const Dotenv = require('dotenv-webpack');

// Plugin de proxy para evitar CORS
async function proxyPlugin() {
    return {
      name: 'proxy-graphql',
      configureWebpack() {
        return {
          devServer: {
            proxy: [
              {
                context: ['/graphql'],
                target: 'https://api.conviso.io',
                changeOrigin: true,
                pathRewrite: { '^/graphql': '/graphql' },
              },
            ],
          },
        };
      },
    };
  }

  module.exports = async () => {
    require('dotenv').config();
    const proxy = await proxyPlugin();

    const dotenvPlugin = {
      name: 'custom-dotenv',
      configureWebpack() {
        return {
          plugins: [
            new Dotenv({
              path: './.env',
              systemvars: true,
            }),
          ],
        };
      },
    };
  
    let graphqlDocsPlugin = [];

    try {
      graphqlDocsPlugin = [
        [
          '@graphql-markdown/docusaurus',
          {
            schema: 'https://api.conviso.io/graphql',
            rootPath: './docs',
            baseURL: 'api/graphql/documentation',
            formatter: require.resolve('./scripts/graphql-docs-formatter.mjs'),
            loaders: {
              GraphQLFileLoader: {
                module: '@graphql-tools/graphql-file-loader',
              },
              UrlLoader: {
                module: '@graphql-tools/url-loader',
                options: {
                  headers: {
                    'x-api-key': process.env.CONVISO_API_KEY,
                  },
                },
              },
            },
          },
        ],
      ];
    } catch (err) {
      console.warn('[GraphQL Docs Plugin] Falha ao carregar schema. Ignorando...');
    }
    
    return {
      title: 'Conviso Platform Docs',
      tagline: 'Check the documentation of Conviso Platform',
      url: 'https://conviso.io',
      baseUrl: '/docs/',
      onBrokenLinks: 'throw',
      favicon: 'img/favicon.ico',
      organizationName: 'convisoappsec',
      projectName: 'conviso-docs',
      markdown: {
        mermaid: true,
        hooks: {
          onBrokenMarkdownLinks: 'warn',
          onBrokenMarkdownImages: 'warn',
        },
      },
      themeConfig: {
        navbar: {
          title: 'Conviso Platform Docs',
          logo: {
            alt: 'Conviso Platform Docs Logo',
            src: 'img/favicon.ico',
          },
          items: [
            {
              to: 'before-you-buy',
              label: 'Evaluate Conviso',
              position: 'right',
            },
            {
              to: 'releases',
              label: 'Release Notes 🚀',
              position: 'right',
            },
          ],
        },
        image: 'img/indexseo.png',
        footer: {
          links: [
            {
              title: 'Resources',
              items: [
                {
                  label: 'Data Retention',
                  to: 'data-retention',
                },
                {
                  label: 'Evaluate Conviso',
                  to: 'before-you-buy',
                },
                {
                  label: 'Conviso Platform',
                  href: 'https://conviso.io/conviso-platform',
                },
              ],
            },
            {
              title: 'Community',
              items: [
                {
                  label: 'Blog',
                  href: 'https://conviso.io/blogs',
                },
                {
                  label: 'YouTube',
                  href: 'https://www.youtube.com/@convisoappsec/videos',
                },
                {
                  label: 'Instagram',
                  href: 'https://www.instagram.com/convisoappsec/',
                },
                {
                  label: 'Linkedin',
                  href: 'https://www.linkedin.com/company/convisoappsec/',
                },
              ],
            },
            {
              title: 'More',
              items: [
                {
                  label: 'Pricing',
                  href: 'https://conviso.io/platform/pricing',
                },
                {
                  label: 'Talk to an expert',
                  href: 'https://conviso.io/contact',
                },
                {
                  label: 'GitHub',
                  href: 'https://github.com/convisoappsec',
                },
              ],
            },
          ],
          copyright: `Copyright © ${new Date().getFullYear()} Conviso Application Security.`,
        },
        colorMode: {
          defaultMode: 'light',
          disableSwitch: false,
          respectPrefersColorScheme: false,
        },
        imageZoom: {
          selector: '.markdown img',
        },
      },
  
      presets: [
        [
          '@docusaurus/preset-classic',
          {
            docs: {
              routeBasePath: '/',
              sidebarPath: require.resolve('./sidebars.js'),
            },
            blog: false,
            theme: {
              customCss: require.resolve('./src/css/custom.css'),
            },
          },
        ],
      ],
  
      plugins: [
        [
          '@docusaurus/plugin-content-blog',
          {
            id: 'product-updates',
            routeBasePath: 'releases',
            path: './product-updates',
            blogTitle: 'Release Notes',
            blogDescription: 'Latest Conviso Platform release notes and product updates.',
            blogSidebarCount: 0,
            postsPerPage: 'ALL',
            showReadingTime: false,
            feedOptions: {
              type: 'rss',
              title: 'Conviso Platform – Product Updates',
              description: 'Stay up to date with the latest Conviso Platform releases.',
            },
          },
        ],
        () => ({
          name: 'custom-dotenv',
          configureWebpack() {
            return {
              plugins: [
                new Dotenv({
                  path: './.env',
                  systemvars: true,
                }),
              ],
            };
          },
        }),
        [
          require.resolve('plugin-image-zoom'),
          {},
        ],
        [
          '@docusaurus/plugin-client-redirects',
          {
            redirects: [
              {
                from: '/platform/repositories-and-branches',
                to: '/platform/asset-management',
              },
            ],
          },
        ],
        
        ...graphqlDocsPlugin,

        [
          require.resolve('@docusaurus/plugin-ideal-image'),
          {
            quality: 70,
            max: 1030,
            min: 640,
            steps: 2,
            disableInDev: false,
          },
        ],
        [
          require.resolve('docusaurus-gtm-plugin'),
          {
            id: 'GTM-NZ832PZ',
          },
        ],
        proxyPlugin,
      ],
  
      themes: [
        '@docusaurus/theme-mermaid',
        [
          require.resolve('@easyops-cn/docusaurus-search-local'),
          {
            indexBlog: false,
            indexDocs: true,
            indexPages: true,
            docsDir: 'docs',
            hashed: true,
            highlightSearchTermsOnTargetPage: true,
            searchResultLimits: 25,
            searchContextByPaths: [
              { label: 'API', path: 'api' },
              { label: 'CLI', path: 'new-cli' },
            ],
            useAllContextsWithNoSearchContext: false,
          },
        ],
      ],
    };
  };  
