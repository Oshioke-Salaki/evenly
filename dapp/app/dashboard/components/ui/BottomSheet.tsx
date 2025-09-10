"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { motion, AnimatePresence } from "framer-motion";
import { X, Upload, Star } from "lucide-react";
import { ReactNode } from "react";

interface BottomSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  subtitle?: string;
  description?: string;
  children: ReactNode;
  showHeader?: boolean;
  showUpload?: boolean;
  showStar?: boolean;
  onUpload?: () => void;
  onStar?: () => void;
}

export function BottomSheet({
  open,
  onOpenChange,
  title,
  subtitle,
  description,
  children,
  showHeader = true,
  showUpload = false,
  showStar = false,
  onUpload,
  onStar,
}: BottomSheetProps) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <AnimatePresence>
          {open && (
            <>
              {/* Backdrop */}
              <Dialog.Overlay asChild>
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="fixed inset-0 bg-black/50 z-50"
                />
              </Dialog.Overlay>

              {/* Bottom Sheet */}
              <Dialog.Content asChild>
                <motion.div
                  initial={{ y: "100%" }}
                  animate={{ y: 0 }}
                  exit={{ y: "100%" }}
                  transition={{ 
                    type: "spring", 
                    damping: 30, 
                    stiffness: 300 
                  }}
                  className="fixed bottom-0 left-0 right-0 z-50 bg-white rounded-t-3xl shadow-2xl"
                  style={{ maxHeight: "80vh" }}
                >
                  {/* Drag Handle */}
                  <div className="flex justify-center pt-3 pb-2">
                    <div className="w-12 h-1 bg-gray-300 rounded-full" />
                  </div>

                  {/* Header */}
                  {showHeader && (
                    <div className="flex items-center justify-between px-6 pb-4">
                      <div className="flex items-center space-x-3">
                        {showUpload && (
                          <button
                            onClick={onUpload}
                            className="p-2 rounded-lg hover:bg-gray-50 transition-colors"
                          >
                            <Upload className="w-5 h-5 text-gray-600" />
                          </button>
                        )}
                      </div>
                      
                      <div className="flex-1 text-center">
                        {subtitle && (
                          <p className="text-sm text-gray-500 uppercase tracking-wide">
                            {subtitle}
                          </p>
                        )}
                        <h2 className="text-2xl font-bold text-gray-900 mt-1">
                          {title}
                        </h2>
                      </div>

                      <div className="flex items-center space-x-3">
                        {showStar && (
                          <button
                            onClick={onStar}
                            className="p-2 rounded-lg hover:bg-gray-50 transition-colors"
                          >
                            <Star className="w-5 h-5 text-gray-600" />
                          </button>
                        )}
                        <Dialog.Close asChild>
                          <button className="p-2 rounded-lg hover:bg-gray-50 transition-colors">
                            <X className="w-5 h-5 text-gray-600" />
                          </button>
                        </Dialog.Close>
                      </div>
                    </div>
                  )}

                  {/* Description */}
                  {description && (
                    <div className="px-6 pb-6">
                      <p className="text-gray-600 text-center leading-relaxed">
                        {description}
                      </p>
                    </div>
                  )}

                  {/* Content */}
                  <div className="px-6 pb-8 overflow-y-auto" style={{ maxHeight: "calc(80vh - 200px)" }}>
                    {children}
                  </div>
                </motion.div>
              </Dialog.Content>
            </>
          )}
        </AnimatePresence>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
