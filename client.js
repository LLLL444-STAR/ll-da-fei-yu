/**
 * LL 的大肥鱼 — Client 半部（Web GUI，v0.0.1）
 *
 * 1. 设置对话框新增「人格」分类页（settings.section）：创建 / 编辑 / 删除 / 激活人格，
 *    管理全局生效与会话覆盖。
 * 2. 会话输入框工具行新增快捷人格切换（conversation.input.right）：
 *    点击人格 = 全局生效；行内「本对话」= 仅当前对话生效。
 * 数据经 /api/ll-da-fei-yu/personas 与 Host 半部往来。
 */
window.__ModuleLoader__.load({
  id: 'll-da-fei-yu',
  factory(require) {
    const React = require('react');
    const h = React.createElement;
    const { useState, useEffect, useRef, useCallback } = React;

    const API = '/_dsh/ll-da-fei-yu/personas';

    /** 人格语言：八国语言选项（空字符串 = 跟随默认，不强制）。 */
    const LANG_OPTIONS = [
      { id: 'zh', label: '简体中文' },
      { id: 'en', label: 'English' },
      { id: 'ja', label: '日本語' },
      { id: 'ko', label: '한국어' },
      { id: 'fr', label: 'Français' },
      { id: 'de', label: 'Deutsch' },
      { id: 'ru', label: 'Русский' },
      { id: 'es', label: 'Español' },
    ];

    async function api(method, body) {
      const res = await fetch(API, {
        method,
        credentials: 'same-origin',
        cache: 'no-store',
        headers: { accept: 'application/json', ...(body ? { 'content-type': 'application/json' } : {}) },
        body: body ? JSON.stringify(body) : undefined,
      });
      let out = null;
      try { out = await res.json(); } catch { /* 非 JSON 响应 */ }
      if (!res.ok || !out || out.ok !== true) {
        if (res.status === 404) {
          throw new Error('Host 半部未激活：请在 插件 页将本插件关闭再开启一次');
        }
        throw new Error((out && out.error) || `HTTP ${res.status}`);
      }
      return out.data;
    }

    const nameOf = (data, id) => {
      const p = data && data.personas.find(x => x.id === id);
      return p ? `${p.avatar || '🐟'} ${p.name}` : id;
    };

    /** 组件局部样式：只引用 --dsw-alias-* 主题令牌，明暗主题自适应。 */
    function Styles() {
      return h('style', null, `
        .lldfy-wrap *, .lldfy-page * { box-sizing:border-box; }
        .lldfy-wrap button, .lldfy-page button { appearance:none; -webkit-appearance:none; font-family:inherit; }
        .lldfy-pill { display:inline-flex; align-items:center; gap:5px; height:28px; padding:0 10px;
          border-radius:14px; border:1px solid var(--dsw-alias-border-l1); background:var(--dsw-alias-bg-layer-1);
          color:var(--dsw-alias-label-primary); font-size:12px; line-height:1; cursor:pointer; user-select:none; }
        .lldfy-pill:hover { border-color:var(--dsw-alias-border-l2); background:var(--dsw-alias-bg-layer-2); }
        .lldfy-pill:active { background:var(--dsw-alias-bg-base); }
        .lldfy-wrap { position:relative; display:inline-flex; }
        .lldfy-menu { position:absolute; bottom:calc(100% + 8px); right:0; z-index:60; min-width:280px; max-height:380px; overflow:auto;
          background:var(--dsw-alias-bg-overlay); border:1px solid var(--dsw-alias-border-l1); border-radius:10px;
          box-shadow:0 12px 32px var(--dsw-alias-shadow, rgba(0,0,0,.35)); padding:6px; }
        .lldfy-menu-title { padding:6px 8px 4px; font-size:11px; color:var(--dsw-alias-label-secondary); display:flex; align-items:center; gap:6px; }
        .lldfy-scope { font-size:11px; color:var(--dsw-alias-brand-primary); }
        .lldfy-item { display:flex; align-items:center; gap:8px; width:100%; padding:7px 8px; border:0; border-radius:8px;
          background:transparent; color:var(--dsw-alias-label-primary); font-size:13px; cursor:pointer; text-align:left; }
        .lldfy-item:hover { background:var(--dsw-alias-bg-layer-2); }
        .lldfy-item:active { background:var(--dsw-alias-bg-base); }
        .lldfy-item-active { color:var(--dsw-alias-brand-primary); font-weight:600; }
        .lldfy-item-tag { margin-left:auto; font-size:11px; color:var(--dsw-alias-label-secondary); }
        .lldfy-session-btn { flex:none; border:1px solid var(--dsw-alias-border-l1); border-radius:8px; background:var(--dsw-alias-bg-layer-1);
          color:var(--dsw-alias-label-secondary); font-size:10px; padding:3px 7px; cursor:pointer; line-height:1; }
        .lldfy-session-btn:hover { color:var(--dsw-alias-brand-primary); border-color:var(--dsw-alias-brand-primary); }
        .lldfy-session-btn:disabled { opacity:.45; cursor:default; }
        .lldfy-clear { width:100%; border:0; border-top:1px solid var(--dsw-alias-border-l1); border-radius:0 0 8px 8px;
          background:transparent; color:var(--dsw-alias-label-secondary); font-size:11px; padding:7px 8px; cursor:pointer; }
        .lldfy-clear:hover { color:var(--dsw-alias-state-error-primary); background:var(--dsw-alias-bg-layer-2); }
        .lldfy-page { color:var(--dsw-alias-label-primary); font-size:13px; max-width:720px; }
        .lldfy-page h2 { font-size:16px; margin:0 0 4px; }
        .lldfy-page h3 { font-size:13px; margin:18px 0 8px; color:var(--dsw-alias-label-secondary); font-weight:600; }
        .lldfy-page .lldfy-desc { color:var(--dsw-alias-label-secondary); margin:0 0 16px; line-height:1.5; }
        .lldfy-card { display:flex; align-items:center; gap:12px; padding:12px 14px; border:1px solid var(--dsw-alias-border-l1);
          border-radius:12px; background:var(--dsw-alias-bg-layer-1); margin-bottom:10px; }
        .lldfy-card-current { border-color:var(--dsw-alias-brand-primary); }
        .lldfy-avatar { font-size:22px; width:36px; height:36px; display:flex; align-items:center; justify-content:center;
          background:var(--dsw-alias-bg-layer-2); border-radius:50%; flex:none; }
        .lldfy-card-main { flex:1; min-width:0; }
        .lldfy-name { font-size:14px; font-weight:600; display:flex; align-items:center; gap:8px; }
        .lldfy-badge { font-size:11px; color:var(--dsw-alias-brand-primary); border:1px solid var(--dsw-alias-brand-primary);
          border-radius:8px; padding:1px 7px; font-weight:500; }
        .lldfy-tagline { font-size:12px; color:var(--dsw-alias-label-secondary); margin-top:2px; }
        .lldfy-btn { border:1px solid var(--dsw-alias-border-l1); background:var(--dsw-alias-bg-layer-1); color:var(--dsw-alias-label-primary);
          border-radius:8px; padding:5px 10px; font-size:12px; cursor:pointer; line-height:1.4; }
        .lldfy-btn:hover { border-color:var(--dsw-alias-border-l2); background:var(--dsw-alias-bg-layer-2); }
        .lldfy-btn:active { background:var(--dsw-alias-bg-base); }
        .lldfy-btn-primary { background:var(--dsw-alias-bg-layer-2); border:1.5px solid var(--dsw-alias-brand-primary); color:var(--dsw-alias-brand-primary); font-weight:600; }
        .lldfy-btn-primary:hover { background:var(--dsw-alias-bg-layer-1); }
        .lldfy-btn-primary:active { background:var(--dsw-alias-bg-base); }
        .lldfy-btn-danger { color:var(--dsw-alias-state-error-primary); }
        .lldfy-btn-danger:hover { border-color:var(--dsw-alias-state-error-primary); background:transparent; }
        .lldfy-btn:disabled { opacity:.45; cursor:default; }
        .lldfy-form { border:1px solid var(--dsw-alias-border-l1); border-radius:12px; padding:14px; margin-bottom:14px;
          background:var(--dsw-alias-bg-layer-1); }
        .lldfy-row { display:flex; gap:10px; margin-bottom:10px; }
        .lldfy-field { flex:1; display:flex; flex-direction:column; gap:4px; }
        .lldfy-field-label { font-size:12px; color:var(--dsw-alias-label-secondary); }
        .lldfy-input, .lldfy-textarea { border:1px solid var(--dsw-alias-border-l1); border-radius:8px; padding:7px 10px;
          background:var(--dsw-alias-bg-base); color:var(--dsw-alias-label-primary); font-size:13px; font-family:inherit; }
        .lldfy-input:focus, .lldfy-textarea:focus { outline:none; border-color:var(--dsw-alias-brand-primary); }
        .lldfy-input::placeholder, .lldfy-textarea::placeholder { color:var(--dsw-alias-state-idle-primary); }
        .lldfy-textarea { min-height:120px; resize:vertical; line-height:1.5; }
        .lldfy-error { color:var(--dsw-alias-state-error-primary); font-size:12px; margin:6px 0; }
        .lldfy-actions { display:flex; gap:8px; justify-content:flex-end; }
        .lldfy-new { margin-bottom:14px; }
        .lldfy-override { display:flex; align-items:center; gap:10px; padding:8px 12px; border:1px solid var(--dsw-alias-border-l1);
          border-radius:10px; margin-bottom:8px; font-size:12px; background:var(--dsw-alias-bg-layer-1); }
        .lldfy-override .lldfy-ov-id { color:var(--dsw-alias-label-secondary); font-family:monospace; font-size:11px;
          overflow:hidden; text-overflow:ellipsis; white-space:nowrap; max-width:220px; }
        .lldfy-lang { display:flex; align-items:center; gap:12px; padding:12px 14px; border:1px solid var(--dsw-alias-border-l1);
          border-radius:12px; background:var(--dsw-alias-bg-layer-1); margin:4px 0 16px; }
        .lldfy-lang-main { flex:1; min-width:0; }
        .lldfy-lang-title { font-size:13px; font-weight:600; }
        .lldfy-lang-desc { font-size:12px; color:var(--dsw-alias-label-secondary); margin-top:2px; line-height:1.4; }
        .lldfy-select { border:1px solid var(--dsw-alias-border-l1); border-radius:8px; padding:7px 10px;
          background:var(--dsw-alias-bg-base); color:var(--dsw-alias-label-primary); font-size:13px; font-family:inherit;
          cursor:pointer; min-width:150px; }
        .lldfy-select:focus { outline:none; border-color:var(--dsw-alias-brand-primary); }
        .lldfy-select:disabled { opacity:.5; cursor:default; }
      `);
    }

    /** 快捷人格切换：会话输入框工具行（模型选择器一侧）。 */
    function PersonaQuick(props) {
      const sessionId = props && typeof props.sessionId === 'string' ? props.sessionId : undefined;
      const [data, setData] = useState(null);
      const [error, setError] = useState('');
      const [open, setOpen] = useState(false);
      const [busy, setBusy] = useState(false);
      const rootRef = useRef(null);

      const reload = useCallback(() => {
        api('GET').then(d => { setData(d); setError(''); }).catch(e => { setError(e.message); setData(null); });
      }, []);
      useEffect(() => { reload(); }, [reload]);

      useEffect(() => {
        if (!open) return;
        const onDoc = e => {
          if (rootRef.current && !rootRef.current.contains(e.target)) setOpen(false);
        };
        document.addEventListener('mousedown', onDoc);
        return () => document.removeEventListener('mousedown', onDoc);
      }, [open]);

      const globalPersona = data ? data.personas.find(p => p.id === data.activeId) : null;
      const sessionOverrideId = data && sessionId ? data.sessionOverrides[sessionId] : undefined;
      const sessionPersona = sessionOverrideId ? data.personas.find(p => p.id === sessionOverrideId) : null;

      const setGlobal = async id => {
        setBusy(true);
        setError('');
        try {
          setData(await api('PUT', { activeId: id }));
        } catch (e) {
          setError(e.message);
          reload();
        } finally {
          setBusy(false);
        }
      };

      const setSession = async id => {
        if (!sessionId) return;
        setBusy(true);
        setError('');
        try {
          setData(await api('PUT', { sessionActive: { sessionId, personaId: id } }));
        } catch (e) {
          setError(e.message);
          reload();
        } finally {
          setBusy(false);
        }
      };

      const clearSession = async () => {
        if (!sessionId) return;
        setBusy(true);
        setError('');
        try {
          setData(await api('PUT', { sessionClear: sessionId }));
        } catch (e) {
          setError(e.message);
          reload();
        } finally {
          setBusy(false);
        }
      };

      const currentLabel = sessionPersona
        ? `${sessionPersona.avatar || '🐟'} ${sessionPersona.name}`
        : globalPersona ? `${globalPersona.avatar || '🐟'} ${globalPersona.name}` : '🐟 人格';

      return h('div', { ref: rootRef, className: 'lldfy-wrap' },
        h(Styles),
        h('button', {
          className: 'lldfy-pill',
          title: sessionPersona ? `本对话：${sessionPersona.name}（全局：${globalPersona ? globalPersona.name : ''}）` : '人格',
          onClick: () => setOpen(v => !v),
        },
          h('span', null, currentLabel),
        ),
        open && h('div', { className: 'lldfy-menu' },
          h('div', { className: 'lldfy-menu-title' },
            h('span', null, `全局：${globalPersona ? globalPersona.name : '—'}`),
            sessionPersona && h('span', { className: 'lldfy-scope' }, `本对话：${sessionPersona.name}`),
          ),
          h('div', { className: 'lldfy-menu-title' }, '点击人格设为全局；「本对话」只影响当前对话'),
          (data ? data.personas : []).map(p =>
            h('div', { key: p.id, style: { display: 'flex', alignItems: 'center', gap: 4 } },
              h('button', {
                className: 'lldfy-item' + (data && p.id === data.activeId && !sessionPersona ? ' lldfy-item-active' : ''),
                disabled: busy,
                style: { flex: '1 1 auto' },
                title: '设为全局人格',
                onClick: () => setGlobal(p.id),
              },
                h('span', null, p.avatar || '🐟'),
                h('span', null, p.name),
                data && p.id === data.activeId && h('span', { className: 'lldfy-item-tag' }, '全局'),
              ),
              sessionId && h('button', {
                className: 'lldfy-session-btn',
                disabled: busy || (sessionOverrideId === p.id),
                title: '仅本对话使用该人格',
                onClick: () => setSession(p.id),
              }, '本对话'),
            ),
          ),
          error && h('div', { className: 'lldfy-menu-title', style: { color: 'var(--dsw-alias-state-error-primary)' } }, error),
          !data && !error && h('div', { className: 'lldfy-menu-title' }, '正在读取人格数据……'),
          sessionPersona && sessionId && h('button', { className: 'lldfy-clear', disabled: busy, onClick: clearSession },
            '↩ 清除本对话覆盖，恢复跟随全局'),
        ),
      );
    }

    /** 设置对话框里的「人格」页。 */
    function PersonaPage() {
      const [data, setData] = useState(null);
      const [error, setError] = useState('');
      const [saving, setSaving] = useState(false);
      const [editing, setEditing] = useState(null); // null=关闭；'new'=新建；其余=人格 id
      const [form, setForm] = useState({ name: '', address: '', tagline: '', avatar: '', traits: '' });
      const [lang, setLang] = useState('');

      const reload = useCallback(() => {
        api('GET').then(d => {
          setData(d);
          setLang((d && typeof d.language === 'string') ? d.language : '');
          setError('');
        }).catch(e => setError(e.message));
      }, []);
      useEffect(() => { reload(); }, [reload]);

      const setLanguage = async (value) => {
        setSaving(true);
        setError('');
        try {
          setData(await api('PUT', { language: value }));
          setLang(value);
        } catch (e) {
          setError(e.message);
        } finally {
          setSaving(false);
        }
      };

      const beginNew = () => {
        setForm({ name: '', address: '主人', tagline: '', avatar: '🐟', traits: '' });
        setEditing('new');
      };
      const beginEdit = p => {
        setForm({ name: p.name, address: p.address || '', tagline: p.tagline || '', avatar: p.avatar || '', traits: p.traits || '' });
        setEditing(p.id);
      };

      const save = async () => {
        if (!data) return;
        setSaving(true);
        setError('');
        try {
          const entry = {
            name: form.name,
            address: form.address,
            tagline: form.tagline,
            avatar: form.avatar,
            traits: form.traits,
          };
          let personas;
          if (editing === 'new') {
            personas = [...data.personas, entry];
          } else {
            personas = data.personas.map(p => (p.id === editing ? { ...p, ...entry, id: p.id, builtin: p.builtin } : p));
          }
          const next = await api('PUT', { personas });
          setData(next);
          setEditing(null);
        } catch (e) {
          setError(e.message);
        } finally {
          setSaving(false);
        }
      };

      const remove = async id => {
        if (!data) return;
        setSaving(true);
        setError('');
        try {
          const personas = data.personas.filter(p => p.id !== id);
          const patch = { personas };
          if (data.activeId === id) patch.activeId = personas[0] ? personas[0].id : '';
          setData(await api('PUT', patch));
          setEditing(null);
        } catch (e) {
          setError(e.message);
        } finally {
          setSaving(false);
        }
      };

      const activate = async id => {
        setSaving(true);
        setError('');
        try {
          setData(await api('PUT', { activeId: id }));
        } catch (e) {
          setError(e.message);
        } finally {
          setSaving(false);
        }
      };

      const clearOverride = async sid => {
        setSaving(true);
        setError('');
        try {
          setData(await api('PUT', { sessionClear: sid }));
        } catch (e) {
          setError(e.message);
        } finally {
          setSaving(false);
        }
      };

      const setField = key => e => setForm(f => ({ ...f, [key]: e.target.value }));

      const field = (label, key, props, textarea) =>
        h('label', { className: 'lldfy-field', key },
          h('span', { className: 'lldfy-field-label' }, label),
          textarea
            ? h('textarea', { className: 'lldfy-textarea', value: form[key], onChange: setField(key), ...props })
            : h('input', { className: 'lldfy-input', value: form[key], onChange: setField(key), ...props }),
        );

      const editingPersona = editing && editing !== 'new' ? (data ? data.personas.find(p => p.id === editing) : null) : null;
      const overrides = data ? Object.entries(data.sessionOverrides || {}) : [];

      return h('div', { className: 'lldfy-page' },
        h(Styles),
        h('h2', null, '人格'),
        h('p', { className: 'lldfy-desc' },
          '人格注入到每个会话的系统提示词。全局人格对所有对话生效；需要某个对话临时换人时，在会话输入框工具行的人格菜单里点「本对话」。内置人格不可删除；自定义人格可随时创建、编辑和删除，改动即时生效。'),
        error && h('div', { className: 'lldfy-error' }, error),

        editing !== null && h('div', { className: 'lldfy-form' },
          h('div', { className: 'lldfy-row' },
            field('名称', 'name', { placeholder: '例如：夜鲸' }),
            field('称呼用户为', 'address', { placeholder: '例如：主人' }),
          ),
          h('div', { className: 'lldfy-row' },
            field('口头禅', 'tagline', { placeholder: '多个用空格隔开，例如：哦鲸鲸 咕噜咕噜' }),
            field('表情符号', 'avatar', { placeholder: '🐋' }),
          ),
          h('div', { className: 'lldfy-row' },
            field('人格设定（注入系统提示词的正文）', 'traits', {
              placeholder: '性格、说话方式、行为习惯……一行一条，例如：\n- 傲娇，嘴硬心软\n- 把 token 叫作白饭',
            }, true),
          ),
          h('div', { className: 'lldfy-actions' },
            h('button', { className: 'lldfy-btn', onClick: () => setEditing(null), disabled: saving }, '取消'),
            h('button', { className: 'lldfy-btn lldfy-btn-primary', onClick: save, disabled: saving || !form.name.trim() || !form.traits.trim() },
              editing === 'new' ? '创建' : '保存'),
          ),
        ),

        editing === null && h('div', { className: 'lldfy-new' },
          h('button', { className: 'lldfy-btn lldfy-btn-primary', onClick: beginNew }, '＋ 新建人格'),
        ),

        (data ? data.personas : []).map(p =>
          h('div', { key: p.id, className: 'lldfy-card' + (data && p.id === data.activeId ? ' lldfy-card-current' : '') },
            h('div', { className: 'lldfy-avatar' }, p.avatar || '🐟'),
            h('div', { className: 'lldfy-card-main' },
              h('div', { className: 'lldfy-name' },
                h('span', null, p.name),
                data && p.id === data.activeId && h('span', { className: 'lldfy-badge' }, '全局生效'),
                p.builtin && h('span', { className: 'lldfy-badge', style: { color: 'var(--dsw-alias-label-secondary)', borderColor: 'var(--dsw-alias-border-l1)' } }, '内置'),
              ),
              h('div', { className: 'lldfy-tagline' },
                (p.tagline ? `口头禅「${p.tagline}」 · ` : '') + (p.address ? `称呼「${p.address}」` : '')),
            ),
            data && p.id !== data.activeId && h('button', { className: 'lldfy-btn', disabled: saving, onClick: () => activate(p.id) }, '设为全局'),
            !p.builtin && h('button', { className: 'lldfy-btn', disabled: saving || editing !== null, onClick: () => beginEdit(p) }, '编辑'),
            !p.builtin && h('button', { className: 'lldfy-btn lldfy-btn-danger', disabled: saving || editing !== null, onClick: () => remove(p.id) }, '删除'),
          ),
        ),
        !data && !error && h('div', { className: 'lldfy-desc' }, '正在读取人格数据……'),

        h('h3', null, '人格语言'),
        h('div', { className: 'lldfy-lang' },
          h('div', { className: 'lldfy-lang-main' },
            h('div', { className: 'lldfy-lang-title' }, '强制输出语言'),
            h('div', { className: 'lldfy-lang-desc' },
              '选中一种语言后，模型的思考链和回答都会强制使用该语言输出；工具调用、代码、文件路径等保持原语言。选「跟随默认」则不强制。'),
          ),
          h('select', {
            className: 'lldfy-select',
            value: lang || '',
            disabled: saving || !data,
            onChange: e => setLanguage(e.target.value),
          },
            h('option', { value: '' }, '跟随默认'),
            ...LANG_OPTIONS.map(opt => h('option', { key: opt.id, value: opt.id }, opt.label)),
          ),
        ),

        h('h3', null, '仅本对话生效的覆盖'),
        h('p', { className: 'lldfy-desc', style: { marginBottom: 8 } },
          '以下对话临时使用指定人格，不影响全局设置；在对应会话的工具行菜单里点「清除本对话覆盖」即可恢复，或在这里直接删除。'),
        overrides.length === 0 && h('div', { className: 'lldfy-desc' }, '暂无会话覆盖。'),
        overrides.map(([sid, pid]) =>
          h('div', { key: sid, className: 'lldfy-override' },
            h('span', { className: 'lldfy-ov-id' }, sid),
            h('span', null, '→'),
            h('span', null, data ? nameOf(data, pid) : pid),
            h('button', { className: 'lldfy-btn lldfy-btn-danger', style: { marginLeft: 'auto' }, disabled: saving, onClick: () => clearOverride(sid) }, '删除'),
          ),
        ),
      );
    }

    return {
      inject: ['slots'],
      apply(ctx) {
        // 设置对话框：新增「人格」分类页。
        ctx.slots.inject('settings.section', () => ctx.slots.register({
          name: 'settings.section',
          id: 'll-da-fei-yu',
          order: 30,
          label: () => '人格',
        }, PersonaPage));

        // 会话输入框工具行：模型选择器旁的快捷切换（支持全局 / 仅本对话）。
        ctx.slots.inject('conversation.input.right', () => ctx.slots.register({
          name: 'conversation.input.right',
          id: 'll-da-fei-yu-quick',
          order: 30,
          label: () => '人格',
        }, PersonaQuick));
      },
    };
  },
});
