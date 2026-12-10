(() => {
  const pagesOrigin='https://delta-delete.github.io';
  const selector='iframe[data-vahresh-raccord]';
  let tick=0;
  function send(frame){
    const slot=frame.closest('#vahresh-journal');
    if(!slot || !frame.contentWindow)return;
    const r=slot.getBoundingClientRect();
    frame.contentWindow.postMessage({type:'vahresh-raccord:geometry',left:r.left,top:r.top,width:r.width},pagesOrigin);
  }
  function update(){
    if(tick)return;
    tick=requestAnimationFrame(()=>{tick=0;document.querySelectorAll(selector).forEach(send)});
  }
  window.addEventListener('scroll',update,{passive:true,capture:true});
  window.addEventListener('resize',update,{passive:true});
  window.addEventListener('message',event=>{
    if(event.origin!==pagesOrigin || event.data?.type!=='vahresh-raccord:request')return;
    const frame=[...document.querySelectorAll(selector)].find(el=>el.contentWindow===event.source);
    if(frame)send(frame);
  });
  document.querySelectorAll(selector).forEach(frame=>frame.addEventListener('load',()=>send(frame)));
  update();
})();
