'use client'

import { useProfile } from '@hooks/api/me/useProfile/useProfile'

import { TextField } from '@molecules/TextField/TextField'

import { Form } from '@organisms/Form/Form'

import { profileText } from './ProfileView.consts'

import styles from './ProfileView.module.scss'

export const ProfileView = () => {
  const { profile, saveProfile } = useProfile()

  return (
    <div className={styles.profile}>
      <Form actionsLayout="start" onSubmit={saveProfile} savedText={profileText.saved} submitLabel={profileText.submit}>
        {(errors) => (
          <>
            <TextField
              autoComplete="name"
              defaultValue={profile?.name}
              error={errors.name}
              id="name"
              label={profileText.name}
              maxLength={100}
              name="name"
            />
            <TextField
              autoComplete="email"
              defaultValue={profile?.email}
              error={errors.email}
              hint={profileText.emailHint}
              id="email"
              label={profileText.email}
              name="email"
              type="email"
            />
          </>
        )}
      </Form>
    </div>
  )
}
