import type { Child } from 'hono/jsx';
import type { Member } from '../db';
import { avatarInitials, avatarSrc, type AvatarMember } from '../avatar';

const SITE_URL = 'https://products.formidable.builders';
const SITE_DESCRIPTION = 'Projects close to launch need the right people.';
const OG_IMAGE_URL = `${SITE_URL}/formidable-products-og.png`;
const THEME_STORAGE_KEY = 'formidable-products-theme';

const THEME_INIT_SCRIPT = `
  try {
    const savedTheme = localStorage.getItem('${THEME_STORAGE_KEY}');
    document.documentElement.dataset.theme = savedTheme === 'light' ? 'light' : 'dark';
  } catch {
    document.documentElement.dataset.theme = 'dark';
  }
`;

function frontendApiFrom(publishableKey: string): string {
  try {
    return atob(publishableKey.split('_')[2] ?? '').replace(/\$$/, '');
  } catch {
    return '';
  }
}

const CODEX_SVG = `<svg fill="currentColor" fill-rule="evenodd" height="1em" style="flex:none;line-height:1" viewBox="0 0 24 24" width="1em" xmlns="http://www.w3.org/2000/svg"><title>Codex</title><path clip-rule="evenodd" d="M8.086.457a6.105 6.105 0 013.046-.415c1.333.153 2.521.72 3.564 1.7a.117.117 0 00.107.029c1.408-.346 2.762-.224 4.061.366l.063.03.154.076c1.357.703 2.33 1.77 2.918 3.198.278.679.418 1.388.421 2.126a5.655 5.655 0 01-.18 1.631.167.167 0 00.04.155 5.982 5.982 0 011.578 2.891c.385 1.901-.01 3.615-1.183 5.14l-.182.22a6.063 6.063 0 01-2.934 1.851.162.162 0 00-.108.102c-.255.736-.511 1.364-.987 1.992-1.199 1.582-2.962 2.462-4.948 2.451-1.583-.008-2.986-.587-4.21-1.736a.145.145 0 00-.14-.032c-.518.167-1.04.191-1.604.185a5.924 5.924 0 01-2.595-.622 6.058 6.058 0 01-2.146-1.781c-.203-.269-.404-.522-.551-.821a7.74 7.74 0 01-.495-1.283 6.11 6.11 0 01-.017-3.064.166.166 0 00.008-.074.115.115 0 00-.037-.064 5.958 5.958 0 01-1.38-2.202 5.196 5.196 0 01-.333-1.589 6.915 6.915 0 01.188-2.132c.45-1.484 1.309-2.648 2.577-3.493.282-.188.55-.334.802-.438.286-.12.573-.22.861-.304a.129.129 0 00.087-.087A6.016 6.016 0 015.635 2.31C6.315 1.464 7.132.846 8.086.457zm-.804 7.85a.848.848 0 00-1.473.842l1.694 2.965-1.694 2.966a.848.848 0 001.473.841l1.936-3.387a.847.847 0 000-.84L7.282 8.306zm3.44 6.789a.848.848 0 000 1.695h3.393a.848.848 0 000-1.695h-3.393z"></path></svg>`;

export function CodexBadge() {
  return (
    <a class="footer-badge" href="https://openai.com/codex/" rel="noopener noreferrer" target="_blank">
      <span class="codex-icon" dangerouslySetInnerHTML={{ __html: CODEX_SVG }}></span>
      Build with Codex
    </a>
  );
}

export function EuAccBadge() {
  return (
    <a class="footer-badge eu-acc-badge" href="https://www.eu-acc.ro/" rel="noopener noreferrer" target="_blank">
      <img alt="eu/acc Romania" class="eu-acc-logo" height="18" src="https://www.eu-acc.ro/eu-acc-logo-white.svg" width="100" />
    </a>
  );
}

