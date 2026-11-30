import {motion} from 'motion/react';
export function FadeIn({children,delay=0,...props}:any){return <motion.div initial={{opacity:0,y:12}} whileInView={{opacity:1,y:0}} viewport={{once:true}} transition={{duration:.45,delay}} {...props}>{children}</motion.div>}
export default FadeIn;
