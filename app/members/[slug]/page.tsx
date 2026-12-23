import {Suspense} from 'react'
import Directory from '@/components/catalog/Directory'
import seed from '@/data/seed.generated.json'
import Loading from '../../loading'
export function generateStaticParams(){return seed.members.map(m=>({slug:m.id}))}
export default async function MemberPage({params}:{params:Promise<{slug:string}>}){return <Suspense fallback={<Loading/>}><Directory kind="members" initialId={(await params).slug}/></Suspense>}