function ThemeToggle() {
  return (
    <button aria-label="Use light theme" aria-pressed="false" class="theme-toggle" data-theme-toggle type="button">
      <svg aria-hidden="true" class="theme-toggle-icon" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="1.8" viewBox="0 0 24 24">
        <circle cx="12" cy="12" r="3.5" />
        <path d="M12 2.5v2M12 19.5v2M21.5 12h-2M4.5 12h-2M18.7 5.3l-1.4 1.4M6.7 17.3l-1.4 1.4M18.7 18.7l-1.4-1.4M6.7 6.7 5.3 5.3" />
      </svg>
      <span class="theme-toggle-label">Light theme</span>
      <span aria-hidden="true" class="theme-switch">
        <span></span>
      </span>
    </button>
  );
}

function NavLinks(props: { member: Member | null; mobile?: boolean }) {
  const className = props.mobile ? 'nav nav-sheet' : 'nav';
  return (
    <nav class={className} aria-label={props.mobile ? 'Mobile navigation' : 'Primary navigation'}>
      <a data-nav-path="/board" href="/board">
        Board
      </a>
      <a data-nav-path="/members" href="/members">
        Members
      </a>
      <ThemeToggle />
      {props.member ? (
        <>
          <a class="nav-profile" data-nav-path="/me" href="/me">
            <Avatar member={props.member} size={24} />
            My profile
          </a>
          {props.member.is_admin ? (
            <a data-nav-path="/admin" href="/admin">
              Admin
            </a>
          ) : null}
          <a class="nav-quiet" href="/sign-out">
            Sign out
          </a>
        </>
      ) : (
        <span class="nav-auth-links" data-auth-navigation="signed-out">
          <a class="btn btn-primary" href="/sign-in">
            Sign in
          </a>
        </span>
      )}
    </nav>
  );
}

