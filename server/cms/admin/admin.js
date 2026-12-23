// GyanPro admin: confirmations, picture picker and the simple text editor.
(() => {
  // Confirm before deleting
  document.querySelectorAll('button[data-confirm]').forEach(b => b.addEventListener('click', e => { if (!confirm(b.dataset.confirm)) e.preventDefault(); }));
  document.querySelectorAll('form[data-confirm]').forEach(f => f.addEventListener('submit', e => { if (!confirm(f.dataset.confirm)) e.preventDefault(); }));

  const form = document.querySelector('form.edit[data-upload]');
  if (!form) return;
  let dirty = false;
  form.addEventListener('input', () => { dirty = true; });
  form.addEventListener('submit', () => { dirty = false; });
  addEventListener('beforeunload', e => { if (dirty) { e.preventDefault(); e.returnValue = ''; } });

  const upload = file => {
    const fd = new FormData(); fd.append('file', file); fd.append('csrf', form.dataset.csrf);
    return fetch(form.dataset.upload, { method: 'POST', body: fd, credentials: 'same-origin' }).then(r => r.json()).then(j => { if (j.error) throw new Error(j.error); return j.url; });
  };

  // Picture fields
  form.querySelectorAll('.imgpick').forEach(box => {
    const prev = box.querySelector('.preview'), url = box.querySelector('input.url'), file = box.querySelector('input[type=file]');
    const show = src => { prev.style.backgroundImage = src ? `url("${src}")` : ''; prev.innerHTML = src ? '' : '<span>No picture yet</span>'; };
    box.querySelectorAll('[data-pick]').forEach(b => b.addEventListener('click', () => { url.value = b.dataset.pick; file.value = ''; show(b.style.backgroundImage.slice(5, -2)); dirty = true; }));
    file.addEventListener('change', () => { if (file.files[0]) show(URL.createObjectURL(file.files[0])); });
    box.querySelector('.clear').addEventListener('click', () => { url.value = ''; file.value = ''; show(''); dirty = true; });
  });

  // Rich text editors (new lines become paragraphs)
  try { document.execCommand('defaultParagraphSeparator', false, 'p'); } catch (e) {}
  form.querySelectorAll('.rich').forEach(rich => {
    const area = rich.querySelector('.area'), src = rich.querySelector('.src');
    const sync = () => { if (!rich.classList.contains('source')) src.value = area.innerHTML; };
    area.addEventListener('input', sync);
    area.addEventListener('paste', e => {
      // paste as clean text with paragraphs (avoids Word/Google Docs styling)
      const text = e.clipboardData && e.clipboardData.getData('text/plain');
      if (!text) return;
      e.preventDefault();
      const html = text.split(/\n{2,}/).map(p => '<p>' + p.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c])).replace(/\n/g, '<br>') + '</p>').join('');
      document.execCommand('insertHTML', false, html); sync();
    });
    rich.querySelectorAll('[data-cmd]').forEach(b => b.addEventListener('click', () => {
      const c = b.dataset.cmd;
      if (c === 'html') {
        if (rich.classList.toggle('source')) { src.value = area.innerHTML; src.focus(); }
        else { area.innerHTML = src.value; }
        return;
      }
      area.focus();
      if (c === 'h2' || c === 'h3' || c === 'p' || c === 'blockquote') document.execCommand('formatBlock', false, c.toUpperCase());
      else if (c === 'link') { const u = prompt('Link address (for example /contact/ or https://…)'); if (u) document.execCommand('createLink', false, u); }
      else if (c === 'image') {
        const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/jpeg,image/png,image/webp,image/gif';
        const range = getSelection().rangeCount ? getSelection().getRangeAt(0) : null;
        inp.onchange = () => upload(inp.files[0]).then(u => {
          const alt = prompt('Describe the picture in a few words (for screen readers)') || '';
          area.focus(); if (range) { const s = getSelection(); s.removeAllRanges(); s.addRange(range); }
          document.execCommand('insertHTML', false, `<p><img src="${u}" alt="${alt.replace(/"/g, '&quot;')}"></p>`); sync();
        }).catch(err => alert(err.message));
        inp.click();
      } else document.execCommand(c, false, null);
      sync(); dirty = true;
    }));
    form.addEventListener('submit', () => { if (rich.classList.contains('source')) area.innerHTML = src.value; else src.value = area.innerHTML; });
  });

  // Suggest the web address from the title for new items
  const title = form.querySelector('#i-title'), slug = form.querySelector('.slug input');
  if (title && slug && !slug.value) title.addEventListener('input', () => { slug.placeholder = title.value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 70); });
})();
