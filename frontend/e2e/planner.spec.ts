import { expect, type Page, test } from '@playwright/test'

import { mockSession, openPage, saveVideo } from './helpers'

const planItem = { actualSeconds: null, date: '2027-01-13', detail: null, status: 'PLANNED', taskId: null }

const lunch = {
  ...planItem,
  durationSeconds: 3600,
  endTime: '13:00',
  id: 'lunch',
  startTime: '12:00',
  title: 'Lunch break',
  type: 'BREAK',
}

const call = {
  ...planItem,
  durationSeconds: 2700,
  endTime: '13:15',
  id: 'call',
  startTime: '12:30',
  title: 'Call the accountant',
  type: 'TASK',
}

const overlappingDay = {
  date: '2027-01-13',
  items: [lunch, call],
  overlaps: [{ firstItemId: 'lunch', overlapSeconds: 1800, secondItemId: 'call' }],
}

const task = {
  createdAt: '2027-01-12T10:00:00Z',
  estimatedSeconds: 1200,
  id: 'landlord',
  notes: null,
  priorityDate: null,
  priorityRank: null,
  status: 'OPEN',
  title: 'Reply to the landlord',
}

test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime('2027-01-13T10:18:00Z')
  await mockSession(page)
  await page.route('**/api/v1/tasks?unscheduledOnly=true', (route) => route.fulfill({ json: [task] }))
  await page.route('**/api/v1/plan-items?date=*', (route) => {
    const date = new URL(route.request().url()).searchParams.get('date')
    return route.fulfill({ json: date === '2027-01-13' ? overlappingDay : { date, items: [], overlaps: [] } })
  })
})

test.afterEach(saveVideo)

test('The planner shows the day, what overlaps and which tasks wait for a time', async ({ page }) => {
  const main = await openPage(page, '/dashboard')
  await page.getByRole('link', { name: 'Planner' }).click()
  const plan = main.getByRole('region', { name: 'Day plan' })

  await expect(plan.getByRole('listitem')).toContainText(['12:00–13:00, Planned 1 h', '12:30–13:15, Planned 45 min'])
  await expect(plan).toContainText('Now 11:18')
  await expect(main.getByRole('status')).toHaveText(
    'Call the accountant overlaps Lunch break by 30 min. You can keep both or move one.',
  )
  await expect(main.getByRole('region', { name: 'Unscheduled tasks' })).toContainText('Reply to the landlord20 min')

  await page.setViewportSize({ height: 640, width: 320 })
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
})

test('Another day opens from the planner and survives a reload', async ({ page }) => {
  const main = await openPage(page, '/planner')
  await main.getByRole('link', { name: 'Next day' }).click()

  await expect(main.getByRole('heading', { name: 'Plan this day' })).toBeVisible()
  await expect(page.getByRole('banner')).toContainText('Thursday, 14 January')
  await page.reload()
  await expect(page.getByRole('banner')).toContainText('Thursday, 14 January')

  await main.getByRole('link', { name: 'Today' }).click()
  await expect(main.getByRole('region', { name: 'Day plan' })).toContainText('Lunch break')
})

const mockSaving = async (page: Page) => {
  const day = { ...overlappingDay, items: [lunch], overlaps: [] as Array<object> }
  const tasks = [task]
  const changes: Array<object> = []
  const templates: Array<object> = []

  await page.route('**/api/v1/plan-items?date=*', (route) => route.fulfill({ json: day }))
  await page.route('**/api/v1/tasks?unscheduledOnly=true', (route) => route.fulfill({ json: tasks }))
  await page.route('**/api/v1/tasks', (route) => {
    const created = { ...task, ...route.request().postDataJSON(), id: 'new-task' }
    tasks.push(created)
    return route.fulfill({ json: created, status: 201 })
  })
  await page.route('**/api/v1/plan-items', (route) => {
    const created = { ...planItem, ...route.request().postDataJSON(), endTime: '16:20', id: 'new-item' }
    changes.push(route.request().postDataJSON())
    day.items = [...day.items, created]
    tasks.length = 0
    return route.fulfill({ json: created, status: 201 })
  })
  await page.route('**/api/v1/day-templates', (route) => {
    if (route.request().method() === 'POST') {
      templates.push({ ...route.request().postDataJSON(), id: 'workday' })
      return route.fulfill({ json: templates[0], status: 201 })
    }
    return route.fulfill({ json: templates })
  })
  await page.route('**/api/v1/day-templates/workday/apply', (route) => {
    changes.push(route.request().postDataJSON())
    day.items = [{ ...lunch, title: 'Lunch from the template' }]
    return route.fulfill({ json: day })
  })
  await page.route('**/api/v1/plan-items/*', (route) => {
    if (route.request().method() === 'DELETE') {
      day.items = []
      return route.fulfill({ status: 204 })
    }
    changes.push(route.request().postDataJSON())
    day.items = day.items.map((item) => ({ ...item, ...route.request().postDataJSON() }))
    return route.fulfill({ json: day.items[0] })
  })
  return changes
}