const UI_SCRIPT = `
  const themeStorageKey = '${THEME_STORAGE_KEY}';
  const themeColor = document.querySelector('meta[name="theme-color"]');
  const themeToggles = document.querySelectorAll('[data-theme-toggle]');
  const applyTheme = (theme) => {
    const isLight = theme === 'light';
    document.documentElement.dataset.theme = isLight ? 'light' : 'dark';
    if (themeColor) themeColor.content = isLight ? '#faf8f0' : '#050510';
    themeToggles.forEach((toggle) => {
      toggle.setAttribute('aria-pressed', String(isLight));
      toggle.setAttribute('aria-label', isLight ? 'Use dark theme' : 'Use light theme');
    });
  };
  applyTheme(document.documentElement.dataset.theme);
  themeToggles.forEach((toggle) => {
    toggle.addEventListener('click', () => {
      const theme = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
      applyTheme(theme);
      try { localStorage.setItem(themeStorageKey, theme); } catch {}
      if (document.querySelector('.auth-hero')) location.reload();
    });
  });

  const syncAuthenticatedNavigation = () => {
    document.querySelectorAll('[data-auth-navigation="signed-out"]').forEach((navigation) => {
      const profile = document.createElement('a');
      profile.dataset.navPath = '/me';
      profile.href = '/me';
      profile.textContent = 'My profile';
      const signOut = document.createElement('a');
      signOut.className = 'nav-quiet';
      signOut.href = '/sign-out';
      signOut.textContent = 'Sign out';
      navigation.replaceChildren(profile, signOut);
      navigation.dataset.authNavigation = 'signed-in';
    });
  };
  window.clerkReady?.then((Clerk) => {
    const revalidateNavigation = (sessionId) => {
      if (!sessionId) return;
      const revalidationKey = 'formidable-navigation-revalidated:' + sessionId;
      if (sessionStorage.getItem(revalidationKey)) return;
      sessionStorage.setItem(revalidationKey, 'true');
      location.reload();
    };
    const sync = () => {
      if (!Clerk.user) return;
      const sessionId = document.querySelector('[data-auth-navigation="signed-out"]') ? Clerk.session?.id : undefined;
      syncAuthenticatedNavigation();
      revalidateNavigation(sessionId);
    };
    Clerk.addListener(sync);
  });
  const messages = {
    'profile-saved': 'Profile saved.',
    'project-published': 'Project published to the board.',
    'project-updated': 'Project changes saved.',
    'project-hidden': 'Project hidden from the board.',
    'project-shown': 'Project is visible on the board.',
    'project-deleted': 'Project deleted.',
    'status-updated': 'Project status updated.',
    'interest-saved': 'You raised your hand for this project.',
    'member-approved': 'Member approved.',
    'member-removed': 'Member removed.'
  };
  const openDialog = (id) => document.getElementById(id)?.showModal();
  document.querySelectorAll('[data-dialog-open]').forEach((button) => {
    button.addEventListener('click', () => openDialog(button.dataset.dialogOpen));
  });
  document.querySelectorAll('[data-dialog-close]').forEach((button) => {
    button.addEventListener('click', () => button.closest('dialog')?.close());
  });
  document.querySelectorAll('dialog').forEach((dialog) => {
    dialog.addEventListener('click', (event) => {
      if (event.target === dialog) dialog.close();
    });
  });
  const toastKey = new URLSearchParams(location.search).get('toast');
  const toastRegion = document.querySelector('[data-toast-region]');
  if (toastKey && messages[toastKey] && toastRegion) {
    const toast = document.createElement('div');
    toast.className = 'toast toast-success';
    toast.innerHTML = '<span>' + messages[toastKey] + '</span><button type="button" aria-label="Dismiss notification">Dismiss</button>';
    toast.querySelector('button')?.addEventListener('click', () => toast.remove());
    toastRegion.append(toast);
    history.replaceState({}, '', location.pathname + location.hash);
    window.setTimeout(() => toast.remove(), 5000);
  }
  document.querySelectorAll('[data-nav-path]').forEach((link) => {
    if (link.getAttribute('data-nav-path') === location.pathname) link.setAttribute('aria-current', 'page');
  });

  // Enhance [data-select] native selects into shadcn-style popover listboxes.
  const CHEVRON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
  const CHECK = '<svg class="select-check" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 13 4 4 10-10"/></svg>';
  const closers = [];
  document.querySelectorAll('[data-select]').forEach((wrap) => {
    const select = wrap.querySelector('select');
    if (!select) return;
    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.className = 'select-trigger';
    trigger.setAttribute('aria-haspopup', 'listbox');
    trigger.setAttribute('aria-expanded', 'false');
    if (select.getAttribute('aria-label')) trigger.setAttribute('aria-label', select.getAttribute('aria-label'));
    const value = document.createElement('span');
    value.className = 'select-value';
    trigger.append(value);
    trigger.insertAdjacentHTML('beforeend', CHEVRON);
    const menu = document.createElement('ul');
    menu.className = 'select-menu';
    menu.setAttribute('role', 'listbox');
    let active = select.selectedIndex;
    const items = Array.from(select.options).map((opt, i) => {
      const li = document.createElement('li');
      li.className = 'select-option';
      li.setAttribute('role', 'option');
      li.append(document.createTextNode(opt.textContent));
      li.insertAdjacentHTML('beforeend', CHECK);
      li.addEventListener('click', () => pick(i));
      li.addEventListener('mousemove', () => setActive(i));
      menu.append(li);
      return li;
    });
    const sync = () => {
      const i = select.selectedIndex;
      value.textContent = select.options[i]?.textContent ?? '';
      if (i <= 0) value.setAttribute('data-placeholder', ''); else value.removeAttribute('data-placeholder');
      items.forEach((li, j) => li.setAttribute('aria-selected', String(j === i)));
    };
    const setActive = (i) => {
      active = Math.max(0, Math.min(items.length - 1, i));
      items.forEach((li, j) => { if (j === active) li.setAttribute('data-active', ''); else li.removeAttribute('data-active'); });
      items[active]?.scrollIntoView({ block: 'nearest' });
    };
    const open = () => { close(); menu.setAttribute('data-open', ''); trigger.setAttribute('aria-expanded', 'true'); setActive(select.selectedIndex); };
    const close = () => { closers.forEach((fn) => fn()); };
    closers.push(() => { menu.removeAttribute('data-open'); trigger.setAttribute('aria-expanded', 'false'); });
    const isOpen = () => menu.hasAttribute('data-open');
    const pick = (i) => {
      close();
      if (select.selectedIndex !== i) {
        select.selectedIndex = i;
        sync();
        select.form?.requestSubmit();
      }
    };
    trigger.addEventListener('click', () => (isOpen() ? close() : open()));
    trigger.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && isOpen()) { event.preventDefault(); close(); }
      else if ((event.key === 'ArrowDown' || event.key === 'ArrowUp') && !isOpen()) { event.preventDefault(); open(); }
      else if (event.key === 'ArrowDown' && isOpen()) { event.preventDefault(); setActive(active + 1); }
      else if (event.key === 'ArrowUp' && isOpen()) { event.preventDefault(); setActive(active - 1); }
      else if (event.key === 'Home' && isOpen()) { event.preventDefault(); setActive(0); }
      else if (event.key === 'End' && isOpen()) { event.preventDefault(); setActive(items.length - 1); }
      else if ((event.key === 'Enter' || event.key === ' ') && isOpen()) { event.preventDefault(); pick(active); }
    });
    sync();
    wrap.append(trigger, menu);
    wrap.classList.add('enhanced');
  });
  document.addEventListener('click', (event) => {
    if (!event.target.closest('[data-select]')) closers.forEach((fn) => fn());
  });
  document.querySelectorAll('[data-filterbar]').forEach((bar) => bar.classList.add('enhanced'));

  document.querySelectorAll('[data-project-media]').forEach((form) => {
    const siteInput = form.querySelector('input[name="demo_url"]');
    const imageInput = form.querySelector('[data-project-image-url]');
    const faviconInput = form.querySelector('[data-project-favicon-url]');
    const uploadInput = form.querySelector('[data-project-image-upload]');
    const preview = form.querySelector('[data-project-image-preview]');
    const favicon = form.querySelector('[data-project-favicon-preview]');
    const status = form.querySelector('[data-project-media-status]');
    const refresh = form.querySelector('[data-project-media-refresh]');
    if (!siteInput || !imageInput || !faviconInput || !uploadInput || !preview || !favicon || !status || !refresh) return;
    let imageWasChanged = false;
    let previewTimer;
    let previewRequest = 0;
    const setImage = (value) => { imageInput.value = value; preview.src = value; };
    const setFavicon = (value) => { faviconInput.value = value; favicon.src = value; };
    const useSitePreview = async (force) => {
      const url = siteInput.value.trim();
      if (!url || (imageWasChanged && !force)) return;
      try {
        const parsedUrl = new URL(url);
        if (parsedUrl.protocol !== 'http:' && parsedUrl.protocol !== 'https:') return;
      } catch {
        return;
      }
      const request = ++previewRequest;
      status.textContent = 'Finding site preview…';
      refresh.disabled = true;
      try {
        const response = await fetch('/site-preview?url=' + encodeURIComponent(url));
        const media = await response.json();
        if (!response.ok || (!media.imageUrl && !media.faviconUrl)) throw new Error('No preview');
        if (request !== previewRequest || url !== siteInput.value.trim()) return;
        if (media.imageUrl) setImage(media.imageUrl);
        setFavicon(media.faviconUrl || '');
        imageWasChanged = false;
        status.textContent = 'Using the site’s preview.';
      } catch {
        if (request === previewRequest && url === siteInput.value.trim()) status.textContent = 'No site preview found. Add an image link or upload one.';
      } finally {
        if (request === previewRequest) refresh.disabled = false;
      }
    };
    const scheduleSitePreview = () => {
      window.clearTimeout(previewTimer);
      previewTimer = window.setTimeout(() => useSitePreview(false), 450);
    };
    imageInput.addEventListener('input', () => { imageWasChanged = true; preview.src = imageInput.value; });
    siteInput.addEventListener('input', scheduleSitePreview);
    siteInput.addEventListener('change', scheduleSitePreview);
    refresh.addEventListener('click', () => useSitePreview(true));
    uploadInput.addEventListener('change', () => {
      const file = uploadInput.files?.[0];
      if (!file) return;
      if (!file.type.startsWith('image/') || file.size > 1_000_000) {
        status.textContent = 'Choose an image smaller than 1 MB.';
        uploadInput.value = '';
        return;
      }
      const reader = new FileReader();
      reader.addEventListener('load', () => {
        if (typeof reader.result !== 'string') return;
        setImage(reader.result);
        imageWasChanged = true;
        status.textContent = 'Using your uploaded image.';
      });
      reader.readAsDataURL(file);
    });
  });

  // Crop an uploaded avatar in place: drag to reposition, scroll or slide to zoom.
  // The square canvas is the crop window; committing re-renders it at 256px.
  document.querySelectorAll('[data-avatar-picker]').forEach((picker) => {
    const canvas = picker.querySelector('[data-avatar-canvas]');
    const zoom = picker.querySelector('[data-avatar-zoom]');
    const zoomField = picker.querySelector('[data-avatar-zoom-field]');
    const fileInput = picker.querySelector('[data-avatar-file]');
    const reset = picker.querySelector('[data-avatar-reset]');
    const status = picker.querySelector('[data-avatar-status]');
    const value = picker.querySelector('[data-avatar-value]');
    const fallbackImage = picker.querySelector('.avatar-img');
    if (!canvas || !zoom || !zoomField || !fileInput || !reset || !status || !value) return;

    const OUTPUT = 256;
    const MAX_SOURCE_BYTES = 12_000_000;
    const context = canvas.getContext('2d');
    let image = null;
    let side = 0;
    let minScale = 1;
    let scale = 1;
    let x = 0;
    let y = 0;

    reset.hidden = !value.value;
    picker.classList.add('enhanced');

    const clampOffsets = () => {
      x = Math.min(0, Math.max(side - image.width * scale, x));
      y = Math.min(0, Math.max(side - image.height * scale, y));
    };
    const draw = () => {
      if (!image) return;
      const ratio = window.devicePixelRatio || 1;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      context.clearRect(0, 0, side, side);
      context.drawImage(image, x, y, image.width * scale, image.height * scale);
    };
    const commit = () => {
      if (!image) return;
      const output = document.createElement('canvas');
      output.width = OUTPUT;
      output.height = OUTPUT;
      const ratio = OUTPUT / side;
      output.getContext('2d').drawImage(image, x * ratio, y * ratio, image.width * scale * ratio, image.height * scale * ratio);
      value.value = output.toDataURL('image/jpeg', 0.85);
    };
    // Zoom about a fixed point so the pixel under the cursor (or the centre, for
    // the slider) stays put instead of the image sliding out from under it.
    const zoomTo = (nextScale, focusX, focusY) => {
      const next = Math.max(minScale, Math.min(minScale * 3, nextScale));
      x = focusX - (focusX - x) * (next / scale);
      y = focusY - (focusY - y) * (next / scale);
      scale = next;
      clampOffsets();
      draw();
    };
    const readImage = async (file) => {
      if (window.createImageBitmap) {
        try {
          return await createImageBitmap(file, { imageOrientation: 'from-image' });
        } catch {}
      }
      const url = URL.createObjectURL(file);
      try {
        const element = new Image();
        element.src = url;
        await element.decode();
        return element;
      } finally {
        URL.revokeObjectURL(url);
      }
    };
    const stopCropping = () => {
      image = null;
      canvas.hidden = true;
      zoomField.hidden = true;
      picker.classList.remove('is-cropping');
      fileInput.value = '';
    };

    fileInput.addEventListener('change', async () => {
      const file = fileInput.files?.[0];
      if (!file) return;
      if (!file.type.startsWith('image/')) {
        status.textContent = 'That file is not an image. Pick a JPG, PNG, or WebP.';
        fileInput.value = '';
        return;
      }
      if (file.size > MAX_SOURCE_BYTES) {
        status.textContent = 'That photo is over 12 MB. Pick a smaller one.';
        fileInput.value = '';
        return;
      }
      status.textContent = 'Opening your photo…';
      try {
        image = await readImage(file);
      } catch {
        status.textContent = 'We could not read that image. Try a different file.';
        fileInput.value = '';
        return;
      }
      const ratio = window.devicePixelRatio || 1;
      side = canvas.clientWidth || canvas.offsetWidth || 148;
      canvas.width = Math.round(side * ratio);
      canvas.height = Math.round(side * ratio);
      minScale = Math.max(side / image.width, side / image.height);
      scale = minScale;
      x = (side - image.width * scale) / 2;
      y = (side - image.height * scale) / 2;
      zoom.value = '100';
      canvas.hidden = false;
      zoomField.hidden = false;
      reset.hidden = false;
      picker.classList.add('is-cropping');
      draw();
      commit();
      status.textContent = 'Drag to reposition, then zoom to fit.';
    });

    zoom.addEventListener('input', () => {
      if (!image) return;
      zoomTo(minScale * (Number(zoom.value) / 100), side / 2, side / 2);
    });
    zoom.addEventListener('change', commit);

    canvas.addEventListener('pointerdown', (event) => {
      if (!image) return;
      canvas.setPointerCapture(event.pointerId);
      canvas.dataset.dragging = 'true';
      let lastX = event.clientX;
      let lastY = event.clientY;
      const move = (moveEvent) => {
        x += moveEvent.clientX - lastX;
        y += moveEvent.clientY - lastY;
        lastX = moveEvent.clientX;
        lastY = moveEvent.clientY;
        clampOffsets();
        draw();
      };
      const end = () => {
        canvas.removeEventListener('pointermove', move);
        canvas.removeEventListener('pointerup', end);
        canvas.removeEventListener('pointercancel', end);
        delete canvas.dataset.dragging;
        commit();
      };
      canvas.addEventListener('pointermove', move);
      canvas.addEventListener('pointerup', end);
      canvas.addEventListener('pointercancel', end);
    });

    canvas.addEventListener('wheel', (event) => {
      if (!image) return;
      event.preventDefault();
      const bounds = canvas.getBoundingClientRect();
      zoomTo(scale * (event.deltaY < 0 ? 1.08 : 1 / 1.08), event.clientX - bounds.left, event.clientY - bounds.top);
      zoom.value = String(Math.round((scale / minScale) * 100));
      commit();
    }, { passive: false });

    reset.addEventListener('click', () => {
      stopCropping();
      value.value = '';
      reset.hidden = true;
      if (fallbackImage) {
        fallbackImage.hidden = false;
        fallbackImage.src = picker.dataset.avatarFallback || '';
      }
      status.textContent = 'Using your Gravatar.';
    });

    // Belt and braces: a crop always reaches the server, even if the last
    // pointer event was missed.
    picker.closest('form')?.addEventListener('submit', commit);
  });

  document.querySelectorAll('[data-chip-input]').forEach((field) => {
    const valueInput = field.querySelector('[data-chip-value]');
    const list = field.querySelector('[data-chip-list]');
    if (!valueInput || !list) return;
    const values = valueInput.value.split(',').map((value) => value.trim()).filter(Boolean);
    valueInput.type = 'hidden';
    const entry = document.createElement('input');
    entry.className = 'chip-entry';
    entry.type = 'text';
    entry.placeholder = valueInput.placeholder;
    entry.setAttribute('aria-labelledby', valueInput.getAttribute('aria-labelledby') || '');
    const sync = () => {
      valueInput.value = values.join(',');
      field.classList.toggle('is-empty', values.length === 0);
      list.replaceChildren(...values.map((value) => {
        const chip = document.createElement('span');
        chip.className = 'chip';
        const text = document.createElement('span');
        text.className = 'chip-text';
        text.textContent = value;
        chip.append(text);
        const remove = document.createElement('button');
        remove.className = 'chip-remove';
        remove.type = 'button';
        remove.setAttribute('aria-label', 'Remove ' + value);
        remove.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="m7 7 10 10M17 7 7 17"/></svg>';
        remove.addEventListener('pointerdown', (event) => event.preventDefault());
        remove.addEventListener('click', () => {
          values.splice(values.indexOf(value), 1);
          sync();
          entry.focus();
        });
        chip.append(remove);
        return chip;
      }));
    };
    const add = (raw) => {
      const additions = raw.split(',').map((value) => value.trim()).filter(Boolean);
      if (!additions.length) return;
      additions.forEach((value) => {
        if (!values.some((item) => item.toLowerCase() === value.toLowerCase())) values.push(value);
      });
      entry.value = '';
      sync();
    };
    entry.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ',') {
        event.preventDefault();
        add(entry.value);
      } else if (event.key === 'Backspace' && !entry.value && values.length) {
        values.pop();
        sync();
      }
    });
    entry.addEventListener('blur', () => add(entry.value));
    field.querySelector('.chip-input')?.append(entry);
    field.classList.add('enhanced');
    sync();
  });

  document.querySelectorAll('[data-timeline-slider]').forEach((field) => {
    const range = field.querySelector('[data-timeline-range]');
    const output = field.querySelector('[data-timeline-output]');
    const labels = JSON.parse(field.getAttribute('data-timeline-labels') || '[]');
    if (!(range instanceof HTMLInputElement) || !(output instanceof HTMLOutputElement) || !Array.isArray(labels)) return;
    const sync = () => {
      const label = labels[Number(range.value)] || '';
      output.value = label;
      range.setAttribute('aria-valuetext', label);
    };
    range.addEventListener('input', sync);
    sync();
  });
`;

