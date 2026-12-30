/**
 * LL 的大肥鱼 — Persona Row（preset 组合挂载点）
 *
 * 与官方 @deepseek-ai/dsh-persona 同构：作为 agent preset 的一个插件行，
 * 在 preset 组合的 scope 里注册人格 section——这是 section 对 agent 可见的
 * 唯一可靠位置（root 级注册在 preset isolate 下不可见，实测 0.0.x 教训）。
 * 人格文本从 data/personas.json 动态读取：切换人格 / 仅本对话覆盖即时生效。
 */
import { loadData, renderPrompt, pickPersona } from './index.js';

export const inject = ['systemPrompt'];

export function apply(ctx) {
  const sp = ctx.systemPrompt;
  if (!sp) return;
  const dispose = sp.section({
    name: 'll-da-fei-yu-persona',
    order: sp.getSectionOrder('DEPLOYMENT_PERSONA_PREFIX'),
    text: (assemble) => {
      const sessionId = assemble && assemble.session ? assemble.session.id : undefined;
      const data = loadData();
      const overrideId = sessionId ? data.sessionOverrides[sessionId] : undefined;
      const persona = pickPersona(data, sessionId);
      if (!persona) return '';
      return renderPrompt(persona, overrideId ? '仅本对话生效' : '全局生效');
    },
  });
  return dispose;
}