test('A waiting task gets a time in the day', async ({ page }) => {
  const changes = await mockSaving(page)
  const main = await openPage(page, '/planner')
  await main.getByRole('button', { name: 'Schedule Reply to the landlord' }).click()

  const dialog = page.getByRole('dialog', { name: 'Add item' })
  await expect(dialog.getByLabel('Title')).toBeFocused()
  await expect(dialog.getByLabel('Title')).toHaveValue('Reply to the landlord')
  await expect(dialog.getByLabel('Start')).toHaveValue('11:30')
  await dialog.getByLabel('Start').fill('16:00')
  await expect(dialog.getByLabel('Duration')).toHaveAccessibleDescription('Ends at 16:20')
  await dialog.getByRole('button', { name: 'Add item' }).click()

  await expect(dialog).toBeHidden()
  await expect(main.getByRole('region', { name: 'Day plan' })).toContainText('Reply to the landlord')
  await expect(main.getByRole('region', { name: 'Unscheduled tasks' })).toContainText('No tasks are waiting')
  expect(changes).toEqual([
    {
      date: '2027-01-13',
      durationSeconds: 1200,
      startTime: '16:00',
      taskId: 'landlord',
      title: 'Reply to the landlord',
      type: 'TASK',
    },
  ])
})

test('A new item asks for a title, and a new task waits for a time', async ({ page }) => {
  await mockSaving(page)
  const main = await openPage(page, '/planner')
  await main.getByRole('button', { name: 'Add item' }).click()
  const itemDialog = page.getByRole('dialog', { name: 'Add item' })
  await itemDialog.getByRole('button', { name: 'Add item' }).click()
  await expect(itemDialog.getByLabel('Title')).toHaveAccessibleDescription('Enter a title')
  await expect(itemDialog.getByLabel('Title')).toBeFocused()
  await itemDialog.getByRole('button', { name: 'Cancel' }).click()

  await main.getByRole('button', { name: 'Add task' }).click()
  const taskDialog = page.getByRole('dialog', { name: 'Add task' })
  await taskDialog.getByLabel('Title').fill('Read the contract draft')
  await taskDialog.getByLabel('Estimated time').selectOption('50 min')
  await taskDialog.getByRole('button', { name: 'Add task' }).click()
  await expect(main.getByRole('region', { name: 'Unscheduled tasks' })).toContainText('Read the contract draft50 min')
})

test('A planned item is moved, made shorter and deleted from its menu', async ({ page }) => {
  const changes = await mockSaving(page)
  const main = await openPage(page, '/planner')
  const options = main.getByRole('button', { name: 'Options for Lunch break' })
  const menu = main.getByRole('region', { name: 'Lunch break' })

  await options.click()
  await expect(menu).toContainText('Skip today')
  await page.keyboard.press('Escape')
  await expect(menu).toBeHidden()

  await options.press('Enter')
  await menu.getByRole('button', { name: 'Move to…' }).click()
  const moveDialog = page.getByRole('dialog', { name: 'Move item' })
  await moveDialog.getByLabel('Start').fill('13:30')
  await moveDialog.getByRole('button', { name: 'Move' }).click()
  await expect(moveDialog).toBeHidden()
  await expect(options).toBeFocused()

  await options.click()
  await menu.getByRole('button', { name: 'Duration' }).click()
  const durationDialog = page.getByRole('dialog', { name: 'Change duration' })
  await durationDialog.getByLabel('Duration').selectOption('30 min')
  await durationDialog.getByRole('button', { name: 'Save' }).click()
  await expect(main.getByRole('region', { name: 'Day plan' })).toContainText('Planned 30 min')
  expect(changes).toMatchObject([{ startTime: '13:30' }, { durationSeconds: 1800 }])

  await options.click()
  await menu.getByRole('button', { name: 'Delete' }).click()
  await page
    .getByRole('dialog', { name: 'Delete this item?' })
    .getByRole('button', { exact: true, name: 'Delete' })
    .click()
  await expect(main.getByRole('heading', { name: 'Plan today' })).toBeVisible()
})

test('A skipped item can be planned again, and goes back when it was not saved', async ({ page }) => {
  await mockSaving(page)
  const main = await openPage(page, '/planner')
  const plan = main.getByRole('region', { name: 'Day plan' })
  const choose = async (name: string) => {
    await main.getByRole('button', { name: 'Options for Lunch break' }).click()
    await main.getByRole('region', { name: 'Lunch break' }).getByRole('button', { name }).click()
  }

  await choose('Skip today')
  await expect(plan).toContainText('Skipped')
  await choose('Plan again')
  await expect(plan).toContainText('Planned 1 h')

  await page.route('**/api/v1/plan-items/*', (route) => route.abort())
  await choose('Skip today')
  await expect(main.getByRole('alert')).toContainText('Your change was not saved.')
  await expect(plan).toContainText('Planned 1 h')
})

