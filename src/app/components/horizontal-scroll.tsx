'use client';

import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { Flip, ScrollTrigger } from 'gsap/all';
import Lenis from 'lenis';
import Image from 'next/image';
import { useEffect, useRef } from 'react';

gsap.registerPlugin(ScrollTrigger, Flip);

export default function HorizontalScroll() {
  const marqueeRef = useRef(null);
  const marqueeImagesRef = useRef(null);
  const pinnedMarqueeImgRef = useRef(null);
  const horizontalScrollRef = useRef(null);
  const horizontalScrollWrapperRef = useRef(null);

  useEffect(() => {
    const lenis = new Lenis();
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time) => {
      lenis.raf(time * 1000);
    });
    gsap.ticker.lagSmoothing(0);
  }, []);

  useGSAP(() => {
    gsap.to(marqueeImagesRef.current, {
      scrollTrigger: {
        trigger: marqueeRef.current,
        start: 'top bottom',
        end: 'top top',
        scrub: true,
        onUpdate: (self) => {
          const progress = self.progress;
          const xPosition = -75 + progress * 25;
          gsap.set(marqueeImagesRef.current, {
            x: `${xPosition}%`,
          });
        },
      },
    });

    let pinnedMarqueeImgClone: HTMLElement | null = null;
    let isImgCloneActive = false;

    function createPinnedImageClone() {
      if (isImgCloneActive || !pinnedMarqueeImgRef.current) return;

      const originalPinnedImg = pinnedMarqueeImgRef.current as HTMLElement;
      const rect = originalPinnedImg.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;

      pinnedMarqueeImgClone = originalPinnedImg.cloneNode(true) as HTMLElement;

      gsap.set(pinnedMarqueeImgClone, {
        position: 'fixed',
        top: centerY - originalPinnedImg.offsetHeight / 2 + 'px',
        left: centerX - originalPinnedImg.offsetWidth / 2 + 'px',
        height: originalPinnedImg.offsetHeight + 'px',
        width: originalPinnedImg.offsetWidth + 'px',
        rotate: '-5deg',
        transformOrigin: 'center center',
        pointerEvents: 'none',
        willChange: 'transform',
        zIndex: 100,
      });

      document.body.appendChild(pinnedMarqueeImgClone);
      gsap.set(originalPinnedImg, {
        opacity: 0,
      });
      isImgCloneActive = true;
    }

    function removePinnedImgClone() {
      if (!isImgCloneActive) return;

      if (pinnedMarqueeImgClone) {
        pinnedMarqueeImgClone.remove();
        pinnedMarqueeImgClone = null;
      }

      gsap.set(pinnedMarqueeImgRef.current, {
        opacity: 1,
      });
      isImgCloneActive = false;
    }

    ScrollTrigger.create({
      trigger: marqueeRef.current,
      start: 'top top',
      onEnter: createPinnedImageClone,
      onEnterBack: createPinnedImageClone,
      onLeaveBack: removePinnedImgClone,
    });

    ScrollTrigger.create({
      trigger: horizontalScrollRef.current,
      start: 'top top',
      end: `+=${window.innerHeight * 5}`,
      pin: true,
    });

    let flipAnimation: GSAPTimeline | null = null;

    ScrollTrigger.create({
      trigger: horizontalScrollRef.current,
      start: 'top 50%',
      end: `+=${window.innerHeight * 5.5}`,
      onEnter: () => {
        if (pinnedMarqueeImgClone && isImgCloneActive && !flipAnimation) {
          const state = Flip.getState(pinnedMarqueeImgClone);

          gsap.set(pinnedMarqueeImgClone, {
            position: 'fixed',
            top: '0px',
            left: '0px',
            width: '100%',
            height: '100svh',
            rotate: '0deg',
            transformOrigin: 'center center',
          });

          flipAnimation = Flip.from(state, {
            duration: 1,
            ease: 'none',
            paused: true,
          });
        }
      },
      onLeaveBack: () => {
        if (flipAnimation) {
          flipAnimation.kill();
          flipAnimation = null;
        }

        gsap.set('.body-container', {
          backgroundColor: 'white',
        });

        gsap.set(horizontalScrollWrapperRef.current, {
          x: '0%',
        });
      },
    });

    ScrollTrigger.create({
      trigger: horizontalScrollRef.current,
      start: 'top 50%',
      end: () => `+=${window.innerHeight * 5.5}`,
      onUpdate: (self) => {
        const progress = self.progress;

        if (progress <= 0.05) {
          const bgColorProgress = progress / 0.05;
          const newColor = gsap.utils.interpolate(
            '#fffff',
            '#0a0a0a',
            bgColorProgress
          );
          gsap.set('.body-container', {
            backgroundColor: newColor,
          });
          gsap.set(horizontalScrollWrapperRef.current, {
            x: '0%',
          });
        } else if (progress > 0.05) {
          gsap.set('.body-container', {
            backgroundColor: '#0a0a0a',
          });
        }
        if (progress <= 0.2) {
          const scaleProgress = progress / 0.2;
          if (flipAnimation) {
            flipAnimation.progress(scaleProgress);
          }
        }
        if (progress > 0.2 && progress <= 0.95) {
          if (flipAnimation) {
            flipAnimation.progress(1);
          }

          const horizontalScrollProgress = (progress - 0.2) / 0.75;
          const wrapperTranslateX = -66.67 * horizontalScrollProgress;
          gsap.set(horizontalScrollWrapperRef.current, {
            x: `${wrapperTranslateX}%`,
          });
          const slideMovement = (66.67 / 100) * 3 * horizontalScrollProgress;
          const imageTranslateX = -slideMovement * 100;
          gsap.set(pinnedMarqueeImgClone, {
            x: `${imageTranslateX}%`,
          });
        } else if (progress > 0.95) {
          if (flipAnimation) {
            flipAnimation.progress(1);
          }
          gsap.set(pinnedMarqueeImgClone, {
            x: '-200%',
          });
          gsap.set('.horizontal-scroll-wrapper', {
            x: '-66.67%',
          });
        }
      },
    });

    return () => {
      if (pinnedMarqueeImgClone) {
        pinnedMarqueeImgClone.remove();
      }
    };
  }, []);

  return (
    <>
      <section
        className='relative h-[50svh] w-full overflow-hidden'
        ref={marqueeRef}
      >
        <div className='absolute top-1/2 left-1/2 -translate-1/2 w-[150%] h-full -rotate-5'>
          <div
            className='absolute top-1/2 left-1/2 translate-x-[-75%] -translate-y-1/2 w-[200%] h-full flex items-center justify-between will-change-transform gap-4'
            ref={marqueeImagesRef}
          >
            <div className='flex-1 w-full aspect-video'>
              <Image
                alt='image'
                height={300}
                width={400}
                src='/img-1.png'
                className='w-full h-full object-cover'
              />
            </div>
            <div className='flex-1 w-full aspect-video'>
              <Image
                alt='image'
                height={300}
                width={400}
                src='/img-2.png'
                className='w-full h-full object-cover'
              />
            </div>
            <div className='flex-1 w-full aspect-video'>
              <Image
                alt='image'
                height={300}
                width={400}
                src='/img-3.png'
                className='w-full h-full object-cover'
              />
            </div>
            <div className='flex-1 w-full aspect-video'>
              <Image
                alt='image'
                height={300}
                width={400}
                src='/img-4.png'
                className='w-full h-full object-cover'
              />
            </div>
            <div className='flex-1 w-full aspect-video'>
              <Image
                alt='image'
                height={300}
                width={400}
                src='/img-5.png'
                className='w-full h-full object-cover'
              />
            </div>
            <div className='flex-1 w-full aspect-video'>
              <Image
                alt='image'
                height={300}
                width={400}
                src='/img-6.png'
                className='w-full h-full object-cover'
              />
            </div>
            <div
              className='flex-1 w-full aspect-video pin'
              ref={pinnedMarqueeImgRef}
            >
              <Image
                alt='image'
                height={1080}
                width={1920}
                src='/img-7.jpg'
                className='w-full h-full object-cover'
                priority
              />
            </div>
            <div className='flex-1 w-full aspect-video'>
              <Image
                alt='image'
                height={300}
                width={400}
                src='/img-8.png'
                className='w-full h-full object-cover'
              />
            </div>
            <div className='flex-1 w-full aspect-video'>
              <Image
                alt='image'
                height={300}
                width={400}
                src='/img-9.jpg'
                className='w-full h-full object-cover'
              />
            </div>
            <div className='flex-1 w-full aspect-video'>
              <Image
                alt='image'
                height={300}
                width={400}
                src='/img-10.jpg'
                className='w-full h-full object-cover'
              />
            </div>
            <div className='flex-1 w-full aspect-video'>
              <Image
                alt='image'
                height={300}
                width={400}
                src='/img-11.jpg'
                className='w-full h-full object-cover'
              />
            </div>
            <div className='flex-1 w-full aspect-video'>
              <Image
                alt='image'
                height={300}
                width={400}
                src='/img-12.jpg'
                className='w-full h-full object-cover'
              />
            </div>
            <div className='flex-1 w-full aspect-video'>
              <Image
                alt='image'
                height={300}
                width={400}
                src='/img-13.jpg'
                className='w-full h-full object-cover'
              />
            </div>
          </div>
        </div>
      </section>
      <section
        className='relative w-full h-full overflow-hidden'
        ref={horizontalScrollRef}
      >
        <div
          className='relative w-[300%] h-svh flex will-change-transform'
          ref={horizontalScrollWrapperRef}
        >
          <div className='flex-1 h-full flex gap-8 p-8'></div>
          <div className='flex-1 h-full flex gap-8 p-8 bg-neutral-950'>
            <div className='flex-3 flex items-center justify-center'>
              <h3 className='w-[75%] text-4xl text-white'>
                The quiet flow of time reveals worlds both known and unseen,
                where each moment reshapes the edges of what we believe to be
                real.
              </h3>
            </div>
            <div className='flex-2 flex items-center justify-center'>
              <Image
                alt='image'
                src='/slide-1.jpg'
                width={500}
                height={700}
                className='h-[75%] object-cover w-[75%]'
              />
            </div>
          </div>
          <div className='flex-1 h-full flex gap-8 p-8 bg-neutral-950'>
            <div className='flex-3 flex items-center justify-center'>
              <h3 className='w-[75%] text-4xl text-white'>
                Between bricks and sunlight, the city whispers its
                stories—ordinary corners holding traces of lives passing
                through.
              </h3>
            </div>
            <div className='flex-2 flex items-center justify-center'>
              <Image
                alt='image'
                src='/slide-2.jpg'
                width={500}
                height={700}
                className='h-[75%] object-cover w-[75%]'
              />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
