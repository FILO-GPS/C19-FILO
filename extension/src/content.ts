import { ChatGPTWebAdapter } from './adapters/ChatGPTWebAdapter';
import { AIClient } from './api/aiClient';
import { ChromeStorageSessionProvider } from './storage/chromeSessionProvider';
import { AlertSocraticoForm } from './components/AlertSocraticoForm';
import { ExtensionSessionController } from './controllers/ExtensionSessionController';

const env = (import.meta as unknown as { env?: { VITE_API_BASE_URL?: string } })
  .env;
const apiBaseUrl = env?.VITE_API_BASE_URL || 'http://localhost:3001';

const adapter = new ChatGPTWebAdapter();
const aiClient = new AIClient(apiBaseUrl, 2000);
const sessionProvider = new ChromeStorageSessionProvider();
const alertForm = new AlertSocraticoForm();

const controller = new ExtensionSessionController(
  adapter,
  aiClient,
  sessionProvider,
  alertForm,
);
controller.avvia();
