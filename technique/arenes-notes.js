(() => {
  const panel = document.getElementById('smf-feuillet-3');
  if (!panel) return;
  let active;
  const closeActive = () => active?.close();
  for (const note of panel.querySelectorAll('.smf-arene-note')) {
    const trigger = note.querySelector('.smf-nuit-trigger');
    const tip = note.querySelector('.smf-nuit-tip');
    const topLayer = typeof tip.showPopover === 'function';
    if (topLayer) tip.setAttribute('popover','manual');
    let pinned = false, closeTimer, restoring = false;

    function position() {
      if (tip.hidden) return;
      const word = trigger.getBoundingClientRect(), frame = panel.getBoundingClientRect();
      const bounds = document.documentElement.clientWidth;
      const min = Math.max(12,frame.left+12);
      const max = Math.min(bounds-12,frame.right-12);
      const width = tip.offsetWidth;
      const center = (word.left+word.right)/2;
      const left = Math.max(min, Math.min(max-width, center-width/2));
      const height = tip.offsetHeight;
      const viewport = window.visualViewport?.height || window.innerHeight;
      const above = viewport-word.bottom<height+20 && word.top>height+20;
      note.classList.toggle('is-above',above);
      note.style.setProperty('--nuit-x',(left-note.getBoundingClientRect().left)+'px');
      note.style.setProperty('--nuit-arrow',(center-left-tip.clientLeft)+'px');
      if (topLayer) {
        tip.style.setProperty('--nuit-left',left+'px');
        tip.style.setProperty('--nuit-top',(above?word.top-height-9:word.bottom+9)+'px');
      }
    }

    function show() {
      clearTimeout(closeTimer);
      if (active && active.note!==note) closeActive();
      active = {note, trigger, close, position};
      note.classList.add('is-open');
      trigger.setAttribute('aria-expanded','true');
      tip.hidden = false;
      if (topLayer && !tip.matches(':popover-open')) tip.showPopover();
      position();
    }
    function close(refocus = false) {
      pinned = false;
      clearTimeout(closeTimer);
      if (topLayer && tip.matches(':popover-open')) tip.hidePopover();
      note.classList.remove('is-open');
      trigger.setAttribute('aria-expanded','false');
      tip.hidden = true;
      if (active?.note===note) active = undefined;
      if (refocus) {
        restoring = true;
        trigger.focus({preventScroll:true});
        restoring = false;
      }
    }
    function leave(event) {
      if (event.pointerType==='mouse' && !pinned && !note.contains(document.activeElement)) {
        clearTimeout(closeTimer);
        closeTimer = setTimeout(()=>close(),145);
      }
    }
    note.addEventListener('pointerenter',event=>{if(event.pointerType==='mouse')show()});
    note.addEventListener('pointerleave',leave);
    tip.addEventListener('pointerenter',()=>clearTimeout(closeTimer));
    tip.addEventListener('pointerleave',leave);
    trigger.addEventListener('focus',()=>{if(!restoring&&trigger.matches(':focus-visible'))show()});
    trigger.addEventListener('click',()=>{if(pinned)close();else{pinned=true;show()}});
    note.addEventListener('focusout',event=>{
      if(!note.contains(event.relatedTarget) && !note.matches(':hover'))close();
    });
  }
  document.addEventListener('pointerdown',event=>{if(active&&!active.note.contains(event.target))closeActive()});
  document.addEventListener('keydown',event=>{
    if(event.key==='Escape'&&active)active.close(active.note.contains(document.activeElement));
  });
  const positionActive=()=>active?.position();
  window.addEventListener('resize',positionActive,{passive:true});
  window.addEventListener('scroll',positionActive,{passive:true,capture:true});
  new MutationObserver(()=>{if(panel.hidden)closeActive()}).observe(panel,{attributes:true,attributeFilter:['hidden']});
})();
