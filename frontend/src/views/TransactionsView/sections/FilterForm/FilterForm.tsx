import { toMonthKey } from '@utils/toMonthKey/toMonthKey'

import { Button } from '@atoms/Button/Button'

import { Form } from '@components/Form/Form'
import { SelectField } from '@components/SelectField/SelectField'

import { filterFormText } from './FilterForm.consts'
import type { IFilterFormProps } from './FilterForm.types'
import { readFilters, toKindOptions, toMonthOptions } from './FilterForm.utils'

export const FilterForm = ({ categories, filters, onCancel, onFilter, today }: IFilterFormProps) => {
  const handleSubmit = async (data: FormData) => onFilter(readFilters(data, today))

  return (
    <Form
      actionsLayout="dialog"
      onSubmit={handleSubmit}
      secondaryAction={
        <Button onClick={onCancel} variant="secondary">
          {filterFormText.cancel}
        </Button>
      }
      submitLabel={filterFormText.submit}
    >
      {() => (
        <>
          <SelectField
            defaultValue={filters.month ?? toMonthKey(today)}
            id="filter-month"
            label={filterFormText.month}
            name="month"
            options={toMonthOptions(today)}
          />
          <SelectField
            defaultValue={filters.kind ?? ''}
            id="filter-kind"
            label={filterFormText.kind}
            name="kind"
            options={toKindOptions(filterFormText.allKinds)}
          />
          <SelectField
            defaultValue={filters.categoryId ?? ''}
            id="filter-category"
            label={filterFormText.category}
            name="category"
            options={[
              { label: filterFormText.allCategories, value: '' },
              ...categories.map(({ id, name }) => ({ label: name, value: id })),
            ]}
          />
        </>
      )}
    </Form>
  )
}
