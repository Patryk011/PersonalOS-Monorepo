'use client'

import { useState } from 'react'

import { useSignOut } from '@hooks/useSignOut/useSignOut'

import { Button } from '@ui/Button/Button'

import { SettingRow } from '@components/SettingRow/SettingRow'

import { accountText } from './AccountView.consts'
import type { TAccountDialog } from './AccountView.types'
import { ChangePasswordDialog } from './sections/ChangePasswordDialog/ChangePasswordDialog'
import { DeleteAccountDialog } from './sections/DeleteAccountDialog/DeleteAccountDialog'

export const AccountView = () => {
  const { hasFailed, signOut } = useSignOut()
  const [openDialog, setOpenDialog] = useState<TAccountDialog>()
  const [isPasswordChanged, setIsPasswordChanged] = useState(false)

  const handleClose = () => setOpenDialog(undefined)

  return (
    <>
      <ul>
        <SettingRow description={accountText.exportDescription} label={accountText.export}>
          <Button disabled icon="download" variant="secondary">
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
          <Button onClick={signOut} variant="secondary">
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
