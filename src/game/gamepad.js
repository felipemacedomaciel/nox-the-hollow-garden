(function(root){
  "use strict";
  const buttons={jump:[0],dash:[1,5,7],shoot:[2],parry:[4,6],back:[1],help:[8],pause:[9]};
  const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
  const deadzone=.24;
  function axis(raw){const v=clamp(Number(raw)||0,-1,1);return Math.abs(v)<=deadzone?0:Math.sign(v)*(Math.abs(v)-deadzone)/(1-deadzone);}
  const button=(p,i)=>!!(p?.buttons?.[i]?.pressed||Number(p?.buttons?.[i]?.value??p?.buttons?.[i])>=.55);
  function read(p){
    const down={};for(const [action,ids] of Object.entries(buttons))down[action]=ids.some(i=>button(p,i));
    const x=axis(p.axes?.[0]),y=axis(p.axes?.[1]);
    const dLeft=button(p,14),dRight=button(p,15),dUp=button(p,12),dDown=button(p,13);
    down.left=dLeft||!dRight&&x<-.46;down.right=dRight||!dLeft&&x>.46;
    down.up=dUp||!dDown&&y<-.46;down.down=dDown||!dUp&&y>.46;
    return {axis:dLeft||dRight?Number(dRight)-Number(dLeft):x,down};
  }
  function create(){
    let active=null,prev=null,ignore=false;
    const none=()=>({connected:false,index:null,id:"",axis:0,down:{},pressed:{},released:{},lost:false,changed:false});
    return {
      reset(){prev=null;ignore=true;},
      poll(pads){
        const candidates=Array.from(pads||[]).filter(p=>p&&p.connected!==false&&p.buttons?.length>=16&&p.axes?.length>=2);
        // Standard browser mappings cover Xbox, DualShock/DualSense and compatible controllers.
        let pad=candidates.find(p=>active&&p.index===active.index&&p.id===active.id)||
          candidates.find(p=>p.mapping==="standard")||candidates[0];
        if(!pad){const lost=!!active;active=null;prev=null;ignore=false;return {...none(),lost,changed:lost};}
        const changed=!active||active.index!==pad.index||active.id!==pad.id;
        const current=read(pad),pressed={},released={};
        if(prev&&!changed&&!ignore)for(const name of Object.keys(current.down)){
          pressed[name]=!!current.down[name]&&!prev[name];released[name]=!current.down[name]&&!!prev[name];
        }
        active={index:pad.index,id:pad.id};prev=current.down;ignore=false;
        return {connected:true,index:pad.index,id:pad.id||"Controle",axis:current.axis,down:current.down,pressed,released,lost:false,changed};
      }
    };
  }
  root.NoxGamepad={axis,read,create};if(typeof module!=="undefined")module.exports=root.NoxGamepad;
})(globalThis);
