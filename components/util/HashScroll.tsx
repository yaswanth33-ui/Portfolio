"use client";
import { useEffect } from 'react';

export function HashScroll(){
  useEffect(()=>{
    const hash = window.location.hash;
    if(hash){
      const el = document.querySelector(hash) as HTMLElement | null;
      if(el){
        setTimeout(()=> el.scrollIntoView({ behavior:'smooth', block:'start'}), 40);
      }
    }
  },[]);
  return null;
}
