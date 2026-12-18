'use client'
import {useEffect} from 'react'
import {mountTeam} from '@/ui/team'
import icons from '@/content/icons.json'
import '@/ui/team.css'

export function Team({roles}: {roles: string[]}) {
    useEffect(() => mountTeam(roles, icons), [roles])
    return <>
        <div id="app" />
        <dialog id="modal" />
        <div role="status" id="toast" />
    </>
}
