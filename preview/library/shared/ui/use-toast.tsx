import * as React from 'react';
import { toast as notify, type ExternalToast } from 'sonner';
export { Toaster } from 'sonner';
export interface ToastOptions extends Omit<ExternalToast,'description'|'action'> {title?:React.ReactNode;description?:React.ReactNode;variant?:'default'|'destructive';action?:React.ReactNode;}
export function toast(message:ToastOptions|React.ReactNode,options?:ExternalToast){
  const item=message&&typeof message==='object'&&!React.isValidElement(message)&&!Array.isArray(message)?message as ToastOptions:null;
  const {title,variant,action,...data}=item??{};
  const id=item?(variant==='destructive'?notify.error(title??'Notification',{...data,action}):notify(title??'Notification',{...data,action})):notify(message as React.ReactNode,options);
  return {id,dismiss:()=>notify.dismiss(id),update:(next:ToastOptions)=>{const {title:nextTitle,variant:nextVariant,...rest}=next;(nextVariant==='destructive'?notify.error:notify)(nextTitle??title??'Notification',{...data,...rest,id});}};
}
export function useToast(){return React.useMemo(()=>({toast,dismiss:(id?:string|number)=>notify.dismiss(id)}),[]);}
