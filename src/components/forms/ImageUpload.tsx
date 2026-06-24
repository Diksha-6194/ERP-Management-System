import React, { useState } from 'react';
import { UploadCloud } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export const ImageUpload = () => {
  const [preview, setPreview] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setPreview(e.target?.result as string);
      };
      reader.readAsDataURL(e.target.files[0]);
    }
  };

  return (
    <div className="w-full">
      <label className="block text-sm font-medium text-foreground mb-2">Product Image</label>
      <div className="border-2 border-dashed border-border/60 rounded-xl p-6 text-center hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors relative overflow-hidden group cursor-pointer">
        <input 
          type="file" 
          accept="image/*" 
          onChange={handleFileChange} 
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" 
        />
        
        <AnimatePresence>
          {preview ? (
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-0"
            >
              <img src={preview} alt="Preview" className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <span className="text-white text-sm font-medium">Change Image</span>
              </div>
            </motion.div>
          ) : (
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center space-y-2 pointer-events-none"
            >
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                <UploadCloud size={24} />
              </div>
              <div className="text-sm text-muted-foreground">
                <span className="text-primary font-medium">Click to upload</span> or drag and drop
              </div>
              <div className="text-xs text-muted-foreground/70">
                SVG, PNG, JPG or GIF (max. 800x400px)
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
