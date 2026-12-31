(function(root){
  "use strict";
  // Independent pointer IDs: movement and action buttons can be held together.
  function create(panel,onEdge){
    const pointers=new Map(), counts=new Map(), buttons=[...panel.querySelectorAll("[data-touch]")];
    const held=action=>(counts.get(action)||0)>0;
    function paint(action){for(const b of buttons)if(b.dataset.touch===action)b.classList.toggle("held",held(action));}
    function change(action,delta){
      if(!action)return;const before=held(action),n=Math.max(0,(counts.get(action)||0)+delta);
      if(n)counts.set(action,n);else counts.delete(action);
      if(before!==held(action)){paint(action);onEdge(action,held(action));}
    }
    function release(id){const item=pointers.get(id);if(!item)return;pointers.delete(id);change(item.action,-1);}
    for(const b of buttons){
      b.addEventListener("pointerdown",e=>{
        if(panel.hidden||b.hidden||e.button!==0||pointers.has(e.pointerId))return;
        e.preventDefault();const action=b.dataset.touch;
        pointers.set(e.pointerId,{action,owner:b,direction:action==="left"||action==="right"});
        try{b.setPointerCapture(e.pointerId);}catch{}
        change(action,1);
      });
      b.addEventListener("pointermove",e=>{
        const item=pointers.get(e.pointerId);if(!item?.direction)return;
        const target=document.elementFromPoint(e.clientX,e.clientY)?.closest("[data-touch]");
        const next=target&&panel.contains(target)&&["left","right"].includes(target.dataset.touch)?target.dataset.touch:null;
        if(next!==item.action){change(item.action,-1);item.action=next;change(next,1);}
      });
      for(const event of ["pointerup","pointercancel","lostpointercapture"])b.addEventListener(event,e=>release(e.pointerId));
      b.addEventListener("contextmenu",e=>e.preventDefault());
    }
    // Fallback for browsers without capture or a pointer released off the panel.
    window.addEventListener("pointerup",e=>release(e.pointerId));window.addEventListener("pointercancel",e=>release(e.pointerId));
    function reset(){for(const [id,item] of [...pointers]){release(id);try{if(item.owner.hasPointerCapture(id))item.owner.releasePointerCapture(id);}catch{}}}
    return {reset,held,get axis(){return Number(held("right"))-Number(held("left"));}};
  }
  root.NoxTouch={create};
})(globalThis);
