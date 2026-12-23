'use client'
import {createContext,useContext,useState,useEffect,useCallback} from 'react'
import seed from '@/data/seed.generated.json'
import type {Catalog} from '@/data/catalog'
const baseline=seed as Catalog
const Context=createContext({catalog:baseline,refresh:async()=>{},ready:false})
export const useCatalog=()=>useContext(Context)
export default function CatalogProvider({children}:{children:React.ReactNode}){
 const [catalog,setCatalog]=useState<Catalog>(baseline),[ready,setReady]=useState(false)
 const refresh=useCallback(async()=>{try{const res=await fetch('/api/catalog',{cache:'no-store'});if(res.ok){const catalog=await res.json();if(Array.isArray(catalog.projects)&&Array.isArray(catalog.members)&&Array.isArray(catalog.events))setCatalog(catalog)}}finally{setReady(true)}},[])
 useEffect(()=>{const reload=()=>{void refresh().catch(()=>{})};reload();window.addEventListener('focus',reload);return()=>window.removeEventListener('focus',reload)},[refresh])
 return <Context.Provider value={{catalog,refresh,ready}}>{children}</Context.Provider>
}
