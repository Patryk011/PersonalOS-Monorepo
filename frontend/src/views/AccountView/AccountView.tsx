'use client'

import { useState } from 'react'

import { useRouter } from 'next/navigation'

import { toIsoDay } from '@utils/toIsoDay/toIsoDay'

import { useSignOut } from '@hooks/api/auth/useSignOut/useSignOut'
import { useExport } from '@hooks/api/me/useExport/useExport'
import { useDemo } from '@hooks/useDemo/useDemo'

import { Button } from '@atoms/Button/Button'
import { Typography } from '@atoms/Typography/Typography'

import { SettingRow } from '@molecules/SettingRow/SettingRow'

import { accountText } from './AccountView.consts'
import type { TAccountDialog } from './AccountView.types'
import { saveFile, toExportText } from './AccountView.utils'
import { ChangePasswordDialog } from './sections/ChangePasswordDialog/ChangePasswordDialog'
import { DeleteAccountDialog } from './sections/DeleteAccountDialog/DeleteAccountDialog'

export const AccountView = () => {
  const router = useRouter()
  const { isDemo } = useDemo()
  const { isPending: isExporting, mutate: exportData, status } = useExport()
  const { hasFailed, signOut } = useSignOut()
  const [openDialog, setOpenDialog] = useState<TAccountDialog>()
  const [isPasswordChanged, setIsPasswordChanged] = useState(false)

  if (isDemo) {
    return (
      <Typography as="p" tone="secondary" variant="bodyMd">
        {accountText.demo}
      </Typography>
    )
  }

  const handleExport = () => {
    if (isExporting) {
      return
    }
    exportData(undefined, { onSuccess: (file) => saveFile(file, `personal-os-${toIsoDay(new Date())}.zip`) })
  }

  const handleClose = () => setOpenDialog(undefined)

  return (
    <>
      <ul>
        <SettingRow description={toExportText(status)} label={accountText.export}>
          <Button aria-busy={isExporting} icon="download" onClick={handleExport} variant="secondary">
            {accountText.export}
          </Button>
        </SettingRow>
        <SettingRow
          description={isPasswordChanged ? accountText.passwordChanged : undefined}
          label={accountText.password}
        >
          <Button onClick={() => setOpenDialog('password')} variant="secondary">
            {accountText.changePassword}
          </Button>
        </SettingRow>
        <SettingRow
          description={hasFailed ? accountText.signOutFailed : accountText.signOutDescription}
          label={accountText.signOut}
        >
          <Button
            onClick={() => signOut(undefined, { onSuccess: () => router.replace('/sign-in') })}
            variant="secondary"
          >
            {accountText.signOut}
          </Button>
        </SettingRow>
        <SettingRow description={accountText.deleteDescription} label={accountText.deleteAccount}>
          <Button onClick={() => setOpenDialog('delete')} variant="destructive">
            {accountText.deleteAccount}
          </Button>
        </SettingRow>
      </ul>
      <ChangePasswordDialog
        isOpen={openDialog === 'password'}
        onChanged={() => setIsPasswordChanged(true)}
        onClose={handleClose}
      />
      <DeleteAccountDialog isOpen={openDialog === 'delete'} onClose={handleClose} />
    </>
  )
}
