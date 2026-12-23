import {Suspense} from 'react'
import Directory from '@/components/catalog/Directory'
import Loading from '../loading'
export const metadata={title:'Проекты'}
export default function Page(){return <Suspense fallback={<Loading/>}><Directory kind="projects"/></Suspense>}
