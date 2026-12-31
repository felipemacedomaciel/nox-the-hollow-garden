// A single family and hierarchy for all diegetic labels. Local fonts; no network dependency.
(function(root){
  const family='"Palatino Linotype", "Book Antiqua", Palatino, Georgia, serif';
  const base={fontFamily:family,align:"center",stroke:"#0a1017",strokeThickness:3,shadow:{offsetX:0,offsetY:2,color:"#07090e",blur:4,stroke:false,fill:true}};
  const style=(size,color,extra={})=>({...base,fontSize:size,color,...extra});
  root.NoxType={
    title:()=>style("29px","#eee2c9",{fontStyle:"bold",strokeThickness:3}),
    goal:()=>style("19px","#cfc3ad",{fontStyle:"italic",wordWrap:{width:960}}),
    notice:()=>style("21px","#e9dec8",{fontStyle:"italic",wordWrap:{width:1040}}),
    hint:(color="#dfc8b9",size="18px")=>style(size,color,{strokeThickness:3}),
  };
})(globalThis);
