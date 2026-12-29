import type {AnchorHTMLAttributes} from "react";
import {useApp} from "../context";
import {pageHref} from "../routes";
export default function PageLink({page,children,onClick,...props}:Omit<AnchorHTMLAttributes<HTMLAnchorElement>,"href"> & {page:string}){
 const {setPage}=useApp();
 return <a {...props} href={pageHref(page)} onClick={e=>{onClick?.(e);if(!e.defaultPrevented&&e.button===0&&!e.metaKey&&!e.ctrlKey&&!e.shiftKey&&!e.altKey&&(!props.target||props.target==="_self")){e.preventDefault();setPage(page)}}}>{children}</a>
}
