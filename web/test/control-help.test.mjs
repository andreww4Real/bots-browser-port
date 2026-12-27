import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {CONTROL_HELP_IMAGE,handleControlHelpKey,isControlHelpOpen,openControlHelp,toggleControlHelp} from '../src/control-help.js';

function stage() {
  const document = {createElement:tag=>new Element(tag)};
  class Element extends EventTarget {
    constructor(tagName) {
      super();
      this.tagName=tagName;
      this.ownerDocument=document;
      this.children=[];
      this.attributes=new Map();
      this.isConnected=true;
    }
    setAttribute(name,value) { this.attributes.set(name,value); }
    append(...nodes) { this.children.push(...nodes); }
    focus() { document.activeElement=this; }
    remove() { this.isConnected=false; }
  }
  const parent=document.createElement('main');
  const opener=document.createElement('button');
  let hoverResets=0;
  opener.resetNativeHover=()=>{hoverResets++;};
  opener.focus();
  return {document,parent,opener,getHoverResets:()=>hoverResets};
}

test('the control guide uses only the shipped help image and returns focus without stuck hover when dismissed',()=>{
  const {document,parent,opener,getHoverResets}=stage();
  let closed=0;
  const dialog=openControlHelp(parent,{onClose:()=>closed++});
  const [guide]=dialog.children;
  assert.equal(dialog.children.length,1);
  assert.equal(dialog.tabIndex,-1);
  assert.equal(dialog.attributes.get('aria-label'),'Default game controls');
  assert.equal(document.activeElement,dialog);
  assert.equal(getHoverResets(),1);
  assert.equal(guide.src,CONTROL_HELP_IMAGE);
  assert.match(guide.alt,/double-tap an arrow/i);
  const png=readFileSync(new URL('..'+CONTROL_HELP_IMAGE,import.meta.url));
  assert.deepEqual([guide.width,guide.height],[png.readUInt32BE(16),png.readUInt32BE(20)]);

  const tab=Object.assign(new Event('keydown',{cancelable:true}),{key:'Tab'});
  dialog.dispatchEvent(tab);
  assert.equal(tab.defaultPrevented,true);
  assert.equal(dialog.isConnected,true);
  const escape=Object.assign(new Event('keydown',{cancelable:true}),{key:'Escape'});
  dialog.dispatchEvent(escape);
  assert.equal(escape.defaultPrevented,true);
  assert.equal(dialog.isConnected,false);
  assert.equal(document.activeElement,opener);
  assert.equal(getHoverResets(),2);
  assert.equal(closed,1);

  const dialog2=openControlHelp(parent,{onClose:()=>closed++});
  assert.equal(dialog2.isConnected,true);
  dialog2.dispatchEvent(new Event('click'));
  assert.equal(dialog2.isConnected,false);
  assert.equal(closed,2);
});

test('F1 toggles the control guide once per press and leaves F2 available',()=>{
  const {parent}=stage();
  const toggle=()=>toggleControlHelp(parent);
  const key=(name,props={})=>Object.assign(new Event('keydown',{cancelable:true}),{key:name,...props});
  assert.equal(handleControlHelpKey(key('F2'),toggle),false);
  assert.equal(handleControlHelpKey(key('F1',{ctrlKey:true}),toggle),false);
  const open=key('F1');
  assert.equal(handleControlHelpKey(open,toggle),true);
  assert.equal(open.defaultPrevented,true);
  assert.equal(isControlHelpOpen(parent),true);
  assert.equal(handleControlHelpKey(key('F1',{repeat:true}),toggle),true);
  assert.equal(isControlHelpOpen(parent),true);
  assert.equal(handleControlHelpKey(key('F1'),toggle),true);
  assert.equal(isControlHelpOpen(parent),false);
});
