'use client'

import { useProfile } from '@hooks/api/me/useProfile/useProfile'

import { TextField } from '@molecules/TextField/TextField'

import { Form } from '@organisms/Form/Form'

import { profileText } from './ProfileView.consts'
import { validateProfile } from './ProfileView.utils'

import styles from './ProfileView.module.scss'

export const ProfileView = () => {
  const { profile, saveProfile } = useProfile()

  const handleSubmit = async (data: FormData) => {
    const values = { email: String(data.get('email')).trim(), name: String(data.get('name')).trim() }
    const errors = validateProfile(values)
    if (errors) {
      return errors
    }
    await saveProfile(values)
  }

  return (
    <div className={styles.profile}>
      <Form
        actionsLayout="start"
        onSubmit={handleSubmit}
        savedText={profileText.saved}
        submitLabel={profileText.submit}
      >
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
