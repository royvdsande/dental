// ISO 3950. Quadrants run clockwise from the patient's upper right.
export function tooth(id: number) {
  const quadrant = Math.floor(id / 10),
    position = id % 10
  const primary = quadrant > 4,
    side = (quadrant - 1) % 4
  if (
    !Number.isInteger(id) ||
    quadrant < 1 ||
    quadrant > 8 ||
    position < 1 ||
    position > (primary ? 5 : 8)
  )
    throw Error('Invalid FDI designation')
  return {
    quadrant,
    position,
    primary,
    right: side === 0 || side === 3,
    upper: side < 2,
    kind: primary && position > 3 ? position + 2 : position,
  }
}
export function dentition(primary: boolean) {
  const count = primary ? 5 : 8
  return Array.from(
    { length: count * 4 },
    (_, i) => (Math.floor(i / count) + (primary ? 5 : 1)) * 10 + (i % count) + 1,
  )
}
export const combinations = ['M', 'D', 'O', 'MO', 'OD', 'MOD', 'B', 'L', 'OB', 'OL']
export type Task = { id: number; surfaces: string }
export function tasks(primary: boolean, chart: boolean): Task[] {
  const pool = dentition(primary).filter((id) => !chart || tooth(id).position > 3)
  const take = () => pool.splice(Math.floor(Math.random() * pool.length), 1)[0]
  const options = [...combinations]
  return Array.from({ length: 8 }, () => ({
    id: take(),
    surfaces: chart ? options.splice(Math.floor(Math.random() * options.length), 1)[0] : '',
  }))
}
export function grade(task: Task, selected: number, marks: string) {
  return (
    selected === task.id &&
    marks.length === task.surfaces.length &&
    [...task.surfaces].every((k) => marks.includes(k))
  )
}
