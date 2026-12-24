export const toMinutes = (time: string) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3))
