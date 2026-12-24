'use client'

import React, { useEffect, useId, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useOutsideClick } from '@/hooks/use-outside-click'
import { X, ArrowRight } from 'lucide-react'

export interface BentoItem {
    id: string | number
    title: string
    subtitle?: string
    description?: string
    content: React.ReactNode
    icon?: React.ReactNode
    className?: string
    image?: string
    actionText?: string
    onAction?: () => void
}

export interface BentoGridProps {
    items: BentoItem[]
    className?: string
}

export default function ExpandableBentoGrid({ items, className = '' }: BentoGridProps) {
    const [active, setActive] = useState<BentoItem | boolean | null>(null)
    const ref = useRef<HTMLDivElement>(null)
    const id = useId()

    useEffect(() => {
        function onKeyDown(event: KeyboardEvent) {
            if (event.key === 'Escape') {
                setActive(false)
            }
        }

        if (active && typeof active === 'object') {
            document.body.style.overflow = 'hidden'
        } else {
            document.body.style.overflow = 'auto'
        }

        window.addEventListener('keydown', onKeyDown)
        return () => window.removeEventListener('keydown', onKeyDown)
    }, [active])

    useOutsideClick(ref, () => setActive(null))

    const activeItem = typeof active === 'object' && active !== null ? active : null

    return (
        <div className={`w-full ${className}`}>
            <AnimatePresence>
                {activeItem && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black/30 backdrop-blur-[3px] h-full w-full z-[10000]"
                    />
                )}
            </AnimatePresence>
            <AnimatePresence>
                {activeItem ? (
                    <div className="fixed inset-0 grid place-items-center z-[10001] p-4 sm:p-6 overflow-y-auto">
                        <motion.button
                            key={`button-${activeItem.title}-${id}`}
                            layout
                            initial={{ opacity: 0, scale: 0.85 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, transition: { duration: 0.1 } }}
                            className="flex fixed top-5 right-5 items-center justify-center bg-[#111111] hover:bg-[#3B82F6] text-white rounded-full h-10 w-10 z-30 cursor-pointer shadow-lg transition-colors"
                            onClick={() => setActive(null)}
                            aria-label="Cerrar modal"
                        >
                            <X className="h-4 w-4" />
                        </motion.button>

                        <motion.div
                            layoutId={`card-${activeItem.title}-${id}`}
                            ref={ref}
                            className="w-full max-w-[540px] h-fit max-h-[90vh] flex flex-col bg-white text-[#111111] rounded-[28px] overflow-hidden shadow-[0_30px_80px_rgba(0,0,0,0.2)]"
                        >
                            <motion.div layoutId={`image-${activeItem.title}-${id}`}>
                                <div className="w-full h-56 sm:h-64 bg-[#F8F9FA] flex items-center justify-center p-6 relative overflow-hidden">
                                    {activeItem.image ? (
                                        <img
                                            src={activeItem.image}
                                            alt={activeItem.title}
                                            className="max-h-full max-w-full object-contain editorial-tub-shadow"
                                        />
                                    ) : activeItem.icon ? (
                                        <div className="scale-[1.8] text-[#111111] flex items-center justify-center">
                                            {activeItem.icon}
                                        </div>
                                    ) : null}
                                </div>
                            </motion.div>

                            <div className="flex flex-col flex-1 overflow-hidden">
                                <div className="flex justify-between p-6 items-center gap-4 border-b border-[#F0F1F3]">
                                    <div className="flex-1 min-w-0">
                                        <motion.h3
                                            layoutId={`title-${activeItem.title}-${id}`}
                                            className="font-display font-bold text-[#111111] text-xl uppercase tracking-tight truncate"
                                        >
                                            {activeItem.title}
                                        </motion.h3>
                                        <motion.p
                                            layoutId={`description-${activeItem.title}-${id}`}
                                            className="text-[#8E939C] text-xs mt-1 truncate"
                                        >
                                            {activeItem.description || activeItem.subtitle}
                                        </motion.p>
                                    </div>

                                    {activeItem.onAction && (
                                        <motion.button
                                            layoutId={`button-${activeItem.title}-${id}`}
                                            onClick={() => {
                                                activeItem.onAction?.()
                                                setActive(null)
                                            }}
                                            className="editorial-blue-pill px-6 py-2.5 text-xs font-semibold shrink-0 flex items-center gap-1.5 cursor-pointer"
                                        >
                                            <span>{activeItem.actionText || 'More'}</span>
                                            <ArrowRight className="w-3.5 h-3.5" />
                                        </motion.button>
                                    )}
                                </div>

                                <div className="p-6 flex-1 overflow-y-auto max-h-[300px]">
                                    <motion.div
                                        layout
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0 }}
                                        className="text-[#525866] text-xs sm:text-sm leading-relaxed flex flex-col gap-3"
                                    >
                                        {activeItem.content}
                                    </motion.div>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                ) : null}
            </AnimatePresence>

            <ul className="w-full gap-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 items-stretch">
                {items.map((item) => (
                    <motion.div
                        layoutId={`card-${item.title}-${id}`}
                        key={item.id}
                        onClick={() => setActive(item)}
                        className={`p-4 flex items-center hover:bg-[#F1F3F5] rounded-[22px] cursor-pointer bg-[#F8F9FA] transition-colors duration-200 ${item.className || ''}`}
                    >
                        <div className="flex gap-4 flex-row items-center w-full">
                            <motion.div layoutId={`image-${item.title}-${id}`} className="shrink-0">
                                <div className="h-20 w-20 rounded-2xl bg-white flex items-center justify-center p-2 overflow-hidden">
                                    {item.image ? (
                                        <img
                                            src={item.image}
                                            alt={item.title}
                                            className="max-h-full max-w-full object-contain"
                                        />
                                    ) : item.icon ? (
                                        <div className="text-[#111111] flex items-center justify-center">
                                            {item.icon}
                                        </div>
                                    ) : null}
                                </div>
                            </motion.div>
                            <div className="flex-1 min-w-0">
                                <motion.h3
                                    layoutId={`title-${item.title}-${id}`}
                                    className="font-display font-bold text-[#111111] text-base text-left uppercase truncate"
                                >
                                    {item.title}
                                </motion.h3>
                                <motion.p
                                    layoutId={`description-${item.title}-${id}`}
                                    className="text-[#8E939C] text-left text-xs line-clamp-1 mt-1"
                                >
                                    {item.subtitle || item.description}
                                </motion.p>
                                <div className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-[#3B82F6]">
                                    <span>Ver detalle</span>
                                    <ArrowRight className="w-3 h-3" />
                                </div>
                            </div>
                        </div>
                    </motion.div>
                ))}
            </ul>
        </div>
    )
}