test('A task dragged into the day starts where it was dropped', async ({ page }) => {
  await page.setViewportSize({ height: 1400, width: 1280 })
  const changes = await mockSaving(page)
  const main = await openPage(page, '/planner')
  const plan = main.getByRole('region', { name: 'Day plan' })
  await main
    .getByRole('listitem')
    .filter({ hasText: 'Reply to the landlord' })
    .dragTo(plan, { targetPosition: { x: 200, y: 525 } })

  await expect(plan.getByRole('listitem')).toContainText(['Lunch break', 'Reply to the landlord'])
  expect(changes).toMatchObject([{ durationSeconds: 1200, startTime: '15:45', taskId: 'landlord' }])
})

test('A day is saved as a template and used again', async ({ page }) => {
  const changes = await mockSaving(page)
  const main = await openPage(page, '/planner')
  await main.getByRole('button', { name: 'Apply day template' }).click()

  const dialog = page.getByRole('dialog', { name: 'Apply day template' })
  await expect(dialog).toContainText('You have no day templates yet.')
  await dialog.getByLabel('Template name').fill('Workday')
  await dialog.getByRole('button', { name: 'Save template' }).click()

  await expect(dialog.getByRole('radio', { name: 'Workday' })).toBeChecked()
  await dialog.getByRole('checkbox', { name: 'Replace what is still planned in this day' }).check()
  await dialog.getByRole('button', { name: 'Apply template' }).click()

  await expect(dialog).toBeHidden()
  await expect(main.getByRole('region', { name: 'Day plan' })).toContainText('Lunch from the template')
  expect(changes).toEqual([{ date: '2027-01-13', replaceExisting: true }])
})

test('A week planned in Excel is checked first and then imported', async ({ page }) => {
  const changes = await mockSaving(page)
  await page.route('**/api/v1/plan-items/import', (route) => {
    changes.push(route.request().postDataJSON())
    return route.fulfill({ json: { createdCount: 6, replacedCount: 1 } })
  })
  const main = await openPage(page, '/planner')
  await main.getByRole('button', { name: 'Import from Excel' }).click()

  const dialog = page.getByRole('dialog', { name: 'Import from Excel' })
  const file = dialog.getByLabel('Excel file (.xlsx)')
  await expect(dialog).toContainText(/11\s–\s17 January 2027/)
  await file.setInputFiles({ buffer: Buffer.from('Date;Start'), mimeType: 'text/csv', name: 'plan.xlsx' })
  await expect(file).toHaveAccessibleDescription(/We could not read this file/)

  const download = page.waitForEvent('download')
  await dialog.getByRole('link', { name: 'Download an example file' }).click()
  await file.setInputFiles(await (await download).path())
  await expect(dialog.getByRole('status')).toContainText('6 items on 4 days ready to import.')
  await dialog.getByText('Day', { exact: true }).click()
  await expect(dialog.getByRole('status')).toContainText('5 rows outside this period will be left out.')
  await dialog.getByText('Week', { exact: true }).click()
  await dialog.getByRole('checkbox', { name: 'Replace what is already planned in this period' }).check()
  await dialog.getByRole('button', { name: 'Import' }).click()

  await expect(dialog.getByRole('status')).toHaveText('6 items added. 1 item replaced.')
  await dialog.getByRole('button', { name: 'Done' }).click()
  await expect(dialog).toBeHidden()
  expect(changes).toMatchObject([
    {
      from: '2027-01-11',
      items: [
        { date: '2027-01-11', durationSeconds: 1200, startTime: '07:00', type: 'MEDITATION' },
        {},
        {},
        {},
        {},
        {},
      ],
      replaceExisting: true,
      to: '2027-01-17',
    },
  ])
})

test('A day written as text becomes a plan, also after a failed save', async ({ page }) => {
  const changes = await mockSaving(page)
  const main = await openPage(page, '/planner')
  const writer = main.getByRole('region', { name: 'Write your day' })
  const text = writer.getByLabel('Write your day')
  await text.fill('pobudka 14:00, później praca, siłownia 17:30')
  await expect(writer.getByRole('listitem')).toHaveText([
    '14:00–14:15Pobudka',
    '14:15–17:30Praca',
    '17:30–18:30SiłowniaWorkout',
  ])

  await page.route(
    '**/api/v1/plan-items',
    (route) => (route.request().postDataJSON().title === 'Praca' ? route.fulfill({ status: 500 }) : route.fallback()),
    { times: 2 },
  )
  await writer.getByRole('button', { name: 'Add to the day' }).click()
  await expect(writer.getByRole('alert')).toHaveText('Something went wrong on our side. Try again in a moment.')
  await expect(text).toHaveValue('14:15–17:30 Praca\n17:30–18:30 Siłownia')

  await writer.getByRole('button', { name: 'Add to the day' }).click()
  await expect(text).toHaveValue('')
  await expect(main.getByRole('region', { name: 'Day plan' })).toContainText('Siłownia')
  expect(changes).toMatchObject([
    { date: '2027-01-13', durationSeconds: 900, startTime: '14:00', title: 'Pobudka' },
    { durationSeconds: 11700, startTime: '14:15', title: 'Praca' },
    { durationSeconds: 3600, startTime: '17:30', title: 'Siłownia', type: 'WORKOUT' },
  ])
})
