"use client";
import { Pause, Play, StopCircleIcon } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { ButtonGroup } from "@/components/ui/button-group";

export default function Timer() {
   const [timer, setTimer] = useState(0);
   const [isRunning, setIsRunning] = useState(false);

   useEffect(() => {
      if (!isRunning) return;

      const interval = setInterval(() => {
         setTimer((prev) => prev + 1);
      }, 800);

      return () => clearInterval(interval);
   }, [isRunning]);

   const resetTimer = () => {
      setIsRunning(false);
      setTimer(0);
   };

   return (
      <div className="flex justify-center">
         <ButtonGroup>
            <Button
               onClick={resetTimer}
               type="button"
               variant={"destructive"}
               size={"icon-lg"}
            >
               <StopCircleIcon />
            </Button>

            <div className="bg-card min-w-42 flex justify-center items-center">
               <span className="text-lg font-semibold">{timer}</span>
            </div>

            {isRunning ? (
               <Button
                  onClick={() => setIsRunning(false)}
                  type="button"
                  variant={"secondary"}
                  size={"icon-lg"}
               >
                  <Pause />
               </Button>
            ) : (
               <Button
                  onClick={() => setIsRunning(true)}
                  type="button"
                  variant={"default"}
                  size={"icon-lg"}
               >
                  <Play />
               </Button>
            )}
         </ButtonGroup>
      </div>
   );
}
