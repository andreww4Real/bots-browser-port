// Match the drawing buffer to the zoomed canvas in physical pixels while
// keeping camera and input coordinates on the original game grid.
export function trackWebGLResolution(renderer,width,height){
  const canvas=renderer.domElement;
  const stage=canvas.closest?.('.stage');
  const view=canvas.ownerDocument?.defaultView??globalThis.window;
  let currentRatio;
  function resize(){
    const bounds=canvas.getBoundingClientRect?.();
    const scale=bounds?.width&&bounds.height?Math.max(bounds.width/width,bounds.height/height):1;
    const ratio=scale*(view?.devicePixelRatio??globalThis.devicePixelRatio??1);
    if(ratio===currentRatio)return;
    currentRatio=ratio;
    renderer.setPixelRatio(ratio);
  }
  resize();
  stage?.addEventListener('stage-fit',resize);
  view?.addEventListener?.('resize',resize);
  return ()=>{
    stage?.removeEventListener('stage-fit',resize);
    view?.removeEventListener?.('resize',resize);
  };
}
