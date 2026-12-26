import { unzip } from '@utils/unzip/unzip'

import type { ISheetRow, TSheetCell } from './readSheet.types'

const parse = (xml: string | undefined) => new DOMParser().parseFromString(xml ?? '<empty/>', 'application/xml')

const findAll = (parent: Document | Element, name: string) => Array.from(parent.getElementsByTagNameNS('*', name))

const toText = (parent: Element) =>
  findAll(parent, 't')
    .filter((text) => text.parentElement?.localName !== 'rPh')
    .map((text) => text.textContent)
    .join('')

const toColumn = (reference: string) =>
  Array.from(reference.replace(/\d/g, '')).reduce((column, letter) => column * 26 + letter.charCodeAt(0) - 64, 0) - 1

const toCell = (cell: Element, texts: ReadonlyArray<string>): TSheetCell => {
  const type = cell.getAttribute('t') ?? 'n'
  const value = findAll(cell, 'v')[0]?.textContent ?? ''
  if (type === 'inlineStr') {
    return toText(cell)
  }
  if (type === 's') {
    return texts[Number(value)] ?? ''
  }
  return type === 'n' && value ? Number(value) : value
}

export const readSheet = async (file: Blob): Promise<Array<ISheetRow>> => {
  const readFile = await unzip(file)
  const readXml = async (name: string) => parse(await readFile(name))
  const [workbook, links, strings] = await Promise.all([
    readXml('xl/workbook.xml'),
    readXml('xl/_rels/workbook.xml.rels'),
    readXml('xl/sharedStrings.xml'),
  ])
  const linkId = Array.from(findAll(workbook, 'sheet')[0]?.attributes ?? []).find(
    ({ localName }) => localName === 'id',
  )?.value
  const target = findAll(links, 'Relationship')
    .find((link) => link.getAttribute('Id') === linkId)
    ?.getAttribute('Target')
  if (!target) {
    throw new Error('Not a workbook')
  }
  const sheet = await readXml(new URL(target, 'file:///xl/').pathname.slice(1))
  const texts = findAll(strings, 'si').map(toText)

  return findAll(sheet, 'row').map((row, index) => ({
    cells: findAll(row, 'c').reduce<Array<TSheetCell | undefined>>((cells, cell, position) => {
      const reference = cell.getAttribute('r')
      cells[reference ? toColumn(reference) : position] = toCell(cell, texts)
      return cells
    }, []),
    number: Number(row.getAttribute('r') ?? index + 1),
  }))
}
