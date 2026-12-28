   
                                                                      
                                                                          
                                
   

export const MAX_LOGS = 1000;
export const RANGES = Object.freeze({ '7d': 7, '30d': 30 });

const finite = (value) => {
  const number = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(number) ? number : 0;
};

const logTime = (log) => finite(log?.created_at) * 1000;

export function parseLogs(body) {
  const data = Array.isArray(body?.data) ? body.data : Array.isArray(body) ? body : [];
  return data.map((log) => ({
    id: finite(log?.id),
    createdAt: logTime(log),
    type: finite(log?.type),
    model: typeof log?.model_name === 'string' ? log.model_name : '',
    promptTokens: finite(log?.prompt_tokens),
    completionTokens: finite(log?.completion_tokens),
    quota: finite(log?.quota),
    useTime: finite(log?.use_time),
    isStream: log?.is_stream === true,
  }));
}

function startOfRange(range, now) {
  if (range === '7d') return now - 7 * 24 * 60 * 60 * 1000;
  if (range === '30d') return now - 30 * 24 * 60 * 60 * 1000;
  return 0;
}

   
                                                      
                                                
                                        
   
export function summarizeUsage(logs, { range = '7d', now = Date.now() } = {}) {
  const from = startOfRange(range, now);
  const consumed = logs
    .filter((log) => log.type === 2 && log.createdAt >= from)
    .sort((a, b) => b.createdAt - a.createdAt);
  const total = { calls: 0, promptTokens: 0, completionTokens: 0, tokens: 0, quota: 0, useTimeMs: 0 };
  const models = new Map();
  const days = new Map();
  for (const log of consumed) {
    const tokens = log.promptTokens + log.completionTokens;
    total.calls += 1;
    total.promptTokens += log.promptTokens;
    total.completionTokens += log.completionTokens;
    total.tokens += tokens;
    total.quota += log.quota;
    total.useTimeMs += log.useTime * 1000;
    const row = models.get(log.model) ?? { model: log.model, calls: 0, promptTokens: 0, completionTokens: 0, tokens: 0, quota: 0 };
    row.calls += 1;
    row.promptTokens += log.promptTokens;
    row.completionTokens += log.completionTokens;
    row.tokens += tokens;
    row.quota += log.quota;
    models.set(log.model, row);
    const day = new Date(log.createdAt);
    const key = `${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, '0')}-${String(day.getDate()).padStart(2, '0')}`;
    const daily = days.get(key) ?? { day: key, calls: 0, tokens: 0, quota: 0 };
    daily.calls += 1;
    daily.tokens += tokens;
    daily.quota += log.quota;
    days.set(key, daily);
  }
  const byModel = [...models.values()].sort((a, b) => b.tokens - a.tokens || b.calls - a.calls || a.model.localeCompare(b.model));
  const byDay = [...days.values()].sort((a, b) => a.day.localeCompare(b.day));
  return {
    range,
    from,
    total,
    byModel,
    byDay,
    recent: consumed.slice(0, 30),
    available: logs.length,
    matched: consumed.length,
    truncated: logs.length >= MAX_LOGS,
  };
}
