'use client';
import {motion,useReducedMotion} from 'motion/react';import {usePathname} from 'next/navigation';import {pageVariants,motionTokens} from './animation';
export default function PageTransition({children}){const pathname=usePathname(),reduced=useReducedMotion();return <motion.div key={pathname} initial={reduced?false:pageVariants.initial} animate={reduced?{}:pageVariants.animate} transition={reduced?{duration:0}:motionTokens.normal} style={{minHeight:'100%',willChange:reduced?'auto':'opacity,transform',backfaceVisibility:'hidden'}}>{children}</motion.div>}
