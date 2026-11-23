'use client'

import { ChevronsDown } from "lucide-react";
import { motion, useScroll, useTransform } from "motion/react";
import Image from "next/image";

export default function Home() {
  const { scrollYProgress } = useScroll();


  const leftX = useTransform(scrollYProgress, [0, 0.5], [0, -100]);
  const rightX = useTransform(scrollYProgress, [0, 0.5], [0, 100]);

  return (
    <>
      <main className="min-h-screen bg-shade-1 flex flex-col items-center">
        <motion.img
          src="/graphic-1.png"
          alt=""
          style={{ x: leftX }}
          className="fixed max-h-screen min-h-0 w-auto object-contain -left-10 top-0 drop-shadow-xl drop-shadow-shade-3"
        />
        <motion.img
          src="/graphic-2.png"
          alt=""
          style={{ x: rightX }}
          className="fixed max-h-screen min-h-0 w-auto object-contain -right-10 top-0 drop-shadow-xl drop-shadow-shade-2"
        />
        <section className="min-h-screen flex flex-col w-full items-center justify-between px-10 py-20" id="home">

          <a className="text-shade-2 text-4xl decoration-none hover:text-shadow-xs hover:text-shadow-shade-3" href="https://hackclub.com">Hack Club</a>
          <div className="flex flex-col gap-4 items-center w-full leading-none select-none">
            <h1 className="text-[12rem] text-shade-3 text-shadow-lg text-shadow-shade-2">Triple</h1>
            <h1 className="text-[10rem] text-shade-2 text-shadow-lg text-shadow-shade-3 ml-36">Run</h1>
            <h2 className="text-[2rem] text-shade-3 font-light max-w-[50%] text-center mt-4">Build a 3-color site, gather weaks, upgrade and ship to get prizes!</h2>
          </div>
          <a href="#how-it-works">
            <ChevronsDown
              size={60}
              className="text-shade-2 hover:drop-shadow-sm hover:drop-shadow-shade-2 transition cursor-pointer animate-bounce"
            />
          </a>
        </section>

        <section className="min-h-screen flex flex-col w-full items-center justify-between px-10 py-20" id="how-it-works">


        </section>
      </main>
    </>
  );
}
