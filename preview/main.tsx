import React,{Component as ReactComponent,type ReactNode,useLayoutEffect} from 'react';
import {createRoot} from 'react-dom/client';
import {ThemeProvider} from 'next-themes';
import './preview.css';
import {Toaster} from './library/shared/ui/use-toast';
import {makeDefaultConfig,resolveComponent,type DemoConfig} from './library/shared/fixtures';
const entries=import.meta.glob('./library/entries/*.tsx');
const adapters=import.meta.glob('./library/adapters/*.tsx');
const query=new URLSearchParams(location.search);
const id=query.get('id')||'';
const theme=query.get('theme')||'auto';
const state:any={id,status:'loading',errors:[]};
(window as any).__PREVIEW_STATUS__=state;
function send(type:string,payload:any={}){window.parent.postMessage({type,id,...payload},location.origin)}
function fail(error:any){const message=error?.stack||error?.message||String(error);state.status='error';state.errors.push(message);send('preview-error',{message})}
window.addEventListener('error',e=>fail(e.error||e.message));
window.addEventListener('unhandledrejection',e=>fail(e.reason));
class Boundary extends ReactComponent<{children:ReactNode},{error:any}>{state={error:null};static getDerivedStateFromError(error:any){return {error}}componentDidCatch(error:any){fail(error)}render(){return this.state.error?<div className="preview-failure">这个来源示例尚未通过运行检查。<details><summary>检查详情</summary><pre>{String((this.state.error as any)?.message)}</pre></details></div>:this.props.children}}
function CommitReady({children,metadata,module}:any){useLayoutEffect(()=>{const token=requestAnimationFrame(()=>{if(state.status==='loading'){state.status='mounted';state.component=metadata.name;state.exports=Object.keys(module);send('preview-ready',{name:metadata.name})}});return ()=>cancelAnimationFrame(token)},[]);return children}
function cssText(css:any):string{return Object.entries(css||{}).map(([selector,value]:any)=>`${selector}{${Object.entries(value).map(([key,val]:any)=>typeof val==='object'?`${key}{${Object.entries(val).map(([a,b])=>`${a}:${b}`).join(';')}}`:`${key}:${val}`).join(';')}}`).join('\n')}
const root=createRoot(document.getElementById('root')!);
root.render(<div className="preview-loader">正在打开效果…</div>);
async function run(){
 const path=`./library/entries/${id}.tsx`;
 if(!entries[path])throw new Error('Preview entry not found: '+id);
 const loaded:any=await entries[path]();const {componentModule:module,metadata}=loaded;
 let config:DemoConfig=makeDefaultConfig(metadata,module);
 const adapterPath=`./library/adapters/${metadata.lib}.tsx`;
 if(adapters[adapterPath]){const adapter:any=await adapters[adapterPath]();const fn=adapter.getReactBitsConfig||adapter.getMotionPrimitivesConfig||adapter.getMotifConfig||adapter.getConfig;if(fn){const specific=fn(metadata.name,module);if(specific)config={...config,...specific,props:{...config.props,...specific.props}}}}
 const dark=theme==='dark'||(theme==='auto'&&config.dark);document.documentElement.classList.toggle('preview-dark',Boolean(dark));document.documentElement.classList.toggle('dark',Boolean(dark));
 for(const [key,value] of Object.entries(metadata.cssVars?.[dark?'dark':'light']||{}))document.documentElement.style.setProperty(key.startsWith('--')?key:`--${key}`,String(value));
 for(const [key,value] of Object.entries(metadata.cssVars?.theme||{}))document.documentElement.style.setProperty(key.startsWith('--')?key:`--${key}`,String(value));
 const Component=resolveComponent(metadata,module,config.exportName);
 if(!Component&&!config.render)throw new Error('No visual component export: '+metadata.name+' ['+Object.keys(module).join(', ')+']');
 let element=config.render?config.render(Component):(config.children!==undefined?React.createElement(Component,{...config.props},config.children):React.createElement(Component,{...config.props}));
 root.render(<Boundary><CommitReady metadata={metadata} module={module}><ThemeProvider attribute="class" defaultTheme={dark?'dark':'light'} forcedTheme={dark?'dark':'light'} enableSystem={false}><style>{cssText(metadata.css)}</style><div id="demo-mount" style={config.style}>{element}</div><Toaster/></ThemeProvider></CommitReady></Boundary>);

}
run().catch(error=>{fail(error);root.render(<div className="preview-failure">预览暂未通过运行检查。<details open><summary>检查详情</summary><pre>{error.message}</pre></details></div>)});
window.addEventListener('message',event=>{if(event.origin!==location.origin)return;if(event.data?.type==='pause-preview'){document.getAnimations().forEach(animation=>event.data.paused?animation.pause():animation.play())}if(event.data?.type==='replay-preview')location.reload()});
