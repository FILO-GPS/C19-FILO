import { defineManifest } from '@crxjs/vite-plugin';
export default defineManifest({
  manifest_version: 3,
  name: 'FILO',
  version: '0.1.0',
  description: 'Feedback for Intentional Learning and Ownership',
  icons: {
    '16': 'icon-filo.png',
    '48': 'icon-filo.png',
    '128': 'icon-filo.png',
  },
  permissions: ['storage', 'activeTab'],
  host_permissions: [
    'https://chatgpt.com/*',
    'https://chat.openai.com/*',
    'http://localhost:3001/*',
    'http://localhost:3000/*',
  ],
  action: {
    default_popup: 'popup.html',
    default_icon: {
      '16': 'icon-filo.png',
      '48': 'icon-filo.png',
    },
  },
  content_scripts: [
    {
      matches: ['https://chatgpt.com/*', 'https://chat.openai.com/*'],
      js: ['src/content.ts'],
      run_at: 'document_idle',
    },
    {
      matches: ['http://localhost:3000/*'],
      js: ['src/webapp-bridge.ts'],
      run_at: 'document_start',
    },
  ],
  web_accessible_resources: [
    {
      resources: ['logo-filo.png', 'icon-filo.png'],
      matches: [
        'https://chatgpt.com/*',
        'https://chat.openai.com/*',
        'http://localhost:3000/*',
      ],
    },
  ],
});
