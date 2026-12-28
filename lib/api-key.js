import * as dshLlm from '@deepseek-ai/dsh-llm';
import { normalizeApiKey } from './util.js';

export function localAssertUsableApiKey(raw, pkg, ref) {
  const checked = normalizeApiKey(raw);
  if (checked.ok) return checked.value;
  const reason = checked.reason === 'empty' ? 'is blank' : 'contains characters that cannot be sent in an HTTP header';
  throw new dshLlm.LlmError(`${pkg}: the API key from ${ref} ${reason}; set ${ref} to the raw key or update it on the Models page`, 'INVALID_CREDENTIAL');
}

export const assertUsableApiKey = typeof dshLlm.assertUsableApiKey === 'function' ? dshLlm.assertUsableApiKey : localAssertUsableApiKey;
