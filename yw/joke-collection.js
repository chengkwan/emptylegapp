(() => {
  const search = document.querySelector('#joke-search');
  const list = document.querySelector('#joke-collection');
  const count = document.querySelector('#joke-count');
  const entries = goferJokes.map(text => {
    const item = document.createElement('li');
    item.textContent = text;
    return { item, normalized: text.toLocaleLowerCase() };
  });
  list.replaceChildren(...entries.map(({ item }) => item));

  function filter() {
    const query = search.value.trim().toLocaleLowerCase();
    let shown = 0;
    for (const { item, normalized } of entries) {
      item.hidden = !normalized.includes(query);
      if (!item.hidden) shown++;
    }
    count.textContent = query ? `${shown} of ${entries.length} jokes` : `${entries.length} jokes`;
  }

  search.addEventListener('input', filter);
  document.querySelector('#joke-search-tools').hidden = false;
  filter();
})();
