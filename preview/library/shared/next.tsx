import React from 'react';
export default function Image({src,alt='',fill,priority,quality,unoptimized,loader,blurDataURL,placeholder,...props}:any){return <img src={typeof src==='object'?src.src:src} alt={alt} {...props} style={{...(fill?{position:'absolute',inset:0,width:'100%',height:'100%',objectFit:'cover'}:{}),...props.style}}/>}
export function Link({href,children,...props}:any){return <a href={typeof href==='string'?href:'#'} {...props}>{children}</a>}
export function useRouter(){return {push:(href:string)=>{window.location.hash=href},replace:(href:string)=>{window.location.hash=href},back:()=>history.back(),refresh:()=>location.reload(),prefetch:()=>Promise.resolve()}}
export function usePathname(){return location.pathname}
export function useSearchParams(){return new URLSearchParams(location.search)}

export function getImageProps(props:any){return {props}}
