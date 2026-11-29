<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1, user-scalable=no, viewport-fit=cover">
<title>Cubo em Fuga</title>
<style>
  html, body { margin: 0; height: 100%; overflow: hidden; background: #1b2233; font-family: system-ui, sans-serif; color: #fff; touch-action: none; user-select: none; -webkit-user-select: none; }
  canvas { display: block; }
  .hide { display: none !important; }
  button { font: inherit; border: 0; border-radius: 14px; background: #ffb703; color: #111; font-weight: 700; padding: 12px 18px; }
  #hud { position: fixed; inset: 0; pointer-events: none; padding-top: env(safe-area-inset-top); text-shadow: 0 2px 6px rgba(0,0,0,.6); }
  #spd { position: absolute; top: 12px; left: 16px; font-size: 56px; font-weight: 800; line-height: 1; }
  #unit { position: absolute; top: 72px; left: 18px; font-size: 14px; opacity: .85; }
  #nbar { position: absolute; top: 96px; left: 18px; width: 90px; height: 8px; background: rgba(0,0,0,.45); border-radius: 4px; overflow: hidden; }
  #nfill { display: block; height: 100%; width: 100%; background: #ff7a18; }
  #rank { position: absolute; top: 12px; left: 0; right: 0; text-align: center; font-size: 30px; font-weight: 800; }
  #dist { position: absolute; top: 50px; left: 0; right: 0; text-align: center; font-size: 15px; }
  #map { position: absolute; top: 12px; right: 12px; border-radius: 10px; }
  #ctl { position: fixed; left: 0; right: 0; bottom: 0; display: flex; pointer-events: none; justify-content: space-between; padding: 0 16px calc(18px + env(safe-area-inset-bottom)); }
  #ctl button { pointer-events: auto; width: 22.5vw; max-width: 120px; height: 72px; font-size: 14px; padding: 0; opacity: .85; }
  #bt { background: #ff6b35; }
  #msg { position: fixed; inset: 0; display: flex; align-items: center; justify-content: center; font-size: 96px; font-weight: 900; pointer-events: none; text-shadow: 0 4px 14px rgba(0,0,0,.6); }
  #end { position: fixed; inset: 0; display: flex; flex-direction: column; gap: 12px; align-items: center; justify-content: center; background: rgba(10,14,24,.78); text-align: center; padding: 24px; }
  #end h1 { margin: 0 0 8px; font-size: 34px; }
  #garage { position: fixed; left: 0; right: 0; bottom: 0; max-height: 44vh; overflow: auto; background: rgba(15,18,28,.94); padding: 12px 14px calc(14px + env(safe-area-inset-bottom)); box-sizing: border-box; touch-action: pan-y; }
  #garage h2 { margin: 0 0 8px; font-size: 18px; }
  #fields { display: grid; grid-template-columns: 1fr 1fr; gap: 8px 12px; }
  #fields label { display: flex; flex-direction: column; font-size: 12px; gap: 3px; }
  #fields input, #fields select { height: 34px; width: 100%; box-sizing: border-box; border: 0; border-radius: 8px; background: #26304a; color: #fff; font-size: 14px; }
  #fields input[type=color] { padding: 2px; }
  #go { width: 100%; margin-top: 12px; font-size: 17px; position: sticky; bottom: 0; }
  @media (orientation: landscape) { #garage { top: 0; right: auto; width: 42vw; max-height: none; background: rgba(15,18,28,.97); } }
</style>
<script>
function showErr(t){var d=document.getElementById('err');if(!d){d=document.createElement('div');d.id='err';d.style.cssText='position:fixed;top:0;left:0;right:0;z-index:99;background:#b00020;color:#fff;font:12px/1.4 monospace;padding:calc(8px + env(safe-area-inset-top)) 10px 8px;white-space:pre-wrap;word-break:break-all';document.body.appendChild(d);}d.textContent+=t+'\n';}
addEventListener('error',function(e){showErr(e.message?(e.message+' ('+(e.filename||'').split('/').pop()+':'+e.lineno+')'):('Falha ao carregar: '+((e.target&&(e.target.src||e.target.href))||'?')));},true);
addEventListener('unhandledrejection',function(e){showErr('Erro: '+((e.reason&&e.reason.message)||e.reason));});
</script>
<script type="importmap">
{ "imports": { "three": "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js" } }
</script>
</head>
<body>
<div id="hud" class="hide">
  <div id="spd">0</div><div id="unit">km/h</div>
  <div id="nbar"><i id="nfill"></i></div>
  <div id="rank">1/6</div><div id="dist"></div>
  <canvas id="map" width="46" height="170"></canvas>
</div>
<div id="ctl" class="hide"><button id="bw">Empinar</button><button id="bb">Frear</button><button id="bh">⚠ Pisca</button><button id="bt">Turbo</button></div>
<div id="msg" class="hide"></div>
<div id="end" class="hide"><h1 id="endT"></h1><button id="again">Correr de novo</button><button id="back">Garagem</button></div>
<div id="garage"><h2>Garagem</h2><div id="fields"></div><button id="go">Correr!</button></div>
<script type="module" src="game.js"></script>
</body>
</html>
