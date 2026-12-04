import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs/promises';
import {resolveTheme,setupTheme} from '../src/theme.mjs';

function harness(saved,systemDark,blocked=false) {
  const attrs={}, meta={}, root={dataset:{},style:{}};
  const button={setAttribute:(key,value)=>attrs[key]=value};
  const doc={documentElement:root,querySelector:selector=>selector==='#theme-toggle'?button:meta};
  const values=new Map(saved?[['int161-theme',saved]]:[]);
  const storage={getItem:key=>{if(blocked)throw Error('blocked');return values.get(key);},setItem:(key,value)=>{if(blocked)throw Error('blocked');values.set(key,value);}};
  let change;
  const media={matches:systemDark,addEventListener:(event,callback)=>change=callback};
  setupTheme({doc,storage,media});
  return {root,button,attrs,meta,values,systemChange:dark=>change({matches:dark})};
}

test('theme follows system initially, remembers an explicit choice and updates accessible controls', () => {
  assert.equal(resolveTheme('light',true),'light');
  assert.equal(resolveTheme('invalid',true),'dark');
  const h=harness(null,true);
  assert.equal(h.root.dataset.theme,'dark');
  assert.equal(h.attrs['aria-pressed'],'true');
  h.systemChange(false);
  assert.equal(h.root.dataset.theme,'light');
  h.button.onclick();
  assert.equal(h.root.dataset.theme,'dark');
  assert.equal(h.values.get('int161-theme'),'dark');
  assert.equal(h.root.style.colorScheme,'dark');
  assert.equal(h.meta.content,'#101b2d');
  assert.equal(h.button.textContent,'☀️');assert.match(h.attrs['aria-label'],/Light/);assert.match(h.attrs.title,/สว่าง/);
  h.systemChange(false);
  assert.equal(h.root.dataset.theme,'dark');
  const light=harness('light',true);assert.equal(light.root.dataset.theme,'light');assert.equal(light.meta.content,'#f6f9fe');
});

test('theme can still switch when browser storage is blocked', () => {
  const h=harness(null,false,true);
  assert.equal(h.root.dataset.theme,'light');
  h.button.onclick();
  assert.equal(h.root.dataset.theme,'dark');
});

test('pre-paint theme agrees with runtime choice, including blocked storage', async () => {
  const script=await fs.readFile(new URL('../assets/theme-init.js',import.meta.url),'utf8');
  for (const [saved,dark,blocked] of [['light',true,false],['dark',false,false],[null,true,false],[null,false,true]]) {
    const root={dataset:{},style:{}};
    vm.runInNewContext(script,{document:{documentElement:root},window:{matchMedia:()=>({matches:dark})},localStorage:{getItem:()=>{if(blocked)throw Error('blocked');return saved;}}});
    assert.equal(root.dataset.theme,resolveTheme(blocked?null:saved,dark));
    assert.equal(root.style.colorScheme,root.dataset.theme);
  }
});
