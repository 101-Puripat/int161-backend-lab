export function setupNavigation() {
  const sidebar = document.querySelector('#sidebar');
  const drawer = document.querySelector('#menu-drawer');
  const toggle = document.querySelector('#menu-toggle');
  const close = document.querySelector('#menu-close');
  const label = document.querySelector('#menu-label');
  const compact = matchMedia('(max-width: 1100px)');
  const layout = document.documentElement;
  const anchor = document.createComment('desktop navigation');
  sidebar.before(anchor);
  let collapsed = false;
  try {
    collapsed = localStorage.getItem('int161.sidebar.collapsed') === 'yes';
  } catch { /* Storage is optional. */ }

  function render() {
    const open = compact.matches ? drawer.open : !collapsed;
    sidebar.hidden = !open;
    layout.classList.toggle('sidebar-collapsed', !compact.matches && collapsed);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-controls', compact.matches ? drawer.id : sidebar.id);
    label.textContent = open ? 'ซ่อนเมนู' : 'เปิดเมนู';
    document.body.classList.toggle('menu-open', drawer.open);
  }

  function closeMenu() {
    if (compact.matches) {
      drawer.close();
    } else {
      collapsed = true;
      remember();
    }
    render();
    toggle.focus();
  }
  function remember() {
    try { localStorage.setItem('int161.sidebar.collapsed', collapsed ? 'yes' : 'no'); } catch {}
  }
  function changeLayout() {
    if (drawer.open) drawer.close();
    if (compact.matches) drawer.append(sidebar);
    else anchor.after(sidebar);
    render();
  }
  toggle.addEventListener('click', () => {
    if (compact.matches) {
      sidebar.hidden = false;
      drawer.showModal();
      close.focus();
    } else {
      collapsed = !collapsed;
      remember();
    }
    render();
  });
  close.addEventListener('click', closeMenu);
  drawer.addEventListener('close', render);
  drawer.addEventListener('click', event => {
    if (event.target === drawer) {
      const bounds = drawer.getBoundingClientRect();
      if (event.clientX > bounds.right || event.clientY > bounds.bottom) closeMenu();
    }
  });
  sidebar.addEventListener('click', event => {
    if (drawer.open && event.target.closest('[data-view], [data-task], [data-final-task], .brand')) closeMenu();
  });
  compact.addEventListener('change', changeLayout);
  changeLayout();
}
