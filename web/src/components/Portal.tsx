'use client'
import {useEffect} from 'react'
import {mountPortal, type Content} from '@/ui/portal'
import icons from '@/content/icons.json'
import copy from '@/content/copy.json'

export function Portal({initial, children}: {initial: Content, children?: React.ReactNode}) {
    useEffect(() => mountPortal(initial, copy, icons), [initial])
    return <>
        <div id="app">{children ?? <div className="boot">Tele2 Space</div>}</div>
        <dialog id="modal" />
        <div role="status" id="toast" />
    </>
}
