'use client'
import {motion,useReducedMotion} from 'framer-motion'
export default function Reveal({children,className=''}:{children:React.ReactNode,className?:string}){
 const reduced=useReducedMotion()
 return <motion.div className={className} initial={false} animate={reduced?{}:{y:[-9,0],opacity:[0.5,1]}} transition={{duration:.48,ease:'easeOut'}}>{children}</motion.div>
}
