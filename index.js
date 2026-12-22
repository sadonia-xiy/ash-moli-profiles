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
    let panel, signature;
    const observer = new MutationObserver(sync);
    function sync() {
        const next = document.getElementById('tsp');
        if (panel !== next) {
            observer.disconnect();
            panel = next;
            if (panel) observer.observe(panel, { childList: true, subtree: true });
        }
        const list = panel?.querySelector(':scope > .bd');
        if (!list || !panel.querySelector(':scope > .tb [data-pa="add"][title="新建配置"]')
            || panel.querySelector('[data-st-profiles]')) {
            label.remove();
            return;
        }
        if (label.nextElementSibling !== list) list.before(label);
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
