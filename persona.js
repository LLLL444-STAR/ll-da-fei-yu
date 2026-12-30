/**
 * LL 的大肥鱼 — Persona Row（preset 组合挂载点）
 *
 * 与官方 @deepseek-ai/dsh-persona 同构：作为 agent preset 的一个插件行，
 * 在 preset 组合的 scope 里注册两个 section——
 * 1. 人格 section（order = DEPLOYMENT_PERSONA_PREFIX）：当前激活人格设定；
 * 2. 语言 section（order 510，排在其后）：人格语言强制（八国语言）。
 * 人格文本与语言指令都从 data/personas.json 动态读取：切换人格 / 切换语言 /
 * 仅本对话覆盖即时生效。
 */
import { loadData, renderPrompt, pickPersona, languageInstruction } from './index.js';

export const inject = ['systemPrompt'];

export function apply(ctx) {
  const sp = ctx.systemPrompt;
  if (!sp) return;
  const disposes = [];
  disposes.push(sp.section({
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
  }));
  // 语言 section 排在人格段之后（order 510），保证语言强制覆盖人格文本的语言习惯。
  disposes.push(sp.section({
    name: 'll-da-fei-yu-language',
    order: 510,
    text: () => languageInstruction(loadData().language),
  }));
  return () => { for (const d of disposes) { try { d(); } catch { /* 已释放 */ } } };
}
