import React from 'react';
import autoProps from '../auto-props.json';
export type DemoConfig={props?:Record<string,any>;children?:React.ReactNode;style?:React.CSSProperties;dark?:boolean;exportName?:string;render?:(Component:any)=>React.ReactNode};
function inflate(value:any):any{if(Array.isArray(value))return value.map(inflate);if(value&&typeof value==='object'){if(value.$fixture==='callback')return ()=>{};if(value.$fixture==='date')return new Date(2026,10,20);if(value.$fixture==='node')return <span>{value.text}</span>;if(value.$fixture==='icon')return (props:any)=><svg viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='1.5' {...props}><circle cx='12' cy='12' r='8'/><path d='M8 12h8m-4-4v8'/></svg>;return Object.fromEntries(Object.entries(value).map(([k,v])=>[k,inflate(v)]))}return value}
const pascal=(name:string)=>name.split(/[-_\s]+/).map(word=>word[0]?.toUpperCase()+word.slice(1)).join('');
const normalize=(name:string)=>name.replace(/[^a-z0-9]/gi,'').toLowerCase();
export function resolveComponent(metadata:any,module:any,requested?:string){
 if(requested&&module[requested])return module[requested];
 if(module.default&&(typeof module.default==='function'||module.default.$$typeof))return module.default;
 const candidates=Object.entries(module).filter(([name,value]:any)=>!/^use[A-Z]/.test(name)&&/^[A-Z]/.test(name)&&(typeof value==='function'||value?.$$typeof));
 const expected=[metadata.entryName,metadata.name,pascal(metadata.entryName),pascal(metadata.name)].map(normalize);
 candidates.sort(([a],[b])=>{const score=(s:string)=>expected.includes(normalize(s))?100:normalize(s).endsWith('demo')?50:/Provider|Context|Trigger|Content|Item|Icon/.test(s)?-10:0;return score(b)-score(a)});
 return candidates[0]?.[1];
}
export function makeDefaultConfig(metadata:any,module:any):DemoConfig{
 const name=metadata.name.toLowerCase();
 const config:DemoConfig={props:inflate((autoProps as any)[metadata.id]?.props||{}),style:{width:'100%',minHeight:360,position:'relative'}};
 // Child text is an actual fixture for an API accepting children, never an alternative renderer.
 if(metadata.hasChildren&&!metadata.officialExample){
  if(/text|heading|title|word|type|shiny|hyper|reveal/.test(name))config.children='让灵感，动起来。';
  else if(/button|badge|link|tooltip|highlight|underline/.test(name))config.children='试一试这个效果';
  else if(/card|surface|border|glow|beam|bento|glare|lens|warp/.test(name))config.children=<div className="demo-card-content"><p className="text-xs uppercase tracking-widest opacity-50">FORM & MOTION</p><h2 className="mt-4 text-3xl font-semibold tracking-tight">把灵感，<br/>做成眼前的样子。</h2><p className="mt-4 text-sm opacity-60">移动指针，看看细节怎样变化。</p></div>;
 }
 return config;
}
