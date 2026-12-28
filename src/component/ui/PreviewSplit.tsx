'use client';

import {IconArrowsDiagonal, IconArrowsDiagonalMinimize2} from '@tabler/icons-react';
import type {ReactNode} from 'react';
import Button from '@/component/ui/Button';
import Card from '@/component/ui/Card';
import useI18n from '@/i18n/useI18n';

type Layout = 'even' | 'sidebar';

/**
 * From the breakpoint on, content and preview share one grid cell: the content keeps its width and
 * only fades, while the preview grows over it. So nothing reflows during the animation.
 */
const layouts: Record<Layout, { button: string; content: string; contentHidden: string; grid: string; preview: string; previewNormal: string; previewWide: string }> = {
    even:    {
        button:        'max-xl:hidden',
        content:       'xl:w-[calc(50%-0.75rem)] xl:[grid-area:1/1]',
        contentHidden: 'xl:invisible xl:opacity-0',
        grid:          '',
        preview:       'xl:sticky xl:top-8 xl:justify-self-end xl:[grid-area:1/1]',
        previewNormal: 'xl:w-[calc(50%-0.75rem)]',
        previewWide:   'xl:w-full',
    },
    sidebar: {
        button:        '',
        content:       'lg:w-[calc(100%-var(--preview-width)-1.5rem)] lg:[grid-area:1/1]',
        contentHidden: 'lg:invisible lg:opacity-0',
        grid:          '[--preview-width:26rem] 2xl:[--preview-width:40rem]',
        preview:       'hidden lg:sticky lg:top-8 lg:block lg:justify-self-end lg:[grid-area:1/1]',
        previewNormal: 'lg:w-(--preview-width)',
        previewWide:   'lg:w-full',
    },
};

/**
 * Content with a PDF preview next to it. A button in the preview hides the content and gives the
 * preview the whole width. `even` stacks both on small screens, `sidebar` shows no preview there.
 */
export default function PreviewSplit({children, layout, onWideChange, preview, title, wide}: {
    children: ReactNode;
    layout: Layout;
    onWideChange: (wide: boolean) => void;
    preview: ReactNode;
    title: ReactNode;
    wide: boolean;
}) {
    const {t} = useI18n();
    const classes = layouts[layout];
    const Icon = wide ? IconArrowsDiagonalMinimize2 : IconArrowsDiagonal;
    return (
        <div className={`grid grid-cols-[minmax(0,1fr)] items-start gap-6 ${classes.grid}`}>
            <div className={`min-w-0 transition-[opacity,visibility] duration-400 ease-in-out ${classes.content} ${wide ? classes.contentHidden : ''}`}>{children}</div>
            <Card
                title={title}
                className={`transition-[width] duration-400 ease-in-out ${classes.preview} ${wide ? classes.previewWide : classes.previewNormal}`}
                actions={(
                    <Button size="sm" className={classes.button} icon={<Icon size={16} stroke={1.75}/>} onClick={() => onWideChange(!wide)}>
                        {t(wide ? 'common.previewNormal' : 'common.previewWide')}
                    </Button>
                )}
            >
                {preview}
            </Card>
        </div>
    );
}
