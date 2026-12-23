(() => {
    const id = 'ash-moli-profiles';
    if (window.__ashMoliProfiles) return;
    window.__ashMoliProfiles = true;
    const label = document.createElement('label');
    label.id = id;
    label.style.cssText = 'display:block;flex:none;margin:8px 14px;font-size:14px';
    const title = document.createElement('span');
    const picker = document.createElement('select');
    picker.className = 'fi';
    picker.style.cssText = 'display:block;width:100%;margin-top:5px;font-size:16px;min-height:44px';
    label.append(title, picker);
    const section = document.createElement('div');
    section.style.cssText = label.style.cssText;
    label.style.margin = '0 0 6px';
    const row = document.createElement('div');
    row.style.cssText = 'display:flex;align-items:flex-end;gap:6px';
    label.style.cssText = 'display:block;flex:1;min-width:0;margin:0';
    picker.style.setProperty('width','100%','important');
    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.title = '编辑当前配置的模型';
    toggle.setAttribute('aria-label', toggle.title);
    toggle.style.cssText = 'display:grid;place-items:center;flex:0 0 44px;height:44px;background:transparent;color:inherit;border:0;cursor:pointer;font-size:16px';
    const icon = document.createElement('i');
    icon.setAttribute('aria-hidden','true');
    toggle.append(icon);
    row.append(label,toggle);
    const editor = document.createElement('div');
    editor.id = id + '-editor';
    toggle.setAttribute('aria-controls',editor.id);
    section.append(row,editor);
    const fold = document.createElement('button');
    fold.type = 'button';
    fold.style.cssText = 'display:flex;align-items:center;gap:6px;min-height:34px;background:transparent;color:inherit;border:0;padding:0;cursor:pointer;font:inherit';
    const style = document.createElement('style');
    style.textContent = '#tsp > [data-ash-folded] + .bd { display:none !important }';
    section.append(fold,style);
    function showList(open) {
        section.toggleAttribute('data-ash-folded', !open);
        fold.setAttribute('aria-expanded', String(open));
        fold.textContent = open ? '▾ 收起本机配置列表' : '▸ 展开本机配置列表';
    }
    fold.addEventListener('click', e => {
        e.stopPropagation();
        showList(section.hasAttribute('data-ash-folded'));
    });
    function reveal(e) {
        if (!section.isConnected || !section.hasAttribute('data-ash-folded')) return;
        if (e.target.closest('.tb input[type="search"], .tagbar [data-tf], .tb [data-pa="multi"], .tb [data-pa="add"]')) showList(true);
    }
    function expand(open) {
        editor.style.display = open ? 'block' : 'none';
        editor.style.marginTop = '8px';
        toggle.setAttribute('aria-expanded',String(open));
        toggle.title = open ? '收起模型设置' : '编辑当前配置的模型';
        toggle.setAttribute('aria-label',toggle.title);
        icon.className = open ? 'fa-solid fa-chevron-up' : 'fa-solid fa-pencil';
        if (!open) manual.value = '';
    }
    toggle.addEventListener('click', e => {
        e.stopPropagation();
        sync();
        expand(editor.style.display === 'none');
    });
    editor.addEventListener('keydown', e => {
        if (e.key === 'Escape') {
            e.stopPropagation();
            expand(false);
            toggle.focus();
        }
    });
    const models = document.createElement('select');
    const manual = document.createElement('input');
    const apply = document.createElement('button');
    const caption = document.createElement('div');
    for (const el of [models, manual, apply]) {
        el.className = 'fi';
        el.style.cssText = picker.style.cssText;
        for (const type of ['input','click','change']) el.addEventListener(type, e => e.stopPropagation());
    }
    models.setAttribute('aria-label','切换当前模型');
    manual.placeholder = '手动输入模型 ID';
    manual.autocomplete = 'off';
    apply.type = 'button';
    apply.textContent = '应用模型';
    const edit = document.createElement('div');
    edit.style.cssText = 'display:flex;gap:6px';
    manual.style.minWidth = '0';
    apply.style.width = '7em';
    edit.append(manual,apply);
    editor.append(caption, models, edit);
    expand(false);
    const get = id => document.getElementById(id);
    let target, source, lastModel, modelSignature, profile;
    function updateModels() {
        const api = get('main_api')?.value === 'openai' ? get('chat_completion_source')?.value : '';
        const name = api === 'makersuite' ? 'google' : api;
        const next = name ? get('model_' + name + '_select') : null;
        const field = api === 'custom' ? get('custom_model_id') : null;
        const current = (field || next)?.value || '';
        const changed = target !== next || source !== api || profile !== picker.value || lastModel !== current;
        target = next;
        source = api;
        profile = picker.value;
        lastModel = current;
        if (changed) manual.value = '';
        const opts = Array.from(next?.options || []).filter(o => o.value && !o.disabled)
            .map(o => [o.value, o.textContent]);
        const key = JSON.stringify([current,opts]);
        if (modelSignature !== key) {
            modelSignature = key;
            models.replaceChildren(new Option(opts.length ? '选择模型' : '原生列表为空，请先连接', ''),
                ...opts.map(([id,text]) => new Option(text,id)));
            models.options[0].disabled = true;
            models.value = opts.some(([id]) => id === current) ? current : '';
            caption.textContent = '当前模型 · ' + (current || '请在插头中确认连接');
            caption.style.overflowWrap = 'anywhere';
        }
        models.disabled = !opts.length || next.disabled;
        edit.style.display = field && !field.disabled && !get('custom_model_id_block')?.classList.contains('displayNone') ? 'flex' : 'none';
        return !changed;
    }
    models.addEventListener('change', () => {
        const value = models.value;
        if (!updateModels() || !value || models.disabled || !Array.from(target.options).some(o=>o.value===value && !o.disabled)) return;
        target.value = value;
        target.dispatchEvent(new Event('change',{bubbles:true}));
        updateModels();
    });
    apply.addEventListener('click', () => {
        const value = manual.value.trim();
        if (!value || !updateModels() || edit.style.display === 'none') return;
        const field = get('custom_model_id');
        field.value = value;
        field.dispatchEvent(new Event('input',{bubbles:true}));
        updateModels();
    });
    let panel, signature;
    const observer = new MutationObserver(sync);
    function sync() {
        const next = document.getElementById('tsp');
        if (panel !== next) {
            observer.disconnect();
            panel?.removeEventListener('input', reveal, true);
            panel?.removeEventListener('click', reveal, true);
            panel = next;
            panel?.addEventListener('input', reveal, true);
            panel?.addEventListener('click', reveal, true);
            if (panel) observer.observe(panel, { childList: true, subtree: true });
        }
        const list = panel?.querySelector(':scope > .bd');
        if (!list || !panel.querySelector(':scope > .tb [data-pa="add"][title="新建配置"]')
            || panel.querySelector('[data-st-profiles]')) {
            if (section.isConnected) section.remove();
            expand(false);
            return;
        }
        if (section.nextElementSibling !== list) {
            expand(false);
            showList(false);
            list.before(section);
        }
        const original = document.getElementById('connection_profiles');
        const rows = Array.from(original?.options || []).filter(o => o.value)
            .map(o => [o.value, o.textContent, o.disabled]);
        const key = JSON.stringify(rows);
        if (signature !== key) {
            signature = key;
            title.textContent = '酒馆原生配置 · ' + rows.length;
            const empty = new Option(rows.length ? '选择插头里保存的配置' : '请先在酒馆插头中保存配置', '');
            empty.disabled = true;
            picker.replaceChildren(empty, ...rows.map(([value, name, disabled]) => {
                const option = new Option(name, value);
                option.disabled = disabled;
                return option;
            }));
        }
        picker.disabled = !rows.length || original.disabled;
        const value = original?.value || '';
        if (picker.value !== value) picker.value = value;
        if (profile !== value) expand(false);
        updateModels();
    }
    for (const type of ['input', 'click']) picker.addEventListener(type, e => e.stopPropagation());
    picker.addEventListener('change', e => {
        e.stopPropagation();
        const original = document.getElementById('connection_profiles');
        const value = picker.value;
        if (value && original && !original.disabled && original.value !== value &&
            Array.from(original.options).some(o => o.value === value && !o.disabled)) {
            original.value = value;
            original.dispatchEvent(new Event('change', { bubbles: true }));
        }
        sync();
    });
    new MutationObserver(() => {
        if (panel !== document.getElementById('tsp')) sync();
    }).observe(document.body, { childList: true });
    document.addEventListener('change', e => { if (e.target.id === 'connection_profiles') sync(); });
    // Native profile edits can update the select without dispatching change.
    setInterval(() => { if (label.isConnected && label.getClientRects().length) sync(); }, 1500);
    sync();
})();