export function Layout(props: { title?: string; member: Member | null; publishableKey?: string; children: Child }) {
  const { title, member, children } = props;
  const pk = props.publishableKey ?? '';
  return (
    <html lang="en">
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#050510" />
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }}></script>
        <meta name="description" content={SITE_DESCRIPTION} />
        <link rel="canonical" href={SITE_URL} />
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content="Formidable Products" />
        <meta property="og:title" content={SITE_DESCRIPTION} />
        <meta property="og:description" content={SITE_DESCRIPTION} />
        <meta property="og:url" content={SITE_URL} />
        <meta property="og:image" content={OG_IMAGE_URL} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={SITE_DESCRIPTION} />
        <meta name="twitter:description" content={SITE_DESCRIPTION} />
        <meta name="twitter:image" content={OG_IMAGE_URL} />
        <title>{title ? `${title} - Formidable Products` : 'Formidable Products'}</title>
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
        <link rel="shortcut icon" href="/favicon.svg" type="image/svg+xml" />
        <link rel="preconnect" href="https://cdn.jsdelivr.net" crossorigin="" />
        <link rel="stylesheet" href="/styles.css" />
        <link rel="stylesheet" href="/components.css" />
        <link rel="stylesheet" href="/pages.css" />
        {pk ? (
          <>
            {/* clerk-js must run on every page: it refreshes the short-lived
                session cookie; without it, form POSTs fail after ~60s. */}
            <script
              async
              crossorigin="anonymous"
              data-clerk-publishable-key={pk}
              src={`https://${frontendApiFrom(pk)}/npm/@clerk/clerk-js@5/dist/clerk.browser.js`}
            ></script>
            <script
              dangerouslySetInnerHTML={{
                __html:
                  "window.clerkReady = new Promise(function(res){ window.addEventListener('load', async function(){ await Clerk.load(); res(window.Clerk); }); });",
              }}
            ></script>
          </>
        ) : null}
      </head>
      <body>
        <a class="skip-link" href="#main-content">
          Skip to content
        </a>
        <header class="topbar">
          <a aria-label="Formidable Products" class="wordmark" href="/">
            <span aria-hidden="true" class="brand-logo">
              <img class="brand-mark brand-mark-light" height="40" src="/formidable-builders-logo-light.svg" width="55" />
              <img class="brand-mark brand-mark-dark" height="40" src="/formidable-builders-logo-dark.svg" width="55" />
            </span>
            <span aria-hidden="true" class="brand-copy">
              <span class="brand-name">Formidable</span>
              <span class="brand-label">
                <svg class="brand-terminal" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" viewBox="0 0 24 24">
                  <path d="m4 17 6-6-6-6" />
                  <path d="M12 19h8" />
                </svg>
                Products
              </span>
            </span>
          </a>
          <NavLinks member={member} />
          <button aria-controls="mobile-navigation" aria-label="Open menu" class="menu-trigger" data-dialog-open="mobile-navigation" type="button">
            <svg aria-hidden="true" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="2" viewBox="0 0 24 24">
              <path d="M4 7h16M4 12h16M4 17h16" />
            </svg>
          </button>
        </header>
        <dialog aria-labelledby="mobile-navigation-title" class="sheet sheet-nav" id="mobile-navigation">
          <div class="sheet-head">
            <h2 class="sheet-kicker" id="mobile-navigation-title">
              Navigation
            </h2>
            <button aria-label="Close menu" class="icon-button" data-dialog-close type="button">
              Close
            </button>
          </div>
          <NavLinks member={member} mobile />
        </dialog>
        <main class="main" id="main-content">{children}</main>
        <footer class="footer">
          <span class="footer-location">
            <svg aria-hidden="true" class="location-pin" viewBox="0 0 24 24">
              <path d="M12 21s7-5.47 7-12a7 7 0 1 0-14 0c0 6.53 7 12 7 12Z" />
              <circle cx="12" cy="9" r="2.5" />
            </svg>
            Bucharest, Romania
          </span>
          <span class="footer-attributions">
            <CodexBadge />
            <EuAccBadge />
          </span>
        </footer>
        <div aria-live="polite" class="toast-region" data-toast-region role="status"></div>
        <script dangerouslySetInnerHTML={{ __html: UI_SCRIPT }}></script>
      </body>
    </html>
  );
}

