'use client';
import {useEffect} from 'react';
import {usePathname} from 'next/navigation';
import {trackToolAction} from '@/lib/datafast-browser';
// One interaction event per mounted route; no input value, text or URL is sent.
export function ToolUsage(){const path=usePathname();useEffect(()=>{const slug=/^\/tools\/([a-z0-9-]+)$/.exec(path)?.[1];if(!slug)return;let sent=false;const changed=(e:Event)=>{const target=e.target;if(sent||!(target instanceof HTMLInputElement||target instanceof HTMLSelectElement)||!target.closest('main'))return;sent=true;trackToolAction('tool_interacted',slug);};document.addEventListener('change',changed);return()=>document.removeEventListener('change',changed);},[path]);return null;}
