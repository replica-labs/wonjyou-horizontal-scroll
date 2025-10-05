import HorizontalScroll from './components/horizontal-scroll';

export default function HomePage() {
  return (
    <main className='bg-white relative w-full h-full body-container'>
      <section className='w-full min-h-svh flex items-center justify-center'>
        <h1 className='text-6xl font-semibold text-center max-w-[75%]'>
          Each fragment connects to the next, weaving sense from the spaces in
          between.
        </h1>
      </section>

      <HorizontalScroll />

      <section className='w-full min-h-svh flex items-center justify-center bg-neutral-950 text-white'>
        <h1 className='text-6xl font-semibold text-center max-w-[75%]'>
          Moments dissolve into one another, carrying us forward before we can
          hold on.
        </h1>
      </section>
    </main>
  );
}
