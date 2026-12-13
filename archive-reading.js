// Keep the source text and the original controls intact through list re-renders.
(() => {
  const results = document.getElementById('libraryResults');
  if (results && !document.getElementById('archive-summaries')) {
    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.id = 'archive-summaries';
    toggle.setAttribute('aria-controls', results.id);
    function summaries(show) {
      results.classList.toggle('summary-list', !show);
      results.classList.toggle('summary-list-expanded', show);
      toggle.setAttribute('aria-expanded', String(show));
      toggle.textContent = show ? 'Hide summaries' : 'Show summaries';
    }
    summaries(false);
    toggle.addEventListener('click', () => summaries(toggle.getAttribute('aria-expanded') !== 'true'));
    results.before(toggle);
  }

  const list = document.getElementById('loadList');
  if (!list) return;
  let nextId = 0;
  // A note may fit on a wide screen but require expansion on a phone.
  const widths = new ResizeObserver(entries => {
    for (const {target} of entries) {
      if (!target.parentElement?.classList.contains('is-short')) continue;
      target.nextElementSibling.hidden = target.scrollHeight <= target.clientHeight + 1;
    }
  });
  const selector = '.gl-card-footer > .gl-note';
  function enhance(note) {
    if (note.dataset.disclosure || note.textContent.trim().length <= 110) return;
    note.dataset.disclosure = 'true';
    const wrapper = document.createElement('div');
    wrapper.className = 'archive-note';
    const more = document.createElement('button');
    more.type = 'button';
    note.id ||= 'archive-note-' + (++nextId);
    more.setAttribute('aria-controls', note.id);
    function expand(open) {
      wrapper.classList.toggle('is-short', !open);
      more.setAttribute('aria-expanded', String(open));
      more.textContent = open ? 'Show less' : 'Read full note';
    }
    expand(false);
    more.addEventListener('click', () => expand(wrapper.classList.contains('is-short')));
    note.replaceWith(wrapper);
    wrapper.append(note, more);
    widths.observe(note);
  }
  list.querySelectorAll(selector).forEach(enhance);
  new MutationObserver(records => {
    for (const change of records) for (const node of change.removedNodes) {
      if (node.nodeType !== 1 || node.isConnected) continue;
      if (node.matches('.gl-note')) widths.unobserve(node);
      node.querySelectorAll('.gl-note').forEach(note => widths.unobserve(note));
    }
    for (const change of records) for (const node of change.addedNodes) {
      if (node.nodeType !== 1) continue;
      if (node.matches(selector)) enhance(node);
      else node.querySelectorAll(selector).forEach(enhance);
    }
  }).observe(list, {subtree:true, childList:true});
})();
