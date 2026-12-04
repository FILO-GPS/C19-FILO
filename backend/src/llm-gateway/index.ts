import { LLMGateway } from './types';
import { ProviderLLMGateway } from './provider-gateway';
import { MockLLMGateway } from './mock-gateway';

export * from './types';
export { ProviderLLMGateway } from './provider-gateway';
export { MockLLMGateway } from './mock-gateway';

let instance: LLMGateway | null = null;

export function createLLMGateway(forceMode?: 'mock' | 'provider'): LLMGateway {
  if (instance && !forceMode) {
    return instance;
  }

  const mode =
    forceMode ||
    process.env.LLM_GATEWAY_MODE ||
    process.env.LLM_PROVIDER_MODE ||
    'mock';

  let gateway: LLMGateway;
  if (mode === 'provider' || mode === 'real' || mode === 'live') {
    gateway = new ProviderLLMGateway();
  } else {
    gateway = new MockLLMGateway();
  }

  if (!forceMode) {
    instance = gateway;
  }

  return gateway;
}
