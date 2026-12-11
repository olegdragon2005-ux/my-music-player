const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('volnaDesktop', true);

window.addEventListener('DOMContentLoaded', () => {
  const css = document.createElement('style');
  css.textContent = `
    body{padding-top:44px!important}
    #vbar{position:fixed;top:0;left:0;right:0;height:34px;display:flex;align-items:center;justify-content:space-between;
      padding:0 8px 0 14px;background:rgba(20,16,31,.85);backdrop-filter:blur(14px);z-index:99;
      -webkit-app-region:drag;font:600 13px system-ui,sans-serif;color:#f3b5e8}
    #vbar div{display:flex;gap:2px;-webkit-app-region:no-drag}
    #vbar button{width:30px;height:26px;border:0;border-radius:8px;background:none;color:#fff;cursor:pointer;font-size:14px}
    #vbar button:hover{background:rgba(255,255,255,.14)}
    #vbar button.on{color:#ff70c8}`;
  document.head.append(css);
  const bar = document.createElement('div');
  bar.id = 'vbar';
  bar.innerHTML = '<span>Волна</span><div><button id="vpin" class="on" title="Поверх всех окон">📌</button><button id="vhide" title="Свернуть в трей">—</button><button id="vquit" title="Выйти">✕</button></div>';
  document.body.prepend(bar);
  document.getElementById('vpin').onclick = async e => e.currentTarget.classList.toggle('on', await ipcRenderer.invoke('toggle-pin'));
  document.getElementById('vhide').onclick = () => ipcRenderer.send('hide');
  document.getElementById('vquit').onclick = () => ipcRenderer.send('quit');
});
