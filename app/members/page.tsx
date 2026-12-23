import {Suspense} from 'react'
import Directory from '@/components/catalog/Directory'
import Loading from '../loading'
export const metadata={title:'Участники'}
export default function Page(){return <Suspense fallback={<Loading/>}><Directory kind="members"/></Suspense>}
