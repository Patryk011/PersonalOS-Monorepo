import type { paths } from '@api/schema'

export type TGetTasksParams = NonNullable<paths['/api/v1/tasks']['get']['parameters']['query']>

export type TGetTasksResponse = paths['/api/v1/tasks']['get']['responses']['200']['content']['application/json']

export type TCreateTaskParams = paths['/api/v1/tasks']['post']['requestBody']['content']['application/json']

export type TCreateTaskResponse = paths['/api/v1/tasks']['post']['responses']['201']['content']['application/json']

export type TUpdateTaskParams = paths['/api/v1/tasks/{id}']['patch']['parameters']['path'] &
  paths['/api/v1/tasks/{id}']['patch']['requestBody']['content']['application/json']

export type TUpdateTaskResponse =
  paths['/api/v1/tasks/{id}']['patch']['responses']['200']['content']['application/json']
