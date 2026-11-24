import Counter from './counter';
import GradientGenerator from './gradient-generator';
import Timer from './timer';

export default function ComponentsRoot() {
 return (
  <section className='p-4 space-y-4'>
   <GradientGenerator />
   <Counter />
   <Timer />
  </section>
 );
}