export function Runway(props: { pct: number; fromPct?: number }) {
  const pct = Math.max(0, Math.min(100, props.pct));
  const fromPct = props.fromPct === undefined ? undefined : Math.max(0, Math.min(pct, props.fromPct));
  const progressStart = fromPct ?? 0;
  const isProgressing = fromPct !== undefined && fromPct < pct;
  const progressStyle = isProgressing
    ? `--runway-start-position:${progressStart}%;--runway-delta-distance:${pct - progressStart}cqw;--runway-start-scale:${progressStart / pct};`
    : undefined;
  return (
    <div class={isProgressing ? 'runway runway-progress' : 'runway'} role="img" aria-label={isProgressing ? `Progressing from ${fromPct}% to ${pct}% complete` : `${pct}% complete`}>
      <div class="runway-track" style={progressStyle}>
        <div class="runway-fill" style={`width:${pct}%`}></div>
        {isProgressing ? <div aria-hidden="true" class="runway-final-leg"></div> : null}
        <div class="runway-marker" style={`left:${pct}%`}></div>
      </div>
      <span class="runway-pct">
        {isProgressing ? <span class="runway-pct-start">{fromPct}%</span> : null}
        <span class={isProgressing ? 'runway-pct-end' : undefined}>{pct}%</span>
      </span>
    </div>
  );
}

