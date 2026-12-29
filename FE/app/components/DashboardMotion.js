'use client';
import {motion,useReducedMotion} from 'motion/react';import {itemVariants,listVariants,motionTokens} from './animation';
export function DashboardMotion({children}){const reduced=useReducedMotion();return <motion.div variants={listVariants} initial={reduced?false:'initial'} animate={reduced?{}:'animate'}>{children}</motion.div>}
export function MotionItem({children,className=''}){const reduced=useReducedMotion();return <motion.div className={className} variants={reduced?{}:itemVariants} transition={motionTokens.normal}>{children}</motion.div>}
