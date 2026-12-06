"use client"
import BinarySearch from './binary-search';
import CharacterCounter from './char-counter';
import Hashing from './hashing';
import ReverseStringFormatter from './reverse-string';
import SlidingWindow from './sliding-window';
import TwoPointers from './two-pointers';
import BubbleSorting from './bubble-sorting';
import SelectionSorting from './selection-sorting';
import InsertionSorting from './insertion-sorting';
import MergeSorting from './merge-sorting';
import QuickSorting from './quick-sorting';
import { Separator } from '@/components/ui/separator';
import { useId } from 'react';


const DataStruAlog = [
    <BubbleSorting />,
    <SelectionSorting />,
    <InsertionSorting />,
    <MergeSorting />,
    <QuickSorting />,
    <CharacterCounter />,
    <ReverseStringFormatter />,
    <Hashing />,
    <TwoPointers />,
    <SlidingWindow />,
    <BinarySearch />
]

export default function PracticesRoot() {

    const randId = useId()

    return (
        <section className='p-3'>
            <div className='w-full lg:max-w-5xl lg:mx-auto space-y-4'>
                {DataStruAlog.map((component, compIdx) => {
                    const isLast = DataStruAlog.length - 1 == compIdx
                    return (
                        <div key={`${randId}__${compIdx}`} className='space-y-4'>
                            {component}
                            {!isLast && <Separator />}
                        </div>
                    );
                })}
            </div>
        </section>
    );
}