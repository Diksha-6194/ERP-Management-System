import React from 'react';
import { Skeleton } from '@mui/material';

export const TableSkeleton = () => {
  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center mb-4">
         <Skeleton variant="rectangular" width={200} height={40} className="rounded-lg" />
         <Skeleton variant="rectangular" width={100} height={40} className="rounded-lg" />
      </div>
      <div className="glass rounded-xl overflow-hidden border border-border/50">
        <div className="flex gap-4 p-4 border-b border-border/50">
          {[1, 2, 3, 4, 5].map((i) => (
             <Skeleton key={`head-${i}`} variant="text" width={`${40 + (i * 5)}%`} />
          ))}
        </div>
        {[1, 2, 3, 4, 5].map((row) => (
          <div key={`row-${row}`} className="flex gap-4 p-4 border-b border-border/50">
            {[1, 2, 3, 4, 5].map((i) => (
               <Skeleton key={`cell-${row}-${i}`} variant="text" width={`${Math.random() * 60 + 20}%`} />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
};