// Three layers, resolved without a server round-trip: an uploaded crop wins;
// otherwise Gravatar; and when Gravatar 404s the image hides itself, revealing
// the initials tile underneath.
export function Avatar(props: { member: AvatarMember; size?: number; label?: string; class?: string }) {
  const size = props.size ?? 40;
  return (
    <span class={props.class ? `avatar ${props.class}` : 'avatar'} style={`--avatar-size:${size / 16}rem`}>
      <span aria-hidden="true" class="avatar-initials">
        {avatarInitials(props.member)}
      </span>
      <img
        alt={props.label ?? ''}
        class="avatar-img"
        decoding="async"
        loading="lazy"
        onerror="this.hidden = true"
        src={avatarSrc(props.member, size * 2)}
      />
    </span>
  );
}

export function ChipInput(props: { label: string; name: string; value: string; placeholder: string }) {
  const labelId = `${props.name}-chip-label`;
  return (
    <div class="chip-field" data-chip-input>
      <span class="chip-label" id={labelId}>{props.label}</span>
      <div aria-labelledby={labelId} class="chip-input" role="group">
        <span class="chip-list" data-chip-list></span>
        <input aria-labelledby={labelId} data-chip-value name={props.name} value={props.value} placeholder={props.placeholder} />
      </div>
    </div>
  );
}

export function Badges(props: { items: string[]; kind: 'role' | 'comp' | 'stack' }) {
  return (
    <span class="badges">
      {props.items.map((item) => (
        <span class={`badge badge-${props.kind}`}>{item}</span>
      ))}
    </span>
  );
}
