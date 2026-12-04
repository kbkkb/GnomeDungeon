const sizes={'21:9':[1680,720],'16:9':[1280,720],'1:1':[1024,1024]};
const stage=document.querySelector('#preview-stage'),frame=document.querySelector('#game-frame'),game=document.querySelector('#game'),label=document.querySelector('#preview-size');
let ratio='16:9';
function fit(){
 const [width,height]=sizes[ratio],scale=Math.min(stage.clientWidth/width,stage.clientHeight/height,1);
 frame.style.width=`${width*scale}px`;frame.style.height=`${height*scale}px`;
 game.style.width=`${width}px`;game.style.height=`${height}px`;game.style.transform=`scale(${scale})`;
 label.textContent=`${width} × ${height}`;
}
document.querySelector('.preview-ratios').addEventListener('click',event=>{
 const button=event.target.closest('[data-ratio]');if(!button)return;
 ratio=button.dataset.ratio;document.querySelectorAll('[data-ratio]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));fit();
});
new ResizeObserver(fit).observe(stage);fit();
