import type {Metadata} from 'next'
import '@fontsource-variable/inter'
import '@fontsource-variable/montserrat'
import '@fontsource-variable/jetbrains-mono'
import './globals.css'
import Shell from '@/components/Shell'
export const metadata:Metadata={title:{default:'RYDA Team — команда разработчиков',template:'%s · RYDA Team'},description:'Команда RYDA. Проекты, участники, хакатоны и олимпиады.',icons:{icon:'/assets/logo.jpg'}}
export default function Layout({children}:{children:React.ReactNode}){return <html lang="ru" suppressHydrationWarning><head><script dangerouslySetInnerHTML={{__html:"try{document.documentElement.dataset.theme=localStorage.getItem('ryda-theme')==='light'?'light':'dark';document.documentElement.lang=localStorage.getItem('ryda-lang')==='en'?'en':'ru'}catch{}"}}/></head><body><Shell>{children}</Shell></body></html>}
